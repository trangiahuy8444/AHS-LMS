// Bộ luyện bổ sung do giáo viên phát hành bằng mã riêng. Điểm chỉ dùng để tự đối chiếu.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AsianSchoolPracticePackage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const coefficient = [0, 0.1, 0.25, 0.5, 1];
  const round = value => Math.round((value + Number.EPSILON) * 100) / 100;
  const cleanAnswer = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi');
  const isText = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
  const normalizeDeckCode = value => {
    const code = String(value || '').trim().toLowerCase();
    return /^[a-f0-9]{32}$/.test(code) ? code : null;
  };
  const newDeckCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('');

  function convertPracticePackage(input) {
    if (input?.format !== 'exammatrix-ahs-practice' || input?.version !== 1) throw new Error('Chọn tệp bộ câu luyện ExamMatrix phiên bản 1.');
    if (![8, 9, 10].includes(input.grade) || !isText(input.title, 250) || !isText(input.subject, 250)) {
      throw new Error('Bộ luyện cần tên, môn học và khối 8, 9 hoặc 10.');
    }
    if (!Array.isArray(input.questions) || input.questions.length < 1 || input.questions.length > 60) {
      throw new Error('Mỗi bộ luyện cần từ 1 đến 60 câu.');
    }
    const set = { targeted:true, title:input.title, subject:input.subject, grade:input.grade,
      mcqQuestions:[], tfQuestions:[], shortQuestions:[], essayQuestions:[] };
    const ids = new Set();
    const okId = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,239}$/;
    for (const question of input.questions) {
      const { id, type, text, points, options, correctIndex, truths, acceptedAnswers, rubric } = question || {};
      if (!okId.test(id || '') || typeof id !== 'string' || ids.has(id) || !isText(text, 30000) ||
          typeof points !== 'number' || !Number.isFinite(points) || points <= 0 || points > 10) {
        throw new Error('Mã câu, nội dung hoặc điểm câu luyện không hợp lệ.');
      }
      ids.add(id);
      if (type === 'MC' || type === 'YN') {
        if (!Array.isArray(options) || options.length !== 4 || options.some(value => !isText(value, 20000))) {
          throw new Error(`Câu ${id} cần đủ bốn phương án hoặc nhận định.`);
        }
      }
      const stem = { id, question:text, points };
      if (type === 'MC') {
        if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) throw new Error(`Câu ${id} thiếu đáp án trắc nghiệm hợp lệ.`);
        set.mcqQuestions.push({ ...stem, num:set.mcqQuestions.length + 1, options:[...options], correctAnswer:correctIndex });
      } else if (type === 'YN') {
        if (!Array.isArray(truths) || truths.length !== 4 || truths.some(value => typeof value !== 'boolean')) {
          throw new Error(`Câu ${id} cần đáp án cho bốn ý Đúng/Sai.`);
        }
        set.tfQuestions.push({ ...stem, num:set.tfQuestions.length + 1, context:text,
          subQuestions:options.map((value, i) => ({ letter:'abcd'[i], text:value, correctAnswer:truths[i] })) });
      } else if (type === 'SHORT') {
        if (!Array.isArray(acceptedAnswers) || acceptedAnswers.length < 1 || acceptedAnswers.length > 20 ||
            acceptedAnswers.some(value => !isText(value, 500))) throw new Error(`Câu ${id} thiếu đáp án trả lời ngắn hợp lệ.`);
        set.shortQuestions.push({ ...stem, num:set.shortQuestions.length + set.essayQuestions.length + 1, acceptedAnswers:[...acceptedAnswers] });
      } else if (type === 'ES') {
        if (!Array.isArray(rubric) || rubric.length < 1 || rubric.length > 50 ||
            rubric.some(item => !isText(item?.criterion, 4000) || !Number.isFinite(item.points) || item.points < 0 || item.points > 10)) {
          throw new Error(`Câu ${id} cần hướng dẫn tự đối chiếu hợp lệ.`);
        }
        set.essayQuestions.push({ ...stem, num:set.shortQuestions.length + set.essayQuestions.length + 1,
          rubric:rubric.map(item => `${item.criterion} (${item.points} điểm tham khảo)`).join('\n') });
      } else {
        throw new Error(`Dạng câu của ${id} chưa được hỗ trợ.`);
      }
    }
    if (new TextEncoder().encode(JSON.stringify(set)).length > 700000) throw new Error('Bộ luyện quá lớn để đăng lên AHS-LMS.');
    return set;
  }

  function practiceItems(set, answers = {}) {
    const groups = [
      [set.mcqQuestions, 'mcq', 'Trắc nghiệm nhiều lựa chọn', answers.mcq],
      [set.tfQuestions, 'tf', 'Đúng / Sai', answers.tf],
      [set.shortQuestions, 'practice_short', 'Trả lời ngắn', answers.essay],
      [set.essayQuestions, 'essay', 'Tự luận', answers.essay]
    ];
    const roman = ['I','II','III','IV'];
    return groups.filter(([items]) => items.length).flatMap(([items,type,title,values], part) => items.map((q, i) => {
      const value = values?.[type === 'mcq' ? q.id : q.num];
      const partialCount = type === 'tf' ? q.subQuestions.filter(sub => typeof value?.[sub.letter] === 'boolean').length : 0;
      const totalSubs = type === 'tf' ? q.subQuestions.length : 0;
      const isAnswered = type === 'tf' ? partialCount === totalSubs : type === 'mcq' ? Number.isInteger(value) : !!cleanAnswer(value);
      return { id:q.id, type, section:`Phần ${roman[part]}. ${title}`, label:`Câu ${i + 1}`,
        num:q.num, points:type === 'essay' ? null : q.points, data:q, isAnswered, partialCount, totalSubs };
    }));
  }

  function gradePractice(set, answers) {
    const items = practiceItems(set, answers).map(item => {
      const q = item.data;
      const base = { id:item.id, label:item.label, text:q.question, points:item.points };
      if (item.type === 'mcq') {
        const choice = answers.mcq?.[q.id];
        return { ...base, kind:'MC', answer:q.options[choice] || '', expected:q.options[q.correctAnswer],
          earned:choice === q.correctAnswer ? q.points : 0 };
      }
      if (item.type === 'tf') {
        const values = answers.tf?.[q.num] || {};
        const statements = q.subQuestions.map(sub => ({ ...sub, answer:values[sub.letter] ?? null }));
        const correct = statements.filter(sub => sub.answer === sub.correctAnswer).length;
        return { ...base, kind:'YN', statements, earned:q.points * coefficient[correct] };
      }
      const answer = answers.essay?.[q.num] || '';
      if (item.type === 'practice_short') {
        const clean = cleanAnswer(answer);
        return { ...base, kind:'SHORT', answer, expected:q.acceptedAnswers.join(' / '),
          earned:clean && q.acceptedAnswers.some(value => cleanAnswer(value) === clean) ? q.points : 0 };
      }
      return { ...base, kind:'ES', answer, expected:q.rubric, earned:null };
    });
    return { mode:'practice', targetedPractice:true, title:set.title, items,
      score:round(items.reduce((sum, row) => sum + (row.earned ?? 0), 0)),
      maxScore:round(items.reduce((sum, row) => sum + (row.points ?? 0), 0)) };
  }

  return { normalizeDeckCode, newDeckCode, convertPracticePackage, practiceItems, gradePractice };
});
