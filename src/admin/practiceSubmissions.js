export const FINAL_PERIOD_CUTOFF = '2026-12-05';

export function getPracticeAttemptKey(row) {
  const direct = String(row?.id || row?._queueId || '').trim();
  if (direct) return direct;
  const studentId = String(row?.studentId || row?.studentCode || '').trim();
  const submittedAt = String(row?.submittedAt || '').trim();
  if (studentId && submittedAt) {
    return `${Number(row?.grade) || ''}|${String(row?.studentClass || '').trim()}|${studentId}|${submittedAt}`;
  }
  return '';
}

export function getRecordPeriod(row) {
  if (row?.examPeriod === 'final') return 'final';
  if (row?.examPeriod === 'midterm') return 'midterm';
  return String(row?.submittedAt || '') >= FINAL_PERIOD_CUTOFF ? 'final' : 'midterm';
}

function sameJsonValue(left, right) {
  if (left === right) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object' || Array.isArray(left) !== Array.isArray(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(key => Object.prototype.hasOwnProperty.call(right, key) && sameJsonValue(left[key], right[key]));
}
function samePracticeAttempt(summary, attempt) {
  if (summary.mode !== 'practice' || attempt.mode !== 'practice') return false;
  const grade = value => (typeof value === 'number' || typeof value === 'string') && [8, 9, 10].includes(Number(value)) ? Number(value) : null;
  const score = row => row.finalScore ?? row.score ?? row.mcqPoints;
  if (grade(summary.grade) === null || grade(summary.grade) !== grade(attempt.grade)) return false;
  for (const field of ['studentClass', 'studentId', 'submittedAt']) {
    if (typeof summary[field] !== 'string' || !summary[field].trim() || summary[field] !== attempt[field]) return false;
  }
  if (!Number.isFinite(score(summary)) || score(summary) !== score(attempt)) return false;
  return !summary.answers || (!!attempt.answers && sameJsonValue(summary.answers, attempt.answers));
}

function attemptBucketKey(row) {
  if (!row || row.mode !== 'practice') return '';
  const g = [8, 9, 10].includes(Number(row.grade)) ? Number(row.grade) : '';
  return `${g}|${String(row.studentClass || '')}|${String(row.studentId || '')}|${String(row.submittedAt || '')}`;
}

export async function hydratePracticeAttemptFromCloud(sub) {
  if (!sub || sub.mode !== 'practice' || sub.practiceSet || !sub.id) return sub;
  if (typeof window === 'undefined' || !window.firebaseDb || typeof window.firebaseDb.collection !== 'function') {
    return sub;
  }
  try {
    const snap = await window.firebaseDb.collection('practice_results').doc(sub.id).get();
    if (snap && snap.exists && typeof snap.data === 'function') {
      return { ...sub, ...snap.data(), id: sub.id };
    }
  } catch {
    /* giữ bản nhẹ trên máy nếu chưa đọc được từ Firestore */
  }
  return sub;
}

// Lịch sử ôn tập là từng lượt; chỉ bỏ bản tổng hợp cũ khi khớp chắc chắn một lượt đã có.
export function submissionRows(submissions = [], practiceSubmissions = [], practiceAttempts = []) {
  const rows = new Map();
  const attemptsByBucket = new Map();
  const key = row => `${row.mode || 'exam'}:${row.id || row._queueId || JSON.stringify([row.grade, row.studentClass, row.studentId, row.submittedAt])}`;
  for (const row of practiceAttempts) {
    if (!row) continue;
    const rowKey = key(row);
    if (!rows.has(rowKey)) rows.set(rowKey, row);
    const bKey = attemptBucketKey(row);
    if (bKey) {
      let bucket = attemptsByBucket.get(bKey);
      if (!bucket) {
        bucket = [];
        attemptsByBucket.set(bKey, bucket);
      }
      bucket.push(row);
    }
  }
  for (const row of [...submissions, ...practiceSubmissions]) {
    if (!row) continue;
    const bKey = attemptBucketKey(row);
    const bucket = bKey ? attemptsByBucket.get(bKey) : null;
    if (bucket && bucket.some(attempt => samePracticeAttempt(row, attempt))) continue;
    const rowKey = key(row);
    if (!rows.has(rowKey)) rows.set(rowKey, row);
  }
  return [...rows.values()];
}
