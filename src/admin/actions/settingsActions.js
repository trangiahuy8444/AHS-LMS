// Cấu hình thời gian, trộn đề, Google Drive và vòng đời dữ liệu
// s: state của Cổng Quản Trị (xem hooks/useAdminController.js)
export function createSettingsActions(s) {
  const { setSubmissions, setConfig, setConfigSavedNotice, examPeriod, examDurationMinutes,
    practiceDurationMinutes, shuffleQuestions, shuffleOptions, requireAllQuestionsAnswered,
    lockOnExamViolation, lockOnPracticeViolation, practiceInstantFeedback, preventEarlySubmission, minExamMinutes,
    allowStudentReviewOfficialExam, reminderDurationSeconds,
    googleDriveUrl, googleDriveToken, setIsSyncingDrive, setDriveSyncNotice, setIsTestingDrive,
    setDriveTestMessage, setHasDownloadedBackup, showDialog, showToast } = s;

  // --- CẤU HÌNH THỜI GIAN & TRỘN ĐỀ THI HANDLER ---

  const handleSaveExamConfig = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const updated = window.AsianSchoolStorage.saveConfig({
      examPeriod: examPeriod || 'final',
      examDurationMinutes: parseInt(examDurationMinutes, 10) || 45,
      practiceDurationMinutes: parseInt(practiceDurationMinutes, 10) || 0,
      shuffleQuestions: !!shuffleQuestions,
      shuffleOptions: !!shuffleOptions,
      requireAllQuestionsAnswered: !!requireAllQuestionsAnswered,
      lockOnExamViolation: lockOnExamViolation !== false,
      lockOnPracticeViolation: lockOnPracticeViolation !== false,
      practiceInstantFeedback: practiceInstantFeedback !== false,
      preventEarlySubmission: preventEarlySubmission !== false,
      minExamMinutes: parseInt(minExamMinutes, 10) || 15,
      allowStudentReviewOfficialExam: !!allowStudentReviewOfficialExam,
      reminderDurationSeconds: parseInt(reminderDurationSeconds, 10) || 5
    });
    setConfig(updated);
    setConfigSavedNotice('Đã lưu cấu hình thời gian, quy chế và chế độ trộn đề thành công!');
    setTimeout(() => setConfigSavedNotice(''), 3000);
  };

  // --- GOOGLE DRIVE & VÒNG ĐỜI KỲ THI HANDLERS ---

  const handleSaveGoogleDriveUrl = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const prevUrl = (window.AsianSchoolStorage.getConfig().googleDriveWebhookUrl || '').trim();
    const nextUrl = googleDriveUrl.trim();
    window.AsianSchoolStorage.saveConfig({
      googleDriveWebhookUrl: nextUrl,
      googleDriveWebhookToken: googleDriveToken.trim()
    });
    setConfig(window.AsianSchoolStorage.getConfig());
    setConfigSavedNotice('Đã lưu cấu hình Google Drive Webhook thành công!');
    setTimeout(() => setConfigSavedNotice(''), 3000);
    if (nextUrl.startsWith('http') && typeof window.AsianSchoolStorage.retryPracticeQueueSync === 'function') {
      window.AsianSchoolStorage.retryPracticeQueueSync({ forceResend: prevUrl !== nextUrl });
    }
  };

  const handleTestGoogleDrive = async () => {
    if (!googleDriveUrl.trim()) {
      showDialog('Thiếu URL Webhook', 'Vui lòng dán URL Webhook Google Drive trước khi bấm kiểm tra!', 'warning');
      return;
    }
    setIsTestingDrive(true);
    setDriveTestMessage({ success: null, text: 'Đang gửi gói tin kiểm tra tới Webhook...' });
    const res = await window.AsianSchoolStorage.testGoogleDriveConnection(googleDriveUrl.trim(), googleDriveToken.trim());
    setIsTestingDrive(false);
    if (res.success) {
      setDriveTestMessage({
        success: true,
        text: res.message || 'Đã kết nối thành công! Vui lòng mở Google Sheets để kiểm tra dòng dữ liệu mẫu vừa được thêm.'
      });
    } else {
      setDriveTestMessage({
        success: false,
        text: res.error || 'Lỗi kết nối Webhook! Hãy kiểm tra lại xem bản triển khai Web App đã chọn "Anyone" chưa.'
      });
    }
    setTimeout(() => setDriveTestMessage(null), 12000);
  };

  const handleSyncAllGoogleDrive = async () => {
    if (!googleDriveUrl.trim()) {
      showDialog('Thiếu URL Webhook', 'Vui lòng nhập URL Webhook Google Drive trước khi thực hiện đồng bộ!', 'warning');
      return;
    }
    setIsSyncingDrive(true);
    setDriveSyncNotice('Đang kết nối và sao lưu toàn bộ dữ liệu kỳ thi lên Google Drive...');
    const res = await window.AsianSchoolStorage.syncAllToGoogleDrive();
    setIsSyncingDrive(false);
    if (res.success) {
      setDriveSyncNotice(`✅ ĐÃ ĐỒNG BỘ THÀNH CÔNG ${res.count || 0} BÀI THI & ${res.practiceCount || 0} LƯỢT ÔN TẬP LÊN GOOGLE SHEETS!`);
      setHasDownloadedBackup(true);
    } else {
      setDriveSyncNotice(`⚠️ Lỗi đồng bộ: ${res.error}`);
    }
    setTimeout(() => setDriveSyncNotice(''), 8000);
  };

  const handleRetryPracticeSync = async () => {
    if (!googleDriveUrl.trim()) {
      showDialog('Thiếu URL Webhook', 'Vui lòng nhập URL Webhook Google Drive trước khi đẩy hàng chờ ôn tập!', 'warning');
      return;
    }
    setIsSyncingDrive(true);
    setDriveSyncNotice('Đang đẩy các lượt ôn tập trong hàng chờ lên Google Sheets...');
    const res = window.AsianSchoolStorage?.retryPracticeQueueSync
      ? await window.AsianSchoolStorage.retryPracticeQueueSync({ forceResend: true })
      : { pushed: 0, emptyQueue: true };
    setIsSyncingDrive(false);
    if (res.lastError) {
      setDriveSyncNotice(`⚠️ Lỗi đẩy hàng chờ ôn tập: ${res.lastError}`);
    } else if (res.emptyQueue) {
      setDriveSyncNotice('ℹ️ Hàng chờ máy chủ hiện đang trống (0 lượt chờ). Nếu muốn đẩy lại lịch sử lưu trên máy, thầy bấm "Đồng Bộ Toàn Bộ Dữ Liệu Lên Google Drive Ngay".');
    } else {
      setDriveSyncNotice(`✅ Đã đẩy ${res.pushed || 0} lượt ôn tập lên Google Sheets (Tổng hàng chờ: ${res.totalInQueue || 0}, Đã đồng bộ: ${res.syncedCount || 0}).`);
    }
    setTimeout(() => setDriveSyncNotice(''), 8000);
  };

  const handleRebuildKttxSheets = async () => {
    if (!googleDriveUrl.trim()) {
      showDialog('Thiếu URL Webhook', 'Vui lòng nhập URL Webhook Google Drive trước khi tính lại bảng Quy_Doi_KTTX!', 'warning');
      return { success: false, error: 'Thiếu URL Webhook' };
    }
    setIsSyncingDrive(true);
    setDriveSyncNotice('Đang tính lại bảng Tong_Hop_On_Tap & Quy_Doi_KTTX trên Google Sheets...');
    const res = window.AsianSchoolStorage?.rebuildKttxOnGoogleSheets
      ? await window.AsianSchoolStorage.rebuildKttxOnGoogleSheets()
      : { success: false, error: 'Chức năng tính lại KTTX chưa sẵn sàng.' };
    setIsSyncingDrive(false);
    if (res.success) {
      const msg = res.message || 'Đã tính lại bảng Quy_Doi_KTTX trên Google Sheets!';
      setDriveSyncNotice(`✅ ${msg}`);
      if (showToast) showToast(msg, 'success', 'Quy Đổi KTTX');
    } else {
      setDriveSyncNotice(`⚠️ Lỗi tính lại bảng Quy_Doi_KTTX: ${res.error}`);
      if (showToast) showToast(res.error || 'Không thể tính lại bảng Quy_Doi_KTTX.', 'error', 'Quy Đổi KTTX');
    }
    setTimeout(() => setDriveSyncNotice(''), 8000);
    return res;
  };

  const handlePurgeExamData = () => {
    // 1. Tự động tải sao lưu CSV & JSON trước khi thực hiện bất kỳ thao tác nào
    if (s.handleExportCSV) s.handleExportCSV();
    if (s.handleExportJSON) s.handleExportJSON();
    setHasDownloadedBackup(true);

    const confirmationInput = typeof window !== 'undefined' && window.prompt
      ? window.prompt(
          '⚠️ CẢNH BÁO BẢO TOÀN DỮ LIỆU BÀI THI!\n\nHệ thống đã tự động tải 2 tệp sao lưu (CSV + JSON) về máy tính của Thầy.\nDữ liệu bài thi chính thức chỉ được xóa khi Thầy chủ động xác nhận.\n\nĐể xác nhận xóa toàn bộ bài thi, vui lòng gõ chính xác cụm từ:\nXAC NHAN XOA'
        )
      : 'XAC NHAN XOA';

    if (confirmationInput !== 'XAC NHAN XOA') {
      showDialog(
        'Đã Hủy Thao Tác 🛑',
        'Từ khóa xác nhận không chính xác. Dữ liệu bài thi của học sinh được bảo toàn vĩnh viễn và không bị xóa.',
        'info'
      );
      return;
    }

    const res = window.AsianSchoolStorage.purgeOldExamSubmissions({ purgeAll: true });
    setSubmissions(window.AsianSchoolStorage.getSubmissions());
    showDialog('✅ Đã Dọn Dẹp Kỳ Thi Thành Công', `Đã xóa an toàn ${res.deletedCount} bài thi cũ sau khi sao lưu đầy đủ.\nHệ thống đã sẵn sàng cho đợt thi mới!`, 'success');
  };

  return { handleSaveExamConfig, handleSaveGoogleDriveUrl, handleTestGoogleDrive, handleSyncAllGoogleDrive, handleRetryPracticeSync, handleRebuildKttxSheets, handlePurgeExamData };
}
