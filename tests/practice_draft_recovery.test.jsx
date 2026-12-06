import {expect,it} from 'vitest';
import {savePracticeDraft,readPracticeDraft,clearPracticeDraft} from '../src/student/actions/practiceDraft.js';
it('restores the exact practice set, answers, position and start time after restarting the browser',()=>{
 const values=new Map(),storage={getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
 const identity={grade:9,studentClass:'9/21',studentId:'999999'};
 const draft={startedAtMs:1700000000000,durationMinutes:30,activeQuestionIdx:4,practiceSet:{mcqQuestions:[{id:7,options:['A','B'],correctAnswer:1}],tfQuestions:[],essayQuestions:[]},answers:{mcq:{7:1},tf:{},essay:{1:'Bài tự luận giả'}}};
 expect(savePracticeDraft(identity,draft,storage)).toBe(true);
 expect(readPracticeDraft(identity,storage)).toMatchObject(draft);
 expect(readPracticeDraft({...identity,studentId:'888888'},storage)).toBeNull();
 clearPracticeDraft(identity,storage);expect(readPracticeDraft(identity,storage)).toBeNull();
});

it('tự động giải phóng cache cũ khi localStorage đầy quota và giữ nguyên hàng chờ nộp + nháp thi chính thức', () => {
  const values = new Map([
    ['asian_school_practice_attempt_details_v1', 'LARGE_CACHE'],
    ['asian_school_practice_pending_v1', '[{"id":"p1"}]'],
    ['ahs_exam_draft_v1:999', '{"version":1}']
  ]);
  const storage = {
    getItem: key => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => {
      if (key.startsWith('ahs_practice_draft_v1:') && values.has('asian_school_practice_attempt_details_v1')) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      values.set(key, String(value));
    },
    removeItem: key => values.delete(key),
    get length() { return values.size; },
    key: idx => Array.from(values.keys())[idx] ?? null
  };
  const identity = { grade: 8, studentClass: '8/19', studentId: '888888' };
  const draft = { startedAtMs: 1700000000000, durationMinutes: 30, activeQuestionIdx: 0, practiceSet: { mcqQuestions: [], tfQuestions: [], essayQuestions: [] }, answers: { mcq: {}, tf: {}, essay: {} } };
  expect(savePracticeDraft(identity, draft, storage)).toBe(true);
  expect(values.has('asian_school_practice_attempt_details_v1')).toBe(false);
  expect(values.has('asian_school_practice_pending_v1')).toBe(true);
  expect(values.has('ahs_exam_draft_v1:999')).toBe(true);
});
