import React from 'react';
import { useAdmin } from '../AdminContext.js';
import DriveArchiveStatusCard from './DriveArchiveStatusCard.jsx';

// 3. KẾT NỐI GOOGLE DRIVE & GOOGLE SHEETS
export default function DriveSyncCard() {
  const { googleDriveUrl, setGoogleDriveUrl, googleDriveToken, setGoogleDriveToken, isSyncingDrive,
    driveSyncNotice, isTestingDrive, driveTestMessage, showAppsScriptGuide, setShowAppsScriptGuide,
    practiceSyncStatus = {}, handleSaveGoogleDriveUrl, handleTestGoogleDrive,
    handleSyncAllGoogleDrive, handleRetryPracticeSync, handleRebuildKttxSheets } = useAdmin();

  return (
    <div className="bg-white p-6 rounded-3xl border-2 border-slate-200/80 shadow-sm space-y-4">
      <DriveArchiveStatusCard />
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-black text-sm text-blue-950 uppercase tracking-wider flex items-center space-x-2">
          <span>☁️</span>
          <span>ĐỒNG BỘ GOOGLE SHEETS THỦ CÔNG (CHỨC NĂNG CŨ)</span>
        </h3>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
          100% Miễn Phí
        </span>
      </div>
      <p className="text-xs text-slate-500 font-medium">
        Đây là chức năng đồng bộ bảng điểm cũ qua webhook. Không thay thế bộ lưu trữ dữ liệu thi tự động ở trên; trạng thái hai chức năng được theo dõi riêng.
      </p>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            URL Webhook Google Apps Script (Triển khai từ Google Drive):
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={googleDriveUrl}
              onChange={e => setGoogleDriveUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="flex-1 bg-slate-50 border-2 border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-800 font-mono-code focus:outline-none focus:border-emerald-600"
            />
            <button
              type="button"
              onClick={handleSaveGoogleDriveUrl}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition shrink-0"
            >
              Lưu Cấu Hình
            </button>
            <button
              type="button"
              onClick={handleTestGoogleDrive}
              disabled={isTestingDrive}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl shadow transition shrink-0 flex items-center space-x-1.5"
            >
              <span>{isTestingDrive ? '⏳ Đang Kiểm Tra...' : '🧪 Kiểm Tra Kết Nối Ngay'}</span>
            </button>
          </div>

          <div className="pt-2">
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Mã Token Xác Thực (Tùy chọn - nếu Apps Script của Thầy có dùng WEBHOOK_TOKEN):
            </label>
            <input
              type="text"
              value={googleDriveToken}
              onChange={e => setGoogleDriveToken(e.target.value)}
              placeholder="Nhập mã Token nếu có, hoặc để trống nếu script không dùng token..."
              className="w-full sm:w-80 bg-slate-50 border-2 border-slate-200 rounded-xl px-3.5 py-2 text-xs text-amber-800 font-mono-code focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {driveTestMessage && (
          <div className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center space-x-2 ${
            driveTestMessage.success === true
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : (driveTestMessage.success === false
                  ? 'bg-red-50 border-red-300 text-red-800'
                  : 'bg-blue-50 border-blue-300 text-blue-800')
          }`}>
            <span>{driveTestMessage.success === true ? '✅' : (driveTestMessage.success === false ? '❌' : 'ℹ️')}</span>
            <span>{driveTestMessage.text}</span>
          </div>
        )}

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="text-slate-700 font-semibold">
            Hàng chờ ôn tập trên máy chủ: <strong className="text-blue-900">{practiceSyncStatus.totalInQueue || 0} lượt</strong> • Đã đẩy Sheets: <strong className="text-emerald-700">{practiceSyncStatus.syncedCount || 0}</strong> • Chờ/Lỗi: <strong className={practiceSyncStatus.pendingCount > 0 ? 'text-rose-700' : 'text-slate-600'}>{practiceSyncStatus.pendingCount || 0}</strong>
          </div>
          {practiceSyncStatus.lastSyncedAt && (
            <span className="text-[11px] text-slate-500 font-mono-code">
              Đẩy gần nhất: {new Date(practiceSyncStatus.lastSyncedAt).toLocaleTimeString('vi-VN', { hour12: false })}
            </span>
          )}
        </div>

        {practiceSyncStatus.lastError && (
          <div role="alert" className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold rounded-xl">
            ⚠️ Hàng chờ Google Sheets báo lỗi: {practiceSyncStatus.lastError}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleSyncAllGoogleDrive}
            disabled={isSyncingDrive}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
          >
            <span>🚀</span>
            <span>{isSyncingDrive ? 'Đang Sao Lưu Lên Drive...' : 'Đồng Bộ Toàn Bộ Dữ Liệu Lên Google Drive Ngay'}</span>
          </button>

          {handleRetryPracticeSync && (
            <button
              type="button"
              onClick={handleRetryPracticeSync}
              disabled={isSyncingDrive}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
            >
              <span>🔄</span>
              <span>Đẩy Hàng Chờ Ôn Tập Lên Sheets</span>
            </button>
          )}

          {handleRebuildKttxSheets && (
            <button
              type="button"
              onClick={handleRebuildKttxSheets}
              disabled={isSyncingDrive}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
              title="Đồng bộ Điểm Trừ / Số lượt yêu cầu và tính lại bảng Tong_Hop_On_Tap & Quy_Doi_KTTX trên Google Sheets"
            >
              <span>🧮</span>
              <span>Tính Lại Bảng Quy_Doi_KTTX Trên Sheets</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowAppsScriptGuide(!showAppsScriptGuide)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-300 transition"
          >
            {showAppsScriptGuide ? 'Ẩn Hướng Dẫn Google Script ✕' : 'Xem Hướng Dẫn & Mã Script Google Drive (Mới Nhất) 📖'}
          </button>
        </div>

        {driveSyncNotice && (
          <div className={`p-3 border text-xs font-bold rounded-xl ${
            driveSyncNotice.startsWith('⚠️')
              ? 'bg-rose-50 border-rose-300 text-rose-800'
              : (driveSyncNotice.startsWith('ℹ️')
                  ? 'bg-blue-50 border-blue-300 text-blue-800'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800')
          }`}>
            {driveSyncNotice}
          </div>
        )}

        {showAppsScriptGuide && (
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 text-xs text-slate-700">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h4 className="font-bold text-blue-950 text-sm flex items-center space-x-2">
                <span>⚡</span>
                <span>HƯỚNG DẪN THIẾT LẬP GOOGLE APPS SCRIPT (TỰ ĐỘNG PHỤC HỒI 2026)</span>
              </h4>
              <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-mono font-bold">Bản tự tạo Sheet & Folder</span>
            </div>

            <ol className="list-decimal list-inside space-y-2 text-slate-700 leading-relaxed">
              <li>Mở Google Drive của Thầy, tạo 1 file Google Sheets mới (đặt tên: <strong className="text-slate-900">AHS_BangDiem_2026</strong>).</li>
              <li>Chọn menu <strong>Tiện ích mở rộng (Extensions)</strong> &rarr; <strong>Apps Script</strong>.</li>
              <li>Xóa hết mã cũ trong trình soạn thảo và dán toàn bộ đoạn mã bên dưới vào.</li>
              <li>
                <strong className="text-amber-700">Cực kỳ quan trọng:</strong> Ở thanh công cụ trên cùng, tại ô chọn hàm thực thi, chọn hàm <code className="bg-slate-200 px-1.5 py-0.5 rounded text-emerald-800 font-mono">initSheet</code> rồi bấm nút <strong>Chạy (Run)</strong>.
                <div className="text-[11px] text-slate-500 pl-4 pt-1">
                  &bull; Google sẽ hiện cửa sổ yêu cầu cấp quyền truy cập &rarr; Chọn tài khoản Google của Thầy &rarr; Bấm <em>Nâng cao (Advanced)</em> &rarr; Bấm <em>Đi tới dự án (Không an toàn)</em> &rarr; Bấm <em>Cho phép (Allow)</em>.
                </div>
              </li>
              <li>
                Bấm nút <strong>Triển khai (Deploy)</strong> &rarr; <strong>Quản lý bản triển khai mới (New deployment)</strong>:
                <div className="text-[11px] text-slate-500 pl-4 pt-1 space-y-1">
                  <div>&bull; Bấm biểu tượng bánh răng ⚙️ &rarr; Chọn loại: <strong>Ứng dụng web (Web app)</strong>.</div>
                  <div>&bull; <strong>Thực thi dưới quyền (Execute as):</strong> Chọn <strong>Tôi (trangiahuy8444@gmail.com)</strong>.</div>
                  <div>&bull; <strong>Ai có quyền truy cập (Who has access):</strong> Chọn <strong className="text-amber-700">Bất kỳ ai (Anyone)</strong> <em>(Bắt buộc để hệ thống gửi dữ liệu)</em>.</div>
                  <div>&bull; Bấm <strong>Triển khai</strong> &rarr; Sao chép đường dẫn Web App (có đuôi kết thúc bằng <code className="bg-slate-200 px-1 text-emerald-800 font-mono">/exec</code>).</div>
                </div>
              </li>
              <li>Dán đường link vừa sao chép vào ô <strong>"URL Webhook"</strong> ở trên &rarr; Bấm <strong>"Lưu URL"</strong> &rarr; Bấm <strong>"🧪 Kiểm Tra Kết Nối Ngay"</strong> để kiểm chứng!</li>
            </ol>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="font-bold text-slate-700">Mã nguồn Google Apps Script Đa Tab (7 Sheets Chuẩn — Có Quy Đổi Điểm KTTX & Thời Gian Ôn Tập):</span>
                <button
                  type="button"
                  onClick={() => {
                    const code = document.getElementById('apps-script-code-block')?.textContent;
                    if (code && navigator.clipboard) {
                      navigator.clipboard.writeText(code);
                      alert('Đã sao chép mã nguồn Google Apps Script (7 Sheet) vào clipboard!');
                    }
                  }}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm text-[10px] transition flex items-center space-x-1"
                >
                  <span>📋</span>
                  <span>Sao Chép Mã Apps Script (7 Sheet)</span>
                </button>
              </div>
              <pre id="apps-script-code-block" className="bg-white p-4 rounded-xl border border-slate-300 font-mono-code text-[11px] text-slate-800 overflow-x-auto whitespace-pre select-all max-h-96">
                {`/**
 * ASIAN SCHOOL LMS - GOOGLE APPS SCRIPT WEBHOOK ĐA TAB (7 SHEETS CHUẨN)
 * =========================================================================
 * BỘ MÔN TIN HỌC - TRƯỜNG QUỐC TẾ Á CHÂU (NĂM HỌC 2026 - 2027)
 *
 * Tự động phân luồng dữ liệu thành 7 Sheets độc lập:
 * 1. On_Tap_De_Cuong: Nhật ký từng lượt ôn tập đề cương (16 cột, append-only chống trùng theo Mã Bài Nộp).
 * 2. Tong_Hop_On_Tap: Bảng tổng hợp theo từng Học sinh + Khối + Đợt (tổng số lượt, tổng thời gian, điểm cao nhất/TB).
 * 3. Quy_Doi_KTTX: Quy đổi điểm TB KTTX (4 lượt + 1 lượt mỗi điểm trừ; lọc >= 2 phút & <= 2 vi phạm; thang 10).
 * 4. Bai_Thi_Chinh_Thuc: Bảng điểm thi chính thức, điểm TN, điểm Đ/S, điểm TL kèm trạng thái chốt điểm.
 * 5. Chi_Tiet_Bai_Lam: Chi tiết từng câu hỏi, lựa chọn của học sinh và kết quả chấm.
 * 6. Giam_Sat_Va_Vi_Pham: Nhật ký giám sát an toàn thi, vi phạm chuyển tab, DevTools, đổi thiết bị.
 * 7. Thong_Ke_Theo_Lop: Tổng hợp điểm trung bình, số lượng bài thi nộp theo từng lớp.
 */

var SPREADSHEET_NAME = "AHS_BangDiem_2026";
var FOLDER_NAME = "AHS-LMS-Archive";
var MIN_VALID_PRACTICE_SECONDS = 120;
var MAX_VALID_PRACTICE_VIOLATIONS = 2;
var PRACTICE_FINAL_CUTOFF = "2026-12-05";

var ON_TAP_HEADERS = [
  "Thời Điểm", "Mã LMS", "Họ và Tên", "Khối", "Lớp", "Lần Làm", "Điểm TN",
  "Số Câu Đúng", "Vi Phạm", "Thời Gian Làm", "Mã Bài Nộp", "Thời Điểm Bắt Đầu",
  "Thời Lượng (giây)", "Điểm Đúng/Sai", "Tổng Điểm", "Đợt & Chế Độ"
];

var TONG_HOP_ON_TAP_HEADERS = [
  "Mã LMS", "Họ và Tên", "Khối", "Lớp", "Đợt Ôn Tập", "Tổng Số Lượt",
  "Tổng Thời Gian (giây)", "Tổng Thời Gian", "Điểm Cao Nhất", "Điểm Gần Nhất",
  "Điểm TB", "Tổng Vi Phạm", "Lần Đầu Làm", "Lần Gần Nhất"
];

var QUY_DOI_KTTX_HEADERS = [
  "Mã LMS", "Họ và Tên", "Khối", "Lớp", "Cột Điểm", "Điểm Trừ Trên Lớp (GV nhập)",
  "Số Lượt Yêu Cầu", "Số Lượt Hợp Lệ", "Tổng Lượt Đã Nộp",
  "Chi Tiết Điểm Hợp Lệ (Thang 10)", "Điểm TB Quy Đổi KTTX", "Trạng Thái"
];

var BAI_THI_HEADERS = [
  "Thời Điểm Nộp", "Mã LMS", "Họ và Tên", "Khối", "Lớp", "Mã Đề", "Điểm TN",
  "Điểm Đúng/Sai", "Điểm TL", "Tổng Điểm", "HS Xác Nhận Điểm", "Thời Điểm Xác Nhận",
  "Số Lần Làm", "Số Lần Đổi Thiết Bị", "Vi Phạm", "Thời Lượng", "Ghi Chú Nộp Muộn"
];

var CHI_TIET_HEADERS = [
  "Thời Điểm", "Mã LMS", "Họ và Tên", "Khối", "Lớp", "Mã Đề", "Lượt Thi",
  "Câu Số", "Loại Câu", "Câu Trả Lời Của HS", "Kết Quả Đánh Giá", "Điểm Đạt"
];

var GIAM_SAT_HEADERS = [
  "Thời Điểm", "Mã LMS", "Họ và Tên", "Khối", "Lớp", "Mã Đề", "Loại Sự Kiện",
  "Số Lần Vi Phạm", "Lý Do Khóa", "Thời Lượng Đã Làm", "Trạng Thái Xử Lý"
];

var THONG_KE_HEADERS = [
  "Khối", "Lớp", "Sĩ Số Tham Gia", "Số Bài Đã Nộp", "Điểm TB",
  "Điểm Cao Nhất", "Điểm Thấp Nhất", "Số Bài Nộp Muộn", "Số Bài Vi Phạm"
];

function initSheet() {
  var ss = getOrCreateSpreadsheet();
  getOrCreateTab(ss, "On_Tap_De_Cuong", ON_TAP_HEADERS);
  getOrCreateTab(ss, "Tong_Hop_On_Tap", TONG_HOP_ON_TAP_HEADERS);
  getOrCreateTab(ss, "Quy_Doi_KTTX", QUY_DOI_KTTX_HEADERS);
  getOrCreateTab(ss, "Bai_Thi_Chinh_Thuc", BAI_THI_HEADERS);
  getOrCreateTab(ss, "Chi_Tiet_Bai_Lam", CHI_TIET_HEADERS);
  getOrCreateTab(ss, "Giam_Sat_Va_Vi_Pham", GIAM_SAT_HEADERS);
  getOrCreateTab(ss, "Thong_Ke_Theo_Lop", THONG_KE_HEADERS);
  Logger.log("Đã khởi tạo thành công 7 sheets: " + ss.getUrl());
}

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("⚡ Tiện ích AHS")
      .addItem("🔄 Tính lại bảng Quy_Doi_KTTX (sau khi nhập Điểm Trừ)", "tinhLaiQuyDoiKTTX")
      .addToUi();
  } catch (e) { /* bỏ qua khi chạy ở ngữ cảnh không có UI */ }
}

function acquireAhsScriptLock() {
  try {
    if (typeof LockService !== "undefined" && LockService && typeof LockService.getScriptLock === "function") {
      var lock = LockService.getScriptLock();
      if (lock && typeof lock.tryLock === "function") {
        if (!lock.tryLock(25000)) {
          return { ok: false, lock: null };
        }
        return { ok: true, lock: lock };
      }
    }
  } catch (e) { /* bỏ qua nếu môi trường không hỗ trợ LockService */ }
  return { ok: true, lock: null };
}

function tinhLaiQuyDoiKTTX() {
  var lockState = acquireAhsScriptLock();
  if (!lockState.ok) {
    try {
      SpreadsheetApp.getUi().alert("⏳ Hệ thống đang bận đồng bộ dữ liệu, vui lòng thử lại sau vài giây.");
    } catch (e) { /* ignore */ }
    return;
  }
  try {
    var ss = getOrCreateSpreadsheet();
    rebuildPracticeSummary(ss);
    try {
      SpreadsheetApp.getUi().alert("✅ Đã tính lại bảng Quy_Doi_KTTX theo điểm trừ và lọc lượt hợp lệ (>= 2 phút, <= 2 vi phạm)!");
    } catch (e) { /* ignore */ }
  } finally {
    if (lockState.lock) {
      try { lockState.lock.releaseLock(); } catch (e) { /* ignore */ }
    }
  }
}

function getOrCreateSpreadsheet() {
  var ss;
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    ss = null;
  }
  if (!ss) {
    var files = DriveApp.getFilesByName(SPREADSHEET_NAME);
    if (files.hasNext()) {
      ss = SpreadsheetApp.open(files.next());
    } else {
      ss = SpreadsheetApp.create(SPREADSHEET_NAME);
    }
  }
  return ss;
}

function getOrCreateTab(ss, tabName, headers) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight("bold")
      .setBackground("#0267B1")
      .setFontColor("#ffffff");
    sheet.setFrozenRows(1);
  } else if (headers && headers.length && sheet.getLastColumn() < headers.length) {
    var oldCols = sheet.getLastColumn();
    var missing = headers.slice(oldCols);
    if (missing.length > 0) {
      sheet.getRange(1, oldCols + 1, 1, missing.length)
        .setValues([missing])
        .setFontWeight("bold")
        .setBackground("#0267B1")
        .setFontColor("#ffffff");
    }
  }
  return sheet;
}

