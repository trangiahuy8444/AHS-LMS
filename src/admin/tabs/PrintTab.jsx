import React, { useMemo, useState, useEffect } from 'react';
import { useAdmin } from '../AdminContext.js';
import { getStudentsByClass, verifyStudentLms } from '../../core/roster-data.js';
import { submissionRows } from '../practiceSubmissions.js';
import {
  MAX_KTTX_DEDUCTIONS,
  MAX_KTTX_REQUIRED_ATTEMPTS,
  ALL_PRINT_CLASSES,
  buildPracticeStudentSummaries,
  buildExamStudentSummaries,
  computeClassPracticeProgress,
  computeClassExamProgress,
  buildProgressReminderText,
  getRosterOrderIndex
} from '../classProgressCheck.js';

function toLocalDateTimeInputValue(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalDateTimeInputValue(localStr) {
  if (!localStr || !String(localStr).trim()) return '';
  const d = new Date(localStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString();
}

function formatShortVnDateTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
}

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
    handleUpdateClassKttxRule,
    handleSetStudentSelectedAttempts,
    isSyncingDrive = false,
    cloudStatus = {},
    config = {},
    setConfig
  } = useAdmin();

  const [expandedStudentKey, setExpandedStudentKey] = useState(null);
  const [progressFilter, setProgressFilter] = useState('all'); // 'all' | 'pending' | 'complete'
  const [showMissingInTable, setShowMissingInTable] = useState(false);
  const [showAllClassesOverview, setShowAllClassesOverview] = useState(false);
  const [copiedReminder, setCopiedReminder] = useState(false);
  const activePeriod = printPeriod === 'midterm' ? 'midterm' : 'final';

  const loadedClassesList = Array.isArray(cloudStatus?.practiceLoadedClasses) ? cloudStatus.practiceLoadedClasses : [];
  const isCurrentClassPracticeReady = Boolean(
    cloudStatus?.practiceLoaded ||
    loadedClassesList.includes(printClass)
  );
  const isLoadingCurrentPracticeClass = printType === 'practice' && Boolean(cloudStatus?.practiceLoading) && !isCurrentClassPracticeReady;
  const isLoadingOtherClasses = printType === 'practice' && Boolean(cloudStatus?.practiceLoading) && !cloudStatus?.practiceLoaded;

  useEffect(() => {
    if (printType === 'practice' && printClass && !isCurrentClassPracticeReady) {
      window.AsianSchoolCloud?.loadPracticeClass?.(printClass);
    }
  }, [printType, printClass, isCurrentClassPracticeReady]);

  useEffect(() => {
    setCopiedReminder(false);
  }, [printClass, printType, activePeriod]);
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
  const kttxClassRules = useMemo(
    () => (config && config.kttxClassRules && typeof config.kttxClassRules === 'object' ? config.kttxClassRules : {}),
    [config]
  );
  const kttxStudentSelectedAttempts = useMemo(
    () => (config && config.kttxStudentSelectedAttempts && typeof config.kttxStudentSelectedAttempts === 'object' ? config.kttxStudentSelectedAttempts : {}),
    [config]
  );

  const classRule = useMemo(
    () => (activePeriod === 'final' && kttxClassRules[printClass] && typeof kttxClassRules[printClass] === 'object'
      ? kttxClassRules[printClass]
      : {}),
    [activePeriod, kttxClassRules, printClass]
  );
  const pickMode = ['first', 'latest', 'highest'].includes(classRule.pickMode) ? classRule.pickMode : 'highest';
  const startMs = classRule.startAt ? Date.parse(classRule.startAt) : NaN;
  const endMs = classRule.endAt ? Date.parse(classRule.endAt) : NaN;
  const hasTimeWindow = Number.isFinite(startMs) || Number.isFinite(endMs);
  const hasCustomClassRule = hasTimeWindow || pickMode !== 'highest';

  const updateClassKttxRule = (className, rulePatch) => {
    if (typeof handleUpdateClassKttxRule === 'function') {
      handleUpdateClassKttxRule(className, rulePatch);
      return;
    }
    const cleanClass = String(className || '').trim();
    if (!cleanClass) return;
    const nextRules = { ...kttxClassRules };
    if (rulePatch === null) {
      delete nextRules[cleanClass];
    } else {
      const mergedRule = { ...(kttxClassRules[cleanClass] || {}), ...(rulePatch || {}) };
      const mode = ['first', 'latest', 'highest'].includes(mergedRule.pickMode) ? mergedRule.pickMode : 'highest';
      const startAt = String(mergedRule.startAt || '').trim();
      const endAt = String(mergedRule.endAt || '').trim();
      if (!startAt && !endAt && mode === 'highest') {
        delete nextRules[cleanClass];
      } else {
        nextRules[cleanClass] = { startAt, endAt, pickMode: mode };
      }
    }
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.({ kttxClassRules: nextRules });
      if (setConfig) setConfig(updated || { ...config, kttxClassRules: nextRules });
    } catch {
      if (setConfig) setConfig({ ...config, kttxClassRules: nextRules });
    }
  };

  const setStudentSelectedAttempts = (gradeVal, studentId, attemptKeysOrNull) => {
    if (typeof handleSetStudentSelectedAttempts === 'function') {
      handleSetStudentSelectedAttempts(gradeVal, studentId, attemptKeysOrNull);
      return;
    }
    const cleanId = String(studentId || '').trim();
    if (!cleanId) return;
    const mapKey = `${gradeVal}|${cleanId}`;
    const nextSel = { ...kttxStudentSelectedAttempts };
    if (attemptKeysOrNull === null) {
      delete nextSel[mapKey];
    } else {
      nextSel[mapKey] = Array.from(new Set((Array.isArray(attemptKeysOrNull) ? attemptKeysOrNull : []).map(k => String(k || '').trim()).filter(Boolean)));
    }
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.({ kttxStudentSelectedAttempts: nextSel });
      if (setConfig) setConfig(updated || { ...config, kttxStudentSelectedAttempts: nextSel });
    } catch {
      if (setConfig) setConfig({ ...config, kttxStudentSelectedAttempts: nextSel });
    }
  };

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
    const parsed = Math.max(0, Math.min(MAX_KTTX_DEDUCTIONS, Math.round(Number(rawVal) || 0)));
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
    const parsedAttempts = Math.max(4, Math.min(MAX_KTTX_REQUIRED_ATTEMPTS, Math.round(Number(rawAttempts) || 4)));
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

  const getRosterIndex = (sub) => getRosterOrderIndex(classRoster, sub);

  const allPracticeRows = useMemo(
    () => submissionRows([], practiceSubs || [], practiceAttempts || []),
    [practiceSubs, practiceAttempts]
  );

  // 1. Lọc và gom nhóm bài nộp ôn tập theo đúng đợt (Cuối HK1 / Giữa HK1) & Duy nhất 1 HS / Mã LMS
  const uniquePracticeSubs = useMemo(() => buildPracticeStudentSummaries({
    className: printClass,
    allPracticeRows,
    activePeriod,
    roster: classRoster,
    kttxDeductions,
    excludedPracticeAttemptIds,
    approvedPracticeAttemptIds,
    kttxClassRules,
    kttxStudentSelectedAttempts
  }), [allPracticeRows, printClass, activePeriod, classRoster, kttxDeductions, excludedPracticeAttemptIds, approvedPracticeAttemptIds, kttxClassRules, kttxStudentSelectedAttempts]);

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
  const uniqueExamSubs = useMemo(() => buildExamStudentSummaries({
    className: printClass,
    submissions,
    activePeriod,
    roster: classRoster
  }), [submissions, printClass, activePeriod, classRoster]);

  // 2b. Kiểm tra tiến độ làm bài của lớp hiện tại & tổng quan 15 lớp
  const practiceProgress = useMemo(() => computeClassPracticeProgress({
    className: printClass,
    roster: classRoster,
    uniquePracticeSubs,
    activePeriod,
    kttxDeductions
  }), [printClass, classRoster, uniquePracticeSubs, activePeriod, kttxDeductions]);

  const examProgress = useMemo(() => computeClassExamProgress({
    className: printClass,
    roster: classRoster,
    uniqueExamSubs
  }), [printClass, classRoster, uniqueExamSubs]);

  const activeProgress = printType === 'exam' ? examProgress : practiceProgress;

  const allClassesSummary = useMemo(() => {
    if (!showAllClassesOverview) return [];
    return ALL_PRINT_CLASSES.map((cls) => {
      const clsRoster = getStudentsByClass(cls) || [];
      if (printType === 'exam') {
        const clsExamSubs = buildExamStudentSummaries({
          className: cls,
          submissions,
          activePeriod,
          roster: clsRoster
        });
        return computeClassExamProgress({
          className: cls,
          roster: clsRoster,
          uniqueExamSubs: clsExamSubs
        });
      }
      const clsPracticeSubs = buildPracticeStudentSummaries({
        className: cls,
        allPracticeRows,
        activePeriod,
        roster: clsRoster,
        kttxDeductions,
        excludedPracticeAttemptIds,
        approvedPracticeAttemptIds,
        kttxClassRules,
        kttxStudentSelectedAttempts
      });
      return computeClassPracticeProgress({
        className: cls,
        roster: clsRoster,
        uniquePracticeSubs: clsPracticeSubs,
        activePeriod,
        kttxDeductions
      });
    });
  }, [showAllClassesOverview, printType, submissions, activePeriod, allPracticeRows, kttxDeductions, excludedPracticeAttemptIds, approvedPracticeAttemptIds, kttxClassRules, kttxStudentSelectedAttempts]);

  const displayedExamRows = useMemo(() => {
    const missingRows = (progressFilter === 'pending' || (progressFilter === 'all' && showMissingInTable))
      ? examProgress.notSubmitted.map((st) => ({
          _isMissingPlaceholder: true,
          stt: st.stt,
          studentId: st.studentId,
          fullName: st.fullName,
          studentClass: printClass
        }))
      : [];
    const submittedList = progressFilter === 'pending' ? [] : uniqueExamSubs;
    return [...submittedList, ...missingRows].sort((a, b) => {
      const posA = getRosterIndex(a);
      const posB = getRosterIndex(b);
      if (posA !== posB) return posA - posB;
      return String(a.studentId || '').localeCompare(String(b.studentId || ''), undefined, { numeric: true });
    });
  }, [uniqueExamSubs, examProgress.notSubmitted, showMissingInTable, progressFilter, printClass, classRoster]);

  const displayedPracticeRows = useMemo(() => {
    const isRowComplete = (sub) => (activePeriod === 'final' ? (sub.validCount || 0) >= (sub.requiredAttempts || 4) : true);
    const filteredSubs = progressFilter === 'complete'
      ? uniquePracticeSubs.filter(isRowComplete)
      : (progressFilter === 'pending'
          ? uniquePracticeSubs.filter(s => !isRowComplete(s))
          : uniquePracticeSubs);
    const missingRows = (progressFilter === 'pending' || (progressFilter === 'all' && showMissingInTable))
      ? practiceProgress.notSubmitted.map((st) => ({
          _isMissingPlaceholder: true,
          stt: st.stt,
          studentId: st.studentId,
          fullName: st.fullName,
          studentClass: printClass,
          grade: st.gradeVal,
          gradeVal: st.gradeVal,
          deductions: st.deductions,
          requiredAttempts: st.requiredAttempts,
          validCount: 0,
          totalAttempts: 0,
          invalidFastCount: 0,
          invalidViolationCount: 0,
          excludedCount: 0,
          outsideWindowCount: 0,
          approvedOverrideCount: 0,
          bestScore: 0,
          kttxScore: 0,
          kttxColLabel: st.kttxColLabel,
          attemptsList: []
        }))
      : [];
    return [...filteredSubs, ...missingRows].sort((a, b) => {
      const posA = getRosterIndex(a);
      const posB = getRosterIndex(b);
      if (posA !== posB) return posA - posB;
      return String(a.studentId || '').localeCompare(String(b.studentId || ''), undefined, { numeric: true });
    });
  }, [uniquePracticeSubs, practiceProgress.notSubmitted, activePeriod, progressFilter, showMissingInTable, printClass, classRoster]);

  const handleCopyProgressReminder = async () => {
    const text = buildProgressReminderText({
      className: printClass,
      printType,
      activePeriod,
      progress: activeProgress
    });
    if (!text) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand?.('copy');
        document.body.removeChild(ta);
      }
      setCopiedReminder(true);
      setTimeout(() => setCopiedReminder(false), 2500);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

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
    const exportSource = showMissingInTable ? displayedPracticeRows : uniquePracticeSubs;
    const rows = exportSource.map((sub, idx) => {
      const matchedRoster = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
      const sttDisplay = sub.stt || matchedRoster?.stt || (idx + 1);
      const pts = sub._isMissingPlaceholder ? 0 : (sub.bestScore !== undefined ? sub.bestScore : (sub.finalScore !== undefined ? sub.finalScore : (sub.score || 0)));
      const statusText = sub._isMissingPlaceholder
        ? `Chua nop bai (0/${sub.requiredAttempts})`
        : (sub.validCount >= sub.requiredAttempts
            ? `Du ${sub.kttxColLabel}`
            : `Thieu ${sub.requiredAttempts - sub.validCount} luot`);
      return [
        sttDisplay,
        sub.studentId || '',
        sub._isMissingPlaceholder ? (sub.fullName || '') : getCanonicalName(sub),
        sub.studentClass || printClass,
        sub.kttxColLabel,
        sub.deductions,
        sub.requiredAttempts,
        sub.validCount,
        sub._isMissingPlaceholder ? 0 : (sub.totalAttempts || 1),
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

        {/* CẢNH BÁO ĐANG TẢI FIRESTORE */}
        {isLoadingCurrentPracticeClass && (
          <div className="no-print print:hidden rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950 flex items-center gap-2">
            <span>⏳</span>
            <span>Đang ưu tiên tải dữ liệu ôn tập Lớp {printClass} từ máy chủ Firestore… (chỉ mất vài giây)</span>
          </div>
        )}

        {/* BẢNG KIỂM TRA TIẾN ĐỘ LỚP */}
        {(() => {
          const baseRowCount = printType === 'exam' ? uniqueExamSubs.length : uniquePracticeSubs.length;
          const allFilterCount = (showMissingInTable && activeProgress.totalRoster > 0)
            ? baseRowCount + activeProgress.notSubmittedCount
            : baseRowCount;
          const completedPct = activeProgress.totalRoster > 0
            ? Math.min(100, Math.round((activeProgress.completedCount / activeProgress.totalRoster) * 100))
            : 0;
          const incompletePct = activeProgress.totalRoster > 0
            ? Math.min(100 - completedPct, Math.round((activeProgress.incompleteCount / activeProgress.totalRoster) * 100))
            : 0;
          const isLoadingPractice = isLoadingCurrentPracticeClass;
          const cardTone = isLoadingPractice
            ? 'border-amber-300 bg-amber-50/50'
            : (activeProgress.isClassComplete
                ? 'border-emerald-300 bg-emerald-50/70'
                : (activeProgress.totalRoster === 0 ? 'border-slate-200 bg-slate-50/70' : 'border-amber-300 bg-amber-50/50'));

          return (
            <div className={`no-print print:hidden rounded-2xl border p-4 space-y-3 text-xs ${cardTone}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-slate-900 text-sm">
                    📊 Kiểm Tra Tiến Độ Lớp {printClass}
                  </span>
                  {isLoadingPractice ? (
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px]">
                      ⏳ Đang tải từ máy chủ...
                    </span>
                  ) : activeProgress.totalRoster === 0 ? (
                    <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 font-bold text-[11px]">
                      Chưa có danh sách lớp chuẩn
                    </span>
                  ) : activeProgress.isClassComplete ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-[11px] shadow-sm">
                      ✅ ĐÃ LÀM ĐỦ BÀI ({activeProgress.completedCount}/{activeProgress.totalRoster} HS • 100%)
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-extrabold text-[11px]">
                      ⚠️ CHƯA ĐỦ BÀI — Đủ {activeProgress.completedCount}/{activeProgress.totalRoster} HS ({activeProgress.percentComplete}%) • Còn {activeProgress.pendingCount} HS chưa xong
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyProgressReminder}
                    className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] transition ${
                      copiedReminder
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                    }`}
                    title="Sao chép danh sách học sinh chưa nộp / thiếu lượt để gửi nhắc nhở lớp"
                  >
                    {copiedReminder ? '✓ Đã sao chép' : '📋 Copy danh sách nhắc nhở'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllClassesOverview(v => !v)}
                    aria-expanded={showAllClassesOverview}
                    className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] transition ${
                      showAllClassesOverview
                        ? 'bg-slate-800 text-white border-slate-900'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                    }`}
                  >
                    {showAllClassesOverview ? '▲ Ẩn tổng quan 15 lớp' : '🏫 Tổng quan 15 lớp'}
                  </button>
                </div>
              </div>

              {isLoadingPractice ? (
                <div className="rounded-xl border border-amber-200 bg-white/90 px-3 py-2.5 text-xs font-medium text-amber-950">
                  ⏳ Đang tải đủ các lượt làm của Lớp {printClass} từ máy chủ ({loadedClassesList.length}/{cloudStatus?.practiceTotalClasses || 15} lớp đã tải)…
                </div>
              ) : (
                <>
                  {activeProgress.totalRoster > 0 && (
                    <>
                      <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden flex">
                        {completedPct > 0 && (
                          <div
                            className="bg-emerald-500 h-full transition-all"
                            style={{ width: `${completedPct}%` }}
                            title={`Đủ bài: ${activeProgress.completedCount} HS`}
                          />
                        )}
                        {incompletePct > 0 && (
                          <div
                            className="bg-amber-400 h-full transition-all"
                            style={{ width: `${incompletePct}%` }}
                            title={`Đang thiếu lượt: ${activeProgress.incompleteCount} HS`}
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">
                            Đủ bài: {activeProgress.completedCount}/{activeProgress.totalRoster} HS
                          </span>
                          {printType === 'practice' && activePeriod === 'final' && (
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                              Thiếu lượt: {activeProgress.incompleteCount} HS
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-bold">
                            Chưa nộp: {activeProgress.notSubmittedCount} HS
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setProgressFilter('all')}
                            className={`px-2.5 py-1 rounded-lg border font-bold transition ${
                              progressFilter === 'all'
                                ? 'bg-slate-800 text-white border-slate-900'
                                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                            }`}
                          >
                            Tất cả ({allFilterCount})
                          </button>
                          <button
                            type="button"
                            onClick={() => setProgressFilter('pending')}
                            className={`px-2.5 py-1 rounded-lg border font-bold transition ${
                              progressFilter === 'pending'
                                ? 'bg-rose-600 text-white border-rose-700'
                                : 'bg-white hover:bg-rose-50 text-rose-800 border-rose-300'
                            }`}
                          >
                            ⚠️ Chưa đủ bài ({activeProgress.pendingCount} HS)
                          </button>
                          <button
                            type="button"
                            onClick={() => setProgressFilter('complete')}
                            className={`px-2.5 py-1 rounded-lg border font-bold transition ${
                              progressFilter === 'complete'
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300'
                            }`}
                          >
                            ✅ Đã đủ bài ({activeProgress.completedCount} HS)
                          </button>
                          <button
                            type="button"
                            aria-pressed={showMissingInTable}
                            onClick={() => setShowMissingInTable(v => !v)}
                            className={`px-2.5 py-1 rounded-lg border font-bold transition ${
                              showMissingInTable
                                ? 'bg-indigo-600 text-white border-indigo-700'
                                : 'bg-white hover:bg-indigo-50 text-indigo-800 border-indigo-300'
                            }`}
                          >
                            👥 {showMissingInTable ? 'Ẩn HS chưa nộp' : 'Hiện HS chưa nộp trong bảng'} ({activeProgress.notSubmittedCount} HS)
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {!activeProgress.isClassComplete && activeProgress.totalRoster > 0 && (
                    <div className="space-y-2">
                      {activeProgress.notSubmitted.length > 0 && (
                        <div className="rounded-xl border border-rose-200 bg-white/90 px-3 py-2 space-y-1">
                          <div className="font-bold text-rose-800 text-[11px]">
                            ❌ Chưa nộp bài ({activeProgress.notSubmitted.length} HS):
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {activeProgress.notSubmitted.map(st => (
                              <span
                                key={st.studentId || st.fullName}
                                className="inline-block px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-[11px] font-medium"
                              >
                                {st.stt ? `${st.stt}. ` : ''}{st.fullName} ({st.studentId})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {printType === 'practice' && activePeriod === 'final' && activeProgress.incomplete.length > 0 && (
                        <div className="rounded-xl border border-amber-200 bg-white/90 px-3 py-2 space-y-1">
                          <div className="font-bold text-amber-900 text-[11px]">
                            ⏳ Đang thiếu lượt ({activeProgress.incomplete.length} HS):
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {activeProgress.incomplete.map(st => (
                              <span
                                key={st.studentId || st.fullName}
                                className="inline-block px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-950 text-[11px] font-medium"
                              >
                                {st.stt ? `${st.stt}. ` : ''}{st.fullName} ({st.studentId} • {st.validCount}/{st.requiredAttempts})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeProgress.unmatched.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-[11px] text-slate-700">
                          <span className="font-bold text-slate-800">⚠️ Ngoài danh sách lớp ({activeProgress.unmatched.length} HS): </span>
                          {activeProgress.unmatched.map(u => `${u.fullName || 'Không tên'} (${u.studentId || '—'})`).join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {showAllClassesOverview && (
                <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
                  <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 font-bold text-slate-800 text-[11px] flex flex-wrap items-center justify-between gap-2">
                    <span>🏫 Tổng Quan Tiến Độ Toàn Trường (15 Lớp — {printType === 'exam' ? 'Thi' : 'Ôn tập'} {activePeriod === 'final' ? 'CK1' : 'GK1'})</span>
                    {isLoadingOtherClasses && (
                      <span className="font-medium text-amber-800">
                        (Đang tải nền: {loadedClassesList.length}/{cloudStatus?.practiceTotalClasses || 15} lớp)
                      </span>
                    )}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase">
                        <tr>
                          <th className="py-1.5 px-2.5">Lớp</th>
                          <th className="py-1.5 px-2.5 text-center">Sĩ Số</th>
                          <th className="py-1.5 px-2.5 text-center">Đủ Bài</th>
                          {printType === 'practice' && activePeriod === 'final' && (
                            <th className="py-1.5 px-2.5 text-center">Thiếu Lượt</th>
                          )}
                          <th className="py-1.5 px-2.5 text-center">Chưa Nộp</th>
                          <th className="py-1.5 px-2.5 text-center">Tiến Độ</th>
                          <th className="py-1.5 px-2.5 text-center">Trạng Thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {allClassesSummary.map(row => {
                          const isCurrent = row.className === printClass;
                          const isRowWaiting = printType === 'practice' && isLoadingOtherClasses && !loadedClassesList.includes(row.className);
                          return (
                            <tr
                              key={row.className}
                              className={isCurrent ? 'bg-blue-50/80 font-bold' : 'hover:bg-slate-50'}
                            >
                              <td className="py-1.5 px-2.5">
                                <button
                                  type="button"
                                  onClick={() => setPrintClass(row.className)}
                                  aria-label={`Xem lớp ${row.className}`}
                                  className="text-blue-800 hover:underline font-bold"
                                >
                                  Lớp {row.className}
                                </button>
                              </td>
                              <td className="py-1.5 px-2.5 text-center font-mono-code">{row.totalRoster} HS</td>
                              <td className="py-1.5 px-2.5 text-center font-mono-code text-emerald-700 font-bold">
                                {isRowWaiting ? '—' : `${row.completedCount}/${row.totalRoster}`}
                              </td>
                              {printType === 'practice' && activePeriod === 'final' && (
                                <td className="py-1.5 px-2.5 text-center font-mono-code text-amber-800">
                                  {isRowWaiting ? '—' : `${row.incompleteCount} HS`}
                                </td>
                              )}
                              <td className="py-1.5 px-2.5 text-center font-mono-code text-rose-700">
                                {isRowWaiting ? '—' : `${row.notSubmittedCount} HS`}
                              </td>
                              <td className="py-1.5 px-2.5 text-center font-mono-code">{isRowWaiting ? '—' : `${row.percentComplete}%`}</td>
                              <td className="py-1.5 px-2.5 text-center">
                                {isRowWaiting ? (
                                  <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                                    ⏳ Đang tải...
                                  </span>
                                ) : row.isClassComplete ? (
                                  <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold">
                                    ✓ Đủ bài
                                  </span>
                                ) : (
                                  <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                                    Còn {row.pendingCount} HS
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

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
                {displayedExamRows.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-slate-500 italic">
                      {progressFilter === 'pending' && examProgress.isClassComplete
                        ? `🎉 Toàn bộ học sinh Lớp ${printClass} đã nộp bài.`
                        : `Chưa có dữ liệu bài nộp nào của Lớp ${printClass}.`}
                    </td>
                  </tr>
                ) : (
                  displayedExamRows.map((sub, idx) => {
                    const matchedRoster = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
                    const sttDisplay = sub.stt || matchedRoster?.stt || (idx + 1);
                    if (sub._isMissingPlaceholder) {
                      return (
                        <tr key={`missing-exam-${sub.studentId || idx}`} className="bg-rose-50/50 text-slate-700">
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code font-bold">{sttDisplay}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-mono-code font-bold text-rose-700">{sub.studentId || '—'}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-bold">{sub.fullName || '—'}</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code text-slate-400">—</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center text-slate-400">—</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center text-slate-400">—</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-bold text-rose-700">—</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                              Chưa nộp bài
                            </span>
                          </td>
                          <td className="py-2 px-3 text-rose-700 italic">Chưa có bài nộp trên hệ thống</td>
                        </tr>
                      );
                    }
                    const autoScore = sub.mcqPoints !== undefined ? sub.mcqPoints : (sub.score !== undefined ? sub.score : 0);
                    const essayScore = sub.isGraded ? (sub.essayTotal || 0) : 0;
                    const finalScore = sub.finalScore !== undefined ? sub.finalScore : (autoScore + essayScore);
                    const confirmedTime = formatConfirmedTime(sub.scoreConfirmedAt);

                    return (
                      <tr key={sub.id || sub.studentId || idx} className="text-slate-900">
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
                <p>Số lượng học sinh nộp bài: <strong>{examProgress.totalRoster > 0 ? `${uniqueExamSubs.length}/${examProgress.totalRoster}` : uniqueExamSubs.length}</strong> học sinh</p>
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
              <div className="space-y-2.5">
                <div className="no-print print:hidden rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs text-indigo-950 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Quy định số lượt KTTX &amp; duyệt lượt làm:</strong> Mặc định mỗi HS tính TB <strong>4 lượt hợp lệ</strong> (≥ 2 phút, ≤ 2 vi phạm). Sửa ô <strong>Lượt Y/C</strong> hoặc <strong>Trừ</strong> để tăng số lượt yêu cầu; bấm <strong>📋 Chọn lượt</strong> ở từng HS để <strong>🚫 Bỏ lượt</strong> sự cố 0 điểm, bấm <strong>✅ Giữ lại</strong> lượt bị loại (&lt;2p / &gt;2 VP) hoặc tích chọn trực tiếp từng lượt, rồi bấm <em>Tính Lại Quy_Doi_KTTX (Sheets)</em> để đồng bộ Google Sheets.
                  </span>
                </div>

                <div className="no-print print:hidden rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-slate-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-emerald-950">
                      🎯 Bộ chọn lượt tính KTTX riêng cho Lớp {printClass}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateClassKttxRule(printClass, { startAt: new Date().toISOString(), endAt: '' })}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm transition"
                        title={`Chỉ tính các lượt của Lớp ${printClass} nộp từ thời điểm bấm nút này trở đi`}
                      >
                        🏫 Tính tại lớp từ bây giờ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setHours(0, 0, 0, 0);
                          updateClassKttxRule(printClass, { startAt: d.toISOString(), endAt: '' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[11px] transition"
                      >
                        📅 Chỉ tính hôm nay
                      </button>
                      <button
                        type="button"
                        onClick={() => updateClassKttxRule(printClass, { startAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(), endAt: '' })}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[11px] transition"
                      >
                        ⏱️ 60 phút gần nhất
                      </button>
                      <button
                        type="button"
                        disabled={!hasCustomClassRule}
                        onClick={() => updateClassKttxRule(printClass, null)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 border border-slate-300 font-bold text-[11px] transition"
                      >
                        ↩️ Về mặc định
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      <span>Từ thời điểm:</span>
                      <input
                        type="datetime-local"
                        aria-label={`Từ thời điểm lớp ${printClass}`}
                        value={toLocalDateTimeInputValue(classRule.startAt)}
                        onChange={e => updateClassKttxRule(printClass, { startAt: fromLocalDateTimeInputValue(e.target.value) })}
                        className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono-code text-slate-900"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      <span>Đến thời điểm:</span>
                      <input
                        type="datetime-local"
                        aria-label={`Đến thời điểm lớp ${printClass}`}
                        value={toLocalDateTimeInputValue(classRule.endAt)}
                        onChange={e => updateClassKttxRule(printClass, { endAt: fromLocalDateTimeInputValue(e.target.value) })}
                        className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono-code text-slate-900"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      <span>Cách lấy lượt:</span>
                      <select
                        aria-label={`Cách lấy lượt lớp ${printClass}`}
                        value={pickMode}
                        onChange={e => updateClassKttxRule(printClass, { pickMode: e.target.value })}
                        className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-900"
                      >
                        <option value="highest">Điểm cao nhất (Mặc định)</option>
                        <option value="first">Các lượt hợp lệ đầu tiên</option>
                        <option value="latest">Các lượt hợp lệ gần nhất</option>
                      </select>
                    </label>
                  </div>
                </div>

                {hasCustomClassRule && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950">
                    Đang áp dụng bộ lọc riêng cho Lớp {printClass}:
                    {classRule.startAt ? ` Từ ${formatShortVnDateTime(classRule.startAt)}` : ''}
                    {classRule.endAt ? ` đến ${formatShortVnDateTime(classRule.endAt)}` : (classRule.startAt ? ' trở đi' : '')}
                    {` • Cách lấy: ${pickMode === 'first' ? 'Các lượt hợp lệ đầu tiên' : (pickMode === 'latest' ? 'Các lượt hợp lệ gần nhất' : 'Điểm cao nhất')}`}.
                  </div>
                )}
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
                {displayedPracticeRows.length === 0 ? (
                  <tr>
                    <td colSpan={activePeriod === 'final' ? 11 : 10} className="py-8 text-center text-slate-500 italic">
                      {progressFilter === 'pending' && practiceProgress.isClassComplete
                        ? `🎉 Toàn bộ học sinh Lớp ${printClass} đã làm đủ số lượt yêu cầu!`
                        : `Chưa có dữ liệu bài làm ôn tập đề cương ${activePeriod === 'final' ? 'Cuối HK1' : 'Giữa HK1'} nào của Lớp ${printClass}.`}
                    </td>
                  </tr>
                ) : (
                  displayedPracticeRows.map((sub, idx) => {
                    const matchedRoster = classRoster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
                    const sttDisplay = sub.stt || matchedRoster?.stt || (idx + 1);
                    if (sub._isMissingPlaceholder) {
                      return (
                        <tr key={`missing-prac-${sub.studentId || idx}`} className="bg-rose-50/50 text-slate-700">
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code font-bold">{sttDisplay}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-mono-code font-bold text-rose-700">{sub.studentId || '—'}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-bold">{sub.fullName || '—'}</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code font-bold text-rose-700">
                            {activePeriod === 'final' ? `0/${sub.requiredAttempts} (0 lượt)` : '0 lượt'}
                          </td>
                          {activePeriod === 'final' && (
                            <td className="py-2 px-2 border-r border-slate-300 text-center">
                              <div className="print:hidden no-print inline-flex items-center gap-1.5">
                                <label className="inline-flex flex-col items-center text-[10px] font-semibold text-indigo-900">
                                  <span>Lượt Y/C</span>
                                  <input
                                    type="number"
                                    min={4}
                                    max={MAX_KTTX_REQUIRED_ATTEMPTS}
                                    value={sub.requiredAttempts}
                                    aria-label={`Số lượt yêu cầu ${sub.fullName || sub.studentId}`}
                                    onChange={e => handleUpdateRequiredAttempts(sub.gradeVal, sub.studentId, e.target.value)}
                                    className="w-14 px-1 py-1 text-center border border-indigo-300 bg-indigo-50/40 rounded font-bold text-xs text-indigo-950"
                                  />
                                </label>
                                <label className="inline-flex flex-col items-center text-[10px] font-semibold text-slate-600">
                                  <span>Trừ</span>
                                  <input
                                    type="number"
                                    min={0}
                                    max={MAX_KTTX_DEDUCTIONS}
                                    value={sub.deductions}
                                    aria-label={`Điểm trừ ${sub.fullName || sub.studentId}`}
                                    onChange={e => handleUpdateDeduction(sub.gradeVal, sub.studentId, e.target.value)}
                                    className="w-14 px-1 py-1 text-center border border-slate-300 rounded font-bold text-xs"
                                  />
                                </label>
                              </div>
                              <span className="hidden print:inline font-mono-code font-bold">{sub.requiredAttempts} ({sub.deductions})</span>
                            </td>
                          )}
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-black text-rose-700">0 điểm</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code text-slate-400">—</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono-code text-[11px] text-slate-400">—</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-bold">
                            <span className="text-rose-700 font-bold">Chưa nộp bài</span>
                          </td>
                          <td className="py-2 px-3 border-r border-slate-300 text-rose-700 italic">
                            {activePeriod === 'final' ? `Chưa nộp bài (0/${sub.requiredAttempts})` : 'Chưa nộp bài'}
                          </td>
                          <td className="py-2 px-3 text-center print:hidden no-print text-slate-400">—</td>
                        </tr>
                      );
                    }
                    const pts = sub.bestScore !== undefined ? sub.bestScore : (sub.finalScore !== undefined ? sub.finalScore : (sub.score || 0));
                    const isPass = (activePeriod === 'final' ? sub.kttxScore : pts) >= 6.0;
                    const attempts = sub.totalAttempts || sub.attemptNumber || 1;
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
                                {sub.outsideWindowCount > 0 && (
                                  <div className="text-[10px] font-normal text-slate-500">
                                    Ngoài khung giờ: {sub.outsideWindowCount} lượt
                                  </div>
                                )}
                                {sub.approvedOverrideCount > 0 && (
                                  <div className="text-[10px] font-semibold text-emerald-700">
                                    GV giữ lại: {sub.approvedOverrideCount} lượt
                                  </div>
                                )}
                                {sub.isManualSelection && (
                                  <div className="text-[10px] font-semibold text-indigo-700">
                                    🎯 GV chọn tay ({sub.validCount} lượt)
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
                                  max={MAX_KTTX_REQUIRED_ATTEMPTS}
                                  value={sub.requiredAttempts}
                                  aria-label={`Số lượt yêu cầu ${studentName || sub.studentId}`}
                                  onChange={e => handleUpdateRequiredAttempts(sub.gradeVal, sub.studentId, e.target.value)}
                                  className="w-14 px-1 py-1 text-center border border-indigo-300 bg-indigo-50/40 rounded font-bold text-xs text-indigo-950"
                                />
                              </label>
                              <label className="inline-flex flex-col items-center text-[10px] font-semibold text-slate-600">
                                <span>Trừ</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={MAX_KTTX_DEDUCTIONS}
                                  value={sub.deductions}
                                  aria-label={`Điểm trừ ${studentName || sub.studentId}`}
                                  onChange={e => handleUpdateDeduction(sub.gradeVal, sub.studentId, e.target.value)}
                                  className="w-14 px-1 py-1 text-center border border-slate-300 rounded font-bold text-xs"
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
                                <div className="flex flex-wrap items-center gap-1.5 font-normal">
                                  {activePeriod === 'final' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const keys = attemptsList.slice(-sub.requiredAttempts).map(a => a.attemptKey).filter(Boolean);
                                          setStudentSelectedAttempts(sub.gradeVal, sub.studentId, keys);
                                        }}
                                        className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] transition"
                                      >
                                        🎯 Chọn {sub.requiredAttempts} lượt gần nhất
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const keys = attemptsList.slice(0, sub.requiredAttempts).map(a => a.attemptKey).filter(Boolean);
                                          setStudentSelectedAttempts(sub.gradeVal, sub.studentId, keys);
                                        }}
                                        className="px-2 py-0.5 rounded bg-white hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-[10px] transition"
                                      >
                                        Chọn {sub.requiredAttempts} lượt đầu tiên
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const keys = attemptsList.slice().sort((a, b) => b.score - a.score).slice(0, sub.requiredAttempts).map(a => a.attemptKey).filter(Boolean);
                                          setStudentSelectedAttempts(sub.gradeVal, sub.studentId, keys);
                                        }}
                                        className="px-2 py-0.5 rounded bg-white hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-[10px] transition"
                                      >
                                        Chọn {sub.requiredAttempts} lượt cao nhất
                                      </button>
                                      {sub.isManualSelection && (
                                        <button
                                          type="button"
                                          onClick={() => setStudentSelectedAttempts(sub.gradeVal, sub.studentId, null)}
                                          className="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-bold text-[10px] transition"
                                        >
                                          ↩️ Theo quy tắc lớp
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                              <table className="w-full text-left text-[11px]">
                                <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                                  <tr>
                                    {activePeriod === 'final' && <th className="py-1.5 px-2 text-center w-10">Chọn</th>}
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
                                    const isDimmed = sub.isManualSelection ? !att.isManualSelected : (att.isExcluded || att.isOutsideWindow);
                                    const isZeroAlert = !isDimmed && att.score === 0;
                                    const rowCls = isDimmed
                                      ? 'bg-slate-50 text-slate-400'
                                      : (isZeroAlert ? 'bg-rose-50/60 text-slate-800' : 'text-slate-800');
                                    const invalidReasons = [];
                                    if (att.isFast) invalidReasons.push('<2p');
                                    if (att.isViolated) invalidReasons.push('>2 VP');
                                    const isChecked = sub.isManualSelection ? att.isManualSelected : att.isCountedInKttx;
                                    return (
                                      <tr key={att.attemptKey || aIdx} className={rowCls}>
                                        {activePeriod === 'final' && (
                                          <td className="py-1.5 px-2 text-center">
                                            <input
                                              type="checkbox"
                                              disabled={!att.attemptKey}
                                              checked={isChecked}
                                              aria-label={`Chọn lượt ${aIdx + 1} của ${studentName || sub.studentId}`}
                                              onChange={() => {
                                                const baseKeys = sub.isManualSelection
                                                  ? attemptsList.filter(a => a.isManualSelected).map(a => a.attemptKey)
                                                  : attemptsList.filter(a => a.isCountedInKttx).map(a => a.attemptKey);
                                                const nextSet = new Set(baseKeys.filter(Boolean));
                                                if (nextSet.has(att.attemptKey)) {
                                                  nextSet.delete(att.attemptKey);
                                                } else {
                                                  nextSet.add(att.attemptKey);
                                                }
                                                setStudentSelectedAttempts(sub.gradeVal, sub.studentId, Array.from(nextSet));
                                              }}
                                              className="w-4 h-4 accent-indigo-600 cursor-pointer"
                                            />
                                          </td>
                                        )}
                                        <td className="py-1.5 px-2.5 text-center font-mono-code font-bold">#{aIdx + 1}</td>
                                        <td className="py-1.5 px-2.5 font-mono-code">
                                          {att.submittedAt ? new Date(att.submittedAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}
                                        </td>
                                        <td className={`py-1.5 px-2.5 text-center font-black ${att.isExcluded ? 'line-through text-slate-400' : (att.score === 0 && !isDimmed ? 'text-rose-700' : (isDimmed ? 'text-slate-400' : 'text-blue-900'))}`}>
                                          {att.score}
                                        </td>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code">
                                          {att.correctCount !== undefined ? `${att.correctCount}/${att.totalQuestions || (Number(sub.grade) === 10 ? 19 : 28)}` : '—'}
                                        </td>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code">{att.durationFormatted}</td>
                                        <td className="py-1.5 px-2.5 text-center font-mono-code">{att.violations}</td>
                                        <td className="py-1.5 px-2.5 text-center">
                                          {sub.isManualSelection ? (
                                            att.isManualSelected ? (
                                              <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-bold border border-indigo-300">
                                                🎯 GV đã chọn
                                              </span>
                                            ) : (
                                              <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold border border-slate-200">
                                                Không chọn
                                              </span>
                                            )
                                          ) : att.isExcluded ? (
                                            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300">
                                              🚫 Admin đã bỏ
                                            </span>
                                          ) : att.isOutsideWindow ? (
                                            <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold border border-slate-300">
                                              🕒 Ngoài khung giờ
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
                                              ✓ Hợp lệ{att.isCountedInKttx ? ' ★' : ''}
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
                <p>Tổng số học sinh ôn tập: <strong>{practiceProgress.totalRoster > 0 ? `${uniquePracticeSubs.length}/${practiceProgress.totalRoster}` : uniquePracticeSubs.length}</strong> học sinh</p>
                {activePeriod === 'final' && practiceProgress.totalRoster > 0 && (
                  <p>Số học sinh đã đủ lượt KTTX: <strong>{practiceProgress.completedCount}/{practiceProgress.totalRoster}</strong> học sinh</p>
                )}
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
