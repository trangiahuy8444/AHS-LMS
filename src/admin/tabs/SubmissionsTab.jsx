import { isRecoveredAssessment } from '../../shared/recoveredAssessment.js';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAdmin } from '../AdminContext.js';
import { ROSTER_BY_CLASS, getStudentsByClass, verifyStudentLms } from '../../core/roster-data.js';
import ClassSubmissionSummary from '../components/ClassSubmissionSummary.jsx';
import ExamMatrixResultsExport from '../components/ExamMatrixResultsExport.jsx';
import ClassGradingStatusBar from '../components/ClassGradingStatusBar.jsx';
import '../../core/exam-timing.js';
import { generateSubmissionReviewHtml } from '../../shared/exportSubmissionHtml.js';
import { getPracticeAttemptKey, hydratePracticeAttemptFromCloud } from '../practiceSubmissions.js';

export default function SubmissionsTab() {
  const [practiceReview, setPracticeReview] = useState(null);
  const [visibleRowsLimit, setVisibleRowsLimit] = useState(100);
  const practiceReviewHtml = useMemo(() => practiceReview ? generateSubmissionReviewHtml(practiceReview) : '', [practiceReview]);
  const {
    config,
    setConfig,
    filterGrade,
    setFilterGrade,
    filterClass,
    setFilterClass,
    filterMode,
    setFilterMode,
    filterGraded,
    setFilterGraded,
    searchQuery,
    setSearchQuery,
    fileInputRef,
    handleDeleteSubmission,
    handleResetStudentAttempt,
    openGradingModal,
    handleExportCSV,
    handleExportJSON,
    handleImportJSON,
    handleClearAllData,
    submissions,
    practiceSubs,
    cloudStatus,
    filteredSubmissions,
    handleSetClassReviewMode,
    handleAdminConfirmScore,
    handleAdminConfirmBatchScores,
    handleExportStudentHtml,
    handleToggleExcludePracticeAttempt,
    handleToggleApprovePracticeAttempt
  } = useAdmin();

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

  const handleOpenPracticeReview = async (sub) => {
    if (!sub || sub.practiceSet || !sub.id || typeof window === 'undefined' || !window.firebaseDb?.collection) {
      setPracticeReview(sub);
      return;
    }
    const hydrated = await hydratePracticeAttemptFromCloud(sub);
    setPracticeReview(hydrated);
  };

  useEffect(() => {
    setVisibleRowsLimit(100);
  }, [filterGrade, filterClass, filterMode, filterGraded, searchQuery]);

  const visibleSubmissions = useMemo(
    () => (Array.isArray(filteredSubmissions) ? filteredSubmissions.slice(0, visibleRowsLimit) : []),
    [filteredSubmissions, visibleRowsLimit]
  );

  const savedRows = [...(submissions || []), ...(practiceSubs || [])];
  const progressClasses = filterClass !== 'all' ? [filterClass] : [...new Set([
    ...Object.keys(ROSTER_BY_CLASS), ...savedRows.map(row => row.studentClass).filter(Boolean)
  ])].filter(cls => filterGrade === 'all' || cls.startsWith(filterGrade + '/')).sort((a,b) => a.localeCompare(b, 'vi', {numeric:true}));

  const getCanonicalName = (sub) => {
    if (!sub) return '';
    if (sub.studentClass) {
      const roster = getStudentsByClass(sub.studentClass);
      if (roster && roster.length > 0) {
        const matched = roster.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim());
        if (matched && matched.fullName) {
          return matched.fullName;
        }
      }
    }
    return sub.fullName || '';
  };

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

  return (
    <div className="space-y-6">
      
      {/* THANH BỘ LỌC NÂNG CAO */}
      <div className="bg-white p-5 rounded-3xl border-2 border-slate-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Khối Lớp:</label>
            <select
              value={filterGrade}
              onChange={e => setFilterGrade(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="all">Tất cả Khối (8, 9, 10)</option>
              <option value="8">Khối 8</option>
              <option value="9">Khối 9</option>
              <option value="10">Khối 10</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Lớp Học:</label>
            <select
              value={filterClass}
              onChange={e => setFilterClass(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="all">Tất cả các lớp</option>
              {['8/19', '8/20', '8/21', '8/22', '8/23', '9/20', '9/21', '9/22', '9/23', '9/24', '9/25', '9/26', '10/14', '10/15', '10/16'].map(c => (
                <option key={c} value={c}>Lớp {c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Chế Độ:</label>
            <select
              value={filterMode}
              onChange={e => setFilterMode(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="all">Tất cả bài làm</option>
              <option value="exam">Chỉ bài Thi Giữa HK1</option>
              <option value="practice">Chỉ bài Ôn tập Đề cương</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Trạng Thái Chấm:</label>
            <select
              value={filterGraded}
              onChange={e => setFilterGraded(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending">Chờ chấm tự luận ⏳</option>
              <option value="graded">Đã chấm xong ✓</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Tìm Kiếm:</label>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Họ tên hoặc Mã LMS..."
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <section aria-label="Tiến độ nộp bài theo lớp" className="space-y-2">
          <p className="text-xs font-bold text-slate-700">Tiến độ nộp bài · {filterMode === 'practice' ? 'Ôn tập' : 'Thi chính thức'}</p>
          <div className={filterClass === 'all' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2' : ''}>
            {progressClasses.map(cls => <ClassSubmissionSummary key={cls} studentClass={cls} submissions={savedRows} mode={filterMode === 'practice' ? 'practice' : 'exam'} />)}
          </div>
          <p className="text-[11px] text-slate-500">Sĩ số theo danh sách học sinh; đã nộp theo CSDL bài làm, mỗi học sinh tính một lần. Không đổi theo ô tìm kiếm hoặc trạng thái chấm.</p>
          {cloudStatus?.connected === false && <p className="text-[11px] text-amber-800">Chưa kết nối máy chủ: số liệu có thể chưa cập nhật đủ.</p>}
        </section>

        <ExamMatrixResultsExport filterGrade={filterGrade} filterClass={filterClass} />

        {/* BANNER ĐIỀU PHỐI CHỐT ĐIỂM THEO LỚP ĐANG LỌC */}
        {filterClass !== 'all' && filterMode !== 'practice' && (() => {
          const isClassReviewOpen = Boolean(config?.allowStudentReviewOfficialExam || config?.classReviewControl?.[filterClass]);
          return (
            <div className="p-3.5 bg-indigo-50/80 border-2 border-indigo-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-xl">📋</span>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-black text-indigo-950">Chức Năng Xem Bài & Chốt Điểm Lớp {filterClass}:</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-black border ${
                      isClassReviewOpen
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-slate-200 text-slate-700 border-slate-300'
                    }`}>
                      {isClassReviewOpen ? '🟢 ĐANG MỞ CHO HỌC SINH' : '🔒 ĐANG KHÓA (CHỜ CHẤM XONG)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-900/80 mt-0.5 font-medium">
                    {isClassReviewOpen
                      ? `Học sinh Lớp ${filterClass} đã có thể vào xem chi tiết bài làm, đáp án và bấm "Xác nhận điểm số chính xác".`
                      : `Sau khi Thầy hoàn tất chấm bài tự luận cho Lớp ${filterClass}, bấm nút bên phải để mở cho học sinh.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleSetClassReviewMode(filterClass, !isClassReviewOpen)}
                className={`px-4 py-2 rounded-xl font-black text-xs transition shadow-sm flex items-center space-x-1.5 ${
                  isClassReviewOpen
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                }`}
              >
                <span>{isClassReviewOpen ? '🔒 Khóa Lại Lớp ' + filterClass : '🔓 Mở Chốt Điểm Lớp ' + filterClass}</span>
              </button>
            </div>
          );
        })()}

        {/* THANH CÔNG CỤ XUẤT NHẬP */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-semibold">
            <span>
              Tìm thấy: <strong className="text-blue-950 font-bold">{filteredSubmissions.length}</strong> bài nộp
            </span>
            {filteredSubmissions.some(s => s.mode === 'exam') && (
              <>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                  🟢 Đã xác nhận điểm: {filteredSubmissions.filter(s => s.mode === 'exam' && s.scoreConfirmed).length} / {filteredSubmissions.filter(s => s.mode === 'exam').length}
                </span>
                {filteredSubmissions.some(s => s.mode === 'exam' && !s.scoreConfirmed && !isRecoveredAssessment(s)) && (
                  <button
                    type="button"
                    onClick={() => handleAdminConfirmBatchScores(
                      filteredSubmissions.filter(s => s.mode === 'exam' && !s.scoreConfirmed && !isRecoveredAssessment(s)),
                      filterClass !== 'all' ? `Lớp ${filterClass}` : 'danh sách đang lọc'
                    )}
                    title="Xác nhận điểm thay cho toàn bộ học sinh chưa bấm xác nhận trong danh sách hiện tại và đồng bộ lên Google Drive"
                    className="px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm transition flex items-center space-x-1"
                  >
                    <span>✓</span>
                    <span>Xác nhận thay tất cả ({filteredSubmissions.filter(s => s.mode === 'exam' && !s.scoreConfirmed && !isRecoveredAssessment(s)).length} HS)</span>
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1"
            >
              <span>📥</span>
              <span>Xuất File Excel (CSV)</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1"
            >
              <span>💾</span>
              <span>Sao Lưu JSON</span>
            </button>

            <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition cursor-pointer flex items-center space-x-1">
              <span>📂</span>
              <span>Nhập JSON</span>
              <input
                type="file"
                accept=".json"
                ref={fileInputRef}
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleClearAllData}
              className="px-3 py-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-semibold rounded-xl border border-slate-300 transition"
            >
              Xóa Dữ Liệu
            </button>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500">CSV là bảng điểm tổng hợp; JSON giữ các lượt và câu trả lời chi tiết đã nhận trên máy quản trị. Cả hai xuất mọi lớp, không giới hạn theo bộ lọc hiện tại.</p>

      {/* THANH TRẠNG THÁI TIẾN ĐỘ CHẤM TỰ LUẬN & CHẤM NHANH CẢ LỚP */}
      {filterMode !== 'practice' && <ClassGradingStatusBar />}

      {/* BẢNG CƠ SỞ DỮ LIỆU BÀI THI */}
      <div className="bg-white rounded-3xl border-2 border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">STT</th>
                <th className="py-3 px-4">Họ và Tên</th>
                <th className="py-3 px-4">Lớp</th>
                <th className="py-3 px-4">Mã LMS</th>
                <th className="py-3 px-4">Chế Độ</th>
                <th className="py-3 px-4">Mã Đề</th>
                <th className="py-3 px-4 text-center">Điểm TN</th>
                <th className="py-3 px-4 text-center">Tự Luận</th>
                <th className="py-3 px-4 text-center">Tổng Điểm</th>
                <th className="py-3 px-4 text-center">Trạng Thái</th>
                <th className="py-3 px-4 text-center">Xác Nhận Điểm</th>
                <th className="py-3 px-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan="12" className="py-12 text-center text-slate-500 font-medium">
                    Chưa có bài nộp nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                visibleSubmissions.map((sub, idx) => {
                  const recovered = isRecoveredAssessment(sub);
                  const teacherApproved = !recovered || (sub.isGraded === true && Boolean(sub.teacherApprovedAt));
                  const autoScore = recovered ? sub.recoveryAssessment.mcqScore : sub.mcqPoints !== undefined ? sub.mcqPoints : (sub.score !== undefined ? sub.score : 0);
                  const finalScore = sub.finalScore !== undefined ? sub.finalScore : autoScore;
                  const hasPenalty = sub.violations >= 3;
                  const timing = window.AsianSchoolExamTiming.getSubmissionTiming(sub);
                  const matchedRoster = sub.studentClass ? getStudentsByClass(sub.studentClass)?.find(st => verifyStudentLms(st, sub.studentId) || String(st.studentId).trim() === String(sub.studentId).trim()) : null;
                  const sttDisplay = (filterClass !== 'all' && matchedRoster) ? matchedRoster.stt : (idx + 1);
                  const confirmedTime = formatConfirmedTime(sub.scoreConfirmedAt);
                  const practiceKey = sub.mode === 'practice' ? getPracticeAttemptKey(sub) : '';
                  const isExcludedPractice = Boolean(practiceKey && excludedPracticeAttemptIds[practiceKey]);
                  const isApprovedPractice = !isExcludedPractice && Boolean(practiceKey && approvedPracticeAttemptIds[practiceKey]);
                  const hasPracticeDuration = sub.durationSeconds !== undefined && sub.durationSeconds !== null && sub.durationSeconds !== '' && Number.isFinite(Number(sub.durationSeconds));
                  const practiceDurationSec = hasPracticeDuration ? Number(sub.durationSeconds) : null;
                  const isPracticeAutoRejected = sub.mode === 'practice' && ((hasPracticeDuration && practiceDurationSec < 120) || (Number(sub.violations || 0) || 0) > 2);
                  const studentDisplayName = getCanonicalName(sub);
                  return (
                    <tr key={`${sub.mode}:${sub.id || idx}`} className={`transition ${isExcludedPractice ? 'bg-amber-50/60 hover:bg-amber-50' : 'hover:bg-slate-50'}`}>
                      <td className="py-3 px-4 font-mono-code text-slate-400 font-bold">{sttDisplay}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{studentDisplayName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-blue-50 font-bold text-blue-900 border border-blue-200">
                          Lớp {sub.studentClass}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono-code text-blue-700 font-bold">{sub.studentId || '—'}</td>
                      <td className="py-3 px-4">
                        {sub.mode === 'exam' ? (
                          <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-bold">
                            {isRecoveredAssessment(sub) ? 'Đánh giá từ ôn tập 8/21' : 'Thi Giữa HK1'}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                            Ôn Tập Đề Cương
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono-code font-bold text-slate-800">
                        {sub.mode === 'practice' ? `Lượt ${sub.attemptNumber ?? '—'}` : (sub.examCode || '—')}
                        {sub.mode === 'practice' && <div className="text-[10px] text-slate-500 font-normal">{(sub.practiceSet || sub._hasCloudPracticeSet) ? 'Có bộ câu hỏi đã lưu' : 'Bản tổng hợp cũ'}</div>}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-800">
                        {autoScore}đ
                      </td>
                      <td className="py-3 px-4 text-center font-bold">
                        {sub.mode === 'practice' ? <span className="text-slate-500">Không tính điểm</span> : sub.isGraded && teacherApproved ? (
                          <span className="text-indigo-600 font-bold">+{sub.essayTotal}đ</span>
                        ) : (
                          <span className="text-slate-400 italic">{isRecoveredAssessment(sub) && sub.aiEssayProposal ? 'Chưa chấm Gemini' : 'Chưa chấm'}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-base font-black text-emerald-600">
                          {finalScore}
                        </span>
                        <span className="text-[11px] text-slate-400"> / {sub.mode === 'practice' ? (sub.maxScore ?? 10) : 10}đ</span>
                        {hasPenalty && (
                          <div className="text-[10px] text-red-600 font-extrabold">
                            ⚠️ Vi phạm {sub.violations} lần
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {sub.mode === 'exam' && !isRecoveredAssessment(sub) && (
                          <div className="mb-1" title="Theo thời gian máy chủ. Giáo viên xem xét; hệ thống không tự trừ điểm.">
                            {timing.known ? (
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${timing.isLate ? 'bg-red-50 text-red-800 border-red-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                {timing.isLate ? `Nộp muộn +${timing.lateSeconds} giây` : 'Đúng hạn'}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400">Chưa đủ dữ liệu thời gian</span>
                            )}
                          </div>
                        )}
                        {sub.mode === 'practice' ? (
                          isExcludedPractice ? (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-300">
                              🚫 Admin đã bỏ
                            </span>
                          ) : isApprovedPractice && isPracticeAutoRejected ? (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold border border-emerald-300">
                              ✅ GV đã giữ lại
                            </span>
                          ) : (
                            <span className="text-blue-800">Đã lưu ôn tập</span>
                          )
                        ) : sub.isGraded && teacherApproved ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                            Đã chấm ✓
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                            Chờ chấm ⏳
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {recovered ? (
                          <span className="text-slate-500 text-[10px]">{sub.scoreConfirmed ? 'Học sinh đã xác nhận' : teacherApproved ? 'Chờ học sinh xác nhận' : 'Chờ chấm tự luận'}</span>
                        ) : sub.mode === 'exam' ? (
                          sub.scoreConfirmed ? (
                            <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-300">
                              🟢 Đã xác nhận {confirmedTime ? `(${confirmedTime})` : ''}{sub.confirmedByAdmin ? ' · GV' : ''}
                            </span>
                          ) : (
                            <div className="flex flex-col items-center gap-1">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold border border-slate-200">
                                ⏳ Chưa xác nhận
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdminConfirmScore(sub)}
                                title="Xác nhận điểm thay cho học sinh này (trường hợp học sinh quên bấm xác nhận)"
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold shadow-sm transition"
                              >
                                ✓ Xác nhận thay
                              </button>
                            </div>
                          )
                        ) : (
                          <span className="text-slate-400 text-[10px]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => sub.mode === 'practice' ? handleOpenPracticeReview(sub) : openGradingModal(sub)}
                            title={sub.mode === 'practice' ? 'Xem bản ôn tập đã lưu, không chấm hoặc đổi điểm' : 'Xem toàn bộ bài làm (từ trắc nghiệm đến tự luận) & Chấm điểm'}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center space-x-1"
                          >
                            <span>✍️</span>
                            <span>{sub.mode === 'practice' ? 'Xem bài ôn tập' : 'Xem & Chấm'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportStudentHtml(sub)}
                            title="Xuất riêng bài làm của học sinh này (giao diện chốt điểm) ra file HTML để gửi đi"
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl text-xs font-bold transition flex items-center space-x-1"
                          >
                            <span>📄</span>
                            <span>Xuất HTML</span>
                          </button>
                          {sub.mode === 'practice' && practiceKey && !isExcludedPractice && isPracticeAutoRejected && (
                            <button
                              type="button"
                              onClick={() => toggleApproveAttempt(practiceKey, { studentName: studentDisplayName, score: finalScore })}
                              aria-label={isApprovedPractice ? `Hủy giữ lại lượt ôn tập của ${studentDisplayName || sub.studentId}` : `Giữ lại lượt ôn tập của ${studentDisplayName || sub.studentId}`}
                              title={isApprovedPractice ? 'Hủy giữ lại (trở về kiểm tra tự động)' : 'Giữ lại lượt làm bị loại (<2p / >2 VP) để tính vào KTTX'}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center space-x-1 ${
                                isApprovedPractice
                                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                              }`}
                            >
                              <span>{isApprovedPractice ? '↩️' : '✅'}</span>
                              <span>{isApprovedPractice ? 'Hủy giữ' : 'Giữ lại'}</span>
                            </button>
                          )}
                          {sub.mode === 'practice' && practiceKey && (
                            <button
                              type="button"
                              onClick={() => toggleExcludeAttempt(practiceKey, { studentName: studentDisplayName, score: finalScore })}
                              aria-label={isExcludedPractice ? `Khôi phục lượt ôn tập của ${studentDisplayName || sub.studentId}` : `Bỏ lượt ôn tập của ${studentDisplayName || sub.studentId}`}
                              title={isExcludedPractice ? 'Khôi phục lượt làm này vào bảng quy đổi KTTX' : 'Bỏ lượt làm này (do tắt máy/sự cố 0 điểm) khỏi bảng quy đổi KTTX'}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center space-x-1 ${
                                isExcludedPractice
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                              }`}
                            >
                              <span>{isExcludedPractice ? '↩️' : '🚫'}</span>
                              <span>{isExcludedPractice ? 'Khôi phục' : 'Bỏ lượt'}</span>
                            </button>
                          )}
                          {sub.mode === 'exam' && !isRecoveredAssessment(sub) && <><button
                            type="button"
                            onClick={() => handleResetStudentAttempt(sub.studentId, sub.grade, sub.studentClass, sub.fullName || sub.studentName)}
                            title="Reset lượt thi để học sinh này có thể vào làm bài lại từ đầu"
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center justify-center"
                          >
                            🔄
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubmission(sub.id, sub.fullName || sub.studentName || sub.studentId, sub.examCode || 'Bài thi')}
                            title="Xóa bài nộp & mở lại lượt thi cho học sinh này"
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition flex items-center justify-center"
                          >
                            🗑️
                          </button></>}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {filteredSubmissions.length > visibleRowsLimit && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-700">
            <span>
              Đang hiển thị <strong>{visibleSubmissions.length}/{filteredSubmissions.length}</strong> bài nộp (lọc theo lớp hoặc tìm tên để xem nhanh hơn).
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleRowsLimit(prev => prev + 100)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
              >
                Xem thêm 100 dòng
              </button>
              <button
                type="button"
                onClick={() => setVisibleRowsLimit(filteredSubmissions.length)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold transition"
              >
                Xem tất cả
              </button>
            </div>
          </div>
        )}
      </div>
      {practiceReview && <div role="dialog" aria-modal="true" aria-label="Bài ôn tập đã lưu" className="fixed inset-0 z-[100] bg-slate-900/60 p-3 flex flex-col">
        <div className="flex justify-between items-center bg-white p-3 rounded-t-xl">
          <h2 className="font-bold text-[#0267B1]">Bài ôn tập đã lưu · Chỉ xem</h2>
          <button type="button" onClick={() => setPracticeReview(null)} className="px-4 py-2 bg-slate-100 rounded-lg font-bold">Đóng</button>
        </div>
        <iframe title="Chi tiết bài ôn tập" sandbox="" srcDoc={practiceReviewHtml} className="w-full flex-1 bg-white rounded-b-xl border-0" />
      </div>}
    </div>
  );
}