function formatDurationVn(seconds) {
  var sec = Math.max(0, Math.round(Number(seconds) || 0));
  var mins = Math.floor(sec / 60);
  var rem = sec % 60;
  return mins + " phút " + (rem < 10 ? "0" : "") + rem + " giây";
}

function normalizeIsoText(val) {
  if (val instanceof Date && !isNaN(val.getTime())) return val.toISOString();
  return String(val || "").trim();
}

function resolvePracticePeriod(r) {
  var iso = normalizeIsoText(r ? r[0] : "");
  if (iso >= PRACTICE_FINAL_CUTOFF) return "final";
  var modeText = String(r && r[15] ? r[15] : "");
  var explicit = modeText ? modeText.split("|")[0].trim() : "";
  if (explicit === "midterm" || explicit === "final") return explicit;
  return "midterm";
}

function isAuthorized(data) {
  try {
    var expected = PropertiesService.getScriptProperties().getProperty("WEBHOOK_TOKEN");
    if (expected && String(expected).trim() !== "") {
      return String(data.token || "").trim() === String(expected).trim();
    }
  } catch (e) { /* bỏ qua nếu không đọc được PropertiesService */ }
  return true;
}

function buildPracticeRow(p) {
  var attempts = Math.max(1, Number(p.attemptNumber) || Number(p.totalAttempts) || 1);
  var durationSec = Math.max(0, Math.round(Number(p.durationSeconds) || 0));
  var durationText = p.durationFormatted && String(p.durationFormatted).trim() !== ""
    ? String(p.durationFormatted)
    : formatDurationVn(durationSec);
  var mcqPts = Number(p.mcqPoints !== undefined ? p.mcqPoints : (p.score || 0)) || 0;
  var tfPts = Number(p.tfPoints || 0) || 0;
  var finalPts = Number(p.finalScore !== undefined ? p.finalScore : (mcqPts + tfPts)) || 0;
  var period = p.examPeriod || "final";
  var feedbackLabel = p.instantFeedback === false ? "Ẩn đáp án" : "Hiện đáp án ngay";
  var submissionId = p.id || ((p.studentId || p.studentCode || "") + "|" + (p.submittedAt || "") + "|" + attempts);
  return [
    p.submittedAt || new Date().toISOString(),
    p.studentId || p.studentCode || "",
    p.fullName || "",
    p.grade || "",
    p.studentClass || "",
    attempts,
    mcqPts,
    p.correctCount !== undefined ? p.correctCount : "",
    p.violations || 0,
    durationText,
    submissionId,
    p.startedAt || "",
    durationSec,
    tfPts,
    finalPts,
    period + " | " + feedbackLabel
  ];
}

