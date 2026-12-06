// @vitest-environment jsdom
// Ôn tập đề cương: 3 câu tự luận KHÔNG tính điểm và không bắt buộc làm (mọi khối).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createPracticeSubmitActions } from '../src/student/actions/practiceSubmitActions.js';

const mcq = Array.from({ length: 28 }, (_, i) => ({ id: i + 1, correctAnswer: 0 }));
const essays = [{ num: 1 }, { num: 2 }, { num: 3 }];
const tf = [1, 2, 3].map(num => ({ num, subQuestions: ['a', 'b', 'c', 'd'].map(letter => ({ letter, correctAnswer: true })) }));

beforeEach(() => {
  window.AsianSchoolAntiCheat = { setSubmitting: vi.fn(), stop: vi.fn(), exitFullscreen: vi.fn() };
  window.AsianSchoolTimer = { stop: vi.fn() };
  window.AsianSchoolStorage = { saveSubmission: vi.fn(d => ({ ...d, attemptNumber: 1 })), updateLiveSession: vi.fn() };
});

function run(grade, answers, config = {}) {
  let result = null;
  const dialogs = [];
  const s = {
    grade, mode: 'practice', sessionId: 's', fullName: 'A', studentClass: grade + '/1', studentId: 'HS1',
    setExamState: () => {}, setShowSubmitModal: () => {}, practiceAnswers: answers, totalViolations: 0,
    setScoreResult: r => { result = r; }, showDialog: (...a) => dialogs.push(a), examStartTime: Date.now(),
    config, practiceQuestions: grade === 10 ? mcq.slice(0, 19) : mcq, practiceTfQuestions: grade === 10 ? tf : [], practiceEssayQuestions: essays
  };
  createPracticeSubmitActions(s).handleSubmitPractice();
  return { result, dialogs };
}

const allRight = { mcq: Object.fromEntries(mcq.map(q => [q.id, 0])), tf: {}, essay: {} };

describe('Điểm ôn tập quy đổi thang 10 không tính tự luận', () => {
  for (const grade of [8, 9]) {
    it(`Khối ${grade}: đúng hết 28 câu TN = 10 điểm (thang điểm 10), đúng 14 câu = 5 điểm, viết tự luận không đổi điểm`, () => {
      const noEssay = run(grade, allRight).result;
      const withEssay = run(grade, { ...allRight, essay: { 1: 'bài làm', 2: 'bài làm', 3: 'bài làm' } }).result;
      expect(noEssay.score).toBe(10);
      expect(noEssay.mcqPoints).toBe(7);
      expect(noEssay.maxScore).toBe(10);
      expect(withEssay.score).toBe(noEssay.score);

      const halfRight = { mcq: Object.fromEntries(mcq.slice(0, 14).map(q => [q.id, 0])), tf: {}, essay: {} };
      const halfRes = run(grade, halfRight).result;
      expect(halfRes.score).toBe(5);
      expect(halfRes.mcqPoints).toBe(3.5);
    });
  }

  it('Khối 10: đúng hết 19 câu TN + 3 câu Đ/S = 10 điểm (thang điểm 10), tự luận không đổi điểm', () => {
    const tfAll = Object.fromEntries(tf.map(q => [q.num, { a: true, b: true, c: true, d: true }]));
    const mcq19 = mcq.slice(0, 19);
    const ans = { mcq: Object.fromEntries(mcq19.map(q => [q.id, 0])), tf: tfAll, essay: {} };
    const r1 = run(10, ans).result;
    const r2 = run(10, { ...ans, essay: { 1: 'x', 2: 'y', 3: 'z' } }).result;
    expect(r1.score).toBe(10);
    expect(r1.mcqPoints).toBe(4.75);
    expect(r1.tfPoints).toBe(3);
    expect(r1.maxScore).toBe(10);
    expect(r2.score).toBe(r1.score);
  });

  it('Bật "bắt buộc làm hết câu": thiếu tự luận vẫn nộp được', () => {
    const { result, dialogs } = run(8, allRight, { requireAllQuestionsAnswered: true });
    expect(dialogs.filter(d => /Chưa Hoàn Thành/.test(d[0]))).toHaveLength(0);
    expect(result).not.toBeNull();
  });

  it('Bật "bắt buộc làm hết câu": thiếu trắc nghiệm thì vẫn chặn', () => {
    const { result, dialogs } = run(8, { mcq: {}, tf: {}, essay: {} }, { requireAllQuestionsAnswered: true });
    expect(dialogs.some(d => /Chưa Hoàn Thành/.test(d[0]))).toBe(true);
    expect(result).toBeNull();
  });
});

it('nộp ôn tập keeps exact shuffled question/options with answers in full saved attempt', () => {
  run(8, allRight);
  const saved = window.AsianSchoolStorage.saveSubmission.mock.calls[0][0];
  expect(saved.practiceSet.mcqQuestions).toEqual(mcq);
  expect(saved.practiceSet.essayQuestions).toEqual(essays);
  expect(saved.startedAtMs).toBeGreaterThan(0);
});
it('failed local preservation keeps draft and does not show submitted state', () => {
  const setExamState = vi.fn(), showDialog = vi.fn();
  window.AsianSchoolStorage.saveSubmission = () => { throw new Error('QuotaExceededError'); };
  const s = {grade:8,mode:'practice',sessionId:'fake',fullName:'Fixture',studentClass:'8/19',studentId:'999999',setExamState,setShowSubmitModal:vi.fn(),practiceAnswers:allRight,totalViolations:0,setScoreResult:vi.fn(),showDialog,examStartTime:Date.now(),config:{},practiceQuestions:mcq,practiceTfQuestions:[],practiceEssayQuestions:essays};
  expect(() => createPracticeSubmitActions(s).handleSubmitPractice()).not.toThrow();
  expect(setExamState).not.toHaveBeenCalled();
  expect(showDialog).toHaveBeenCalled();
});
