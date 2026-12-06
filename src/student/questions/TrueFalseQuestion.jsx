import { questionForLanguage } from '../../shared/questionLanguage.js';
import { useStudentLanguage } from '../StudentLanguage.jsx';
import React from 'react';
import { useStudent } from '../StudentContext.js';

// 2. Trắc nghiệm Đúng / Sai (Khối 10)
export default function TrueFalseQuestion({ currentItem }) {
  const { t, language } = useStudentLanguage();
  const display = questionForLanguage(currentItem.data, language);
  const { mode, config, practiceAnswers, setPracticeAnswers, examAnswers, setExamAnswers } = useStudent();

  if (!((currentItem.type === 'tf' || currentItem.type === 'exam_tf'))) return null;

  return (
    <div className="space-y-5">
      <div className="bg-purple-50 border-2 border-purple-200 p-4 rounded-2xl text-purple-950 text-sm font-bold">
        💡 <strong>{t('Yêu cầu:')}</strong> {t('Đọc kĩ đoạn ngữ cảnh/tình huống dưới đây. Trong mỗi ý a), b), c), d), hãy chọn')} <strong>{t('ĐÚNG')}</strong> {t('hoặc')} <strong>{t('SAI')}</strong>.
      </div>

      <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line bg-slate-50 p-5 rounded-2xl border-2 border-slate-200">
        {display.context}
      </p>

      <div className="space-y-3 pt-2">
        {display.subQuestions.map((sub) => {
          const currVal = mode === 'practice'
            ? practiceAnswers.tf[currentItem.data.num]?.[sub.letter]
            : examAnswers.tf[currentItem.data.num]?.[sub.letter];
          const showInstant = mode === 'practice'
            && config?.practiceInstantFeedback !== false
            && typeof sub.correctAnswer === 'boolean';
          const isSubLocked = showInstant && typeof currVal === 'boolean';
          const isSubCorrect = isSubLocked && currVal === sub.correctAnswer;

          const cardStyle = isSubLocked
            ? (isSubCorrect ? 'bg-emerald-50/70 border-emerald-400' : 'bg-rose-50/70 border-rose-400')
            : (currVal !== undefined ? 'bg-blue-50/50 border-blue-300' : 'bg-white border-slate-200');

          return (
            <div
              key={sub.letter}
              className={`p-4 rounded-2xl border-2 space-y-2 transition ${cardStyle}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start space-x-3">
                  <span className="font-black text-purple-700 text-base uppercase shrink-0">
                    {sub.letter})
                  </span>
                  <span className="text-sm sm:text-base text-slate-800 leading-relaxed font-semibold">
                    {sub.text}
                  </span>
                </div>

                <div className="flex items-center space-x-2.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={isSubLocked}
                    onClick={() => {
                      if (isSubLocked) return;
                      if (mode === 'practice') {
                        setPracticeAnswers(prev => ({
                          ...prev,
                          tf: {
                            ...prev.tf,
                            [currentItem.data.num]: {
                              ...(prev.tf[currentItem.data.num] || {}),
                              [sub.letter]: true
                            }
                          }
                        }));
                      } else {
                        setExamAnswers(prev => ({
                          ...prev,
                          tf: {
                            ...prev.tf,
                            [currentItem.data.num]: {
                              ...(prev.tf[currentItem.data.num] || {}),
                              [sub.letter]: true
                            }
                          }
                        }));
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition border-2 ${
                      currVal === true
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-md ring-2 ring-emerald-500/30'
                        : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                    } ${isSubLocked ? 'cursor-not-allowed opacity-90' : ''}`}
                  >
                    ✓ {t('ĐÚNG')}
                  </button>
                  <button
                    type="button"
                    disabled={isSubLocked}
                    onClick={() => {
                      if (isSubLocked) return;
                      if (mode === 'practice') {
                        setPracticeAnswers(prev => ({
                          ...prev,
                          tf: {
                            ...prev.tf,
                            [currentItem.data.num]: {
                              ...(prev.tf[currentItem.data.num] || {}),
                              [sub.letter]: false
                            }
                          }
                        }));
                      } else {
                        setExamAnswers(prev => ({
                          ...prev,
                          tf: {
                            ...prev.tf,
                            [currentItem.data.num]: {
                              ...(prev.tf[currentItem.data.num] || {}),
                              [sub.letter]: false
                            }
                          }
                        }));
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition border-2 ${
                      currVal === false
                        ? 'bg-rose-600 border-rose-500 text-white shadow-md ring-2 ring-rose-500/30'
                        : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                    } ${isSubLocked ? 'cursor-not-allowed opacity-90' : ''}`}
                  >
                    ✕ {t('SAI')}
                  </button>
                </div>
              </div>

              {isSubLocked && (
                <div
                  role="status"
                  className={`text-xs font-bold pt-1 ${isSubCorrect ? 'text-emerald-800' : 'text-rose-800'}`}
                >
                  {isSubCorrect
                    ? (language === 'en' ? '✓ Correct! (Locked for this attempt)' : '✓ Chính xác! (Đã khóa ý này)')
                    : (language === 'en'
                      ? `✕ Incorrect — Correct answer: ${sub.correctAnswer ? 'TRUE' : 'FALSE'} (Locked)`
                      : `✕ Chưa đúng — Đáp án đúng: ${sub.correctAnswer ? 'ĐÚNG' : 'SAI'} (Đã khóa ý này)`)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
