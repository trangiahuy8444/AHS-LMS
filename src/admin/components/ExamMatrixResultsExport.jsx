import React, { useEffect, useState } from 'react';
import { createBridgeResults, listBridgeExams } from '../examMatrixResults.js';

export default function ExamMatrixResultsExport({ filterGrade = 'all', filterClass = 'all' }) {
  const [bank, setBank] = useState(() => window.AsianSchoolLatestExamBank);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const update = (event) => setBank(event.detail);
    window.addEventListener('asian-school-exam-bank', update);
    setBank(window.AsianSchoolLatestExamBank);
    return () => window.removeEventListener('asian-school-exam-bank', update);
  }, []);

  const groups = listBridgeExams(bank).filter(exam =>
    (filterGrade === 'all' || exam.grade === Number(filterGrade)) &&
    (filterClass === 'all' || filterClass.startsWith(exam.grade + '/'))
  );
  const exam = groups.find(group => group.id === selected) || groups[0];

  async function download() {
    if (!exam || busy) return;
    setBusy(true);
    setMessage('');
    try {
      if (!window.firebaseDb) throw new Error('Chưa kết nối máy chủ AHS-LMS.');
      const snapshot = await window.firebaseDb.collection('submissions').where('grade', '==', exam.grade).get({ source: 'server' });
      if (snapshot.metadata?.fromCache || snapshot.metadata?.hasPendingWrites) {
        throw new Error('Máy chủ chưa xác nhận dữ liệu chấm. Hãy đợi đồng bộ rồi thử lại.');
      }
      const { payload, skipped } = createBridgeResults(exam, snapshot.docs.map(doc => doc.data()), filterClass, { includeAnalysis:true });
      if (!payload.results.length) throw new Error('Chưa có bài đã chấm đủ điểm từng câu cho đề và lớp đang chọn.');
      const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AHS-LMS_Ket-qua_' + exam.id.replace(/[^A-Za-z0-9_.-]/g, '_') + '.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(`Đã tạo tệp kết quả cho ${payload.results.length} mã LMS.${skipped ? ` Còn ${skipped} bài chưa đủ kết quả để xuất.` : ''}`);
    } catch (error) {
      setMessage(error.message || 'Chưa tải được kết quả ExamMatrix.');
    } finally {
      setBusy(false);
    }
  }

  if (!exam) return null;
  return (
    <section aria-label="Kết quả gửi về ExamMatrix" className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-bold text-blue-950" htmlFor="result-bridge-exam">Đề ExamMatrix</label>
        <select id="result-bridge-exam" value={exam.id} disabled={busy}
          onChange={event => { setSelected(event.target.value); setMessage(''); }}
          className="max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs">
          {groups.map(group => <option key={group.id} value={group.id}>Khối {group.grade} · {group.title}</option>)}
        </select>
        <button type="button" onClick={download} disabled={busy}
          className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">
          {busy ? 'Đang đối chiếu kết quả…' : 'Tải kết quả về ExamMatrix'}
        </button>
      </div>
      <p className="text-xs text-blue-950">
        {filterClass === 'all' ? 'Tất cả lớp' : `Lớp ${filterClass}`} · Mỗi mã LMS lấy lượt đã chấm đầy đủ mới nhất.
      </p>
      {message && <p role="status" className="text-xs font-semibold text-blue-950">{message}</p>}
    </section>
  );
}
