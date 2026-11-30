import React, { useState } from 'react';

export default function PracticeDeckCard() {
  const [deck, setDeck] = useState(null);
  const [studentClass, setStudentClass] = useState('');
  const [approved, setApproved] = useState(false);
  const [published, setPublished] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const classes = deck ? window.AsianSchoolStorage?.getClassesForGrade(deck.grade) || [] : [];

  async function loadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    setDeck(null);
    setStudentClass('');
    setApproved(false);
    setNotice(null);
    try {
      if (file.size > 1024 * 1024) throw new Error('Tệp bộ luyện vượt giới hạn 1 MB.');
      setDeck(window.AsianSchoolPracticePackage.convertPracticePackage(JSON.parse(await file.text())));
    } catch (error) {
      setNotice({ error:true, text:`Chưa đọc được bộ luyện. ${error.message}` });
    }
  }

  async function run(operation) {
    setBusy(true);
    setNotice(null);
    try {
      if (!window.firebaseDb) throw new Error('Chưa kết nối máy chủ.');
      return await operation(window.firebaseDb.collection('practice_decks'));
    } catch (error) {
      setNotice({ error:true, text:error.message });
    } finally {
      setBusy(false);
    }
  }

  function publish() {
    if (!deck || !approved || !classes.includes(studentClass) || busy) return;
    return run(async collection => {
      const code = window.AsianSchoolPracticePackage.newDeckCode();
      const now = new Date().toISOString();
      await collection.doc(code).set({ grade:deck.grade, studentClass, active:true, createdAt:now, practiceSet:deck });
      setPublished(rows => [{ code, title:deck.title, studentClass }, ...rows]);
      setDeck(null);
      setApproved(false);
      setNotice({ text:'Bộ luyện đã phát hành. Sao chép mã và gửi riêng cho lớp hoặc học sinh cần luyện.' });
    });
  }

  function list() {
    return run(async collection => {
      const snapshot = await collection.where('active', '==', true).get({ source:'server' });
      setPublished(snapshot.docs.map(doc => ({ code:doc.id, title:doc.data().practiceSet.title, studentClass:doc.data().studentClass })));
    });
  }

  function revoke(code) {
    return run(async collection => {
      await collection.doc(code).update({ active:false });
      setPublished(rows => rows.filter(row => row.code !== code));
      setNotice({ text:'Đã thu hồi mã. Học sinh đang mở bộ luyện vẫn có thể hoàn thành lượt trên máy.' });
    });
  }

  async function copy(code) {
    try {
      await navigator.clipboard.writeText(code);
      setNotice({ text:'Đã sao chép mã bộ luyện.' });
    } catch {
      setNotice({ error:true, text:'Chưa sao chép được. Thầy cô có thể chọn trực tiếp mã trong danh sách.' });
    }
  }

  return (
    <section className="w-full space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-lg font-bold text-blue-950">Bộ câu luyện ExamMatrix</h3>
      <p className="text-sm text-slate-700">Nạp bộ câu luyện để phát mã riêng. Học sinh mở mã trong chế độ Ôn tập và tự đối chiếu trên trình duyệt.</p>
      <label className="block text-sm font-semibold">
        Tệp bộ câu luyện ExamMatrix
        <input type="file" accept="application/json,.json" disabled={busy} onChange={loadFile}
          className="mt-1 block text-sm text-slate-700"/>
      </label>
      {deck && (
        <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm">
          <p className="font-semibold">{deck.title} · {deck.subject} · Khối {deck.grade}</p>
          <p>{deck.mcqQuestions.length} trắc nghiệm · {deck.tfQuestions.length} Đúng/Sai · {deck.shortQuestions.length} trả lời ngắn · {deck.essayQuestions.length} tự luận</p>
          <label className="block">
            Lớp dùng bộ luyện{' '}
            <select value={studentClass} onChange={event => setStudentClass(event.target.value)} className="rounded border border-slate-300 p-2">
              <option value="">Chọn lớp</option>
              {classes.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="flex gap-2 font-semibold">
            <input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)} />
            Tôi đã rà soát và cho phép người nhận mã xem đáp án của bộ câu luyện.
          </label>
          <button type="button" onClick={publish} disabled={!studentClass || !approved || busy}
            className="rounded-xl bg-[#0267B1] px-4 py-2 font-bold text-white disabled:opacity-50">
            Phát hành bộ luyện
          </button>
        </div>
      )}
      <button type="button" onClick={list} disabled={busy} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold">
        Xem các bộ luyện đang mở
      </button>
      {published.map(row => (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm" key={row.code}>
          <span className="font-semibold">{row.title} · Lớp {row.studentClass}</span>
          <code className="select-all break-all">{row.code}</code>
          <button type="button" className="underline" onClick={() => copy(row.code)}>Sao chép mã</button>
          <button type="button" className="underline text-red-700" disabled={busy} onClick={() => revoke(row.code)}>Thu hồi mã</button>
        </div>
      ))}
      {notice && <p role={notice.error ? 'alert' : 'status'} className={notice.error ? 'text-sm text-red-700' : 'text-sm text-emerald-800'}>{notice.text}</p>}
    </section>
  );
}
