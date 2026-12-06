import { useEffect } from 'react';

// Chặn phím tắt mở Inspector / DevTools, sao chép, kéo thả trên Windows và macOS khi đang làm bài
export function useBlockDevtools() {
  useEffect(() => {
    const handleInspectBlock = (e) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const k = (e.key || '').toLowerCase();
      const kc = e.keyCode || e.which || 0;
      if (e.key === 'F12' || kc === 123) {
        e.preventDefault();
        return false;
      }
      if (isCtrlOrCmd && (e.shiftKey || e.altKey) && (['i', 'j', 'c', 'k', 'm', 'e', 'u'].includes(k) || [73, 74, 67, 75, 77, 69, 85].includes(kc))) {
        e.preventDefault();
        return false;
      }
      if (isCtrlOrCmd && (['u', 's', 'p'].includes(k) || [85, 83, 80].includes(kc))) {
        e.preventDefault();
        return false;
      }
    };
    const handlePreventDefault = (e) => {
      e.preventDefault();
      return false;
    };
    const handleSelectStart = (e) => {
      const tag = e?.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e?.target?.isContentEditable) return;
      e.preventDefault();
      return false;
    };

    window.addEventListener('keydown', handleInspectBlock, true);
    document.addEventListener('contextmenu', handlePreventDefault, true);
    document.addEventListener('copy', handlePreventDefault, true);
    document.addEventListener('cut', handlePreventDefault, true);
    document.addEventListener('paste', handlePreventDefault, true);
    document.addEventListener('dragstart', handlePreventDefault, true);
    document.addEventListener('drop', handlePreventDefault, true);
    document.addEventListener('selectstart', handleSelectStart, true);
    return () => {
      window.removeEventListener('keydown', handleInspectBlock, true);
      document.removeEventListener('contextmenu', handlePreventDefault, true);
      document.removeEventListener('copy', handlePreventDefault, true);
      document.removeEventListener('cut', handlePreventDefault, true);
      document.removeEventListener('paste', handlePreventDefault, true);
      document.removeEventListener('dragstart', handlePreventDefault, true);
      document.removeEventListener('drop', handlePreventDefault, true);
      document.removeEventListener('selectstart', handleSelectStart, true);
    };
  }, []);
}
