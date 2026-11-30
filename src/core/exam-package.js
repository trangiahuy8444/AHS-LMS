/**
 * exam-package.js
 * Module dùng cho Cổng Quản Trị và bộ kiểm thử:
 *  - stripAnswers: bỏ đáp án, barem trước khi gửi đề cho học sinh
 *  - gradeExam: chấm phần trắc nghiệm (Khối 8, 9) và trắc nghiệm + Đúng/Sai (Khối 10)
 *  - validateExam: kiểm tra cấu trúc mã đề trước khi tải lên exam_bank
 */

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AsianSchoolExamPackage = api;
}(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  const ANSWER_FIELDS = ['correctAnswer', 'answerLetter', 'modelAnswer', 'rubric', 'answerGuide', 'explanation',
    'acceptedAnswers', 'ynCoefficients', 'sourceExamId', 'sourceExamTitle', 'sourceVariantId', 'sourceOriginalCode', 'sourceQuestions', 'sourceRounding'];

  // Hệ số chấm câu Đúng/Sai theo số ý đúng (quy ước tổ, trùng ngan-hang-de-web/domain/scoring.py)
  const TF_COEFFICIENTS = { 0: 0, 1: 0.1, 2: 0.25, 3: 0.5, 4: 1 };

  function round2(x) {
    return Math.round(x * 100) / 100;
  }

  function mcqList(exam) {
    return exam.mcqQuestions || exam.part1_mcq || [];
  }

  function tfList(exam) {
    return exam.part2_tf || [];
  }

  function essayList(exam) {
    return exam.essayQuestions || exam.part3_essay || [];
  }

  function stripItem(item) {
    if (Array.isArray(item)) return item.map(stripItem);
    if (!item || typeof item !== 'object') return item;
    const out = {};
    Object.keys(item).forEach(key => {
      if (ANSWER_FIELDS.indexOf(key) !== -1) return;
      out[key] = stripItem(item[key]);
    });
    return out;
  }

  function stripAnswers(exam) {
    return stripItem(exam);
  }

  function bridgeExamItems(exam, answers = {}) {
    const groups = [
      [exam.mcqQuestions, 'exam_mcq', 'Trắc nghiệm nhiều lựa chọn', answers.mcq],
      [exam.part2_tf, 'exam_tf', 'Đúng / Sai', answers.tf],
      [exam.shortQuestions, 'exam_short', 'Trả lời ngắn', answers.essay],
      [exam.essayQuestions, 'exam_essay', 'Tự luận', answers.essay]
    ];
    const roman = ['I','II','III','IV'];
    return groups.filter(([questions]) => questions?.length).flatMap(([questions, type, name, entries], index) =>
      questions.map(q => {
        const answer = entries?.[q.num];
        const partialCount = type === 'exam_tf' ? q.subQuestions.filter(sub => typeof answer?.[sub.letter] === 'boolean').length : 0;
        const totalSubs = type === 'exam_tf' ? q.subQuestions.length : 0;
        const isAnswered = type === 'exam_tf' ? partialCount === totalSubs :
          (type === 'exam_mcq' ? Number.isInteger(answer) : typeof answer === 'string' && answer.trim() !== '');
        return { id:type + '-' + q.num, type, section:`Phần ${roman[index]}. ${name}`, label:'Câu ' + q.num,
          num:q.num, points:q.points, data:q, isAnswered, partialCount, totalSubs };
      })
    );
  }

  function normalizeShortAnswer(value) {
    return typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi') : '';
  }

  function maxObjectivePoints(exam) {
    const mcq = mcqList(exam).reduce((s, q) => s + (q.points || 0.25), 0);
    const tf = tfList(exam).reduce((s, q) => s + (q.points || 1), 0);
    const short = (exam.shortQuestions || []).reduce((sum, q) => sum + q.points, 0);
    return round2(mcq + tf + short);
  }

  /**
   * answers: { mcq: { [num]: chỉ số phương án }, tf: { [num]: { a: true/false, ... } } }
   * options.tfScoringPolicy: 'coefficient' (mặc định: TF_COEFFICIENTS × điểm câu, giống phần ôn tập) | 'per_statement' (0,25đ mỗi ý)
   */
  function gradeExam(exam, answers, options) {
    const opts = options || {};
    const mcqAnswers = (answers && answers.mcq) || {};
    const tfAnswers = (answers && answers.tf) || {};
    let mcqPoints = 0;
    let correctMcq = 0;
    let tfPoints = 0;
    const mcqResults = {};
    const tfResults = {};

    mcqList(exam).forEach(q => {
      const isCorrect = mcqAnswers[q.num] === q.correctAnswer;
      if (isCorrect) {
        correctMcq++;
        mcqPoints += (q.points || 0.25);
      }
      mcqResults[q.num] = {
        isCorrect,
        userChoice: mcqAnswers[q.num] ?? null,
        correctAnswer: q.correctAnswer,
        answerLetter: q.answerLetter || (Number.isInteger(q.correctAnswer) ? String.fromCharCode(65 + q.correctAnswer) : null),
        pointsEarned: isCorrect ? (q.points || 0.25) : 0
      };
    });

    tfList(exam).forEach(q => {
      const userSub = tfAnswers[q.num] || {};
      const subs = q.subQuestions || [];
      const subResults = {};
      subs.forEach(sub => {
        const isSubCorrect = userSub[sub.letter] === sub.correctAnswer;
        subResults[sub.letter] = {
          isCorrect: isSubCorrect,
          userChoice: userSub[sub.letter] ?? null,
          correctAnswer: sub.correctAnswer
        };
      });
      const correctCount = subs.filter(sub => userSub[sub.letter] === sub.correctAnswer).length;
      let earned = 0;
      if (exam.bridgeExam) {
        earned = q.points * (exam.ynCoefficients?.[correctCount] ?? TF_COEFFICIENTS[correctCount]);
      } else if (opts.tfScoringPolicy === 'per_statement') {
        earned = correctCount * 0.25;
      } else {
        earned = (q.points || 1) * (TF_COEFFICIENTS[correctCount] || 0);
      }
      tfPoints += earned;
      tfResults[q.num] = {
        subResults,
        correctCount,
        pointsEarned: earned
      };
    });

    const shortResults = {};
    let shortPoints = 0;
    for (const q of exam.shortQuestions || []) {
      const candidate = normalizeShortAnswer(answers?.essay?.[q.num]);
      const isCorrect = candidate !== '' && q.acceptedAnswers.some(value => normalizeShortAnswer(value) === candidate);
      const pointsEarned = isCorrect ? q.points : 0;
      shortPoints += pointsEarned;
      shortResults[q.num] = { isCorrect, pointsEarned };
    }
    const maxPoints = maxObjectivePoints(exam);
    const objectivePoints = Math.min(maxPoints, round2(mcqPoints + tfPoints + shortPoints));
    return {
      correctMcq,
      totalMcq: mcqList(exam).length,
      mcqPoints: objectivePoints,
      tfPoints: round2(tfPoints),
      maxMcqPoints: maxPoints,
      mcqResults,
      tfResults,
      ...(exam.bridgeExam ? { shortResults, rawObjectivePoints:mcqPoints + tfPoints + shortPoints } : {})
    };
  }

  function validateExam(exam) {
    const errors = [];
    if (!exam || typeof exam !== 'object') return ['Mã đề không phải đối tượng JSON.'];
    if (!/^\d{3}$/.test(String(exam.code || ''))) errors.push('Thiếu "code" gồm 3 chữ số (ví dụ "101").');
    const mcq = mcqList(exam);
    if (!mcq.length) errors.push('Thiếu danh sách câu trắc nghiệm ("mcqQuestions" hoặc "part1_mcq").');
    mcq.forEach((q, idx) => {
      const label = `Câu trắc nghiệm ${q.num || idx + 1}`;
      if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${label}: phải có đúng 4 phương án.`);
      if (!Number.isInteger(q.correctAnswer) || q.correctAnswer < 0 || q.correctAnswer > 3) errors.push(`${label}: "correctAnswer" phải là 0..3.`);
      if (q.answerLetter && q.answerLetter !== String.fromCharCode(65 + q.correctAnswer)) errors.push(`${label}: "answerLetter" không khớp "correctAnswer".`);
    });
    tfList(exam).forEach((q, idx) => {
      const label = `Câu Đúng/Sai ${q.num || idx + 1}`;
      const subs = q.subQuestions || [];
      if (subs.length !== 4) errors.push(`${label}: phải có đúng 4 ý a, b, c, d.`);
      subs.forEach(sub => {
        if (typeof sub.correctAnswer !== 'boolean') errors.push(`${label} ý ${sub.letter}: "correctAnswer" phải là true/false.`);
      });
    });
    const total = maxObjectivePoints(exam) + essayList(exam).reduce((s, q) => s + (q.points || 0), 0);
    if (exam.totalPoints !== undefined && Math.abs(total - exam.totalPoints) > 0.001) {
      errors.push(`Tổng điểm các câu (${round2(total)}) khác "totalPoints" (${exam.totalPoints}).`);
    }
    return errors;
  }

  function roundExamScore(value, exam) {
    const factor = exam?.sourceRounding === 'half_up_integer' ? 1 : exam?.sourceRounding === 'half_up_1dp' ? 10 : 100;
    const bounded = Math.max(0, Math.min(10, value));
    return Math.round((bounded + Number.EPSILON * Math.max(1, bounded)) * factor) / factor;
  }

  function bridgeEssayScores(exam, values, studentAnswers) {
    const questions = essayList(exam);
    const keys = new Set(questions.map(question => String(question.num)));
    if (Object.keys(values || {}).some(key => !keys.has(key))) throw new Error('Điểm có câu không thuộc phần tự luận của mã đề.');
    return Object.fromEntries(questions.map(question => {
      const value = values?.[question.num];
      const unanswered = typeof studentAnswers?.[question.num] !== 'string' || studentAnswers[question.num].trim() === '';
      const number = value === '' || value == null ? (unanswered ? 0 : NaN) : Number(value);
      if (!Number.isFinite(number) || number < 0 || number > question.points) {
        throw new Error(`Câu ${question.num}: nhập điểm trong khoảng 0–${question.points} theo barem ExamMatrix.`);
      }
      return [question.num, number];
    }));
  }

  function bridgeObjectiveFields(exam, graded) {
    const pointsOnly = items => Object.fromEntries(Object.entries(items).map(([num, outcome]) => [num, { pointsEarned:outcome.pointsEarned }]));
    return {
      sourceExamId:exam.sourceExamId, sourceVariantId:exam.sourceVariantId, rawObjectivePoints:graded.rawObjectivePoints,
      mcqResults:pointsOnly(graded.mcqResults), tfResults:pointsOnly(graded.tfResults), shortResults:pointsOnly(graded.shortResults)
    };
  }

  function importExamMatrix(pkg) {
    function ensure(ok, message) {
      if (!ok) throw new Error(message);
    }
    const isText = (value, limit = 250) => typeof value === 'string' && value.trim() !== '' && value.length <= limit;
    const isId = value => typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,240}$/u.test(value);
    const isPoint = value => Number.isFinite(value) && value > 0 && value <= 10;
    const asList = value => Array.isArray(value) ? value : [];
    ensure(pkg?.format === 'exammatrix-ahs-exam' && pkg?.version === 1, 'Định dạng gói ExamMatrix chưa được hỗ trợ.');
    ensure([8, 9, 10].includes(pkg.grade), 'AHS-LMS hỗ trợ gói ExamMatrix cho Khối 8, 9 và 10.');
    ensure(isId(pkg.examId) && isText(pkg.title) && isText(pkg.subject), 'Thiếu mã hồ sơ, tên đề hoặc môn học.');
    ensure(Number.isInteger(pkg.durationMinutes) && pkg.durationMinutes >= 1 && pkg.durationMinutes <= 240, 'Thời lượng phải là số phút từ 1 đến 240.');
    ensure(pkg.rounding === undefined || ['half_up_integer', 'half_up_1dp'].includes(pkg.rounding), 'Quy tắc làm tròn của đề không hợp lệ.');
    const coefficients = pkg.ynCoefficients ?? Object.values(TF_COEFFICIENTS);
    ensure(Array.isArray(coefficients) && coefficients.length === 5 && coefficients[0] === 0 && coefficients[4] === 1 &&
      coefficients.every((value, i) => Number.isFinite(value) && value >= 0 && value <= 1 && (i === 0 || value >= coefficients[i - 1])),
    'Cần 5 hệ số chấm Đúng/Sai hợp lệ.');
    const variants = asList(pkg.variants);
    const keys = asList(pkg.answerKeys);
    ensure(variants.length >= 1 && variants.length <= 6 && keys.length === variants.length, 'Cần từ 1 đến 6 mã đề có đủ bộ đáp án riêng.');
    const variantIds = new Set();
    const variantCodes = new Set();
    let reference = '';

    const converted = variants.map(variant => {
      const code = variant?.code;
      ensure(isId(variant?.id) && typeof code === 'string' && /^\d{3,6}$/.test(code) &&
        !variantIds.has(variant.id) && !variantCodes.has(code), 'Mỗi mã đề cần ID riêng và mã từ 3 đến 6 chữ số không trùng.');
      variantIds.add(variant.id);
      variantCodes.add(code);
      const questions = asList(variant.questions);
      const matchingKeys = keys.filter(key => key?.variantId === variant.id);
      const answers = asList(matchingKeys[0]?.answers);
      ensure(questions.length > 0 && questions.length <= 150 && matchingKeys.length === 1 &&
        answers.length === questions.length && new Set(answers.map(answer => answer?.questionId)).size === answers.length,
      `Mã ${code} thiếu câu hoặc đáp án tương ứng.`);
      ensure(Math.abs(questions.reduce((total, question) => total + (question?.points || 0), 0) - 10) < 1e-5,
        `Mã ${code} phải có tổng đúng 10 điểm.`);
      const answerById = new Map(answers.map(answer => [answer?.questionId, answer]));
      const questionIds = new Set();
      const exam = {
        code, bridgeExam:true, title:pkg.title, grade:pkg.grade, subject:pkg.subject,
        durationMinutes:pkg.durationMinutes, totalPoints:10, sourceExamId:pkg.examId, sourceExamTitle:pkg.title,
        sourceVariantId:variant.id, sourceOriginalCode:code, sourceQuestions:[],
        ynCoefficients:[...coefficients], mcqQuestions:[], part2_tf:[], shortQuestions:[], essayQuestions:[]
      };
      if (pkg.rounding) exam.sourceRounding = pkg.rounding;
      const counts = { MC:0, YN:0, SHORT:0, ES:0 };
      for (const question of questions) {
        const { id, sourceId, type, text, points, options } = question || {};
        const answer = answerById.get(id);
        ensure(isId(id) && isId(sourceId) && !questionIds.has(id) && answer &&
          Object.prototype.hasOwnProperty.call(counts, type) && isText(text, 30000) && isPoint(points),
        `Mã ${code} có câu hỏi hoặc điểm không hợp lệ.`);
        questionIds.add(id);
        const num = type === 'ES' || type === 'SHORT' ? counts.ES + counts.SHORT + 1 : counts[type] + 1;
        counts[type]++;
        exam.sourceQuestions.push({ id, sourceId, type, num, points });
        const stem = { num, points, question:text };
        if (type === 'MC' || type === 'YN') {
          ensure(Array.isArray(options) && options.length === 4 && options.every(value => isText(value, 20000)), `Mã ${code}, câu ${num}: cần đủ 4 phương án hoặc nhận định.`);
        }
        if (type === 'MC') {
          ensure(Number.isInteger(answer.correctIndex) && answer.correctIndex >= 0 && answer.correctIndex <= 3,
            `Mã ${code}, câu ${num}: đáp án trắc nghiệm không hợp lệ.`);
          exam.mcqQuestions.push({ ...stem, options:[...options], correctAnswer:answer.correctIndex });
        } else if (type === 'YN') {
          ensure(Array.isArray(answer.truths) && answer.truths.length === 4 && answer.truths.every(value => typeof value === 'boolean'),
            `Mã ${code}, câu ${num}: cần đủ 4 đáp án Đúng/Sai.`);
          exam.part2_tf.push({ ...stem, context:text, subQuestions:options.map((value, i) => ({
            letter:'abcd'[i], text:value, correctAnswer:answer.truths[i]
          })) });
        } else if (type === 'SHORT') {
          const values = asList(answer.acceptedAnswers);
          ensure(values.length > 0 && values.length <= 20 && values.every(value => isText(value, 500)),
            `Mã ${code}, câu ${num}: thiếu đáp án trả lời ngắn.`);
          exam.shortQuestions.push({ ...stem, acceptedAnswers:[...values] });
        } else {
          const rubric = asList(answer.rubric);
          ensure(rubric.length > 0 && rubric.length <= 50 && rubric.every(row => isText(row?.criterion, 4000) && isPoint(row?.points)) &&
            Math.abs(rubric.reduce((sum, row) => sum + row.points, 0) - points) < 1e-5,
          `Mã ${code}, câu ${num}: tổng điểm barem phải bằng điểm câu tự luận.`);
          exam.essayQuestions.push({ ...stem, rubric:rubric.map(row => `${row.criterion} (${row.points} điểm)`).join('\n') });
        }
      }

      // Các mã dùng chung ngân hàng câu, dạng và thang điểm dù thứ tự hiển thị khác nhau.
      const inventory = exam.sourceQuestions.map(question => JSON.stringify([question.sourceId, question.type, question.points])).sort().join('\n');
      ensure(!reference || reference === inventory, 'Các mã trong cùng gói phải giữ nguyên mã câu nguồn, dạng và thang điểm.');
      reference = inventory;
      ensure(new TextEncoder().encode(JSON.stringify(exam)).length < 750000, `Mã ${code} vượt giới hạn dung lượng của kho đề.`);
      return exam;
    });
    return { grade:pkg.grade, variants:converted };
  }

  return { TF_COEFFICIENTS, stripAnswers, gradeExam, validateExam, maxObjectivePoints, importExamMatrix, roundExamScore, bridgeObjectiveFields, bridgeExamItems, bridgeEssayScores };
}));
