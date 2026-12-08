import { expect, it } from 'vitest';
import { hasEnglishQuestion, hydratePracticeSetTranslations, questionForLanguage } from '../src/shared/questionLanguage.js';
it('translates display text while retaining original IDs, answer keys and statement letters',()=>{
 const q={num:3,context:'Ngữ cảnh',subQuestions:[{letter:'a',text:'Ý a',correctAnswer:false}],translations:{en:{context:'Context',subQuestions:[{letter:'a',text:'Statement a',correctAnswer:true}],correctAnswer:9,num:999}}};
 const result=questionForLanguage(q,'en');
 expect(result.context).toBe('Context');expect(result.num).toBe(3);expect(result.subQuestions[0]).toEqual({letter:'a',text:'Statement a',correctAnswer:false});
 expect(questionForLanguage(q,'vi')).toBe(q);expect(q.context).toBe('Ngữ cảnh');
});
it('does not mix languages or replace options when a translation is incomplete',()=>{
 const q={question:'Câu gốc',options:['A','B'],translations:{en:{question:'Question',options:['A']}}};
 expect(hasEnglishQuestion(q)).toBe(false);expect(questionForLanguage(q,'en')).toBe(q);
});
it('translates optional essay modelAnswer when present without requiring it for hasEnglishQuestion',()=>{
 const officialWithoutModel={num:1,context:'Đề thi',subItems:[{letter:'a',text:'Ý a'}],translations:{en:{context:'Exam prompt',subItems:[{letter:'a',text:'Part a'}]}}};
 expect(hasEnglishQuestion(officialWithoutModel)).toBe(true);
 const practiceWithModel={num:1,context:'Đề ôn',subItems:[],modelAnswer:'Gợi ý gốc',translations:{en:{context:'Practice prompt',subItems:[],modelAnswer:'English guide'}}};
 expect(questionForLanguage(practiceWithModel,'en').modelAnswer).toBe('English guide');
});
it('hydrates aligned English translations onto shuffled legacy practice drafts',()=>{
 const examData={
  practiceQuestions:[{id:10,question:'Câu gốc',options:['Một','Hai','Ba','Bốn'],correctAnswer:1,translations:{en:{question:'Original',options:['One','Two','Three','Four']}}}],
  practiceTfQuestions:[],
  practiceEssayQuestions:[]
 };
 const legacyDraft={mcqQuestions:[{id:10,question:'Câu gốc',options:['Ba','Một','Bốn','Hai'],correctAnswer:3}],tfQuestions:[],essayQuestions:[]};
 const hydrated=hydratePracticeSetTranslations(legacyDraft,examData);
 const en=questionForLanguage(hydrated.mcqQuestions[0],'en');
 expect(en.question).toBe('Original');
 expect(en.options).toEqual(['Three','One','Four','Two']);
 expect(en.options[hydrated.mcqQuestions[0].correctAnswer]).toBe('Two');
});
