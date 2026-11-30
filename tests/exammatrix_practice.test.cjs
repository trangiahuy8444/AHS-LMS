const { test } = require('node:test');
const assert = require('node:assert/strict');
const p = require('../src/core/practice-package.js');

const fixture = {
  format:'exammatrix-ahs-practice',version:1,title:'Luyện dữ liệu',subject:'Tin học',grade:8,
  questions:[
    {id:'A', type:'MC', text:'Chọn kết quả.',options:['1','2','3','4'],correctIndex:1,points:2},
    {id:'B', type:'YN', text:'Xét các phát biểu.',options:['Một','Hai','Ba','Bốn'],truths:[true,false,true,false],points:2.5},
    {id:'C', type:'SHORT', text:'Ghi đơn vị.',acceptedAnswers:['KiB'],points:1.25},
    {id:'D', type:'ES', text:'Giải thích.',rubric:[{criterion:'Lý do rõ',points:2}],points:2}
  ]
};

test('Bộ luyện ExamMatrix giữ điểm khách quan và bỏ tự luận khỏi thang điểm',()=>{
  const set=p.convertPracticePackage(fixture);
  const answers={mcq:{A:1},tf:{1:{a:true,c:true}},essay:{1:' KiB ',2:'Có giải thích'}};
  const result=p.gradePractice(set,answers);
  assert.equal(result.score,3.88);
  assert.equal(result.maxScore,5.75);
  assert.deepEqual(result.items.map(q=>[q.kind,q.earned]),[['MC',2],['YN',0.625],['SHORT',1.25],['ES',null]]);
  assert.equal(set.essayQuestions[0].num,2);
  assert.equal(set.mcqQuestions[0].correctAnswer,1);
  assert.equal(p.practiceItems(set,answers).filter(x=>x.isAnswered).length,3);
});

test('Bộ luyện chỉ chấp nhận đúng định dạng, dạng câu và số liệu giới hạn',()=>{
  for(const edit of [
    v=>v.format='exammatrix-ahs-exam',v=>v.grade=7,v=>v.questions[0].points=-1,v=>v.questions[1].truths[1]='sai',
    v=>v.questions[0].id='__proto__',v=>v.questions[1].id='A',v=>v.questions[2].acceptedAnswers=['  '],v=>delete v.questions[0].correctIndex
  ]) {
    const wrong=structuredClone(fixture); edit(wrong); assert.throws(()=>p.convertPracticePackage(wrong));
  }
});

test('Mã chia sẻ là 128 bit ngẫu nhiên, đủ dài để dùng liên kết riêng',()=>{
  assert.match(p.newDeckCode(),/^[a-f0-9]{32}$/);
  assert.equal(p.normalizeDeckCode(' AC1 '),null);
  assert.equal(p.normalizeDeckCode('A'.repeat(32)), 'a'.repeat(32));
});

test('Nộp bộ luyện có mã: tính điểm trong trình duyệt và không ghi lượt hoặc điểm chính thức', async () => {
  const { createPracticeSubmitActions } = await import('../src/student/actions/practiceSubmitActions.js');
  const before = global.window;
  global.window = {
    AsianSchoolPracticePackage:p,
    AsianSchoolStorage:new Proxy({}, {
      get(){ assert.fail('Không gọi kho điểm hoặc ghi bản theo dõi khi nộp bộ luyện có mã.'); }
    })
  };
  try {
    let status = '';
    let result;
    const { handleSubmitPractice } = createPracticeSubmitActions({
      practiceSet:p.convertPracticePackage(fixture), practiceAnswers:{mcq:{A:1},tf:{},essay:{}},
      config:{},setShowSubmitModal(){},setScoreResult:value=>{result=value;},setExamState:value=>{status=value;}
    });
    handleSubmitPractice();
    assert.equal(status,'submitted');
    assert.equal(result.targetedPractice,true);
    assert.equal(result.score,2);
  } finally { global.window = before; }
});
