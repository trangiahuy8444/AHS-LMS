const assert = require('node:assert/strict');
const { test } = require('node:test');

const questions = [
  { id: 'question-a', sourceId: 'BANK-A', type: 'MC', num: 1, points: 2 },
  { id: 'question-b', sourceId: 'BANK-B', type: 'YN', num: 2, points: 3 },
  { id: 'question-c', sourceId: 'BANK-C', type: 'SHORT', num: 1, points: 1 },
  { id: 'question-d', sourceId: 'BANK-D', type: 'ES', num: 1, points: 4 }
];
const bank = { 9: { 201: {
  sourceExamId: 'EXAM-01', sourceVariantId: 'VARIANT-01', sourceExamTitle: 'Đề tổng hợp', sourceQuestions: questions
} } };
const graded = (patch = {}) => ({
  mode: 'exam', grade: 9, examCode: '201', studentId: '009001', studentClass: '9/98', attemptNumber: 1,
  sourceExamId: 'EXAM-01', sourceVariantId: 'VARIANT-01', autoGradedAt: '2026-11-30T03:01:00Z', isGraded: true,
  mcqResults: { 1: { pointsEarned: 2, correctAnswer: 0, userChoice: 0 } },
  tfResults: { 2: { pointsEarned: 1.5 } }, shortResults: { 1: { pointsEarned: 1 } }, essayScores: { 1: 3.5 },
  fullName: 'Dữ liệu minh họa', email: 'sample@example.invalid', answers: { private: true }, ...patch
});

test('Xuất tối thiểu theo phiên bản, điểm từng câu và lượt đã chấm mới nhất', async () => {
  const { listBridgeExams, createBridgeResults } = await import('../src/admin/examMatrixResults.js');
  const [exam] = listBridgeExams(bank);
  const { payload, skipped } = createBridgeResults(exam, [
    graded(),
    graded({ attemptNumber: 2, essayScores: { 1: 4 } }),
    graded({ studentId: '009002', isGraded: false }),
    graded({ studentId: '009003', sourceVariantId: 'WRONG' }),
    graded({ studentId: '009004', studentClass: '9/97' }),
    graded({ studentId: '009005', mode: 'practice' })
  ], '9/98');
  assert.equal(skipped, 2);
  assert.deepEqual(payload, {
    format: 'ahs-exammatrix-results', version: 1, examId: 'EXAM-01', sessionId: 'EXAM-01', results: [
      { studentId: '009001', variantId: 'VARIANT-01', items: questions.map(({ id, sourceId }, i) => ({
        questionId: id, sourceId, earnedPoints: [2, 1.5, 1, 4][i], correct: i !== 1
      })) }
    ]
  });
});

test('Chặn mã LMS trùng ở nhiều lớp, điểm ngoài thang và bài chưa có dữ liệu chấm từng câu', async () => {
  const { listBridgeExams, createBridgeResults } = await import('../src/admin/examMatrixResults.js');
  const [exam] = listBridgeExams(bank);
  assert.throws(() => createBridgeResults(exam, [graded(), graded({ studentClass: '9/97' })]), /trùng ở nhiều lớp/);
  assert.throws(() => createBridgeResults(exam, [graded(), graded({ studentClass: '9/97' })], '9/98'), /trùng ở nhiều lớp/);
  const { payload, skipped } = createBridgeResults(exam, [
    graded({ mcqResults: { 1: { pointsEarned: 20 } } }),
    graded({ studentId: '009002', essayScores: {} })
  ]);
  assert.deepEqual(payload.results, []);
  assert.equal(skipped, 2);
});

test('Tệp lớp có thống kê phương án tổng hợp và không mang lựa chọn cá nhân', async () => {
  const { listBridgeExams, createBridgeResults } = await import('../src/admin/examMatrixResults.js');
  const [exam] = listBridgeExams(bank);
  const { payload } = createBridgeResults(exam, [
    graded({answers:{mcq:{1:0}}}),
    graded({studentId:'009002',answers:{mcq:{1:2}},mcqResults:{1:{pointsEarned:0}}}),
    ...['009003','009004','009005'].map(studentId=>graded({studentId,answers:{mcq:{1:0}}})),
    graded({studentId:'009006',studentClass:'9/97',answers:{mcq:{1:3}}})
  ], '9/98', {includeAnalysis:true});
  assert.equal(payload.sessionId,'EXAM-01:class:9-98');
  assert.deepEqual(payload.optionTotals,[{variantId:'VARIANT-01',questions:[{questionId:'question-a',counts:[4,0,1,0],blank:0}]}]);
  assert.ok(!JSON.stringify(payload.results).includes('choices'));
  assert.ok(!JSON.stringify(payload.results).includes('studentClass'));
});