function resolvePracticeOverrideIds(propKey, incomingMap) {
  var cleanMap = {};
  if (incomingMap && typeof incomingMap === "object") {
    for (var rawId in incomingMap) {
      if (Object.prototype.hasOwnProperty.call(incomingMap, rawId) && incomingMap[rawId]) {
        var cleanId = String(rawId || "").trim();
        if (cleanId) cleanMap[cleanId] = true;
      }
    }
    try {
      if (typeof PropertiesService !== "undefined" && PropertiesService && typeof PropertiesService.getScriptProperties === "function") {
        PropertiesService.getScriptProperties().setProperty(propKey, JSON.stringify(cleanMap));
      }
    } catch (e) { /* bỏ qua nếu không ghi được PropertiesService */ }
    return cleanMap;
  }
  try {
    if (typeof PropertiesService !== "undefined" && PropertiesService && typeof PropertiesService.getScriptProperties === "function") {
      var storedJson = PropertiesService.getScriptProperties().getProperty(propKey);
      if (storedJson) {
        var parsed = JSON.parse(storedJson);
        if (parsed && typeof parsed === "object") return parsed;
      }
    }
  } catch (e2) { /* bỏ qua nếu không đọc được PropertiesService */ }
  return cleanMap;
}

function resolveExcludedPracticeIds(incomingExcludedIds) {
  return resolvePracticeOverrideIds("AHS_EXCLUDED_PRACTICE_IDS", incomingExcludedIds);
}

