import { submissionRows } from '../practiceSubmissions.js';
import { useState, useEffect, useMemo, useRef } from 'react';
import { getStudentsByClass, verifyStudentLms } from '../../core/roster-data.js';
import { createProctorActions } from '../actions/proctorActions.js';
import { createClassAccessActions } from '../actions/classAccessActions.js';
import { createGradingActions } from '../actions/gradingActions.js';
import { createExportActions } from '../actions/exportActions.js';
import { createExamBankActions } from '../actions/examBankActions.js';
import { createSettingsActions } from '../actions/settingsActions.js';
import {
  getGeminiApiKey,
  setGeminiApiKey as saveGeminiKeyToStorage,
  getGeminiModel,
  setGeminiModel as saveGeminiModelToStorage,
  getGeminiAutoFallback,
  setGeminiAutoFallback as saveGeminiAutoFallbackToStorage,
  testGeminiConnection,
  DEFAULT_GEMINI_MODEL,
  AVAILABLE_GEMINI_MODELS,
  getFallbackChain
} from '../../core/gemini-grading-service.js';

// State, đồng bộ dữ liệu và hàm xử lý của Cổng Quản Trị. Mỗi nhóm hàm xử lý nằm trong src/admin/actions/.
export function useAdminController() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [teacherEmail, setTeacherEmail] = useState('');
  const [loginError, setLoginError] = useState('');

  // Navigation: 6 Core Tabs
  const [activeTab, setActiveTab] = useState('live'); // 'live' | 'submissions' | 'answers' | 'analytics' | 'print' | 'config'
  
  // Data state
  const [liveSessions, setLiveSessions] = useState([]);
  const [liveFilter, setLiveFilter] = useState('all'); // 'all' | 'exam' | 'practice'
  const [submissions, setSubmissions] = useState([]);
  const [config, setConfig] = useState(window.AsianSchoolStorage.getConfig());
  const [auditLogs, setAuditLogs] = useState([]);

  // Submissions filtering & grading
  const [filterGrade, setFilterGrade] = useState('all');
  const [filterClass, setFilterClass] = useState('all');
  const [filterMode, setFilterMode] = useState('all');
  const [filterGraded, setFilterGraded] = useState('all'); // 'all' | 'graded' | 'pending'
  const [searchQuery, setSearchQuery] = useState('');
  
  // Grading modal state
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [tempEssayScores, setTempEssayScores] = useState({});
  const [tempFeedback, setTempFeedback] = useState('');
  const [gradingSuccessAlert, setGradingSuccessAlert] = useState(false);

  // Proctor Broadcast & Messaging Modal
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastTarget, setBroadcastTarget] = useState('all'); // 'all' or sessionId
  const [broadcastMsgInput, setBroadcastMsgInput] = useState('');
  const [individualMsgTarget, setIndividualMsgTarget] = useState(null);

  // Master Answer Key Tab State
  const [answerGrade, setAnswerGrade] = useState(8);
  const [answerType, setAnswerType] = useState('practice'); // 'practice' | '101' | '102' | '103' | '104'

  // Print Gradebook Tab State
  const [printClass, setPrintClass] = useState(() => {
    try {
      const saved = String(localStorage.getItem('ahs_admin_last_print_class_v1') || '').trim();
      return /^\d{1,2}\/\d{1,2}$/.test(saved) ? saved : '8/19';
    } catch {
      return '8/19';
    }
  });
  const [printType, setPrintType] = useState('exam'); // 'exam' | 'practice'
  const [printPeriod, setPrintPeriod] = useState(config.examPeriod || 'final'); // 'midterm' | 'final'
  const [practiceSubs, setPracticeSubs] = useState([]);
  const [practiceAttempts, setPracticeAttempts] = useState([]);

  // Danh sách lớp theo khối
  const ALL_CLASSES_BY_GRADE = {
    8: ['8/19', '8/20', '8/21', '8/22', '8/23'],
    9: ['9/20', '9/21', '9/22', '9/23', '9/24', '9/25', '9/26'],
    10: ['10/14', '10/15', '10/16']
  };

  // Cloud Sync State
  const [cloudStatus, setCloudStatus] = useState(window.AsianSchoolCloudSyncStatus || { connected: false });
  const [practiceSyncStatus, setPracticeSyncStatus] = useState(() => (
    typeof window !== 'undefined' && window.AsianSchoolStorage?.getPracticeSyncStatus
      ? window.AsianSchoolStorage.getPracticeSyncStatus()
      : { totalInQueue: 0, syncedCount: 0, pendingCount: 0, hasWebhook: false, lastSyncedAt: null, lastError: '' }
  ));

  // Config Tab States
  const [examBankStatus, setExamBankStatus] = useState('');
  const [, setExamBankVersion] = useState(0);
  const [maxExamAttempts, setMaxExamAttempts] = useState(config.maxExamAttempts || 1);
  const [attemptGrade, setAttemptGrade] = useState('9');
  const [attemptClass, setAttemptClass] = useState('');
  const [attemptLms, setAttemptLms] = useState('');
  const [attemptStatus, setAttemptStatus] = useState('');
  const [configSavedNotice, setConfigSavedNotice] = useState('');

  // Thời gian làm bài & Xáo trộn đề & Khóa vi phạm
  const [examPeriod, setExamPeriod] = useState(config.examPeriod || 'final'); // 'midterm' (Giữa HK1) | 'final' (Cuối HK1)
  const [examDurationMinutes, setExamDurationMinutes] = useState(config.examDurationMinutes || 45);
  const [practiceDurationMinutes, setPracticeDurationMinutes] = useState(config.practiceDurationMinutes || 0);
  const [shuffleQuestions, setShuffleQuestions] = useState(config.shuffleQuestions !== false);
  const [shuffleOptions, setShuffleOptions] = useState(config.shuffleOptions !== false);
  const [requireAllQuestionsAnswered, setRequireAllQuestionsAnswered] = useState(config.requireAllQuestionsAnswered || false);
  const [lockOnExamViolation, setLockOnExamViolation] = useState(config.lockOnExamViolation !== false);
  const [lockOnPracticeViolation, setLockOnPracticeViolation] = useState(config.lockOnPracticeViolation !== false);
  const [practiceInstantFeedback, setPracticeInstantFeedback] = useState(config.practiceInstantFeedback !== false);
  const [preventEarlySubmission, setPreventEarlySubmission] = useState(config.preventEarlySubmission !== false);
  const [minExamMinutes, setMinExamMinutes] = useState(config.minExamMinutes !== undefined ? config.minExamMinutes : 15);
  const [allowStudentReviewOfficialExam, setAllowStudentReviewOfficialExam] = useState(Boolean(config.allowStudentReviewOfficialExam));
  const [reminderDurationSeconds, setReminderDurationSeconds] = useState(config.reminderDurationSeconds || 5);

  // Google Drive & Retention States
  const [googleDriveUrl, setGoogleDriveUrl] = useState(config.googleDriveWebhookUrl || '');
  const [googleDriveToken, setGoogleDriveToken] = useState(config.googleDriveWebhookToken || '');
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [driveSyncNotice, setDriveSyncNotice] = useState('');
  const [isTestingDrive, setIsTestingDrive] = useState(false);
  const [driveTestMessage, setDriveTestMessage] = useState(null);
  const [showAppsScriptGuide, setShowAppsScriptGuide] = useState(false);
  const [hasDownloadedBackup, setHasDownloadedBackup] = useState(false);
  const retentionSummary = useMemo(() => {
    if (typeof window !== 'undefined' && window.AsianSchoolStorage && window.AsianSchoolStorage.getExamRetentionSummary) {
      return window.AsianSchoolStorage.getExamRetentionSummary();
    }
    return { totalCount: 0, daysActive: 0, retentionDays: 21, isNearExpiry: false, isExpired: false };
  }, [submissions, config]);

  const fileInputRef = useRef(null);

  // Gemini AI Grading States & Handlers
  const [geminiApiKey, setGeminiApiKeyState] = useState(getGeminiApiKey());
  const [geminiModel, setGeminiModelState] = useState(getGeminiModel());
  const [geminiAutoFallback, setGeminiAutoFallbackState] = useState(getGeminiAutoFallback());
  const [isTestingGemini, setIsTestingGemini] = useState(false);
  const [geminiTestNotice, setGeminiTestNotice] = useState(null);
  const [geminiSavedNotice, setGeminiSavedNotice] = useState('');
  const [isGeminiGrading, setIsGeminiGrading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState({});

  // Trạng thái Chấm Nhanh Cả Lớp bằng Gemini API
  const [batchGradingState, setBatchGradingState] = useState({
    isRunning: false,
    targetClass: '',
    currentIndex: 0,
    totalCount: 0,
    currentStudentName: '',
    currentStudentId: '',
    currentQuestionIndex: 0,
    totalQuestionsInSub: 0,
    percent: 0,
    completedCount: 0,
    skippedBlankCount: 0,
    errorCount: 0,
    logs: []
  });
  const cancelBatchGradingRef = useRef(false);

  const setGeminiApiKey = (key) => {
    setGeminiApiKeyState(key);
    saveGeminiKeyToStorage(key);
  };

  const setGeminiModel = (m) => {
    setGeminiModelState(m);
    saveGeminiModelToStorage(m);
  };

  const setGeminiAutoFallback = (val) => {
    setGeminiAutoFallbackState(val);
    saveGeminiAutoFallbackToStorage(val);
  };

  const handleSaveGeminiConfig = () => {
    saveGeminiKeyToStorage(geminiApiKey);
    saveGeminiModelToStorage(geminiModel);
    saveGeminiAutoFallbackToStorage(geminiAutoFallback);
    setGeminiSavedNotice('Đã lưu cấu hình Gemini API & Chế độ dự phòng thành công!');
    setTimeout(() => setGeminiSavedNotice(''), 3000);
  };

  const handleTestGeminiConnection = async () => {
    setIsTestingGemini(true);
    setGeminiTestNotice(null);
    const res = await testGeminiConnection(geminiApiKey, geminiModel, geminiAutoFallback);
    setIsTestingGemini(false);
    if (res.success) {
      if (res.switched && res.workingModel) {
        setGeminiModel(res.workingModel);
      }
      setGeminiTestNotice({ success: true, message: res.message });
    } else {
      setGeminiTestNotice({ success: false, message: res.error });
    }
  };

  // Toast & Dialog Tĩnh (Không nhảy giật, thay thế hoàn toàn alert/confirm)
  const [adminToast, setAdminToast] = useState(null);
  const [adminDialog, setAdminDialog] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success', title = '') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setAdminToast({ message, type, title });
    toastTimerRef.current = setTimeout(() => {
      setAdminToast(null);
    }, 4000);
  };

  const showDialog = (title, message, type = 'info', onConfirm = null) => {
    setAdminDialog({ title, message, type, onConfirm });
  };

  const s = {
    isAuthenticated,
    setIsAuthenticated,
    authReady,
    setAuthReady,
    teacherEmail,
    setTeacherEmail,
    loginError,
    setLoginError,
    activeTab,
    setActiveTab,
    liveSessions,
    setLiveSessions,
    liveFilter,
    setLiveFilter,
    submissions,
    setSubmissions,
    config,
    setConfig,
    auditLogs,
    setAuditLogs,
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
    gradingSubmission,
    setGradingSubmission,
    tempEssayScores,
    setTempEssayScores,
    tempFeedback,
    setTempFeedback,
    gradingSuccessAlert,
    setGradingSuccessAlert,
    showBroadcastModal,
    setShowBroadcastModal,
    broadcastTarget,
    setBroadcastTarget,
    broadcastMsgInput,
    setBroadcastMsgInput,
    individualMsgTarget,
    setIndividualMsgTarget,
    answerGrade,
    setAnswerGrade,
    answerType,
    setAnswerType,
    printClass,
    setPrintClass,
    printType,
    setPrintType,
    printPeriod,
    setPrintPeriod,
    practiceSubs,
    setPracticeSubs,
    practiceAttempts,
    setPracticeAttempts,
    ALL_CLASSES_BY_GRADE,
    cloudStatus,
    setCloudStatus,
    practiceSyncStatus,
    setPracticeSyncStatus,
    examBankStatus,
    setExamBankStatus,
    setExamBankVersion,
    maxExamAttempts,
    setMaxExamAttempts,
    attemptGrade,
    setAttemptGrade,
    attemptClass,
    setAttemptClass,
    attemptLms,
    setAttemptLms,
    attemptStatus,
    setAttemptStatus,
    configSavedNotice,
    setConfigSavedNotice,
    examPeriod,
    setExamPeriod,
    examDurationMinutes,
    setExamDurationMinutes,
    practiceDurationMinutes,
    setPracticeDurationMinutes,
    shuffleQuestions,
    setShuffleQuestions,
    shuffleOptions,
    setShuffleOptions,
    requireAllQuestionsAnswered,
    setRequireAllQuestionsAnswered,
    lockOnExamViolation,
    setLockOnExamViolation,
    lockOnPracticeViolation,
    setLockOnPracticeViolation,
    practiceInstantFeedback,
    setPracticeInstantFeedback,
    preventEarlySubmission,
    setPreventEarlySubmission,
    minExamMinutes,
    setMinExamMinutes,
    allowStudentReviewOfficialExam,
    setAllowStudentReviewOfficialExam,
    reminderDurationSeconds,
    setReminderDurationSeconds,
    googleDriveUrl,
    setGoogleDriveUrl,
    googleDriveToken,
    setGoogleDriveToken,
    isSyncingDrive,
    setIsSyncingDrive,
    driveSyncNotice,
    setDriveSyncNotice,
    isTestingDrive,
    setIsTestingDrive,
    driveTestMessage,
    setDriveTestMessage,
    showAppsScriptGuide,
    setShowAppsScriptGuide,
    hasDownloadedBackup,
    setHasDownloadedBackup,
    retentionSummary,
    fileInputRef,
    adminToast,
    setAdminToast,
    adminDialog,
    setAdminDialog,
    toastTimerRef,
    showToast,
    showDialog,
    geminiApiKey,
    setGeminiApiKey,
    geminiModel,
    setGeminiModel,
    geminiAutoFallback,
    setGeminiAutoFallback,
    isTestingGemini,
    setIsTestingGemini,
    geminiTestNotice,
    setGeminiTestNotice,
    geminiSavedNotice,
    setGeminiSavedNotice,
    isGeminiGrading,
    setIsGeminiGrading,
    aiSuggestions,
    setAiSuggestions,
    batchGradingState,
    setBatchGradingState,
    cancelBatchGradingRef,
    handleSaveGeminiConfig,
    handleTestGeminiConnection,
  };
  const { handleExtendTime, handleExtendTimeAll, handleForceSubmit, handleLockSession, handleUnlockSession, handleSendBroadcast } = createProctorActions(s);
  const {
    handleSetClassMode,
    handleQuickStartExam,
    handleCloseAllExams,
    handleRemoveCandidate,
    handleClearClassSessions,
    handleCleanStaleSessions,
    handleDeleteSubmission,
    handleResetStudentAttempt,
    handleClearPracticeClass,
    handleClearAllPracticeByPeriod,
    handleDeletePracticeSubmission,
    handleSetClassReviewMode,
    handleSetGradeReviewMode,
    handleSetAllClassReviewMode
  } = createClassAccessActions(s);
  const {
    openGradingModal,
    handleSaveGrading,
    handleStartBatchGrading,
    handleCancelBatchGrading,
    handleAdminConfirmScore,
    handleAdminConfirmBatchScores
  } = createGradingActions(s);
  const { handleExportCSV, handleExportJSON, handleImportJSON, handleClearAllData, handleExportStudentHtml } = createExportActions(s);
  const { handleUploadExamBank, attemptDocRef, describeAttempt, handleLookupAttempt, handleGrantAttempt, handleResetAttempt, handleSaveMaxAttempts, handleToggleExamBankLock, handleToggleExamCode } = createExamBankActions(s);
  const { handleSaveExamConfig, handleSaveGoogleDriveUrl, handleTestGoogleDrive, handleSyncAllGoogleDrive, handleRetryPracticeSync, handleRebuildKttxSheets, handlePurgeExamData } = createSettingsActions(s);

  useEffect(() => {
    try {
      if (printClass) localStorage.setItem('ahs_admin_last_print_class_v1', printClass);
    } catch { /* ignore storage errors */ }
  }, [printClass]);

  // Ô URL/token Google Drive hiện đúng giá trị đã lưu (nạp từ exam_secrets/drive sau khi trang mở)
  useEffect(() => {
    setGoogleDriveUrl(config.googleDriveWebhookUrl || '');
    setGoogleDriveToken(config.googleDriveWebhookToken || '');
  }, [config.googleDriveWebhookUrl, config.googleDriveWebhookToken]);

  // Auth Check
  useEffect(() => {
    // Chỉ tài khoản Firebase Auth có custom claim teacher mới vào được bảng điều khiển
    const unsubAuth = window.AsianSchoolAuth
      ? window.AsianSchoolAuth.onChange((state) => {
          setAuthReady(true);
          setIsAuthenticated(!!state.isTeacher);
          setTeacherEmail(state.user && !state.user.isAnonymous ? (state.user.email || '') : '');
          if (state.user && !state.user.isAnonymous && !state.isTeacher) {
            setLoginError(`Tài khoản ${state.user.email || ''} không có quyền quản trị. Thầy đăng xuất và chọn đúng tài khoản Google giáo viên.`);
          }
        })
      : (() => { setAuthReady(true); setLoginError('Chưa kết nối được Firebase Auth.'); return () => {}; })();

    const onCloudSync = (e) => setCloudStatus(e.detail || { connected: false });
    // exam_bank thay đổi -> vẽ lại các tab Đáp án, Chấm tự luận, Kho mã đề
    const onExamBank = () => setExamBankVersion(v => v + 1);
    window.addEventListener('asian-school-cloud-sync', onCloudSync);
    window.addEventListener('asian-school-exam-bank', onExamBank);
    return () => {
      unsubAuth();
      window.removeEventListener('asian-school-cloud-sync', onCloudSync);
      window.removeEventListener('asian-school-exam-bank', onExamBank);
    };
  }, []);

  // Realtime Data Sync
  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshData = () => {
      setLiveSessions(window.AsianSchoolStorage.getLiveSessions());
      setSubmissions(window.AsianSchoolStorage.getSubmissions());
      if (window.AsianSchoolStorage.getPracticeSubmissions) {
        setPracticeSubs(window.AsianSchoolStorage.getPracticeSubmissions());
      }
      if (window.AsianSchoolStorage.getPracticeAttempts) {
        const attempts = window.AsianSchoolStorage.getPracticeAttempts();
        setPracticeAttempts(Array.isArray(attempts) ? attempts : []);
      }
      setConfig(window.AsianSchoolStorage.getConfig());
      setAuditLogs(window.AsianSchoolStorage.getAuditLogs());
    };

    refreshData();

    const unsubLive = window.AsianSchoolStorage.onLiveChange(() => setLiveSessions(window.AsianSchoolStorage.getLiveSessions()));
    const unsubSub = window.AsianSchoolStorage.onSubmissionsChange(() => setSubmissions(window.AsianSchoolStorage.getSubmissions()));
    const unsubCfg = window.AsianSchoolStorage.onConfigChange(() => setConfig(window.AsianSchoolStorage.getConfig()));
    const unsubPrac = window.AsianSchoolStorage.onPracticeSubmissionChange
      ? window.AsianSchoolStorage.onPracticeSubmissionChange(() => setPracticeSubs(window.AsianSchoolStorage.getPracticeSubmissions()))
      : () => {};

    const unsubAttempts = window.AsianSchoolStorage.onPracticeAttemptChange
      ? window.AsianSchoolStorage.onPracticeAttemptChange(() => setPracticeAttempts(window.AsianSchoolStorage.getPracticeAttempts()))
      : () => {};

    const unsubPracticeSync = window.AsianSchoolStorage.onPracticeSyncStatusChange
      ? window.AsianSchoolStorage.onPracticeSyncStatusChange((status) => setPracticeSyncStatus(status))
      : () => {};

    if (window.AsianSchoolStorage.getPracticeSyncStatus) {
      setPracticeSyncStatus(window.AsianSchoolStorage.getPracticeSyncStatus());
    }

    const interval = setInterval(() => setAuditLogs(window.AsianSchoolStorage.getAuditLogs()), 10000);

    return () => {
      unsubLive();
      unsubSub();
      unsubCfg();
      unsubPrac();
      unsubAttempts();
      unsubPracticeSync();
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const isWebSandbox = window.AsianSchoolRuntime?.mode === 'web-sandbox';
    const form = isWebSandbox ? new FormData(e.currentTarget) : null;
    setLoginError('');
    try {
      if (isWebSandbox) {
        await window.AsianSchoolAuth.signInTeacher({
          username: String(form.get('username') || '').trim(),
          password: String(form.get('password') || '')
        });
      } else {
        await window.AsianSchoolAuth.signInTeacher();
      }
    } catch (err) {
      setLoginError((isWebSandbox ? 'Đăng nhập hệ thống thử chưa thành công: ' : 'Đăng nhập Google chưa thành công: ') + (err.message || err.code));
    }
  };

  const handleLogout = () => {
    // Tải lại trang để gỡ toàn bộ listener Firestore của phiên giáo viên
    window.AsianSchoolAuth.signOut().finally(() => window.location.reload());
  };

  const updatePracticeAttemptOverride = (attemptKey, activeField, oppositeField, meta, copy) => {
    const cleanKey = String(attemptKey || '').trim();
    if (!cleanKey) return;
    const latestCfg = (typeof window !== 'undefined' && window.AsianSchoolStorage?.getConfig?.()) || config || {};
    const curActive = latestCfg[activeField] && typeof latestCfg[activeField] === 'object' ? latestCfg[activeField] : {};
    const curOpposite = latestCfg[oppositeField] && typeof latestCfg[oppositeField] === 'object' ? latestCfg[oppositeField] : {};
    const nextActive = { ...curActive };
    const nextOpposite = { ...curOpposite };
    const willEnable = !nextActive[cleanKey];
    if (willEnable) {
      nextActive[cleanKey] = true;
      delete nextOpposite[cleanKey];
    } else {
      delete nextActive[cleanKey];
    }
    const patch = { [activeField]: nextActive, [oppositeField]: nextOpposite };
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.(patch);
      setConfig(updated || { ...latestCfg, ...patch });
    } catch {
      setConfig({ ...latestCfg, ...patch });
    }
    const labelName = meta.studentName ? ` của ${meta.studentName}` : '';
    const labelScore = meta.score !== undefined && meta.score !== null ? ` (${meta.score}đ)` : '';
    showToast(
      willEnable ? copy.onEnable(labelName, labelScore) : copy.onDisable(labelName, labelScore),
      willEnable ? copy.enableType : copy.disableType,
      willEnable ? copy.enableTitle : copy.disableTitle
    );
  };

  const handleToggleExcludePracticeAttempt = (attemptKey, meta = {}) => updatePracticeAttemptOverride(
    attemptKey,
    'excludedPracticeAttemptIds',
    'approvedPracticeAttemptIds',
    meta,
    {
      onEnable: (n, s) => `Đã bỏ lượt làm${n}${s}. Nhấn "Tính Lại Quy_Doi_KTTX (Sheets)" nếu cần đồng bộ sang Google Sheets.`,
      onDisable: (n, s) => `Đã khôi phục lượt làm${n}${s} vào bảng quy đổi KTTX.`,
      enableType: 'info',
      disableType: 'success',
      enableTitle: 'Đã Bỏ Lượt Làm',
      disableTitle: 'Đã Khôi Phục Lượt Làm'
    }
  );

  const handleToggleApprovePracticeAttempt = (attemptKey, meta = {}) => updatePracticeAttemptOverride(
    attemptKey,
    'approvedPracticeAttemptIds',
    'excludedPracticeAttemptIds',
    meta,
    {
      onEnable: (n, s) => `Đã giữ lại lượt làm${n}${s} tính vào KTTX. Nhấn "Tính Lại Quy_Doi_KTTX (Sheets)" nếu cần đồng bộ sang Google Sheets.`,
      onDisable: (n, s) => `Đã hủy giữ lại lượt làm${n}${s} (trở về kiểm tra hợp lệ mặc định).`,
      enableType: 'success',
      disableType: 'info',
      enableTitle: 'Đã Giữ Lại Lượt Làm',
      disableTitle: 'Đã Hủy Giữ Lại Lượt Làm'
    }
  );

  const handleUpdateClassKttxRule = (className, rulePatch) => {
    const cleanClass = String(className || '').trim();
    if (!cleanClass) return;
    const latestCfg = (typeof window !== 'undefined' && window.AsianSchoolStorage?.getConfig?.()) || config || {};
    const curRules = latestCfg.kttxClassRules && typeof latestCfg.kttxClassRules === 'object' ? latestCfg.kttxClassRules : {};
    const nextRules = { ...curRules };
    if (rulePatch === null) {
      delete nextRules[cleanClass];
    } else {
      const mergedRule = { ...(curRules[cleanClass] || {}), ...(rulePatch || {}) };
      const pickMode = ['first', 'latest', 'highest'].includes(mergedRule.pickMode) ? mergedRule.pickMode : 'highest';
      const startAt = String(mergedRule.startAt || '').trim();
      const endAt = String(mergedRule.endAt || '').trim();
      if (!startAt && !endAt && pickMode === 'highest') {
        delete nextRules[cleanClass];
      } else {
        nextRules[cleanClass] = { startAt, endAt, pickMode };
      }
    }
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.({ kttxClassRules: nextRules });
      setConfig(updated || { ...latestCfg, kttxClassRules: nextRules });
    } catch {
      setConfig({ ...latestCfg, kttxClassRules: nextRules });
    }
    showToast(
      rulePatch === null
        ? `Đã đưa quy tắc tính KTTX lớp ${cleanClass} về mặc định.`
        : `Đã cập nhật bộ lọc lượt KTTX cho lớp ${cleanClass}.`,
      'success',
      'Bộ Lọc Lượt KTTX'
    );
  };

  const handleSetStudentSelectedAttempts = (gradeVal, studentId, attemptKeysOrNull) => {
    const cleanId = String(studentId || '').trim();
    if (!cleanId) return;
    const key = `${gradeVal}|${cleanId}`;
    const latestCfg = (typeof window !== 'undefined' && window.AsianSchoolStorage?.getConfig?.()) || config || {};
    const curSel = latestCfg.kttxStudentSelectedAttempts && typeof latestCfg.kttxStudentSelectedAttempts === 'object'
      ? latestCfg.kttxStudentSelectedAttempts
      : {};
    const nextSel = { ...curSel };
    if (attemptKeysOrNull === null) {
      delete nextSel[key];
    } else {
      nextSel[key] = Array.from(new Set((Array.isArray(attemptKeysOrNull) ? attemptKeysOrNull : []).map(k => String(k || '').trim()).filter(Boolean)));
    }
    try {
      const updated = window.AsianSchoolStorage?.saveConfig?.({ kttxStudentSelectedAttempts: nextSel });
      setConfig(updated || { ...latestCfg, kttxStudentSelectedAttempts: nextSel });
    } catch {
      setConfig({ ...latestCfg, kttxStudentSelectedAttempts: nextSel });
    }
    showToast(
      attemptKeysOrNull === null
        ? `Đã chuyển học sinh ${cleanId} về tính KTTX theo quy tắc chung của lớp.`
        : `Đã lưu lựa chọn ${nextSel[key].length} lượt tính KTTX riêng cho học sinh ${cleanId}.`,
      attemptKeysOrNull === null ? 'info' : 'success',
      'Chọn Lượt KTTX'
    );
  };

  // Filtered submissions
  const filteredSubmissions = useMemo(() => {
    const list = submissionRows(submissions, practiceSubs, practiceAttempts).filter(s => {
      if (filterGrade !== 'all' && Number(s.grade) !== parseInt(filterGrade)) return false;
      if (filterClass !== 'all' && s.studentClass !== filterClass) return false;
      if (filterMode !== 'all' && s.mode !== filterMode) return false;
      if (filterGraded === 'graded' && !s.isGraded) return false;
      if (filterGraded === 'pending' && (s.isGraded || s.mode !== 'exam')) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (s.fullName || '').toLowerCase().includes(q);
        const matchLms = String(s.studentId || '').toLowerCase().includes(q);
        if (!matchName && !matchLms) return false;
      }
      return true;
    });

    if (filterClass !== 'all') {
      const roster = getStudentsByClass(filterClass) || [];
      return list.slice().sort((a, b) => {
        const idxA = roster.findIndex(st => verifyStudentLms(st, a.studentId) || String(st.studentId).trim() === String(a.studentId).trim());
        const idxB = roster.findIndex(st => verifyStudentLms(st, b.studentId) || String(st.studentId).trim() === String(b.studentId).trim());
        const posA = idxA !== -1 ? idxA : 999;
        const posB = idxB !== -1 ? idxB : 999;
        if (posA !== posB) return posA - posB;
        return String(a.studentId || '').localeCompare(String(b.studentId || ''), undefined, { numeric: true });
      });
    }

    return list;
  }, [submissions, practiceSubs, practiceAttempts, filterGrade, filterClass, filterMode, filterGraded, searchQuery]);

  // Dữ liệu cho Master Answer Key
  const currentAnswerData = answerGrade === 8
    ? window.EXAM_DATA_G8
    : (answerGrade === 9 ? window.EXAM_DATA_G9 : window.EXAM_DATA_G10);

  // Thống kê phân tích (Analytics)
  const analyticsData = useMemo(() => {
    const examSubs = submissions.filter(s => s.mode === 'exam');
    const scores = examSubs.map(s => s.finalScore !== undefined ? s.finalScore : (s.score !== undefined ? s.score : s.mcqPoints || 0));
    const avg = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0;
    const max = scores.length > 0 ? Math.max(...scores).toFixed(1) : 0;
    const min = scores.length > 0 ? Math.min(...scores).toFixed(1) : 0;

    // Phổ điểm
    const distribution = {
      gioi: scores.filter(sc => sc >= 8.0).length,
      kha: scores.filter(sc => sc >= 6.5 && sc < 8.0).length,
      trungBinh: scores.filter(sc => sc >= 5.0 && sc < 6.5).length,
      chuaDat: scores.filter(sc => sc < 5.0).length
    };

    // Item Analysis: Thống kê các câu trắc nghiệm sai nhiều nhất từ bài thi
    const mcqMistakeMap = {};
    examSubs.forEach(sub => {
      if (sub.answers?.mcq && sub.examCode) {
        const gradeObj = sub.grade === 8 ? window.EXAM_DATA_G8 : (sub.grade === 9 ? window.EXAM_DATA_G9 : window.EXAM_DATA_G10);
        const examObj = gradeObj?.officialExams?.[sub.examCode];
        const qList = sub.grade === 10 ? examObj?.part1_mcq : examObj?.mcqQuestions;
        if (qList) {
          qList.forEach(q => {
            const userAns = sub.answers.mcq[q.num];
            if (userAns !== undefined && userAns !== q.correctAnswer) {
              const key = `K${sub.grade}_C${q.num}_${q.question.slice(0, 45)}...`;
              mcqMistakeMap[key] = (mcqMistakeMap[key] || 0) + 1;
            }
          });
        }
      }
    });

    const topMistakes = Object.entries(mcqMistakeMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([qText, count]) => ({ qText, count }));

    return {
      totalExams: examSubs.length,
      avg,
      max,
      min,
      passRate: examSubs.length > 0 ? (((distribution.gioi + distribution.kha + distribution.trungBinh) / examSubs.length) * 100).toFixed(1) : 0,
      distribution,
      topMistakes
    };
  }, [submissions]);

  // Thống kê phân tích Ôn tập Đề cương (Practice Analytics)
  const practiceAnalyticsData = useMemo(() => {
    const map = new Map();
    (practiceSubs || []).forEach(sub => {
      const key = sub.id || `${sub.studentClass}_${sub.studentId}_${sub.submittedAt}`;
      map.set(key, sub);
    });
    (submissions || []).filter(sub => sub.mode === 'practice').forEach(sub => {
      const key = sub.id || `${sub.studentClass}_${sub.studentId}_${sub.submittedAt}`;
      if (!map.has(key)) map.set(key, sub);
    });
    const pSubs = Array.from(map.values());

    const scores = pSubs.map(sub => {
      if (sub.bestScore !== undefined) return sub.bestScore;
      if (sub.finalScore !== undefined) return sub.finalScore;
      if (sub.score !== undefined) return sub.score;
      return sub.mcqPoints || 0;
    });

    const avg = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0;
    const max = scores.length > 0 ? Math.max(...scores).toFixed(1) : 0;
    const min = scores.length > 0 ? Math.min(...scores).toFixed(1) : 0;

    const distribution = {
      gioi: scores.filter(sc => sc >= 8.0).length,
      kha: scores.filter(sc => sc >= 6.5 && sc < 8.0).length,
      trungBinh: scores.filter(sc => sc >= 5.0 && sc < 6.5).length,
      chuaDat: scores.filter(sc => sc < 5.0).length
    };

    const passCount6 = scores.filter(sc => sc >= 6.0).length;
    const passRate6 = scores.length > 0 ? ((passCount6 / scores.length) * 100).toFixed(1) : 0;
    const passCount5 = scores.filter(sc => sc >= 5.0).length;
    const passRate5 = scores.length > 0 ? ((passCount5 / scores.length) * 100).toFixed(1) : 0;

    const uniqueStudents = new Set(pSubs.map(sub => `${sub.studentClass}_${sub.studentId || sub.fullName}`));
    const totalUniqueStudents = uniqueStudents.size;
    const avgAttempts = totalUniqueStudents > 0 ? (pSubs.length / totalUniqueStudents).toFixed(1) : 0;

    const practiceMistakeMap = {};
    pSubs.forEach(sub => {
      if (sub.answers?.mcq) {
        const qList = Array.isArray(sub.practiceSet?.mcqQuestions) ? sub.practiceSet.mcqQuestions : [];
        qList.forEach(q => {
          if (!q || typeof q !== 'object' || Array.isArray(q) || typeof q.question !== 'string' || !Array.isArray(q.options) || !q.options.every(option => typeof option === 'string')) return;
          const validKey = value => typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));
          const questionKey = validKey(q.id) ? q.id : (validKey(q.num) ? q.num : null);
          if (questionKey === null) return;
          const userAns = sub.answers.mcq[questionKey];
          if (Number.isInteger(userAns) && userAns >= 0 && userAns < q.options.length && Number.isInteger(q.correctAnswer) && q.correctAnswer >= 0 && q.correctAnswer < q.options.length && userAns !== q.correctAnswer) {
            const key = `K${sub.grade}_C${questionKey}_${q.question.slice(0, 45)}...`;
            practiceMistakeMap[key] = (practiceMistakeMap[key] || 0) + 1;
          }
        });
      }
    });

    const topMistakes = Object.entries(practiceMistakeMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([qText, count]) => ({ qText, count }));

    return {
      totalPractices: pSubs.length,
      totalUniqueStudents,
      avgAttempts,
      avg,
      max,
      min,
      passRate6,
      passCount6,
      passRate5,
      passCount5,
      distribution,
      topMistakes
    };
  }, [practiceSubs, submissions]);

  // Màn hình đăng nhập

  return {
    ...s,
    handleLogin,
    handleLogout,
    handleExtendTime,
    handleExtendTimeAll,
    handleForceSubmit,
    handleLockSession,
    handleUnlockSession,
    handleSendBroadcast,
    handleSetClassMode,
    handleQuickStartExam,
    handleCloseAllExams,
    handleRemoveCandidate,
    handleClearClassSessions,
    handleCleanStaleSessions,
    handleDeleteSubmission,
    handleResetStudentAttempt,
    handleClearPracticeClass,
    handleClearAllPracticeByPeriod,
    handleDeletePracticeSubmission,
    handleSetClassReviewMode,
    handleSetGradeReviewMode,
    handleSetAllClassReviewMode,
    openGradingModal,
    handleSaveGrading,
    handleStartBatchGrading,
    handleCancelBatchGrading,
    handleAdminConfirmScore,
    handleAdminConfirmBatchScores,
    handleExportCSV,
    handleExportJSON,
    handleImportJSON,
    handleClearAllData,
    handleExportStudentHtml,
    handleUploadExamBank,
    attemptDocRef,
    describeAttempt,
    handleLookupAttempt,
    handleGrantAttempt,
    handleResetAttempt,
    handleSaveMaxAttempts,
    handleToggleExamBankLock,
    handleToggleExamCode,
    handleSaveExamConfig,
    handleSaveGoogleDriveUrl,
    handleTestGoogleDrive,
    handleSyncAllGoogleDrive,
    handleRetryPracticeSync,
    handleRebuildKttxSheets,
    handleToggleExcludePracticeAttempt,
    handleToggleApprovePracticeAttempt,
    handleUpdateClassKttxRule,
    handleSetStudentSelectedAttempts,
    handlePurgeExamData,
    filteredSubmissions,
    currentAnswerData,
    analyticsData,
    practiceAnalyticsData
  };
}
