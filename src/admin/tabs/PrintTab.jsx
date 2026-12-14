import React, { useMemo, useState } from 'react';
import { useAdmin } from '../AdminContext.js';
import { getStudentsByClass, verifyStudentLms } from '../../core/roster-data.js';
import { submissionRows, getRecordPeriod, getPracticeAttemptKey } from '../practiceSubmissions.js';

export default function PrintTab() {
  const {
    submissions,
    printClass,
    setPrintClass,
    printType,
    setPrintType,
    printPeriod,
    setPrintPeriod,
    practiceSubs,
    practiceAttempts = [],
    handleClearPracticeClass,
    handleClearAllPracticeByPeriod,
    handleDeletePracticeSubmission,
    handleAdminConfirmScore,
    handleAdminConfirmBatchScores,
    handleExportStudentHtml,
    handleRebuildKttxSheets,
    handleToggleExcludePracticeAttempt,
    handleToggleApprovePracticeAttempt,
    isSyncingDrive = false,
    config = {},
    setConfig
  } = useAdmin();

  const [expandedStudentKey, setExpandedStudentKey] = useState(null);
  const activePeriod = printPeriod === 'midterm' ? 'midterm' : 'final';
  const kttxDeductions = useMemo(
    () => (config && config.kttxDeductions && typeof config.kttxDeductions === 'object' ? config.kttxDeductions : {}),
    [config]
  );
  const excludedPracticeAttemptIds = useMemo(
    () => (config && config.excludedPracticeAttemptIds && typeof config.excludedPracticeAttemptIds === 'object' ? config.excludedPracticeAttemptIds : {}),
    [config]
  );
  const approvedPracticeAttemptIds = useMemo(
    () => (config && config.approvedPracticeAttemptIds && typeof config.approvedPracticeAttemptIds === 'object' ? config.approvedPracticeAttemptIds : {}),
    [config]
  );

  const updateLocalOverride = (attemptKey, activeField, oppositeField, curActive, curOpposite) => {
    const cleanKey = String(attemptKey || '').trim();
    if (!cleanKey) return;
    const nextActive = { ...curActive };
    const nextOpposite = { ...curOpposite };
    if (nextActive[cleanKey]) {
      delete nextActive[cleanKey];
    } else {
      nextActive[cleanKey] = true;
      delete nextOpposite[cleanKey];
    }
    const patch = { [activeField]: nextActive, [oppositeField]: nextOpposite };
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.(patch);
      if (setConfig) setConfig(updated || { ...config, ...patch });
    } catch {
      if (setConfig) setConfig({ ...config, ...patch });
    }
  };

  const toggleExcludeAttempt = (attemptKey, meta = {}) => {
    if (typeof handleToggleExcludePracticeAttempt === 'function') {
      handleToggleExcludePracticeAttempt(attemptKey, meta);
      return;
    }
    updateLocalOverride(attemptKey, 'excludedPracticeAttemptIds', 'approvedPracticeAttemptIds', excludedPracticeAttemptIds, approvedPracticeAttemptIds);
  };

  const toggleApproveAttempt = (attemptKey, meta = {}) => {
    if (typeof handleToggleApprovePracticeAttempt === 'function') {
      handleToggleApprovePracticeAttempt(attemptKey, meta);
      return;
    }
    updateLocalOverride(attemptKey, 'approvedPracticeAttemptIds', 'excludedPracticeAttemptIds', approvedPracticeAttemptIds, excludedPracticeAttemptIds);
  };

  const handleUpdateDeduction = (gradeVal, studentId, rawVal) => {
    const cleanId = String(studentId || '').trim();
    if (!cleanId) return;
    const parsed = Math.max(0, Math.min(10, Math.round(Number(rawVal) || 0)));
    const key = `${gradeVal}|${cleanId}`;
    const nextMap = { ...kttxDeductions };
    if (parsed > 0) {
      nextMap[key] = parsed;
    } else {
      delete nextMap[key];
    }
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.({ kttxDeductions: nextMap });
      if (setConfig) {
        setConfig(updated || { ...config, kttxDeductions: nextMap });
      }
    } catch {
      if (setConfig) setConfig({ ...config, kttxDeductions: nextMap });
    }
  };

  const handleUpdateRequiredAttempts = (gradeVal, studentId, rawAttempts) => {
    const parsedAttempts = Math.max(4, Math.min(14, Math.round(Number(rawAttempts) || 4)));
    handleUpdateDeduction(gradeVal, studentId, parsedAttempts - 4);
  };

  const classRoster = useMemo(() => getStudentsByClass(printClass) || [], [printClass]);

  const getCanonicalName = (sub) => {
    if (!sub) return '';
    if (classRoster && classRoster.length > 0) {
      const matched = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
      if (matched && matched.fullName) {
        return matched.fullName;
      }
    }
    return sub.fullName || '';
  };

  const getRosterIndex = (sub) => {
    if (!classRoster || classRoster.length === 0) return 999;
    const idx = classRoster.findIndex(st => 
      verifyStudentLms(st, sub.studentId) || 
      String(st.studentId).trim() === String(sub.studentId).trim() ||
      (st.fullName && sub.fullName && st.fullName.trim().toLowerCase() === sub.fullName.trim().toLowerCase())
    );
    return idx !== -1 ? idx : 999;
  };

  // 1. Lọc và gom nhóm bài nộp ôn tập theo đúng đợt (Cuối HK1 / Giữa HK1) & Duy nhất 1 HS / Mã LMS
  const uniquePracticeSubs = useMemo(() => {
    const allPracticeRows = submissionRows([], practiceSubs || [], practiceAttempts || []);
    const classSubs = allPracticeRows.filter(s => s.studentClass === printClass && getRecordPeriod(s) === activePeriod);
    const map = new Map();
    classSubs.forEach(sub => {
      const key = String(sub.studentId || '').trim();
      if (!key) return;
      const pts = Number(sub.finalScore !== undefined ? sub.finalScore : (sub.score !== undefined ? sub.score : 0)) || 0;
      const reportedAttempts = Math.max(1, Number(sub.totalAttempts) || Number(sub.attemptNumber) || 1);
      const hasDuration = sub.durationSeconds !== undefined && sub.durationSeconds !== null && sub.durationSeconds !== '' && Number.isFinite(Number(sub.durationSeconds));
      const durationSec = hasDuration ? Number(sub.durationSeconds) : null;
      const violations = Number(sub.violations || 0) || 0;
      const attemptKey = getPracticeAttemptKey(sub);
      const isExcluded = Boolean(attemptKey && excludedPracticeAttemptIds[attemptKey]);
      const isApprovedOverride = !isExcluded && Boolean(attemptKey && approvedPracticeAttemptIds[attemptKey]);
      const isFast = hasDuration && durationSec < 120;
      const isViolated = violations > 2;
      const isAutoRejected = isFast || isViolated;
      const isValidCk1 = !isExcluded && (isApprovedOverride || !isAutoRejected);

      const attemptItem = {
        attemptKey,
        id: sub.id || '',
        score: pts,
        correctCount: sub.correctCount,
        totalQuestions: sub.totalQuestions,
        durationSeconds: durationSec,
        durationFormatted: sub.durationFormatted || (hasDuration ? `${Math.floor(durationSec / 60)}p ${String(durationSec % 60).padStart(2, '0')}s` : '—'),
        violations,
        submittedAt: sub.submittedAt || '',
        isExcluded,
        isApprovedOverride,
        isFast,
        isViolated,
        isAutoRejected,
        isValidCk1,
        raw: sub
      };

      let entry = map.get(key);
      if (!entry) {
        entry = {
          ...sub,
          bestScore: 0,
          hasActiveScore: false,
          bestActiveSub: null,
          scores: [],
          validScores: [],
          attemptsList: [],
          invalidFastCount: 0,
          invalidViolationCount: 0,
          excludedCount: 0,
          approvedOverrideCount: 0,
          recordCount: 0,
          maxReportedAttempts: 0,
          latestSubmittedAt: '',
          fallbackSubmittedAt: sub.submittedAt || '',
          allIds: []
        };
        map.set(key, entry);
      }
      entry.attemptsList.push(attemptItem);
      if (sub.id && !entry.allIds.includes(sub.id)) entry.allIds.push(sub.id);
      if (sub.submittedAt && (!entry.fallbackSubmittedAt || String(sub.submittedAt) > String(entry.fallbackSubmittedAt))) {
        entry.fallbackSubmittedAt = sub.submittedAt;
      }

      if (isExcluded) {
        entry.excludedCount += 1;
      } else {
        entry.scores.push(pts);
        if (isValidCk1) entry.validScores.push(pts);
        if (!isApprovedOverride && isFast) entry.invalidFastCount += 1;
        if (!isApprovedOverride && isViolated) entry.invalidViolationCount += 1;
        if (isApprovedOverride && isAutoRejected) entry.approvedOverrideCount += 1;
        entry.recordCount += 1;
        entry.maxReportedAttempts = Math.max(entry.maxReportedAttempts, reportedAttempts);
        if (sub.submittedAt && (!entry.latestSubmittedAt || String(sub.submittedAt) > String(entry.latestSubmittedAt))) {
          entry.latestSubmittedAt = sub.submittedAt;
        }
        if (!entry.hasActiveScore || pts >= entry.bestScore) {
          entry.hasActiveScore = true;
          entry.bestScore = pts;
          entry.bestActiveSub = sub;
        }
      }
    });
    return Array.from(map.values())
      .map(entry => {
        const key = String(entry.studentId || '').trim();
        const baseSub = entry.bestActiveSub || entry;
        const zeroedIfAllExcluded = entry.hasActiveScore
          ? {}
          : { score: 0, finalScore: 0, mcqPoints: 0, correctCount: undefined };
        const gradeVal = Number(String(baseSub.grade || String(printClass || '').split('/')[0] || '').trim()) || 0;
        const deductionRaw = kttxDeductions[`${gradeVal}|${key}`] ?? kttxDeductions[key] ?? 0;
        const deductions = Math.max(0, Math.min(10, Math.round(Number(deductionRaw) || 0)));
        const requiredAttempts = 4 + deductions;
        const topValidScores = entry.validScores.slice().sort((a, b) => b - a).slice(0, requiredAttempts);
        const validCount = entry.validScores.length;
        const kttxScore = topValidScores.length > 0
          ? Math.round((topValidScores.reduce((sum, v) => sum + v, 0) / requiredAttempts) * 10) / 10
          : 0;
        const topAll4 = entry.scores.slice().sort((a, b) => b - a).slice(0, 4);
        const avgTop4 = topAll4.length > 0
          ? Math.round((topAll4.reduce((sum, v) => sum + v, 0) / topAll4.length) * 10) / 10
          : 0;
        const sortedAttempts = entry.attemptsList.slice().sort((a, b) => {
          const cmp = String(a.submittedAt || '').localeCompare(String(b.submittedAt || ''));
          return cmp !== 0 ? cmp : String(a.attemptKey || '').localeCompare(String(b.attemptKey || ''));
        });
        const totalAttempts = entry.excludedCount > 0
          ? entry.recordCount
          : (activePeriod === 'final'
              ? (entry.recordCount > 1 ? entry.recordCount : Math.max(entry.recordCount, entry.maxReportedAttempts))
              : Math.max(entry.recordCount, entry.maxReportedAttempts));
        return {
          ...baseSub,
          ...zeroedIfAllExcluded,
          bestScore: entry.hasActiveScore ? entry.bestScore : 0,
          scores: entry.scores,
          validScores: entry.validScores,
          attemptsList: sortedAttempts,
          invalidFastCount: entry.invalidFastCount,
          invalidViolationCount: entry.invalidViolationCount,
          excludedCount: entry.excludedCount,
          approvedOverrideCount: entry.approvedOverrideCount,
          recordCount: entry.recordCount,
          maxReportedAttempts: entry.maxReportedAttempts,
          allIds: entry.allIds,
          gradeVal,
          deductions,
          requiredAttempts,
          validCount,
          kttxScore,
          kttxColLabel: gradeVal === 10 ? 'KTTX 3' : 'KTTX 2',
          avgTop4,
          totalAttempts,
          submittedAt: entry.latestSubmittedAt || entry.fallbackSubmittedAt || baseSub.submittedAt
        };
      })
      .sort((a, b) => {
        const posA = getRosterIndex(a);
        const posB = getRosterIndex(b);
        if (posA !== posB) return posA - posB;
        return (a.studentId || '').localeCompare(b.studentId || '', undefined, { numeric: true });
      });
  }, [practiceSubs, practiceAttempts, printClass, activePeriod, classRoster, kttxDeductions, excludedPracticeAttemptIds, approvedPracticeAttemptIds]);

  const formatConfirmedTime = (val) => {
    if (!val) return '';
    try {
      const d = typeof val?.toDate === 'function'
        ? val.toDate()
        : (typeof val?.seconds === 'number' ? new Date(val.seconds * 1000) : new Date(val));
      if (isNaN(d.getTime())) return '';
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // 2. Lọc và gom nhóm bài nộp thi chính thức theo đúng đợt: Duy nhất 1 học sinh / 1 mã LMS trong lớp
  // Sắp xếp chính xác theo thứ tự STT sổ điểm / danh sách học sinh của lớp
  const uniqueExamSubs = useMemo(() => {
    const classSubs = (submissions || []).filter(s => s.studentClass === printClass && getRecordPeriod(s) === activePeriod);
    const map = new Map();
    classSubs.forEach(sub => {
      const key = String(sub.studentId || '').trim();
      if (!key) return;
      if (!map.has(key)) {
        map.set(key, sub);
      } else {
        const existing = map.get(key);
        if (sub.scoreConfirmed && !existing.scoreConfirmed) {
          map.set(key, {
            ...existing,
            scoreConfirmed: true,
            scoreConfirmedAt: sub.scoreConfirmedAt || existing.scoreConfirmedAt
          });
        }
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const posA = getRosterIndex(a);
      const posB = getRosterIndex(b);
      if (posA !== posB) return posA - posB;
      return (a.studentId || '').localeCompare(b.studentId || '', undefined, { numeric: true });
    });
  }, [submissions, printClass, activePeriod, classRoster]);

  // 3. Tự động đổi tên file xuất bản in / PDF theo cú pháp tên lớp của Asian School
  const handlePrint = () => {
    const originalTitle = document.title;
    const safeClass = (printClass || 'CHUA_CHON').replace(/[^a-zA-Z0-9]/g, '_');
    const docTitle = printType === 'practice'
      ? (activePeriod === 'final'
          ? `BANG_DIEM_ON_TAP_LOP_${safeClass}_CK1`
          : `BANG_DIEM_ON_TAP_LOP_${safeClass}_GK1`)
      : (activePeriod === 'final'
          ? `BANG_DIEM_THI_CK1_LOP_${safeClass}`
          : `BANG_DIEM_THI_GK1_LOP_${safeClass}`);

    document.title = docTitle;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 1500);
  };

  const handleExportKttxCsv = () => {
    const csvEscape = (val) => {
      const s = String(val ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const headers = [
      'STT',
      'Ma LMS',
      'Ho va Ten',
      'Lop',
      'Cot Diem',
      'Diem Tru',
      'Luot Yeu Cau',
      'Luot Hop Le',
      'Tong Luot Nop',
      'Loai (<2p)',
      'Loai (>2 VP)',
      'Admin Bo Luot',
      'GV Giu Lai',
      'Diem Cao Nhat',
      'Diem TB Quy Doi KTTX',
      'Trang Thai'
    ];
    const rows = uniquePracticeSubs.map((sub, idx) => {
      const matchedRoster = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
      const sttDisplay = matchedRoster?.stt || (idx + 1);
      const pts = sub.bestScore !== undefined ? sub.bestScore : (sub.finalScore !== undefined ? sub.finalScore : (sub.score || 0));
      const statusText = sub.validCount >= sub.requiredAttempts
        ? `Du ${sub.kttxColLabel}`
        : `Thieu ${sub.requiredAttempts - sub.validCount} luot`;
      return [
        sttDisplay,
        sub.studentId || '',
        getCanonicalName(sub),
        sub.studentClass || printClass,
        sub.kttxColLabel,
        sub.deductions,
        sub.requiredAttempts,
        sub.validCount,
        sub.totalAttempts || 1,
        sub.invalidFastCount || 0,
        sub.invalidViolationCount || 0,
        sub.excludedCount || 0,
        sub.approvedOverrideCount || 0,
        pts,
        sub.kttxScore,
        statusText
      ].map(csvEscape).join(',');
    });
    const csvContent = [headers.map(csvEscape).join(','), ...rows].join('\r\n');
    try {
      const safeClass = (printClass || 'CHUA_CHON').replace(/[^a-zA-Z0-9]/g, '_');
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quy_Doi_KTTX_Lop_${safeClass}_CK1.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore in headless/non-DOM environments
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-3xl border-2 border-slate-200/80 flex flex-wrap items-center justify-between gap-4 shadow-sm no-print print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700 uppercase">Mẫu Bảng Điểm:</span>
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setPrintType('exam');
                  if (setPrintPeriod) setPrintPeriod('midterm');
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  printType === 'exam' && activePeriod !== 'final'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                📝 Thi Giữa HK1
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrintType('exam');
                  if (setPrintPeriod) setPrintPeriod('final');
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  printType === 'exam' && activePeriod === 'final'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🎓 Thi Cuối HK1
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrintType('practice');
                  if (setPrintPeriod) setPrintPeriod('final');
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  printType === 'practice' && activePeriod === 'final'
                    ? 'bg-purple-600 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                📖 Ôn Tập Cuối HK1
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrintType('practice');
                  if (setPrintPeriod) setPrintPeriod('midterm');
                }}
                className={`px-3 py-1.5 rounded-lg transition ${
                  printType === 'practice' && activePeriod !== 'final'
                    ? 'bg-slate-600 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🗂️ Ôn Tập Giữa HK1 (Cũ)
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700 uppercase">Chọn Lớp Để In:</span>
            <select
              value={printClass}
              onChange={e => setPrintClass(e.target.value)}
              className="bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-blue-900 focus:outline-none focus:border-blue-600"
            >
              {['8/19', '8/20', '8/21', '8/22', '8/23', '9/20', '9/21', '9/22', '9/23', '9/24', '9/25', '9/26', '10/14', '10/15', '10/16'].map(c => (
                <option key={c} value={c}>Lớp {c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {printType === 'exam' && uniqueExamSubs.some(s => !s.scoreConfirmed) && (
            <button
              type="button"
              onClick={() => handleAdminConfirmBatchScores(
                uniqueExamSubs.filter(s => !s.scoreConfirmed),
                `Lớp ${printClass}`
              )}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
              title={`Xác nhận điểm thay cho ${uniqueExamSubs.filter(s => !s.scoreConfirmed).length} học sinh chưa bấm xác nhận của Lớp ${printClass}`}
            >
              <span>✓</span>
              <span>Xác Nhận Thay Cả Lớp ({uniqueExamSubs.filter(s => !s.scoreConfirmed).length} HS)</span>
            </button>
          )}
          {printType === 'practice' && activePeriod === 'final' && (
            <>
              <button
                type="button"
                onClick={handleExportKttxCsv}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
                title={`Xuất bảng CSV quy đổi điểm KTTX lớp ${printClass} (có cột Điểm Trừ và Điểm TB KTTX)`}
              >
                <span>📥</span>
                <span>Xuất CSV Quy Đổi KTTX Lớp {printClass}</span>
              </button>
              {handleRebuildKttxSheets && (
                <button
                  type="button"
                  onClick={handleRebuildKttxSheets}
                  disabled={isSyncingDrive}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
                  title="Đẩy Điểm Trừ / Số lượt yêu cầu và tính lại bảng Quy_Doi_KTTX trên Google Sheets"
                >
                  <span>🔄</span>
                  <span>{isSyncingDrive ? 'Đang Tính Lại...' : 'Tính Lại Quy_Doi_KTTX (Sheets)'}</span>
                </button>
              )}
            </>
          )}
          {printType === 'practice' && (
            <button
              type="button"
              onClick={() => handleClearPracticeClass(printClass, activePeriod)}
              className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5"
              title={`Xóa toàn bộ dữ liệu ôn tập ${activePeriod === 'final' ? 'Cuối HK1' : 'Giữa HK1'} của Lớp ${printClass}`}
            >
              <span>🗑️</span>
              <span>Xóa Ôn Tập {activePeriod === 'final' ? 'CK1' : 'GK1'} Lớp {printClass}</span>
            </button>
          )}
          {printType === 'practice' && activePeriod === 'midterm' && handleClearAllPracticeByPeriod && (
            <button
              type="button"
              onClick={() => handleClearAllPracticeByPeriod('midterm')}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
              title="Xóa toàn bộ dữ liệu ôn tập Giữa HK1 của tất cả 15 lớp (không xóa bài Thi Giữa HK1 và Ôn tập Cuối HK1)"
            >
              <span>🧹</span>
              <span>Xóa Toàn Bộ Ôn Tập GK1 (Cả 15 Lớp)</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center space-x-2"
          >
            <span>🖨️</span>
            <span>Xác Nhận In Bảng Điểm A4 Ngang</span>
          </button>
        </div>
      </div>

      {/* BẢN XEM TRƯỚC BẢNG ĐIỂM (PREVIEW) */}
      <div className="bg-white text-slate-900 rounded-3xl p-8 border border-slate-300 shadow-2xl space-y-6 font-sans print:shadow-none print:border-none print:p-0 print:rounded-none">
        
        {/* TIÊU ĐỀ TRƯỜNG ASIAN SCHOOL */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
          <div>
            <p className="font-bold text-xs uppercase text-slate-800 tracking-wider">
              TRƯỜNG TIỂU HỌC, THCS & THPT QUỐC TẾ Á CHÂU
            </p>
            <p className="font-extrabold text-sm text-blue-900 uppercase">
              BỘ MÔN TIN HỌC — NĂM HỌC 2026 - 2027
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-600 italic">Áp dụng mẫu khảo thí Asian School</p>
            <p className="text-xs font-bold text-slate-900">LỚP HỌC: {printClass}</p>
          </div>
        </div>

        {printType === 'exam' ? (
          <>
            <div className="text-center space-y-1">
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-950">
                {activePeriod === 'final'
                  ? 'BẢNG TỔNG HỢP ĐIỂM KIỂM TRA ĐÁNH GIÁ CUỐI HỌC KỲ 1'
                  : 'BẢNG TỔNG HỢP ĐIỂM KIỂM TRA ĐÁNH GIÁ GIỮA HỌC KỲ 1'}
              </h2>
              <p className="text-xs font-semibold text-slate-700">
                Thời lượng làm bài: 45 phút • Lớp học: {printClass} • Giáo viên phụ trách: Thầy Trần Gia Huy
              </p>
            </div>

            {/* BẢNG ĐIỂM THI CHÍNH THỨC */}
            <table className="w-full text-left text-xs border border-slate-400">
              <thead className="bg-slate-100 border-b border-slate-400 text-slate-900 font-bold uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center w-12">STT</th>
                  <th className="py-2.5 px-3 border-r border-slate-400">Mã LMS</th>
                  <th className="py-2.5 px-3 border-r border-slate-400">Họ và Tên Học Sinh</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Mã Đề</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Điểm TN</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Điểm TL</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Tổng Điểm</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Xác Nhận Điểm</th>
                  <th className="py-2.5 px-3">Lời Phê / Ghi Chú Của Giáo Viên</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {uniqueExamSubs.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-slate-500 italic">
                      Chưa có dữ liệu bài nộp nào của Lớp {printClass}.
                    </td>
                  </tr>
                ) : (
                  uniqueExamSubs.map((sub, idx) => {
                    const autoScore = sub.mcqPoints !== undefined ? sub.mcqPoints : (sub.score !== undefined ? sub.score : 0);
                    const essayScore = sub.isGraded ? (sub.essayTotal || 0) : 0;
                    const finalScore = sub.finalScore !== undefined ? sub.finalScore : (autoScore + essayScore);

                    const matchedRoster = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
                    const sttDisplay = matchedRoster?.stt || (idx + 1);
                    const confirmedTime = formatConfirmedTime(sub.scoreConfirmedAt);

                    return (
                      <tr key={idx} className="text-slate-900">
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code font-bold">{sttDisplay}</td>
                        <td className="py-2 px-3 border-r border-slate-300 font-mono-code font-bold text-blue-900">{sub.studentId || '—'}</td>
                        <td className="py-2 px-3 border-r border-slate-300 font-bold">
                          <div className="flex items-center justify-between gap-1.5">
                            <span>{getCanonicalName(sub)}</span>
                            {handleExportStudentHtml && (
                              <button
                                type="button"
                                onClick={() => handleExportStudentHtml(sub)}
                                title="Xuất bài làm của học sinh này (giao diện chốt điểm) ra file HTML để gửi đi"
                                className="print:hidden no-print px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-[10px] shrink-0 transition"
                              >
                                📄 HTML
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code">{sub.examCode || '101'}</td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center">{autoScore}</td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center">{sub.isGraded ? essayScore : '—'}</td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-black text-sm text-red-600">{finalScore}</td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center">
                          {sub.scoreConfirmed ? (
                            <span className="inline-flex flex-col items-center text-emerald-700 font-bold text-[11px]">
                              <span>✓ Đã xác nhận</span>
                              {confirmedTime && (
                                <span className="text-[10px] font-mono-code text-emerald-600">
                                  ({confirmedTime})
                                </span>
                              )}
                            </span>
                          ) : (
                            <div className="inline-flex flex-col items-center gap-1">
                              <span className="text-slate-400 italic text-[11px]">Chưa xác nhận</span>
                              <button
                                type="button"
                                onClick={() => handleAdminConfirmScore(sub)}
                                title="Xác nhận điểm thay cho học sinh này (trường hợp học sinh quên bấm xác nhận)"
                                className="print:hidden px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] shadow-sm transition"
                              >
                                ✓ Xác nhận thay
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-3 text-slate-700 italic">
                          {(sub.penaltyPoints > 0 || sub.violations >= 3) ? `[Vi phạm ${sub.violations} lần] ${sub.teacherFeedback || ''}` : (sub.teacherFeedback || '')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* KHỐI KÝ TÊN */}
            <div className="pt-8 flex justify-between items-end text-xs text-slate-800">
              <div>
                <p>Số lượng học sinh nộp bài: <strong>{uniqueExamSubs.length}</strong> học sinh</p>
                <p>Số lượng bài đã chấm: <strong>{uniqueExamSubs.filter(s => s.isGraded).length}</strong> bài</p>
                <p>Số lượng học sinh đã xác nhận điểm: <strong>{uniqueExamSubs.filter(s => s.scoreConfirmed).length}/{uniqueExamSubs.length}</strong> học sinh</p>
              </div>
              <div className="text-center space-y-12">
                <p className="italic">Thành phố Hồ Chí Minh, ngày ...... tháng ...... năm 2026</p>
                <p className="font-black uppercase text-sm">
                  GIÁO VIÊN BỘ MÔN TIN HỌC<br/><br/><br/>
                  <span className="text-blue-950 font-bold">Thầy Trần Gia Huy</span>
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="text-center space-y-1">
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-950">
                {activePeriod === 'final'
                  ? 'BẢNG TỔNG HỢP KẾT QUẢ ÔN TẬP ĐỀ CƯƠNG TIN HỌC — CUỐI HỌC KỲ 1'
                  : 'BẢNG TỔNG HỢP KẾT QUẢ ÔN TẬP ĐỀ CƯƠNG TIN HỌC — GIỮA HỌC KỲ 1'}
              </h2>
              <p className="text-xs font-semibold text-slate-700">
                {activePeriod === 'final'
                  ? `Đánh giá số lần rèn luyện & điểm số ôn tập (Thang điểm 10, quy đổi KTTX từ 4 lượt) • Lớp ${printClass} • Giáo viên phụ trách: Thầy Trần Gia Huy`
                  : `Đánh giá số lần rèn luyện & điểm số ôn tập đề cương • Lớp ${printClass} • Giáo viên phụ trách: Thầy Trần Gia Huy`}
              </p>
            </div>

            {activePeriod === 'final' && (
              <div className="no-print print:hidden rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs text-indigo-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Quy định số lượt KTTX &amp; duyệt lượt làm:</strong> Mặc định mỗi HS tính TB <strong>4 lượt hợp lệ</strong> (≥ 2 phút, ≤ 2 vi phạm). Sửa ô <strong>Lượt Y/C</strong> hoặc <strong>Trừ</strong> để tăng số lượt yêu cầu; bấm <strong>📋 Chọn lượt</strong> ở từng HS để <strong>🚫 Bỏ lượt</strong> sự cố 0 điểm hoặc bấm <strong>✅ Giữ lại</strong> nếu muốn công nhận lượt bị loại tự động (&lt;2p / &gt;2 VP), rồi bấm <em>Tính Lại Quy_Doi_KTTX (Sheets)</em> để đồng bộ Google Sheets.
                </span>
              </div>
            )}

            {/* BẢNG ĐIỂM ÔN TẬP ĐỀ CƯƠNG */}
            <table className="w-full text-left text-xs border border-slate-400">
              <thead className="bg-slate-100 border-b border-slate-400 text-slate-900 font-bold uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center w-12">STT</th>
                  <th className="py-2.5 px-3 border-r border-slate-400">Mã LMS</th>
                  <th className="py-2.5 px-3 border-r border-slate-400">Họ và Tên Học Sinh</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">
                    {activePeriod === 'final' ? 'Hợp Lệ / Tổng Nộp' : 'Số Lần Làm'}
                  </th>
                  {activePeriod === 'final' && (
                    <th className="py-2.5 px-3 border-r border-slate-400 text-center w-36">Lượt Y/C • Trừ</th>
                  )}
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">
                    {activePeriod === 'final' ? 'Quy Đổi KTTX' : 'Điểm Đạt (Cao Nhất)'}
                  </th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Đúng/Tổng</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Thời Điểm Nộp</th>
                  <th className="py-2.5 px-3 border-r border-slate-400 text-center">Đánh Giá (≥ 6.0)</th>
                  <th className="py-2.5 px-3 border-r border-slate-400">Ghi Chú Tiến Độ</th>
                  <th className="py-2.5 px-3 text-center print:hidden no-print w-12">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {uniquePracticeSubs.length === 0 ? (
                  <tr>
                    <td colSpan={activePeriod === 'final' ? 11 : 10} className="py-8 text-center text-slate-500 italic">
                      Chưa có dữ liệu bài làm ôn tập đề cương {activePeriod === 'final' ? 'Cuối HK1' : 'Giữa HK1'} nào của Lớp {printClass}.
                    </td>
                  </tr>
                ) : (
                  uniquePracticeSubs.map((sub, idx) => {
                    const pts = sub.bestScore !== undefined ? sub.bestScore : (sub.finalScore !== undefined ? sub.finalScore : (sub.score || 0));
                    const isPass = (activePeriod === 'final' ? sub.kttxScore : pts) >= 6.0;
                    const attempts = sub.totalAttempts || sub.attemptNumber || 1;
                    const matchedRoster = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
                    const sttDisplay = matchedRoster?.stt || (idx + 1);
                    const studentName = getCanonicalName(sub);
                    const rowExpandKey = `${sub.studentClass || printClass}:${sub.studentId || idx}`;
                    const isExpanded = expandedStudentKey === rowExpandKey;
                    const attemptsList = Array.isArray(sub.attemptsList) ? sub.attemptsList : [];

                    return (
                      <React.Fragment key={rowExpandKey}>
                        <tr className="text-slate-900">
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code font-bold">{sttDisplay}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-mono-code font-bold text-blue-900">{sub.studentId || '—'}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-bold">
                            <div className="flex items-center justify-between gap-1.5">
                              <span>{studentName}</span>
                              {handleExportStudentHtml && (
                                <button
                                  type="button"
                                  onClick={() => handleExportStudentHtml(sub)}
                                  title="Xuất bài làm của học sinh này (giao diện chốt điểm) ra file HTML để gửi đi"
                                  className="print:hidden no-print px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-[10px] shrink-0 transition"
                                >
                                  📄 HTML
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code font-bold text-amber-900">
                            {activePeriod === 'final' ? (
                              <div className="space-y-0.5">
                                <div>{sub.validCount}/{sub.requiredAttempts} ({attempts} lượt)</div>
                                {(sub.invalidFastCount > 0 || sub.invalidViolationCount > 0) && (
                                  <div className="text-[10px] font-normal text-rose-600">
                                    Loại: {[sub.invalidFastCount > 0 ? `${sub.invalidFastCount} <2p` : '', sub.invalidViolationCount > 0 ? `${sub.invalidViolationCount} >2 VP` : ''].filter(Boolean).join(', ')}
                                  </div>
                                )}
                                {sub.excludedCount > 0 && (
                                  <div className="text-[10px] font-semibold text-amber-700">
                                    Đã bỏ: {sub.excludedCount} lượt
                                  </div>
                                )}
                                {sub.approvedOverrideCount > 0 && (
                                  <div className="text-[10px] font-semibold text-emerald-700">
                                    GV giữ lại: {sub.approvedOverrideCount} lượt
                                  </div>
                                )}
                              </div>
                            ) : (
                              `${attempts} lượt`
                            )}
                            {attemptsList.length > 0 && (
                              <div className="mt-1 print:hidden no-print">
                                <button
                                  type="button"
                                  aria-label={`Chọn lượt làm ${studentName || sub.studentId}`}
                                  aria-expanded={isExpanded}
                                  onClick={() => setExpandedStudentKey(isExpanded ? null : rowExpandKey)}
                                  className={`px-2 py-0.5 rounded border text-[10px] font-semibold transition ${
                                    isExpanded
                                      ? 'bg-slate-800 text-white border-slate-800'
                                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                                  }`}
                                >
                                  {isExpanded ? '▲ Ẩn lượt' : `📋 Chọn lượt (${attemptsList.length})`}
                                </button>
                              </div>
                            )}
                          </td>
                        {activePeriod === 'final' && (
                          <td className="py-2 px-2 border-r border-slate-300 text-center">
                            <div className="print:hidden no-print inline-flex items-center gap-1.5">
                              <label className="inline-flex flex-col items-center text-[10px] font-semibold text-indigo-900">
                                <span>Lượt Y/C</span>
                                <input
                                  type="number"
                                  min={4}
                                  max={14}
                                  value={sub.requiredAttempts}
                                  aria-label={`Số lượt yêu cầu ${studentName || sub.studentId}`}
                                  onChange={e => handleUpdateRequiredAttempts(sub.gradeVal, sub.studentId, e.target.value)}
                                  className="w-12 px-1 py-1 text-center border border-indigo-300 bg-indigo-50/40 rounded font-bold text-xs text-indigo-950"
                                />
                              </label>
                              <label className="inline-flex flex-col items-center text-[10px] font-semibold text-slate-600">
                                <span>Trừ</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={10}
                                  value={sub.deductions}
                                  aria-label={`Điểm trừ ${studentName || sub.studentId}`}
                                  onChange={e => handleUpdateDeduction(sub.gradeVal, sub.studentId, e.target.value)}
                                  className="w-12 px-1 py-1 text-center border border-slate-300 rounded font-bold text-xs"
                                />
                              </label>
                            </div>
                            <span className="hidden print:inline font-mono-code font-bold">{sub.requiredAttempts} ({sub.deductions})</span>
                          </td>
                        )}
                        <td className="py-2 px-3 border-r border-slate-300 text-center">
                          {activePeriod === 'final' ? (
                            <div className="space-y-0.5">
                              <div className="font-black text-sm text-blue-900">{sub.kttxScore}</div>
                              <div className="text-[10px] text-slate-500">Cao nhất: {pts}</div>
                            </div>
                          ) : (
                            <span className="font-black text-sm text-red-600">{pts}</span>
                          )}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code text-slate-700">
                          {sub.correctCount !== undefined ? `${sub.correctCount}/${sub.totalQuestions || (Number(sub.grade) === 10 ? 19 : 28)}` : '—'}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code text-[11px] text-slate-600">
                          {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-bold">
                          {isPass ? (
                            <span className="text-emerald-700 font-black">✓ Đạt yêu cầu</span>
                          ) : (
                            <span className="text-amber-700 font-semibold">Cần rèn thêm</span>
                          )}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-300 text-slate-700 italic">
                          {activePeriod === 'final'
                            ? (sub.validCount >= sub.requiredAttempts
                              ? `✓ Đủ ${sub.kttxColLabel} (${sub.validCount}/${sub.requiredAttempts})`
                              : `Thiếu ${sub.requiredAttempts - sub.validCount} lượt (${sub.validCount}/${sub.requiredAttempts})`)
                            : (attempts >= 5 && isPass ? 'Đủ điều kiện dự thi GK1' : `Đã rèn luyện ${attempts} lượt`)}
                        </td>
                        <td className="py-2 px-3 text-center print:hidden no-print">
                          <button
                            type="button"
                            onClick={() => {
                              const targetIds = sub.allIds && sub.allIds.length > 0 ? (sub.allIds.length === 1 ? sub.allIds[0] : sub.allIds) : sub.id;
                              handleDeletePracticeSubmission(targetIds, getCanonicalName(sub) || sub.fullName || sub.studentId);
                            }}
                            title={`Xóa toàn bộ lượt làm ${activePeriod === 'final' ? 'Cuối HK1' : 'Giữa HK1'} của học sinh này`}
                            className="p-1 hover:bg-rose-100 text-rose-600 rounded transition"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50/95 print:hidden no-print">
                          <td colSpan={activePeriod === 'final' ? 11 : 10} className="p-3 border-b border-slate-300">
                            <div className="rounded-xl border border-slate-300 bg-white overflow-hidden shadow-sm">
                              <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-800">
                                <span>Chi tiết {attemptsList.length} lượt làm của {studentName || sub.studentId} ({sub.studentId})</span>
                                <span className="font-normal text-slate-600">Bấm &ldquo;Giữ lại&rdquo; để công nhận lượt bị loại (&lt;2p / &gt;2 VP), hoặc &ldquo;Bỏ lượt này&rdquo; để loại lượt sự cố khỏi KTTX</span>
                              </div>
                              <table className="w-full text-left text-[11px]">
                                <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                                  <tr>
                                    <th className="py-1.5 px-2.5 text-center">Lần</th>
                                    <th className="py-1.5 px-2.5">Thời Điểm Nộp</th>
                                    <th className="py-1.5 px-2.5 text-center">Điểm</th>
                                    <th className="py-1.5 px-2.5 text-center">Đúng/Tổng</th>
                                    <th className="py-1.5 px-2.5 text-center">Thời Lượng</th>
                                    <th className="py-1.5 px-2.5 text-center">Vi Phạm</th>
                                    <th className="py-1.5 px-2.5 text-center">Trạng Thái</th>
                                    <th className="py-1.5 px-2.5 text-center">Thao Tác</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {attemptsList.map((att, aIdx) => {
                                    const isZeroAlert = !att.isExcluded && att.score === 0;
                                    const rowCls = att.isExcluded
                                      ? 'bg-amber-50/70 text-slate-400'
                                      : (isZeroAlert ? 'bg-rose-50/60 text-slate-800' : 'text-slate-800');
                                    const invalidReasons = [];
                                    if (att.isFast) invalidReasons.push('<2p');
                                    if (att.isViolated) invalidReasons.push('>2 VP');
                                    return (
                                      <tr key={att.attemptKey || aIdx} className={rowCls}>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code font-bold">#{aIdx + 1}</td>
                                        <td className="py-1.5 px-2.5 font-mono-code">
                                          {att.submittedAt ? new Date(att.submittedAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}
                                        </td>
                                        <td className={`py-1.5 px-2.5 text-center font-black ${att.isExcluded ? 'line-through text-slate-400' : (att.score === 0 ? 'text-rose-700' : 'text-blue-900')}`}>
                                          {att.score}
                                        </td>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code">
                                          {att.correctCount !== undefined ? `${att.correctCount}/${att.totalQuestions || (Number(sub.grade) === 10 ? 19 : 28)}` : '—'}
                                        </td>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code">{att.durationFormatted}</td>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code">{att.violations}</td>
                                        <td className="py-1.5 px-2.5 text-center">
                                          {att.isExcluded ? (
                                            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300">
                                              🚫 Admin đã bỏ
                                            </span>
                                          ) : att.isApprovedOverride && att.isAutoRejected ? (
                                            <span
                                              title={`Lượt gốc bị loại (${invalidReasons.join(', ')}), giáo viên đã duyệt giữ lại`}
                                              className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold border border-emerald-300"
                                            >
                                              ✅ GV đã giữ lại
                                            </span>
                                          ) : att.isValidCk1 ? (
                                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                                              ✓ Hợp lệ
                                            </span>
                                          ) : (
                                            <span className="inline-block px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold border border-rose-200">
                                              Loại ({invalidReasons.join(', ')})
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-1.5 px-2.5 text-center">
                                          <div className="inline-flex items-center justify-center gap-1 flex-wrap">
                                            {!att.isExcluded && att.isAutoRejected && (
                                              <button
                                                type="button"
                                                disabled={!att.attemptKey}
                                                onClick={() => toggleApproveAttempt(att.attemptKey, { studentName, score: att.score })}
                                                aria-label={att.isApprovedOverride ? `Hủy giữ lại lượt ${aIdx + 1} của ${studentName || sub.studentId}` : `Giữ lại lượt ${aIdx + 1} của ${studentName || sub.studentId}`}
                                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                                                  att.isApprovedOverride
                                                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                                                }`}
                                              >
                                                {att.isApprovedOverride ? '↩️ Hủy giữ lại' : '✅ Giữ lại'}
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              disabled={!att.attemptKey}
                                              onClick={() => toggleExcludeAttempt(att.attemptKey, { studentName, score: att.score })}
                                              aria-label={att.isExcluded ? `Khôi phục lượt ${aIdx + 1} của ${studentName || sub.studentId}` : `Bỏ lượt ${aIdx + 1} của ${studentName || sub.studentId}`}
                                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                                                att.isExcluded
                                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                                                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                                              }`}
                                            >
                                              {att.isExcluded ? '↩️ Khôi phục' : '🚫 Bỏ lượt này'}
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* KHỐI KÝ TÊN */}
            <div className="pt-8 flex justify-between items-end text-xs text-slate-800">
              <div>
                <p>Tổng số học sinh ôn tập: <strong>{uniquePracticeSubs.length}</strong> học sinh</p>
                <p>Số học sinh đạt chuẩn (≥ 6.0đ): <strong>{uniquePracticeSubs.filter(s => (s.bestScore >= 6.0 || s.finalScore >= 6.0 || s.score >= 6.0)).length}</strong> học sinh</p>
              </div>
              <div className="text-center space-y-12">
                <p className="italic">Thành phố Hồ Chí Minh, ngày ...... tháng ...... năm 2026</p>
                <p className="font-black uppercase text-sm">
                  GIÁO VIÊN BỘ MÔN TIN HỌC<br/><br/><br/>
                  <span className="text-blue-950 font-bold">Thầy Trần Gia Huy</span>
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
