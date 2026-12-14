/**
 * anti-cheat.js
 * Hệ thống giám sát và chống gian lận đa tầng cho phòng thi trực tuyến
 * Chỉ kích hoạt trong Chế độ Thi Giữa HK1 (không làm phiền khi ôn tập)
 */

(function () {
  class AntiCheatSystem {
    constructor() {
      this.enabled = false;
      this.violationCount = 0;
      this.lastAttentionLossAt = -Infinity;
      this.listeners = [];
      this.onViolationCallback = null;
      this.onDevtoolsDetectedCallback = null;
      this.isSubmitting = false;
      this.isLocked = false;
      this.devtoolsSizeTimer = null;
      this.devtoolsDebuggerTimer = null;

      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
      this.handleBlur = this.handleBlur.bind(this);
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleContextMenu = this.handleContextMenu.bind(this);
      this.handleSelectStart = this.handleSelectStart.bind(this);
      this.handleClipboardOrDrag = this.handleClipboardOrDrag.bind(this);
      this.handleFullscreenChange = this.handleFullscreenChange.bind(this);
    }

    isTestEnvironment() {
      const proc = typeof globalThis !== 'undefined' ? globalThis.process : undefined;
      if (proc && proc.env && (proc.env.VITEST || proc.env.NODE_ENV === 'test')) {
        return true;
      }
      if (typeof navigator !== 'undefined' && /jsdom|Node\.js/i.test(navigator.userAgent || '')) {
        return true;
      }
      return false;
    }

    isTouchMobileOrTabletDevice() {
      if (typeof navigator === 'undefined') return false;
      const ua = String(navigator.userAgent || '');
      if (/iPad|iPhone|iPod|Android|Mobile|Tablet|Silk|Kindle|PlayBook/i.test(ua)) {
        return true;
      }
      // iPadOS 13+ Safari gửi UA giống Mac nhưng có maxTouchPoints > 1 (Mac thật = 0)
      const platform = String(navigator.platform || '');
      const touchPoints = Number(navigator.maxTouchPoints || 0);
      if ((/Macintosh/i.test(ua) || platform === 'MacIntel') && touchPoints > 1) {
        return true;
      }
      try {
        if (
          typeof window !== 'undefined'
          && typeof window.matchMedia === 'function'
          && touchPoints > 0
          && window.matchMedia('(pointer: coarse)').matches
        ) {
          return true;
        }
      } catch (_) { /* ignore */ }
      return false;
    }

    start({ onViolation, onDevtoolsDetected, allowCopyPaste = false, disableDevtoolsPolling = false } = {}) {
      if (this.enabled) return;
      this.enabled = true;
      this.isLocked = false;
      this.violationCount = 0;
      this.lastAttentionLossAt = -Infinity;
      this.isSubmitting = false;
      this.onViolationCallback = onViolation;
      this.onDevtoolsDetectedCallback = onDevtoolsDetected || null;
      this.allowCopyPaste = allowCopyPaste;

      if (typeof window === 'undefined') return;

      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      window.addEventListener('blur', this.handleBlur);
      window.addEventListener('keydown', this.handleKeyDown, true);
      document.addEventListener('contextmenu', this.handleContextMenu, true);
      document.addEventListener('selectstart', this.handleSelectStart, true);
      document.addEventListener('copy', this.handleClipboardOrDrag, true);
      document.addEventListener('cut', this.handleClipboardOrDrag, true);
      document.addEventListener('paste', this.handleClipboardOrDrag, true);
      document.addEventListener('dragstart', this.handleClipboardOrDrag, true);
      document.addEventListener('drop', this.handleClipboardOrDrag, true);
      document.addEventListener('fullscreenchange', this.handleFullscreenChange);
      document.addEventListener('webkitfullscreenchange', this.handleFullscreenChange);

      if (!disableDevtoolsPolling && !this.isTestEnvironment() && !this.isTouchMobileOrTabletDevice() && typeof window.setInterval === 'function') {
        this.devtoolsSizeTimer = window.setInterval(() => {
          if (!this.enabled || this.isSubmitting || this.isLocked) return;
          if (typeof document !== 'undefined' && document.hidden) return;
          const dw = (window.outerWidth || 0) - (window.innerWidth || 0);
          const dh = (window.outerHeight || 0) - (window.innerHeight || 0);
          if (dw > 160 || dh > 160) {
            this.reportDevtoolsDetected('Phát hiện mở cửa sổ DevTools (thay đổi kích thước khung nhìn)');
          }
        }, 800);

        this.devtoolsDebuggerTimer = window.setInterval(() => {
          if (!this.enabled || this.isSubmitting || this.isLocked) return;
          if (typeof document !== 'undefined' && document.hidden) return;
          const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
          try {
            // eslint-disable-next-line no-new-func
            Function('debugger')();
          } catch (_) { /* bỏ qua nếu môi trường chặn Function */ }
          const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
          if (elapsed > 120) {
            this.reportDevtoolsDetected('Phát hiện trình gỡ lỗi DevTools đang hoạt động');
          }
        }, 1000);
      }
    }

    stop() {
      if (!this.enabled) return;
      this.enabled = false;

      const clearFn = (typeof window !== 'undefined' && typeof window.clearInterval === 'function')
        ? window.clearInterval.bind(window)
        : (typeof clearInterval === 'function' ? clearInterval : () => {});
      if (this.devtoolsSizeTimer) {
        clearFn(this.devtoolsSizeTimer);
        this.devtoolsSizeTimer = null;
      }
      if (this.devtoolsDebuggerTimer) {
        clearFn(this.devtoolsDebuggerTimer);
        this.devtoolsDebuggerTimer = null;
      }

      if (typeof window === 'undefined') return;

      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      window.removeEventListener('blur', this.handleBlur);
      window.removeEventListener('keydown', this.handleKeyDown, true);
      document.removeEventListener('contextmenu', this.handleContextMenu, true);
      document.removeEventListener('selectstart', this.handleSelectStart, true);
      document.removeEventListener('copy', this.handleClipboardOrDrag, true);
      document.removeEventListener('cut', this.handleClipboardOrDrag, true);
      document.removeEventListener('paste', this.handleClipboardOrDrag, true);
      document.removeEventListener('dragstart', this.handleClipboardOrDrag, true);
      document.removeEventListener('drop', this.handleClipboardOrDrag, true);
      document.removeEventListener('fullscreenchange', this.handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', this.handleFullscreenChange);
    }

    setSubmitting(val) {
      this.isSubmitting = val;
    }

    setLocked(val) {
      this.isLocked = !!val;
    }

    resetViolations() {
      this.violationCount = 0;
      this.lastAttentionLossAt = -Infinity;
    }

    triggerViolation(reason, details = {}) {
      if (!this.enabled || this.isSubmitting || this.isLocked) return;
      this.violationCount++;
      const payload = {
        count: this.violationCount,
        reason,
        details,
        timestamp: new Date().toISOString()
      };
      if (typeof this.onViolationCallback === 'function') {
        this.onViolationCallback(payload);
      }
    }

    // Một thao tác rời bài có thể đồng thời phát blur, visibilitychange và fullscreenchange.
    // Gộp cùng đợt sự kiện; không tạo khoảng miễn giám sát đầu ca.
    reportAttentionLoss(reason) {
      if (!this.enabled || this.isSubmitting || this.isLocked) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - this.lastAttentionLossAt < 1200) return;
      this.lastAttentionLossAt = now;
      this.triggerViolation(reason);
    }

    handleVisibilityChange() {
      if (document.hidden) {
        this.reportAttentionLoss('Chuyển sang tab khác hoặc thu nhỏ trình duyệt');
      }
    }

    handleBlur() {
      // Khi mất tiêu điểm cửa sổ (Alt-Tab hoặc click ngoài)
      if (!this.isSubmitting) {
        this.reportAttentionLoss('Mất tiêu điểm cửa sổ thi (chuyển ứng dụng khác)');
      }
    }

    handleFullscreenChange() {
      const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement);
      if (!isFull && !this.isSubmitting) {
        this.reportAttentionLoss('Thoát chế độ toàn màn hình khi đang làm bài');
      }
    }

    reportDevtoolsDetected(reason) {
      if (!this.enabled || this.isSubmitting || this.isLocked) return;
      this.violationCount++;
      this.isLocked = true;
      const payload = {
        count: this.violationCount,
        reason,
        lockReason: 'devtools_detected',
        immediateLock: true,
        details: { source: 'devtools' },
        timestamp: new Date().toISOString()
      };
      if (typeof this.onDevtoolsDetectedCallback === 'function') {
        this.onDevtoolsDetectedCallback(payload);
      } else if (typeof this.onViolationCallback === 'function') {
        this.onViolationCallback(payload);
      }
    }

    handleContextMenu(e) {
      e.preventDefault();
      this.triggerViolation('Nhấp chuột phải trong phòng thi');
      return false;
    }

    handleSelectStart(e) {
      if (this.allowCopyPaste) return;
      const tag = e?.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e?.target?.isContentEditable) return;
      e.preventDefault();
      return false;
    }

    handleClipboardOrDrag(e) {
      const type = e?.type || '';
      if (this.allowCopyPaste && (type === 'copy' || type === 'cut' || type === 'paste')) return;
      e.preventDefault();
      this.triggerViolation(`Thao tác bị cấm trong phòng thi (${type})`);
      return false;
    }

    handleKeyDown(e) {
      const key = e.key || '';
      const keyCode = e.keyCode || e.which || 0;
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const tag = e?.target?.tagName;
      const isTextField = tag === 'INPUT' || tag === 'TEXTAREA' || e?.target?.isContentEditable;

      // 0. Chặn F11 (ngăn bật/tắt toàn màn hình trình duyệt)
      if (key === 'F11' || keyCode === 122) {
        e.preventDefault();
        this.triggerViolation('Nhấn phím F11 thay đổi chế độ hiển thị');
        return false;
      }

      // 1. Chặn F12 (mở DevTools -> khóa ngay)
      if (key === 'F12' || keyCode === 123) {
        e.preventDefault();
        this.reportDevtoolsDetected('Nhấn phím F12 mở công cụ DevTools');
        return false;
      }

      // 2. Chặn phím tắt mở DevTools / Inspector trên cả Windows (Ctrl+Shift+I/J/C/K/M/E) và macOS (Cmd+Option+I/J/C/K/M/E/U)
      if (
        isCtrlOrCmd
        && (e.shiftKey || e.altKey)
        && (
          ['I', 'i', 'J', 'j', 'C', 'c'].includes(key)
          || ['K', 'k', 'M', 'm', 'E', 'e', 'U', 'u'].includes(key)
          || [73, 74, 67, 75, 77, 69, 85].includes(keyCode)
        )
      ) {
        e.preventDefault();
        this.reportDevtoolsDetected('Mở bảng điều khiển DevTools kiểm tra mã nguồn');
        return false;
      }

      // 3. Chặn xem mã nguồn (Ctrl+U / Cmd+Option+U / Cmd+U)
      if (isCtrlOrCmd && (key === 'U' || key === 'u' || keyCode === 85)) {
        e.preventDefault();
        this.triggerViolation('Xem mã nguồn trang web');
        return false;
      }

      // 4. Chặn lưu trang (Ctrl+S / Cmd+S) và in trang (Ctrl+P / Cmd+P)
      if (isCtrlOrCmd && (['S', 's', 'P', 'p'].includes(key) || [83, 80].includes(keyCode))) {
        e.preventDefault();
        this.triggerViolation(`Nhấn phím tắt hệ thống (${key.toUpperCase()})`);
        return false;
      }

      // 5. Chặn Copy/Paste/Cut/SelectAll nếu không cho phép
      if (!this.allowCopyPaste && isCtrlOrCmd) {
        const isSelectAll = key === 'A' || key === 'a' || keyCode === 65;
        if (isSelectAll && isTextField) return;
        if (['C', 'c', 'V', 'v', 'X', 'x', 'A', 'a'].includes(key) || [67, 86, 88, 65].includes(keyCode)) {
          e.preventDefault();
          this.triggerViolation(`Sử dụng phím tắt sao chép/chọn (${(key || String(keyCode)).toUpperCase()})`);
          return false;
        }
      }
    }

    async requestFullscreen() {
      try {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
          await elem.webkitRequestFullscreen();
        }
        return true;
      } catch (err) {
        console.warn('Fullscreen request rejected', err);
        return false;
      }
    }

    async exitFullscreen() {
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            await document.webkitExitFullscreen();
          }
        }
      } catch (e) { /* ignore */ }
    }
  }

  const antiCheat = new AntiCheatSystem();
  if (typeof window !== 'undefined') {
    window.AsianSchoolAntiCheat = antiCheat;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = antiCheat;
  }
})();
