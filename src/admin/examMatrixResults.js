// Dữ liệu xuất sang ExamMatrix chỉ giữ mã LMS và kết quả từng câu.
const ITEM_SCORES = { MC: 'mcqResults', YN: 'tfResults', SHORT: 'shortResults' };
const ID = /^[A-Za-z0-9_.:-]{1,160}$/;
const MAX_TOLERANCE = 1e-8;

export function listBridgeExams(bank) {
  const groups = new Map();
  for (const [grade, exams] of Object.entries(bank || {})) {
    for (const [code, exam] of Object.entries(exams || {})) {
      const { sourceExamId, sourceVariantId, sourceExamTitle, sourceQuestions } = exam || {};
      if (!ID.test(sourceExamId || '') || !ID.test(sourceVariantId || '') ||
          !Array.isArray(sourceQuestions) || !sourceQuestions.length) continue;
      const group = groups.get(sourceExamId) || {
        id: sourceExamId, title: sourceExamTitle || exam.title || sourceExamId, grade: Number(grade), variantsByCode: new Map()
      };
      if (group.grade !== Number(grade)) continue;
      group.variantsByCode.set(code, { id: sourceVariantId, questions: sourceQuestions });
      groups.set(sourceExamId, group);
    }
  }
  return [...groups.values()].sort((a, b) => a.grade - b.grade || a.title.localeCompare(b.title, 'vi'));
}

function resultItem(question, submission) {
  const { id, sourceId, type, num, points } = question;
  const raw = type === 'ES'
    ? submission.essayScores?.[num]
    : submission[ITEM_SCORES[type]]?.[num]?.pointsEarned;
  const earnedPoints = typeof raw === 'string' && raw.trim() ? Number(raw) : raw;
  if (!ID.test(id || '') || !ID.test(sourceId || '') ||
      !Number.isFinite(earnedPoints) || !Number.isFinite(points) || points <= 0 ||
      earnedPoints < 0 || earnedPoints - points > MAX_TOLERANCE) return null;
  return { questionId: id, sourceId, earnedPoints, correct: Math.abs(earnedPoints - points) <= MAX_TOLERANCE };
}

export function createBridgeResults(exam, submissions, studentClass = 'all', { includeAnalysis = false } = {}) {
  const rows = new Map();
  const classesByStudent = new Map();
  let skipped = 0;
  for (const sub of submissions) {
    if (sub.mode !== 'exam' || Number(sub.grade) !== exam.grade) continue;
    const inClass = studentClass === 'all' || sub.studentClass === studentClass;
    const variant = exam.variantsByCode.get(String(sub.examCode));
    if (!variant) continue;
    const studentId = String(sub.studentId ?? '').trim();
    if (sub.sourceExamId !== exam.id || sub.sourceVariantId !== variant.id ||
        !/^\d{1,30}$/.test(studentId) || !sub.studentClass || !sub.autoGradedAt ||
        (variant.questions.some(q => q.type === 'ES') && sub.isGraded !== true)) {
      if (inClass) skipped++;
      continue;
    }
    const items = variant.questions.map(q => resultItem(q, sub));
    if (items.some(item => item === null)) {
      if (inClass) skipped++;
      continue;
    }
    const classes = classesByStudent.get(studentId) || new Set();
    classes.add(sub.studentClass);
    classesByStudent.set(studentId, classes);
    if (!inClass) continue;
    const previous = rows.get(studentId);
    const attempt = Number(sub.attemptNumber) || 0;
    if (!previous || attempt > previous.attempt) {
      rows.set(studentId, { attempt, variant, choices: sub.answers?.mcq, row: { studentId, variantId: variant.id, items } });
    }
  }
  if ([...rows.keys()].some(studentId => classesByStudent.get(studentId).size > 1)) {
    throw new Error('Có mã LMS trùng ở nhiều lớp của cùng một đề. Hãy đối soát mã LMS trong AHS-LMS trước khi xuất.');
  }
  const results = [...rows.values()].map(entry => entry.row).sort((a, b) => a.studentId.localeCompare(b.studentId));
  const scopedClass = includeAnalysis && /^[0-9]{1,2}\/[0-9]{1,3}$/.test(studentClass) ? studentClass.replace('/','-') : '';
  const sessionId = scopedClass ? exam.id + ':class:' + scopedClass : exam.id;
  if (sessionId.length > 160) throw new Error('Mã ca theo lớp vượt giới hạn của ExamMatrix.');
  const payload = { format: 'ahs-exammatrix-results', version: 1, examId: exam.id, sessionId, results };
  if (includeAnalysis) {
    const groups = new Map();
    for (const entry of rows.values()) {
      if (!groups.has(entry.variant.id)) groups.set(entry.variant.id, []);
      groups.get(entry.variant.id).push(entry);
    }
    payload.optionTotals = [...groups.entries()].flatMap(([variantId, entries]) => {
      if (entries.length < 5 || entries.some(entry => !entry.choices || typeof entry.choices !== 'object')) return [];
      const questions = entries[0].variant.questions.filter(q => q.type === 'MC').map(q => {
        const counts = [0,0,0,0];
        let blank = 0;
        for (const entry of entries) {
          const choice = entry.choices[q.num];
          if (Number.isInteger(choice) && choice >= 0 && choice <= 3) counts[choice]++;
          else blank++;
        }
        return { questionId:q.id, counts, blank };
      });
      return questions.length ? [{ variantId, questions }] : [];
    });
  }
  return { payload, skipped };
}
