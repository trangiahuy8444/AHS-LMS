import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
import { essayPresentation } from '../src/shared/essayPresentation.js';

const require = createRequire(import.meta.url);

it('preserves unsplit questions when requirements are absent, single, or ambiguous', () => {
  for (const question of [
    'Mô tả cách xử lý tình huống.',
    'Tình huống. a) Một yêu cầu duy nhất.',
    'Tham khảo b) và c) trong tài liệu.',
    'Tình huống. a) Ý đầu. c) Ý không liên tiếp.',
    'Tình huống. a) Ý đầu. b) Có tham chiếu a) trong văn bản.'
  ]) expect(essayPresentation({ question })).toEqual({stem: question, subItems: []});
});
it('preserves structured subitems rather than parsing their context a second time', () => {
  const subItems = [{letter: 'a', text: 'Ý đã duyệt.'}];
  const context = 'Ví dụ a) thứ nhất b) thứ hai trong tình huống.';
  expect(essayPresentation({context, question: 'Bản dự phòng', subItems})).toEqual({stem: context, subItems});
});
it('keeps line breaks, examples and individual points in inline requirements', () => {
  expect(essayPresentation({question: 'Tình huống.\na) Nêu ví dụ (x; y).\nGiải thích. (0,5 điểm)\nb) Kết luận. (0,5 điểm)'})).toEqual({
    stem: 'Tình huống.', subItems: [
      {letter:'a', text:'Nêu ví dụ (x; y).\nGiải thích. (0,5 điểm)'},
      {letter:'b', text:'Kết luận. (0,5 điểm)'}
    ]
  });
});
it('accepts the text alias without adding answers or mutating the source', () => {
  const source = Object.freeze({text:'Tình huống. a) Ý đầu. b) Ý cuối.', rubric:'Barem riêng'});
  expect(essayPresentation(source)).toEqual({stem:'Tình huống.',subItems:[{letter:'a',text:'Ý đầu.'},{letter:'b',text:'Ý cuối.'}]});
  expect(essayPresentation()).toEqual({stem:'',subItems:[]});
});

it('preserves Vietnamese sentence containing "Sở Giáo dục và Đào tạo" while still stripping leaked uppercase headers', () => {
  const g9Text = 'Em tìm được ba nguồn thông tin về điểm chuẩn của trường THPT A: (1) trang web Sở Giáo dục và Đào tạo năm nay; (2) bài đăng trên diễn đàn phụ huynh năm 2021; (3) trang của một trung tâm luyện thi.';
  const res = essayPresentation({
    context: g9Text,
    subItems: [{ letter: 'a', text: 'Trang web của Sở Giáo dục và Đào tạo có độ tin cậy cao nhất.' }]
  });
  expect(res.stem).toBe(g9Text);
  expect(res.subItems[0].text).toBe('Trang web của Sở Giáo dục và Đào tạo có độ tin cậy cao nhất.');

  const leaked = essayPresentation({
    context: 'Nội dung câu hỏi cuối.\nSỞ GIÁO DỤC VÀ ĐÀO TẠO TP. HỒ CHÍ MINH TRƯỜNG QUỐC TẾ Á CHÂU'
  });
  expect(leaked.stem).toBe('Nội dung câu hỏi cuối.');
});

it('preserves 100% context and subItems of all CK1 practice essays across grades 8, 9, and 10', () => {
  for (const grade of [8, 9, 10]) {
    const bank = require(`../data/questions_grade${grade}.js`);
    for (const eq of bank.practiceEssayQuestions) {
      const rendered = essayPresentation(eq);
      expect(rendered.stem).toBe(eq.context.trim());
      expect(rendered.subItems).toEqual(eq.subItems);
    }
  }
});
