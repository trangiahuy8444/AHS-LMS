// Chỉ thay nội dung hiển thị; giữ nguyên số câu, thứ tự phương án, đáp án và khóa chấm.
export function hasEnglishQuestion(question) {
  const en = question?.translations?.en;
  if (!en || typeof en !== 'object') return false;
  for (const key of ['question','context','text']) if (typeof question[key] === 'string' && typeof en[key] !== 'string') return false;
  if (question.options && (!Array.isArray(en.options) || en.options.length !== question.options.length || en.options.some(text => typeof text !== 'string'))) return false;
  for (const key of ['subQuestions','subItems']) {
    if (question[key]?.length && (!Array.isArray(en[key]) || question[key].some(item => !en[key].some(translated => translated.letter === item.letter && typeof translated.text === 'string')))) return false;
  }
  return true;
}
export function questionForLanguage(question, language) {
  if (language !== 'en' || !hasEnglishQuestion(question)) return question;
  const en = question.translations.en;
  const result = { ...question };
  for (const key of ['question','context','text','modelAnswer']) if (typeof en[key] === 'string') result[key] = en[key];
  if (question.options) result.options = en.options;
  for (const key of ['subQuestions','subItems']) if (question[key]) result[key] = question[key].map(item => ({...item,text:en[key].find(translated=>translated.letter===item.letter).text}));
  return result;
}

export function hydratePracticeSetTranslations(practiceSet, examData) {
  if (!practiceSet || !examData || practiceSet.targeted) return practiceSet;
  const mcqById = new Map((examData.practiceQuestions || []).map(q => [q.id, q]));
  const tfById = new Map((examData.practiceTfQuestions || []).map(q => [q.id ?? q.num, q]));
  const essayById = new Map((examData.practiceEssayQuestions || []).map(q => [q.id ?? q.num, q]));

  const mcqQuestions = (practiceSet.mcqQuestions || []).map(q => {
    if (hasEnglishQuestion(q)) return q;
    const src = mcqById.get(q?.id);
    if (!src || !hasEnglishQuestion(src) || !Array.isArray(q.options) || !Array.isArray(src.options) || q.options.length !== src.options.length) {
      return q;
    }
    const used = new Set();
    const mappedIndices = q.options.map(opt => {
      const idx = src.options.findIndex((srcOpt, i) => !used.has(i) && srcOpt === opt);
      if (idx !== -1) used.add(idx);
      return idx;
    });
    if (mappedIndices.some(idx => idx === -1)) return q;
    return {
      ...q,
      translations: {
        ...src.translations,
        en: {
          ...src.translations.en,
          options: mappedIndices.map(i => src.translations.en.options[i])
        }
      }
    };
  });

  const tfQuestions = (practiceSet.tfQuestions || []).map(tf => {
    if (hasEnglishQuestion(tf)) return tf;
    const src = tfById.get(tf?.id) || tfById.get(tf?.sourceNum) || tfById.get(tf?.num);
    if (!src || !hasEnglishQuestion(src)) return tf;
    return { ...tf, translations: src.translations };
  });

  const essayQuestions = (practiceSet.essayQuestions || []).map(es => {
    if (hasEnglishQuestion(es)) return es;
    const src = essayById.get(es?.id) || essayById.get(es?.sourceNum) || essayById.get(es?.num);
    if (!src || !hasEnglishQuestion(src)) return es;
    return { ...es, translations: src.translations };
  });

  return { ...practiceSet, mcqQuestions, tfQuestions, essayQuestions };
}
