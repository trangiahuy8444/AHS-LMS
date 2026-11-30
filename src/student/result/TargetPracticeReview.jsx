import React from 'react';

const labels = { MC:'Trắc nghiệm', YN:'Đúng / Sai', SHORT:'Trả lời ngắn', ES:'Tự luận' };
const format = new Intl.NumberFormat('vi-VN', { maximumFractionDigits:3 });
const truthLabel = value => value === null ? 'Chưa chọn' : value ? 'Đúng' : 'Sai';

export default function TargetPracticeReview({ result, onRestart, onLeave }) {
  return (
    <main className="mx-auto max-w-4xl space-y-4">
      <div className="space-y-2 rounded-2xl border border-blue-200 bg-blue-50 p-5">
        <h2 className="text-lg font-bold text-blue-950">{result.title}</h2>
        <p className="font-bold">{result.maxScore > 0
          ? `Điểm tự luyện ${format.format(result.score)} / ${format.format(result.maxScore)}`
          : 'Tự luận tự đối chiếu'}</p>
        <p className="text-sm text-slate-700">Kết quả chỉ hiển thị trong phiên trình duyệt này.</p>
        <div className="flex gap-2">
          <button type="button" onClick={onRestart} className="rounded-lg bg-[#0267B1] px-4 py-2 text-sm font-bold text-white">Làm lại bộ luyện</button>
          <button type="button" onClick={onLeave} className="rounded-lg border border-slate-400 px-4 py-2 text-sm font-bold">Về trang vào bài</button>
        </div>
      </div>
      {result.items.map(item => (
        <article key={item.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-slate-600">
            <span>{item.label} · {labels[item.kind]}</span>
            {item.points !== null && <span>{format.format(item.earned)} / {format.format(item.points)} điểm</span>}
          </div>
          <h3 className="whitespace-pre-wrap font-bold text-slate-900">{item.text}</h3>
          {item.statements ? (
            <ul className="space-y-2 text-sm">
              {item.statements.map(statement => <li key={statement.letter}>
                <p>{statement.letter}) {statement.text}</p>
                <p className="text-slate-700">Em chọn {truthLabel(statement.answer).toLocaleLowerCase('vi')} · Đáp án {truthLabel(statement.correctAnswer).toLocaleLowerCase('vi')}</p>
              </li>)}
            </ul>
          ) : (
            <>
              <p className="whitespace-pre-wrap text-sm"><strong>Bài làm của em</strong>{' '}{item.answer || 'Chưa trả lời'}</p>
              <p className="whitespace-pre-wrap text-sm text-blue-950"><strong>{item.kind === 'ES' ? 'Hướng dẫn đối chiếu' : 'Đáp án'}</strong>{' '}{item.expected}</p>
            </>
          )}
        </article>
      ))}
    </main>
  );
}
