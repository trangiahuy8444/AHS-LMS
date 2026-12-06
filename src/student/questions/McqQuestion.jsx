import { useStudentLanguage } from '../StudentLanguage.jsx';
import { questionForLanguage } from '../../shared/questionLanguage.js';
import React from 'react';
import { useStudent } from '../StudentContext.js';

// 1. Trắc nghiệm nhiều lựa chọn (MCQ)
export default function McqQuestion({ currentItem }) {
  const { language } = useStudentLanguage();
  const display = questionForLanguage(currentItem.data, language);
  const { mode, config, practiceAnswers, setPracticeAnswers, examAnswers, setExamAnswers } = useStudent();

  if (!((currentItem.type === 'mcq' || currentItem.type === 'exam_mcq'))) return null;

  const letters = ['A', 'B', 'C', 'D'];
  const chosenIdx = mode === 'practice'
    ? practiceAnswers.mcq[currentItem.data.id]
    : examAnswers.mcq[currentItem.data.num];
  const correctIdx = currentItem.data?.correctAnswer;
  const showInstant = mode === 'practice' && config?.practiceInstantFeedback !== false && Number.isInteger(correctIdx);
  const isAnsweredInstant = showInstant && Number.isInteger(chosenIdx);
  const isCorrectChoice = isAnsweredInstant && chosenIdx === correctIdx;

  return (
    <div className="space-y-6">
      <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed whitespace-pre-line">
        {display.question}
      </p>

      <div className="grid grid-cols-1 gap-3 pt-2">
        {display.options.map((opt, optIdx) => {
          const isSelected = chosenIdx === optIdx;
          const letter = letters[optIdx];

          let btnStyle = isSelected
            ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold shadow-md ring-2 ring-blue-500/20'
            : 'border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/40 text-slate-800 font-semibold';
          let badgeStyle = isSelected
            ? 'bg-blue-700 text-white shadow'
            : 'bg-slate-200 text-slate-800';

          if (isAnsweredInstant) {
            if (optIdx === correctIdx) {
              btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-md ring-2 ring-emerald-500/20 cursor-not-allowed';
              badgeStyle = 'bg-emerald-600 text-white shadow';
            } else if (isSelected) {
              btnStyle = 'border-rose-600 bg-rose-50 text-rose-950 font-bold shadow-md ring-2 ring-rose-500/20 cursor-not-allowed';
              badgeStyle = 'bg-rose-600 text-white shadow';
            } else {
              btnStyle = 'border-slate-200 bg-slate-50/70 text-slate-500 font-medium opacity-80 cursor-not-allowed';
              badgeStyle = 'bg-slate-200 text-slate-600';
            }
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={isAnsweredInstant}
              onClick={() => {
                if (isAnsweredInstant) return;
                if (mode === 'practice') {
                  setPracticeAnswers(prev => ({
                    ...prev,
                    mcq: { ...prev.mcq, [currentItem.data.id]: optIdx }
                  }));
                } else {
                  setExamAnswers(prev => ({
                    ...prev,
                    mcq: { ...prev.mcq, [currentItem.data.num]: optIdx }
                  }));
                }
              }}
              className={`w-full p-4 rounded-2xl border-2 text-left flex items-start space-x-3.5 transition transform ${
                isAnsweredInstant ? '' : 'active:scale-[0.99]'
              } ${btnStyle}`}
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 transition ${badgeStyle}`}
              >
                {letter}
              </span>
              <span className="text-sm sm:text-base leading-relaxed pt-1.5 font-semibold">{opt}</span>
            </button>
          );
        })}
      </div>

      {isAnsweredInstant && (
        <div
          role="status"
          className={`p-4 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-3 ${
            isCorrectChoice
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <span>
            {isCorrectChoice
              ? (language === 'en'
                ? `✓ Correct! Option ${letters[correctIdx]} is the right answer.`
                : `✓ Chính xác! Đáp án đúng là ${letters[correctIdx]}.`)
              : (language === 'en'
                ? `✕ Incorrect! You chose ${letters[chosenIdx]} — Correct answer is ${letters[correctIdx]}.`
                : `✕ Chưa đúng! Bạn chọn ${letters[chosenIdx]} — Đáp án đúng là ${letters[correctIdx]}.`)}
          </span>
          <span className="text-[11px] font-semibold opacity-80 shrink-0">
            {language === 'en' ? 'Locked for this attempt' : 'Đã khóa lựa chọn lượt này'}
          </span>
        </div>
      )}
    </div>
  );
}