function resolveApprovedPracticeIds(incomingApprovedIds) {
  return resolvePracticeOverrideIds("AHS_APPROVED_PRACTICE_IDS", incomingApprovedIds);
}

function matchesPracticeIdMap(r, idMap) {
  if (!idMap) return false;
  var subId = String(r[10] || "").trim();
  if (subId && idMap[subId]) return true;
  var fallbackKey = String(r[3] || "").trim() + "|" + String(r[4] || "").trim() + "|" + String(r[1] || "").trim() + "|" + normalizeIsoText(r[0]);
  return Boolean(fallbackKey && idMap[fallbackKey]);
}

function isPracticeRowExcluded(r, excludedMap) {
  return matchesPracticeIdMap(r, excludedMap);
}

function isPracticeRowApproved(r, approvedMap) {
  return matchesPracticeIdMap(r, approvedMap);
}

function resolveJsonObjectProperty(propKey, incomingObj) {
  var cleanObj = {};
  if (incomingObj && typeof incomingObj === "object" && !Array.isArray(incomingObj)) {
    cleanObj = incomingObj;
    try {
      if (typeof PropertiesService !== "undefined" && PropertiesService && typeof PropertiesService.getScriptProperties === "function") {
        PropertiesService.getScriptProperties().setProperty(propKey, JSON.stringify(cleanObj));
      }
    } catch (e) { /* bỏ qua nếu không ghi được PropertiesService */ }
    return cleanObj;
  }
  try {
    if (typeof PropertiesService !== "undefined" && PropertiesService && typeof PropertiesService.getScriptProperties === "function") {
      var storedJson = PropertiesService.getScriptProperties().getProperty(propKey);
      if (storedJson) {
        var parsed = JSON.parse(storedJson);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    }
  } catch (e2) { /* bỏ qua nếu không đọc được PropertiesService */ }
  return cleanObj;
}

function parseIsoMs(val) {
  var text = normalizeIsoText(val);
  if (!text) return NaN;
  var ms = Date.parse(text);
  return isNaN(ms) ? NaN : ms;
}

function appendPracticeRowsDedup(ss, list, incomingDeductions, incomingExcludedIds, incomingApprovedIds, incomingClassRules, incomingStudentSelected) {
  var sheet = getOrCreateTab(ss, "On_Tap_De_Cuong", ON_TAP_HEADERS);
  var existingIds = {};
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var existingVals = sheet.getRange(2, 1, lastRow - 1, Math.min(sheet.getLastColumn(), ON_TAP_HEADERS.length)).getValues();
    for (var i = 0; i < existingVals.length; i++) {
      var r = existingVals[i];
      if (r[10]) existingIds[String(r[10])] = true;
      existingIds[String(r[0]) + "|" + String(r[1]) + "|" + String(r[5])] = true;
    }
  }
  var toAppend = [];
  for (var j = 0; j < list.length; j++) {
    var item = list[j];
    var row = buildPracticeRow(item);
    var keyId = String(row[10]);
    var keyFallback = String(row[0]) + "|" + String(row[1]) + "|" + String(row[5]);
    if (!existingIds[keyId] && !existingIds[keyFallback]) {
      existingIds[keyId] = true;
      existingIds[keyFallback] = true;
      toAppend.push(row);
    }
  }
  if (toAppend.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, toAppend.length, ON_TAP_HEADERS.length).setValues(toAppend);
  }
  rebuildPracticeSummary(ss, incomingDeductions, incomingExcludedIds, incomingApprovedIds, incomingClassRules, incomingStudentSelected);
  return toAppend.length;
}

