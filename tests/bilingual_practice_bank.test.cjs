const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

global.localStorage = global.localStorage || {
  _data: {},
  getItem(key) { return this._data[key] || null; },
  setItem(key, val) { this._data[key] = String(val); },
  removeItem(key) { delete this._data[key]; },
  clear() { this._data = {}; }
};

const storage = require('../src/core/storage-service.js');

async function loadQuestionLanguage() {
  return import(pathToFileURL(path.join(__dirname, '../src/shared/questionLanguage.js')).href);
}

test('100% câu hỏi Ôn tập Cuối HK1 (Khối 8, 9, 10) có bản dịch tiếng Anh đầy đủ và khớp chỉ số phương án', async () => {
  const { hasEnglishQuestion, questionForLanguage } = await loadQuestionLanguage();

  for (const grade of [8, 9, 10]) {
    const data = require(`../data/questions_grade${grade}.js`);

    // 1. Trắc nghiệm nhiều lựa chọn
    for (const q of data.practiceQuestions) {
      assert.strictEqual(hasEnglishQuestion(q), true, `Khối ${grade} MCQ id=${q.id} thiếu translations.en hợp lệ`);
      const en = questionForLanguage(q, 'en');
      assert.notStrictEqual(en.question, q.question, `Khối ${grade} MCQ id=${q.id} phải có câu hỏi tiếng Anh khác bản tiếng Việt`);
      assert.strictEqual(en.options.length, 4, `Khối ${grade} MCQ id=${q.id} phải có đủ 4 phương án tiếng Anh`);
      en.options.forEach((opt, idx) => {
        assert.ok(typeof opt === 'string' && opt.trim().length > 0, `Khối ${grade} MCQ id=${q.id} phương án ${idx} rỗng`);
      });
      assert.strictEqual(en.correctAnswer, q.correctAnswer, `Khối ${grade} MCQ id=${q.id} giữ nguyên correctAnswer`);
      assert.strictEqual(en.answerLetter, q.answerLetter, `Khối ${grade} MCQ id=${q.id} giữ nguyên answerLetter`);
    }

    // 2. Đúng / Sai (Khối 10)
    for (const tf of (data.practiceTfQuestions || [])) {
      assert.strictEqual(hasEnglishQuestion(tf), true, `Khối ${grade} TF id=${tf.id} thiếu translations.en hợp lệ`);
      const en = questionForLanguage(tf, 'en');
      assert.notStrictEqual(en.context, tf.context, `Khối ${grade} TF id=${tf.id} phải có ngữ cảnh tiếng Anh`);
      assert.strictEqual(en.subQuestions.length, 4, `Khối ${grade} TF id=${tf.id} phải có đủ 4 ý`);
      en.subQuestions.forEach((sub, idx) => {
        const orig = tf.subQuestions[idx];
        assert.strictEqual(sub.letter, orig.letter);
        assert.strictEqual(sub.correctAnswer, orig.correctAnswer);
        assert.notStrictEqual(sub.text, orig.text, `Khối ${grade} TF id=${tf.id} ý ${sub.letter} phải có nội dung tiếng Anh`);
      });
    }

    // 3. Tự luận
    for (const es of data.practiceEssayQuestions) {
      assert.strictEqual(hasEnglishQuestion(es), true, `Khối ${grade} Essay id=${es.id} thiếu translations.en hợp lệ`);
      const en = questionForLanguage(es, 'en');
      assert.notStrictEqual(en.context, es.context, `Khối ${grade} Essay id=${es.id} phải có đề bài tiếng Anh`);
      assert.ok(typeof es.translations?.en?.modelAnswer === 'string' && es.translations.en.modelAnswer.trim().length > 20,
        `Khối ${grade} Essay id=${es.id} phải có hướng dẫn trả lời tiếng Anh`);
      assert.strictEqual(en.modelAnswer, es.translations.en.modelAnswer, `questionForLanguage phải dịch modelAnswer cho câu tự luận`);
      assert.strictEqual(en.subItems.length, es.subItems.length);
      en.subItems.forEach((item, idx) => {
        assert.strictEqual(item.letter, es.subItems[idx].letter);
        assert.notStrictEqual(item.text, es.subItems[idx].text);
      });
    }
  }
});

test('Xáo trộn câu hỏi/phương án và khôi phục bản nháp cũ đều giữ đúng đáp án tiếng Anh tương ứng', async () => {
  const { hasEnglishQuestion, questionForLanguage, hydratePracticeSetTranslations } = await loadQuestionLanguage();

  for (const grade of [8, 9, 10]) {
    const data = require(`../data/questions_grade${grade}.js`);
    const mcqById = new Map(data.practiceQuestions.map(q => [q.id, q]));

    const generated = storage.generatePracticeSet(grade, data, {
      shuffleQuestions: true,
      shuffleOptions: true
    });

    for (const q of generated.mcqQuestions) {
      assert.strictEqual(hasEnglishQuestion(q), true, `Khối ${grade} MCQ sau khi trộn phải giữ translations.en`);
      const orig = mcqById.get(q.id);
      const origCorrectEn = orig.translations.en.options[orig.correctAnswer];
      const en = questionForLanguage(q, 'en');
      assert.strictEqual(en.options[q.correctAnswer], origCorrectEn,
        `Khối ${grade} MCQ id=${q.id} phương án tiếng Anh tại correctAnswer phải khớp phương án đúng gốc`);
    }
    for (const tf of (generated.tfQuestions || [])) {
      assert.strictEqual(hasEnglishQuestion(tf), true, `Khối ${grade} TF sau khi trộn phải giữ translations.en`);
    }
    for (const es of generated.essayQuestions) {
      assert.strictEqual(hasEnglishQuestion(es), true, `Khối ${grade} Essay sau khi trộn phải giữ translations.en`);
    }

    // Giả lập bản nháp cũ trong localStorage chưa có trường translations
    const legacyDraft = {
      mcqQuestions: generated.mcqQuestions.map(({ translations, ...rest }) => rest),
      tfQuestions: (generated.tfQuestions || []).map(({ translations, ...rest }) => rest),
      essayQuestions: generated.essayQuestions.map(({ translations, ...rest }) => rest)
    };
    const hydrated = hydratePracticeSetTranslations(legacyDraft, data);

    for (const q of hydrated.mcqQuestions) {
      assert.strictEqual(hasEnglishQuestion(q), true, `Khối ${grade} MCQ bản nháp cũ phải được bù translations.en`);
      const orig = mcqById.get(q.id);
      const origCorrectEn = orig.translations.en.options[orig.correctAnswer];
      const en = questionForLanguage(q, 'en');
      assert.strictEqual(en.options[q.correctAnswer], origCorrectEn,
        `Khối ${grade} MCQ id=${q.id} bản nháp cũ sau bù dịch phải giữ đúng vị trí phương án đã trộn`);
    }
    for (const tf of (hydrated.tfQuestions || [])) {
      assert.strictEqual(hasEnglishQuestion(tf), true);
    }
    for (const es of hydrated.essayQuestions) {
      assert.strictEqual(hasEnglishQuestion(es), true);
      assert.strictEqual(questionForLanguage(es, 'en').modelAnswer,
        data.practiceEssayQuestions.find(item => item.id === es.id).translations.en.modelAnswer);
    }
  }
});
