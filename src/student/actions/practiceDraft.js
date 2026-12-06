import { answersOnly } from './examDraft.js';

const RECLAIMABLE_CACHE_KEYS = [
  'asian_school_audit_log_v1',
  'asian_school_live_sessions_v1',
  'asian_school_proctor_commands_v1',
  'asian_school_practice_queue_ledger_v1',
  'asian_school_drive_sync_log_v1',
  'asian_school_practice_attempt_details_v1',
  'asian_school_practice_submissions_v1',
  'asian_school_submissions_v1'
];

function isProtectedKey(candidate, targetKey) {
  return !candidate
    || candidate === targetKey
    || candidate === 'asian_school_practice_pending_v1'
    || candidate === 'asian_school_exam_config_v1'
    || candidate.startsWith('ahs_exam_draft_v1:')
    || candidate.startsWith('ahs_exam_recovery_v1:');
}

function setWithReclaim(store, key, value) {
  try {
    store.setItem(key, value);
    return true;
  } catch {
    if (typeof store.removeItem !== 'function') return false;
    for (const evictKey of RECLAIMABLE_CACHE_KEYS) {
      if (isProtectedKey(evictKey, key)) continue;
      try {
        if (typeof store.getItem === 'function' && store.getItem(evictKey) == null) continue;
        store.removeItem(evictKey);
      } catch {
        continue;
      }
      try {
        store.setItem(key, value);
        return true;
      } catch { /* thử giải phóng thêm khóa cache tiếp theo */ }
    }
    if (typeof store.length === 'number' && typeof store.key === 'function') {
      const oldDraftKeys = [];
      try {
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (k && k.startsWith('ahs_practice_draft_v1:') && !isProtectedKey(k, key)) {
            oldDraftKeys.push(k);
          }
        }
      } catch { /* bỏ qua lỗi duyệt khóa */ }
      for (const oldKey of oldDraftKeys) {
        try { store.removeItem(oldKey); } catch { continue; }
        try {
          store.setItem(key, value);
          return true;
        } catch { /* thử giải phóng thêm bản nháp cũ */ }
      }
    }
    return false;
  }
}

function keyFor({grade,studentClass,studentId}) {
  return [8,9,10].includes(grade)&&studentClass&&studentId ? 'ahs_practice_draft_v1:'+JSON.stringify([grade,studentClass,String(studentId)]) : null;
}
export function readPracticeDraft(identity,storage) {
  try {
    const key=keyFor(identity),draft=key?JSON.parse((storage||localStorage).getItem(key)||'null'):null;
    if(!draft||draft.version!==1||!Number.isFinite(draft.startedAtMs)||!draft.practiceSet)return null;
    if(!['mcqQuestions','tfQuestions','essayQuestions'].every(name=>Array.isArray(draft.practiceSet[name])))return null;
    return {...draft,answers:answersOnly(draft.answers)};
  } catch {return null;}
}
export function savePracticeDraft(identity,draft,storage) {
  try {
    const key=keyFor(identity);if(!key)return false;
    const set=draft.practiceSet||{};
    const payload=JSON.stringify({version:1,startedAtMs:draft.startedAtMs,durationMinutes:draft.durationMinutes||0,
      activeQuestionIdx:draft.activeQuestionIdx||0,violations:draft.violations||0,answers:answersOnly(draft.answers),
      practiceSet:{mcqQuestions:set.mcqQuestions||[],tfQuestions:set.tfQuestions||[],essayQuestions:set.essayQuestions||[]}});
    return setWithReclaim(storage||localStorage,key,payload);
  } catch {return false;}
}
export function clearPracticeDraft(identity,storage) {try{const key=keyFor(identity);if(key)(storage||localStorage).removeItem(key);}catch{/* không cản nộp */}}
