const { test } = require('node:test');
const assert = require('node:assert/strict');
const api = require('../src/core/exam-package.js');

const questions = [
  {id:'mc', sourceId:'BANK-A', type:'MC', text:'Chọn một', options:['A','B','C','D'], points:2},
  {id:'yn', sourceId:'BANK-B', type:'YN', text:'Xét từng nhận định', options:['Một','Hai','Ba','Bốn'], points:4},
  {id:'short', sourceId:'BANK-C', type:'SHORT', text:'Ghi đơn vị', points:1.5},
  {id:'essay', sourceId:'BANK-D', type:'ES', text:'Giải thích', points:2.5}
];
const pkg = {
  format:'exammatrix-ahs-exam', version:1, examId:'EX-1', grade:9, subject:'Tin học', title:'Đề minh họa',
  durationMinutes:35, ynCoefficients:[0,0.2,0.5,0.8,1],
  variants:[{id:'EX-101',code:'101',questions}],
  answerKeys:[{variantId:'EX-101',answers:[
    {questionId:'mc',correctIndex:0},{questionId:'yn',truths:[true,false,true,false]},
    {questionId:'short',acceptedAnswers:['KiB']},{questionId:'essay',rubric:[{criterion:'Đúng ý',points:2.5}]}
  ]}]
};

test('Gói khóa ExamMatrix giữ mã câu, điểm và barem ở đúng kho', () => {
  const [entry] = api.importExamMatrix(pkg).variants;
  const grading = api.gradeExam(entry, {mcq:{1:0}, tf:{1:{a:true,b:true,c:true}}, essay:{1:'  kib ',2:'Bài giải'}});
  assert.equal(grading.mcqPoints,5.5);
  assert.equal(grading.tfResults[1].pointsEarned,2);
  assert.deepEqual(grading.shortResults[1],{isCorrect:true,pointsEarned:1.5});
  assert.equal(entry.essayQuestions[0].num,2);
  assert.deepEqual(entry.sourceQuestions.map(q=>[q.id,q.sourceId,q.num,q.points]),
    [['mc','BANK-A',1,2],['yn','BANK-B',1,4],['short','BANK-C',1,1.5],['essay','BANK-D',2,2.5]]);
  const pub=api.stripAnswers(entry);
  assert.doesNotMatch(JSON.stringify(pub),/KiB|Đúng ý|BANK-|sourceVariantId|correctAnswer|ynCoefficients/);
  assert.equal(pub.bridgeExam,true);
  assert.equal(pub.durationMinutes,35);
  assert.equal(pub.shortQuestions[0].question,'Ghi đơn vị');
});

test('Gói lỗi thiếu đáp án, sai điểm, sai mã hoặc khác nội dung giữa mã bị từ chối', () => {
  for (const modify of [
    p=>p.answerKeys[0].answers.pop(),
    p=>p.variants[0].questions[0].points=1,
    p=>p.variants[0].code='a/b',
    p=>p.ynCoefficients[2]=1.4,
    p=>p.variants[0].questions[0].sourceId='',
  ]) {
    const wrong=structuredClone(pkg);
    modify(wrong);
    assert.throws(()=>api.importExamMatrix(wrong),Error);
  }
});

test('Điểm khách quan chỉ lưu điểm từng câu; làm tròn tổng một lần theo đề', () => {
  const mock = structuredClone(pkg);
  mock.rounding='half_up_1dp';
  const [exam] = api.importExamMatrix(mock).variants;
  const graded = api.gradeExam(exam, {mcq:{1:0}, tf:{1:{a:true,b:false,c:false,d:true}}, essay:{1:'KiB'}});
  assert.deepEqual(api.bridgeObjectiveFields(exam,graded), {
    sourceExamId:'EX-1', sourceVariantId:'EX-101', rawObjectivePoints:5.5,
    mcqResults:{1:{pointsEarned:2}},tfResults:{1:{pointsEarned:2}},shortResults:{1:{pointsEarned:1.5}}
  });
  assert.equal(api.roundExamScore(4.945,exam),4.9);
  assert.equal(api.roundExamScore(4.95,exam),5);
  assert.deepEqual(api.bridgeEssayScores(exam,{2:'2.35'},{2:'Bài giải'}),{2:2.35});
  assert.throws(()=>api.bridgeEssayScores(exam,{1:1},{2:'Bài giải'}),/không thuộc/);
  assert.throws(()=>api.bridgeEssayScores(exam,{}, {2:'Bài giải'}),/0–2.5/);
});

test('Học sinh nhập câu trả lời ngắn và tự luận độc lập, theo đúng điểm từng vị trí', () => {
  const [exam] = api.importExamMatrix(pkg).variants;
  const items = api.bridgeExamItems(api.stripAnswers(exam), {mcq:{1:0}, tf:{1:{a:false}}, essay:{1:'KiB'}});
  assert.deepEqual(items.map(q=>[q.type,q.num,q.points,q.isAnswered]),
    [['exam_mcq',1,2,true],['exam_tf',1,4,false],['exam_short',1,1.5,true],['exam_essay',2,2.5,false]]);
});

test('Nạp kho đề để mã mới ở trạng thái tắt, giữ mã có sẵn và chặn nạp lại', async () => {
  const { uploadExamMatrixPackage } = await import('../src/admin/actions/examBankActions.js');
  const bank = new Map([
    ['exam_bank/g9_200',{grade:9, code:'200', exam:{title:'Đề cũ'}}],
    ['exam_public/g9_202',{grade:9, code:'202', exam:{title:'Bản công khai cũ'}}]
  ]);
  const refFor = (collection,id) => ({id,path:collection+'/'+id});
  const snapshot = (ref) => ({id:ref.id, exists:bank.has(ref.path), data:()=>bank.get(ref.path)});
  const db = {
    collection(name){
      return {doc:id=>refFor(name,id),where:(_,op,grade)=>({get:async()=>({
        docs:[...bank].filter(([key,value])=>key.startsWith(name+'/') && value.grade===grade)
          .map(([key])=>snapshot(refFor(name,key.split('/')[1])))
      })})};
    },
    async runTransaction(run){
      const operations=[];
      const out=await run({get:async ref=>snapshot(ref),set:(ref,value)=>operations.push([ref.path,value])});
      operations.forEach(([path,value])=>bank.set(path,value));
      return out;
    }
  };
  const second = structuredClone(pkg);
  second.variants.push({...structuredClone(pkg.variants[0]),id:'EX-102',code:'102'});
  second.answerKeys.push({...structuredClone(pkg.answerKeys[0]),variantId:'EX-102'});
  assert.deepEqual(await uploadExamMatrixPackage(db,second,'teacher@example.invalid',api),[
    {code:'201',originalCode:'101'}, {code:'203',originalCode:'102'}
  ]);
  assert.equal(bank.get('exam_bank/g9_200').exam.title,'Đề cũ');
  assert.equal(bank.get('exam_bank/g9_201').active,false);
  assert.equal(bank.get('exam_bank/g9_201').exam.mcqQuestions[0].correctAnswer,0);
  assert.equal(bank.get('exam_public/g9_201').exam.mcqQuestions[0].correctAnswer,undefined);
  assert.equal(bank.get('exam_public/g9_201').exam.sourceQuestions,undefined);
  await assert.rejects(uploadExamMatrixPackage(db,second,'teacher@example.invalid',api),/đã có trong kho/);
});
