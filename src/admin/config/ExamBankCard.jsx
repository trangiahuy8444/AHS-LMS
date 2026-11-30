import React, { useState } from 'react';
import { useAdmin } from '../AdminContext.js';

// 2. TÀI KHOẢN GIÁO VIÊN & KHO MÃ ĐỀ CHÍNH THỨC
export default function ExamBankCard() {
  const { teacherEmail, config, setConfig, examBankStatus, examPeriod, handleLogout, handleUploadExamBank,
    handleToggleExamBankLock, handleToggleExamCode } = useAdmin();
  const [packageId, setPackageId] = useState('');
  const [targetClass, setTargetClass] = useState('');
  const [assignmentSaving, setAssignmentSaving] = useState(false);
  const [assignmentStatus, setAssignmentStatus] = useState(null);

  const packages = new Map();
  for (const grade of [8, 9, 10]) {
    const bank = window.AsianSchoolLatestExamBank?.[grade] || window['EXAM_DATA_G' + grade]?.officialExams || {};
    for (const [code, exam] of Object.entries(bank)) {
      if (!exam.sourceExamId) continue;
      if (!packages.has(exam.sourceExamId)) packages.set(exam.sourceExamId, { id:exam.sourceExamId, title:exam.title, grade, codes:[] });
      if (exam.active !== false) packages.get(exam.sourceExamId).codes.push(code);
    }
  }
  const selected = packages.get(packageId);
  const assignableClasses = selected ? window.AsianSchoolStorage?.getClassesForGrade(selected.grade) || [] : [];
  const removeClasses = Object.entries(config.bridgeCodesByClass || {}).filter(([, codes]) => codes?.length);

  const saveAssignment = async (studentClass, codes) => {
    if (assignmentSaving) return;
    setAssignmentSaving(true);
    setAssignmentStatus(null);
    try {
      if (!window.firebaseDb) throw new Error('Chưa kết nối được máy chủ.');
      await window.firebaseDb.collection('exam_config').doc('global_config').set({ bridgeCodesByClass:{ [studentClass]:codes } }, { merge:true });
      setConfig(previous => ({ ...previous, bridgeCodesByClass:{ ...previous.bridgeCodesByClass, [studentClass]:codes } }));
      setAssignmentStatus({ text:codes.length ? `Đã gán các mã ${codes.join(', ')} cho lớp ${studentClass}.`
        : `Đã bỏ gán đề ExamMatrix cho lớp ${studentClass}.` });
    } catch (error) {
      setAssignmentStatus({ error:true, text:`Chưa lưu được phân mã: ${error.message}` });
    } finally {
      setAssignmentSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl border-2 border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-black text-sm text-blue-950 uppercase tracking-wider flex items-center space-x-2">
          <span>🛡️</span>
          <span>TÀI KHOẢN GIÁO VIÊN & KHO MÃ ĐỀ CHÍNH THỨC</span>
        </h3>
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
          examPeriod === 'final'
            ? 'bg-indigo-100 text-indigo-900 border-indigo-200'
            : 'bg-blue-100 text-blue-900 border-blue-200'
        }`}>
          {examPeriod === 'final' ? '🎓 Đợt Thi: Cuối HK1' : '📝 Đợt Thi: Giữa HK1'}
        </span>
      </div>
      <p className="text-xs text-slate-600">
        Đang đăng nhập: <strong>{teacherEmail}</strong>
      </p>
      <button
        type="button"
        onClick={handleLogout}
        className="px-5 py-2.5 bg-slate-600 hover:bg-slate-700 text-white font-bold text-xs rounded-xl shadow transition"
      >
        Đăng Xuất
      </button>

      <div className="border-t border-slate-100 pt-4 space-y-3">
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-1">
          <p className="font-bold flex items-center space-x-1">
            <span>ℹ️</span>
            <span>Nạp đề chính thức cho Khối 8, 9, 10</span>
          </p>
          <p className="text-[11px] text-amber-800">Tệp ExamMatrix dùng khu vực tải lên bên dưới. Kiểm tra mã LMS được cấp trong thông báo rồi bật các mã dùng cho ca thi.</p>
          <p className="text-[11px] text-amber-800">
            Hỗ trợ nạp 4 mã đề (101, 102, 103, 104) cho cả Giữa HK1 và Cuối HK1. Tệp JSON mẫu:
            <code className="block mt-1 font-mono-code bg-white p-1.5 rounded-lg border border-amber-200 text-slate-800">
              {'{ "grade": 8, "period": "final", "officialExams": { "101": {...}, "102": {...}, "103": {...}, "104": {...} } }'}
            </code>
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleExamBankLock}
          className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow transition ${config.examBankLocked ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-slate-600 hover:bg-slate-700'}`}
        >
          {config.examBankLocked ? '🔒 Kho đề đang khóa — bấm để mở khóa' : '🔓 Khóa kho đề (giữ nguyên mã đề)'}
        </button>
        <input
          type="file"
          accept="application/json,.json"
          onChange={handleUploadExamBank}
          disabled={!!config.examBankLocked}
          className="block disabled:opacity-40 text-xs text-slate-700 file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:bg-amber-600 file:text-white file:font-bold"
        />
        {examBankStatus && (
          <pre className="text-xs whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-xl p-3">{examBankStatus}</pre>
        )}
        {packages.size > 0 && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs space-y-2">
            <h4 className="font-bold text-blue-950">Phân đề ExamMatrix theo lớp</h4>
            <p>Chọn gói và lớp sau khi bật các mã dùng cho ca thi. AHS-LMS phân ngẫu nhiên trong nhóm mã đã gán cho lớp khi tạo lượt mới.</p>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Gói đề ExamMatrix" value={packageId} onChange={event => {setPackageId(event.target.value);setTargetClass('');}} className="rounded border border-slate-300 p-1.5">
                <option value="">Chọn gói đề</option>
                {[...packages.values()].map(item => <option key={item.id} value={item.id}>{item.title} · Khối {item.grade}</option>)}
              </select>
              <select aria-label="Lớp dùng gói ExamMatrix" value={targetClass} onChange={event => setTargetClass(event.target.value)} className="rounded border border-slate-300 p-1.5">
                <option value="">Chọn lớp</option>
                {assignableClasses.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
              <button type="button" className="rounded bg-[#0267B1] px-3 py-1.5 font-bold text-white disabled:opacity-50"
                disabled={assignmentSaving || !targetClass || !selected?.codes.length}
                onClick={() => saveAssignment(targetClass, [...selected.codes].sort())}>Gán đề cho lớp</button>
            </div>
            {removeClasses.map(([name, codes]) => <p key={name}>Lớp {name}: {codes.join(', ')}{' '}
              <button type="button" className="underline" disabled={assignmentSaving} onClick={() => saveAssignment(name, [])}>Bỏ gán</button></p>)}
            {assignmentStatus && <p role={assignmentStatus.error ? 'alert' : 'status'}>{assignmentStatus.text}</p>}
          </div>
        )}
        <p className="text-xs text-slate-600">Gói đề song ngữ dùng trường translations.en cho từng câu và phương án. Học sinh đổi VI/EN trong bài làm; số câu, đáp án và thang điểm được giữ nguyên.</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[8, 9, 10].map(g => {
            const exams = (window['EXAM_DATA_G' + g] && window['EXAM_DATA_G' + g].officialExams) || {};
            return (
              <div key={g} className="border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-bold text-blue-950">Khối {g}</div>
                {Object.keys(exams).length === 0 && <div className="text-slate-400 italic">Chưa có mã đề</div>}
                {Object.keys(exams).sort().map(code => (
                  <label key={code} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={exams[code].active !== false}
                      onChange={e => handleToggleExamCode(g, code, e.target.checked)}
                    />
                    <span>Mã {code} {exams[code].bridgeExam && `· ExamMatrix mã gốc ${exams[code].sourceOriginalCode}`} {exams[code].active === false ? '(đang tắt)' : ''}</span>
                  </label>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