function rebuildPracticeSummary(ss, incomingDeductions, incomingExcludedIds, incomingApprovedIds, incomingClassRules, incomingStudentSelected) {
  var sheet = getOrCreateTab(ss, "On_Tap_De_Cuong", ON_TAP_HEADERS);
  var summarySheet = getOrCreateTab(ss, "Tong_Hop_On_Tap", TONG_HOP_ON_TAP_HEADERS);
  var excludedMap = resolveExcludedPracticeIds(incomingExcludedIds);
  var approvedMap = resolveApprovedPracticeIds(incomingApprovedIds);
  var classRulesMap = resolveJsonObjectProperty("AHS_KTTX_CLASS_RULES", incomingClassRules);
  var studentSelectedMap = resolveJsonObjectProperty("AHS_KTTX_STUDENT_SELECTED", incomingStudentSelected);
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;

  var values = sheet.getRange(2, 1, lastRow - 1, Math.min(sheet.getLastColumn(), ON_TAP_HEADERS.length)).getValues();
  var map = {};
  var keys = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    if (isPracticeRowExcluded(r, excludedMap)) continue;
    var studentId = String(r[1] || "").trim();
    if (!studentId) continue;
    var grade = String(r[3] || "").trim();
    var period = resolvePracticePeriod(r);
    var aggKey = studentId + "|" + grade + "|" + period;
    var durSec = Math.max(0, Math.round(Number(r[12]) || 0));
    var totalScore = Number(r[14] !== "" && r[14] !== undefined ? r[14] : r[6]) || 0;
    var submittedAt = normalizeIsoText(r[0]);
    var violations = Number(r[8]) || 0;

    if (!map[aggKey]) {
      keys.push(aggKey);
      map[aggKey] = {
        studentId: studentId,
        fullName: String(r[2] || ""),
        grade: r[3] || "",
        studentClass: String(r[4] || ""),
        period: period,
        count: 0,
        totalSec: 0,
        maxScore: totalScore,
        lastScore: totalScore,
        sumScore: 0,
        violations: 0,
        firstAt: submittedAt,
        lastAt: submittedAt
      };
    }
    var g = map[aggKey];
    if (r[2]) g.fullName = String(r[2]);
    if (r[4]) g.studentClass = String(r[4]);
    g.count += 1;
    g.totalSec += durSec;
    g.sumScore += totalScore;
    g.violations += violations;
    if (totalScore > g.maxScore) g.maxScore = totalScore;
    if (submittedAt && (!g.firstAt || submittedAt < g.firstAt)) g.firstAt = submittedAt;
    if (!g.lastAt || submittedAt >= g.lastAt) {
      g.lastAt = submittedAt;
      g.lastScore = totalScore;
    }
  }

  var outRows = [];
  for (var k = 0; k < keys.length; k++) {
    var item = map[keys[k]];
    var avg = item.count > 0 ? Math.round((item.sumScore / item.count) * 100) / 100 : 0;
    outRows.push([
      item.studentId,
      item.fullName,
      item.grade,
      item.studentClass,
      item.period,
      item.count,
      item.totalSec,
      formatDurationVn(item.totalSec),
      item.maxScore,
      item.lastScore,
      avg,
      item.violations,
      item.firstAt,
      item.lastAt
    ]);
  }
  if (summarySheet.getLastRow() > 1) {
    summarySheet.getRange(2, 1, summarySheet.getLastRow() - 1, TONG_HOP_ON_TAP_HEADERS.length).clearContent();
  }
  if (outRows.length > 0) {
    summarySheet.getRange(2, 1, outRows.length, TONG_HOP_ON_TAP_HEADERS.length).setValues(outRows);
  }
  rebuildKttxConversionSheet(ss, incomingDeductions, excludedMap, approvedMap, classRulesMap, studentSelectedMap);
}

function rebuildKttxConversionSheet(ss, incomingDeductions, incomingExcludedIds, incomingApprovedIds, incomingClassRules, incomingStudentSelected) {
  var sheet = getOrCreateTab(ss, "On_Tap_De_Cuong", ON_TAP_HEADERS);
  var kttxSheet = getOrCreateTab(ss, "Quy_Doi_KTTX", QUY_DOI_KTTX_HEADERS);
  var excludedMap = resolveExcludedPracticeIds(incomingExcludedIds);
  var approvedMap = resolveApprovedPracticeIds(incomingApprovedIds);
  var classRulesMap = resolveJsonObjectProperty("AHS_KTTX_CLASS_RULES", incomingClassRules);
  var studentSelectedMap = resolveJsonObjectProperty("AHS_KTTX_STUDENT_SELECTED", incomingStudentSelected);

  // Bảo toàn cột Điểm Trừ Trên Lớp (cột F) giáo viên đã nhập sẵn (kể cả khi HS chưa nộp lượt nào)
  var deductionMap = {};
  var preDeductionList = [];
  var kLastRow = kttxSheet.getLastRow();
  if (kLastRow > 1) {
    var existingKttx = kttxSheet.getRange(2, 1, kLastRow - 1, Math.min(kttxSheet.getLastColumn(), QUY_DOI_KTTX_HEADERS.length)).getValues();
    for (var dIdx = 0; dIdx < existingKttx.length; dIdx++) {
      var kRow = existingKttx[dIdx];
      var kId = String(kRow[0] || "").trim();
      var kGrade = String(kRow[2] || "").trim();
      if (kId) {
        var dVal = Math.max(0, Math.round(Number(kRow[5]) || 0));
        var dKey = kId + "|" + kGrade;
        deductionMap[dKey] = dVal;
        if (dVal > 0) {
          preDeductionList.push({
            key: dKey,
            studentId: kId,
            fullName: String(kRow[1] || ""),
            grade: kRow[2] || "",
            studentClass: String(kRow[3] || "")
          });
        }
      }
    }
  }

  var adminByPair = {};
  var adminById = {};
  if (incomingDeductions && typeof incomingDeductions === "object") {
    for (var rawKey in incomingDeductions) {
      if (!Object.prototype.hasOwnProperty.call(incomingDeductions, rawKey)) continue;
      var parsedDed = Math.max(0, Math.min(99, Math.round(Number(incomingDeductions[rawKey]) || 0)));
      var cleanRawKey = String(rawKey || "").trim();
      if (!cleanRawKey) continue;
      if (cleanRawKey.indexOf("|") !== -1) {
        var parts = cleanRawKey.split("|");
        var p0 = String(parts[0] || "").trim();
        var p1 = String(parts[1] || "").trim();
        if ((p0 === "8" || p0 === "9" || p0 === "10") && p1) {
          adminByPair[p1 + "|" + p0] = parsedDed;
        } else if (p0 && p1) {
          adminByPair[p0 + "|" + p1] = parsedDed;
        }
      } else {
        adminById[cleanRawKey] = parsedDed;
      }
    }
  }

  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;
  var values = sheet.getRange(2, 1, lastRow - 1, Math.min(sheet.getLastColumn(), ON_TAP_HEADERS.length)).getValues();

  var studentMap = {};
  var studentKeys = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    var studentId = String(r[1] || "").trim();
    if (!studentId) continue;
    if (resolvePracticePeriod(r) === "midterm") continue;

    var grade = String(r[3] || "").trim();
    var aggKey = studentId + "|" + grade;
    if (!studentMap[aggKey]) {
      studentKeys.push(aggKey);
      studentMap[aggKey] = {
        studentId: studentId,
        fullName: String(r[2] || ""),
        grade: r[3] || "",
        studentClass: String(r[4] || ""),
        attempts: []
      };
    }
    var st = studentMap[aggKey];
    if (r[2]) st.fullName = String(r[2]);
    if (r[4]) st.studentClass = String(r[4]);

    var subId = String(r[10] || "").trim();
    var fallbackKey = String(r[3] || "").trim() + "|" + String(r[4] || "").trim() + "|" + studentId + "|" + normalizeIsoText(r[0]);
    var submittedAtIso = normalizeIsoText(r[0]);
    var durSec = Math.round(Number(r[12]) || 0);
    var violations = Number(r[8]) || 0;
    var score10 = Number(r[14] !== "" && r[14] !== undefined ? r[14] : r[6]) || 0;
    st.attempts.push({
      subId: subId,
      fallbackKey: fallbackKey,
      submittedAt: submittedAtIso,
      subMs: parseIsoMs(r[0]),
      score: score10,
      isExcluded: isPracticeRowExcluded(r, excludedMap),
      isAutoValid: isPracticeRowApproved(r, approvedMap) || (durSec >= MIN_VALID_PRACTICE_SECONDS && violations <= MAX_VALID_PRACTICE_VIOLATIONS)
    });
  }

  for (var pIdx = 0; pIdx < preDeductionList.length; pIdx++) {
    var pd = preDeductionList[pIdx];
    if (!studentMap[pd.key]) {
      studentKeys.push(pd.key);
      studentMap[pd.key] = {
        studentId: pd.studentId,
        fullName: pd.fullName,
        grade: pd.grade,
        studentClass: pd.studentClass,
        attempts: []
      };
    }
  }

  var rows = [];
  for (var j = 0; j < studentKeys.length; j++) {
    var key = studentKeys[j];
    var item = studentMap[key];
    var deductions = deductionMap[key] || 0;
    if (Object.prototype.hasOwnProperty.call(adminByPair, key)) {
      deductions = adminByPair[key];
    } else if (Object.prototype.hasOwnProperty.call(adminById, item.studentId)) {
      deductions = adminById[item.studentId];
    }
    var requiredAttempts = 4 + deductions;

    var sortedAttempts = (item.attempts || []).slice().sort(function (a, b) {
      if (a.submittedAt < b.submittedAt) return -1;
      if (a.submittedAt > b.submittedAt) return 1;
      return 0;
    });

    var gKeyA = String(item.grade || "").trim() + "|" + item.studentId;
    var gKeyB = item.studentId + "|" + String(item.grade || "").trim();
    var manualSel = Array.isArray(studentSelectedMap[gKeyA])
      ? studentSelectedMap[gKeyA]
      : (Array.isArray(studentSelectedMap[gKeyB]) ? studentSelectedMap[gKeyB] : null);

    var clsRule = item.studentClass && classRulesMap[item.studentClass] && typeof classRulesMap[item.studentClass] === "object"
      ? classRulesMap[item.studentClass]
      : {};
    var ruleStartMs = clsRule.startAt ? parseIsoMs(clsRule.startAt) : NaN;
    var ruleEndMs = clsRule.endAt ? parseIsoMs(clsRule.endAt) : NaN;
    var hasWindow = !isNaN(ruleStartMs) || !isNaN(ruleEndMs);
    var pickMode = (clsRule.pickMode === "first" || clsRule.pickMode === "latest") ? clsRule.pickMode : "highest";

    var validCandidates = [];
    var totalSubmitted = 0;
    var chosen = [];
    if (manualSel !== null) {
      var manualMap = {};
      for (var mIdx = 0; mIdx < manualSel.length; mIdx++) {
        var mk = String(manualSel[mIdx] || "").trim();
        if (mk) manualMap[mk] = true;
      }
      for (var aIdx = 0; aIdx < sortedAttempts.length; aIdx++) {
        var attM = sortedAttempts[aIdx];
        if ((attM.subId && manualMap[attM.subId]) || (attM.fallbackKey && manualMap[attM.fallbackKey])) {
          validCandidates.push(attM);
        }
      }
      totalSubmitted = validCandidates.length;
      chosen = validCandidates.slice(0, Math.max(requiredAttempts, validCandidates.length));
    } else {
      for (var aIdx2 = 0; aIdx2 < sortedAttempts.length; aIdx2++) {
        var att = sortedAttempts[aIdx2];
        if (att.isExcluded) continue;
        if (hasWindow) {
          if (isNaN(att.subMs)) continue;
          if (!isNaN(ruleStartMs) && att.subMs < ruleStartMs) continue;
          if (!isNaN(ruleEndMs) && att.subMs > ruleEndMs) continue;
        }
        totalSubmitted += 1;
        if (att.isAutoValid) validCandidates.push(att);
      }
      if (pickMode === "first") {
        chosen = validCandidates.slice(0, requiredAttempts);
      } else if (pickMode === "latest") {
        chosen = validCandidates.slice(Math.max(0, validCandidates.length - requiredAttempts));
      } else {
        chosen = validCandidates.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, requiredAttempts);
      }
    }

    var topN = [];
    var sum = 0;
    for (var sIdx = 0; sIdx < chosen.length; sIdx++) {
      topN.push(chosen[sIdx].score);
      sum += chosen[sIdx].score;
    }
    var denominator = manualSel !== null ? Math.max(requiredAttempts, chosen.length) : requiredAttempts;
    var avgKttx = denominator > 0 ? Math.round((sum / denominator) * 10) / 10 : 0;
    var colLabel = Number(item.grade) === 10 ? "KTTX 3" : "KTTX 2";
    var validCount = validCandidates.length;
    var statusText = validCount >= requiredAttempts
      ? ("Đủ lượt (" + validCount + "/" + requiredAttempts + ")")
      : ("Thiếu " + (requiredAttempts - validCount) + " lượt (" + validCount + "/" + requiredAttempts + ")");

    rows.push([
      item.studentId,
      item.fullName,
      item.grade,
      item.studentClass,
      colLabel,
      deductions,
      requiredAttempts,
      validCount,
      totalSubmitted,
      topN.join(", "),
      avgKttx,
      statusText
    ]);
  }

  if (kLastRow > 1) {
    kttxSheet.getRange(2, 1, kLastRow - 1, QUY_DOI_KTTX_HEADERS.length).clearContent();
  }
  if (rows.length > 0) {
    kttxSheet.getRange(2, 1, rows.length, QUY_DOI_KTTX_HEADERS.length).setValues(rows);
  }
}

function doPost(e) {
  var lockState = { ok: true, lock: null };
  try {
    var data = JSON.parse(e.postData.contents);
    if (!isAuthorized(data)) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, error: "Token không hợp lệ" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    lockState = acquireAhsScriptLock();
    if (!lockState.ok) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: "Hệ thống đang bận ghi dữ liệu, vui lòng thử lại sau vài giây."
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var ss = getOrCreateSpreadsheet();

    // 1. Kiểm tra kết nối từ Admin LMS
    if (data.action === "test_connection") {
      initSheet();
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: "Kết nối thành công tới 7 tab Google Sheets (bao gồm On_Tap_De_Cuong, Tong_Hop_On_Tap & Quy_Doi_KTTX)!",
        spreadsheetName: ss.getName()
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Ôn tập đề cương -> Append-only vào On_Tap_De_Cuong & cập nhật Tong_Hop_On_Tap
    if (data.action === "sync_practice" && data.submission) {
      var appended = appendPracticeRowsDedup(ss, [data.submission], data.kttxDeductions, data.excludedPracticeAttemptIds, data.approvedPracticeAttemptIds, data.kttxClassRules, data.kttxStudentSelectedAttempts);
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        sheet: "On_Tap_De_Cuong",
        appended: appended
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 2b. Đẩy hàng chờ ôn tập theo lô (giảm số lượt gọi webhook khi nhiều học sinh nộp)
    if (data.action === "sync_practice_batch") {
      var batchList = Array.isArray(data.submissions) ? data.submissions : [];
      var batchAppended = appendPracticeRowsDedup(ss, batchList, data.kttxDeductions, data.excludedPracticeAttemptIds, data.approvedPracticeAttemptIds, data.kttxClassRules, data.kttxStudentSelectedAttempts);
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        sheet: "On_Tap_De_Cuong",
        appended: batchAppended,
        processed: batchList.length
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 2c. Tính lại bảng Tong_Hop_On_Tap & Quy_Doi_KTTX trực tiếp từ Admin
    if (data.action === "rebuild_kttx") {
      rebuildPracticeSummary(ss, data.kttxDeductions, data.excludedPracticeAttemptIds, data.approvedPracticeAttemptIds, data.kttxClassRules, data.kttxStudentSelectedAttempts);
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        sheet: "Quy_Doi_KTTX",
        message: "Đã tính lại bảng Tong_Hop_On_Tap và Quy_Doi_KTTX!"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 3. Thi chính thức (hoặc sync_row)
    if ((data.action === "sync_exam" || data.action === "sync_row") && data.submission) {
      var s = data.submission;
      if (s.mode === "practice") {
        var addedP = appendPracticeRowsDedup(ss, [s], data.kttxDeductions, data.excludedPracticeAttemptIds, data.approvedPracticeAttemptIds, data.kttxClassRules, data.kttxStudentSelectedAttempts);
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          sheet: "On_Tap_De_Cuong",
          appended: addedP
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var sheetExam = getOrCreateTab(ss, "Bai_Thi_Chinh_Thuc", BAI_THI_HEADERS);
      var examRow = [
        s.submittedAt || new Date().toISOString(),
        s.studentId || s.studentCode || "",
        s.fullName || "",
        s.grade || "",
        s.studentClass || "",
        s.examCode || "101",
        s.mcqPoints !== undefined ? s.mcqPoints : (s.score || 0),
        s.tfPoints || 0,
        s.essayTotal || 0,
        s.finalScore !== undefined ? s.finalScore : (s.score || 0),
        s.scoreConfirmed || "Chưa xác nhận",
        s.scoreConfirmedAt || "",
        s.attemptNumber || 1,
        s.deviceChanges || 0,
        s.violations || 0,
        s.durationFormatted || "45 phút",
        s.lateNote || "Đúng hạn"
      ];
      sheetExam.appendRow(examRow);

      var sheetBangDiem = ss.getSheetByName("BangDiem");
      if (sheetBangDiem) {
        sheetBangDiem.appendRow(examRow);
      }

      if (s.violations > 0 || s.deviceChanges > 0) {
        var sheetMon = getOrCreateTab(ss, "Giam_Sat_Va_Vi_Pham", GIAM_SAT_HEADERS);
        sheetMon.appendRow([
          s.submittedAt || new Date().toISOString(),
          s.studentId || "",
          s.fullName || "",
          s.grade || "",
          s.studentClass || "",
          s.examCode || "",
          s.violations >= 3 ? "Khóa Màn Hình Vi Phạm" : (s.deviceChanges > 0 ? "Đổi Thiết Bị" : "Cảnh Báo Vi Phạm"),
          s.violations || 0,
          s.violations >= 3 ? "Chuyển tab / Thoát toàn màn hình quá 3 lần hoặc mở DevTools" : "",
          s.durationFormatted || "",
          "Đã ghi nhận hệ thống"
        ]);
      }

      if (data.answers && typeof data.answers === "object") {
        var sheetAns = getOrCreateTab(ss, "Chi_Tiet_Bai_Lam", CHI_TIET_HEADERS);
        var mcq = data.answers.mcq || {};
        var letters = ["A", "B", "C", "D"];
        for (var qNum in mcq) {
          sheetAns.appendRow([
            s.submittedAt || new Date().toISOString(),
            s.studentId || "",
            s.fullName || "",
            s.grade || "",
            s.studentClass || "",
            s.examCode || "",
            s.attemptNumber || 1,
            qNum,
            "Trắc nghiệm",
            letters[mcq[qNum]] || String(mcq[qNum]),
            "",
            ""
          ]);
        }
      }

      return ContentService.createTextOutput(JSON.stringify({ success: true, sheet: "Bai_Thi_Chinh_Thuc" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 4. Đồng bộ toàn bộ dữ liệu & Thống kê theo lớp -> sync_all
    if (data.action === "sync_all" || data.action === "backup_file") {
      var examList = data.submissions || [];
      var practiceList = data.practiceSubmissions || [];

      if (examList.length > 0) {
        var sheetExamAll = getOrCreateTab(ss, "Bai_Thi_Chinh_Thuc", BAI_THI_HEADERS);
        if (sheetExamAll.getLastRow() > 1) {
          sheetExamAll.getRange(2, 1, sheetExamAll.getLastRow() - 1, sheetExamAll.getLastColumn()).clearContent();
        }
        var examRows = [];
        for (var i = 0; i < examList.length; i++) {
          var sub = examList[i];
          examRows.push([
            sub.submittedAt || "",
            sub.studentId || sub.studentCode || "",
            sub.fullName || "",
            sub.grade || "",
            sub.studentClass || "",
            sub.examCode || "101",
            sub.mcqPoints !== undefined ? sub.mcqPoints : (sub.score || 0),
            sub.tfPoints || 0,
            sub.essayTotal || 0,
            sub.finalScore !== undefined ? sub.finalScore : (sub.score || 0),
            sub.scoreConfirmed ? "Đã xác nhận" : "Chưa xác nhận",
            sub.scoreConfirmedAt || "",
            sub.attemptNumber || 1,
            sub.deviceChanges || 0,
            sub.violations || 0,
            sub.durationFormatted || "45 phút",
            sub.lateNote || "Đúng hạn"
          ]);
        }
        if (examRows.length > 0) {
          sheetExamAll.getRange(2, 1, examRows.length, examRows[0].length).setValues(examRows);
        }

        var sheetBangDiemAll = ss.getSheetByName("BangDiem");
        if (sheetBangDiemAll) {
          if (sheetBangDiemAll.getLastRow() > 1) {
            sheetBangDiemAll.getRange(2, 1, sheetBangDiemAll.getLastRow() - 1, sheetBangDiemAll.getLastColumn()).clearContent();
          }
          if (examRows.length > 0 && sheetBangDiemAll.getLastColumn() >= examRows[0].length) {
            sheetBangDiemAll.getRange(2, 1, examRows.length, examRows[0].length).setValues(examRows);
          }
        }
      }

      if (practiceList.length > 0) {
        appendPracticeRowsDedup(ss, practiceList, data.kttxDeductions, data.excludedPracticeAttemptIds, data.approvedPracticeAttemptIds, data.kttxClassRules, data.kttxStudentSelectedAttempts);
      } else {
        rebuildPracticeSummary(ss, data.kttxDeductions, data.excludedPracticeAttemptIds, data.approvedPracticeAttemptIds, data.kttxClassRules, data.kttxStudentSelectedAttempts);
      }

      if (examList.length > 0) {
        var sheetStats = getOrCreateTab(ss, "Thong_Ke_Theo_Lop", THONG_KE_HEADERS);
        if (sheetStats.getLastRow() > 1) {
          sheetStats.getRange(2, 1, sheetStats.getLastRow() - 1, sheetStats.getLastColumn()).clearContent();
        }
        var classMap = {};
        for (var k = 0; k < examList.length; k++) {
          var item = examList[k];
          var cls = item.studentClass || "Khác";
          if (!classMap[cls]) {
            classMap[cls] = { grade: item.grade || "", count: 0, scores: [], late: 0, violations: 0 };
          }
          classMap[cls].count++;
          var sc = Number(item.finalScore !== undefined ? item.finalScore : item.score) || 0;
          classMap[cls].scores.push(sc);
          if (item.lateNote && item.lateNote !== "Đúng hạn") classMap[cls].late++;
          if (item.violations > 0) classMap[cls].violations++;
        }
        var statRows = [];
        for (var c in classMap) {
          var info = classMap[c];
          var sum = 0;
          var maxSc = info.scores.length ? Math.max.apply(null, info.scores) : 0;
          var minSc = info.scores.length ? Math.min.apply(null, info.scores) : 0;
          for (var sIdx = 0; sIdx < info.scores.length; sIdx++) sum += info.scores[sIdx];
          var avgSc = info.scores.length ? (sum / info.scores.length).toFixed(2) : 0;
          statRows.push([
            info.grade, c, info.count, info.count, avgSc, maxSc, minSc, info.late, info.violations
          ]);
        }
        if (statRows.length > 0) {
          sheetStats.getRange(2, 1, statRows.length, statRows[0].length).setValues(statRows);
        }
      }

      var vioSubs = examList.concat(practiceList).filter(function (x) {
        return (x.violations && x.violations > 0) || (x.deviceChanges && x.deviceChanges > 0);
      });
      if (vioSubs.length > 0) {
        var sheetVio = getOrCreateTab(ss, "Giam_Sat_Va_Vi_Pham", GIAM_SAT_HEADERS);
        if (sheetVio.getLastRow() > 1) {
          sheetVio.getRange(2, 1, sheetVio.getLastRow() - 1, sheetVio.getLastColumn()).clearContent();
        }
        var vioRows = [];
        for (var v = 0; v < vioSubs.length; v++) {
          var vs = vioSubs[v];
          vioRows.push([
            vs.submittedAt || "",
            vs.studentId || "",
            vs.fullName || "",
            vs.grade || "",
            vs.studentClass || "",
            vs.examCode || (vs.mode === "practice" ? "ON_TAP" : ""),
            vs.violations >= 3 ? "Khóa Màn Hình Vi Phạm" : (vs.deviceChanges > 0 ? "Đổi Thiết Bị" : "Cảnh Báo Vi Phạm"),
            vs.violations || 0,
            vs.violations >= 3 ? "Chuyển tab / Thoát toàn màn hình quá 3 lần hoặc mở DevTools" : "",
            vs.durationFormatted || "",
            "Đã ghi nhận hệ thống"
          ]);
        }
        if (vioRows.length > 0) {
          sheetVio.getRange(2, 1, vioRows.length, vioRows[0].length).setValues(vioRows);
        }
      }

      if (data.jsonContent) {
        var folders = DriveApp.getFoldersByName(FOLDER_NAME);
        var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER_NAME);
        var fileName = "Backup_AHS_" + Utilities.formatDate(new Date(), "GMT+7", "yyyy_MM_dd_HHmm") + ".json";
        folder.createFile(fileName, data.jsonContent);
      }

      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: "Đã đồng bộ dữ liệu 7 tab (bao gồm nhật ký, tổng hợp & quy đổi KTTX) và sao lưu Google Drive!",
        examCount: examList.length,
        practiceCount: practiceList.length
      })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ success: false, error: "Hành động không xác định" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (lockState.lock) {
      try { lockState.lock.releaseLock(); } catch (relErr) { /* ignore */ }
    }
  }
}`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
