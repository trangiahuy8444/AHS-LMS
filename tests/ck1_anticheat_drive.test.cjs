const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const g8 = require('../data/questions_grade8.js');
const g9 = require('../data/questions_grade9.js');
const g10 = require('../data/questions_grade10.js');
const storage = require('../src/core/storage-service.js');

test('generatePracticeSet chuẩn hóa num 1..3 cho Tự luận & Đúng/Sai để khớp firestore.rules', () => {
  const s8 = storage.generatePracticeSet(8, g8, { shuffleQuestions: true, shuffleOptions: true });
  assert.strictEqual(s8.mcqQuestions.length, 28);
  assert.strictEqual(s8.essayQuestions.length, 3);
  assert.deepStrictEqual(s8.essayQuestions.map(e => e.num), [1, 2, 3]);
  s8.essayQuestions.forEach(e => assert.ok(Number.isInteger(e.sourceNum) && e.sourceNum >= 1 && e.sourceNum <= 3));

  const s9 = storage.generatePracticeSet(9, g9, { shuffleQuestions: true, shuffleOptions: true });
  assert.strictEqual(s9.mcqQuestions.length, 28);
  assert.strictEqual(s9.essayQuestions.length, 3);
  assert.deepStrictEqual(s9.essayQuestions.map(e => e.num), [1, 2, 3]);

  const s10 = storage.generatePracticeSet(10, g10, { shuffleQuestions: true, shuffleOptions: true });
  assert.strictEqual(s10.mcqQuestions.length, 19);
  assert.strictEqual(s10.tfQuestions.length, 3);
  assert.strictEqual(s10.essayQuestions.length, 3);
  assert.deepStrictEqual(s10.tfQuestions.map(tf => tf.num), [1, 2, 3]);
  assert.deepStrictEqual(s10.essayQuestions.map(es => es.num), [1, 2, 3]);
  s10.tfQuestions.forEach(tf => assert.ok(typeof tf.context === 'string' && tf.context.length > 5));
});

test('AntiCheat Bài 19: Khóa ngay khi mở DevTools (F12, Ctrl+Shift+K, Cmd+Option+I) & chặn clipboard/selectstart', () => {
  const docHandlers = {};
  const winHandlers = {};
  const ctx = {
    window: {
      addEventListener: (ev, fn) => { winHandlers[ev] = fn; },
      removeEventListener: (ev, fn) => { if (winHandlers[ev] === fn) delete winHandlers[ev]; },
      setInterval: () => 999,
      clearInterval: () => {}
    },
    document: {
      hidden: false,
      addEventListener: (ev, fn) => { docHandlers[ev] = fn; },
      removeEventListener: (ev, fn) => { if (docHandlers[ev] === fn) delete docHandlers[ev]; }
    },
    performance: { now: () => 1000 },
    navigator: { userAgent: 'Node.js' },
    process,
    clearInterval: () => {},
    console,
    Date
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/core/anti-cheat.js'), 'utf8'), ctx);
  const ac = ctx.window.AsianSchoolAntiCheat;

  let devtoolsPayload = null;
  const violations = [];
  ac.start({
    disableDevtoolsPolling: true,
    onViolation: (v) => violations.push(v),
    onDevtoolsDetected: (v) => { devtoolsPayload = v; }
  });

  // 1. Chặn selectstart ngoài input, cho phép trong textarea
  let defaultPreventedNonInput = false;
  docHandlers.selectstart({ target: { tagName: 'P' }, preventDefault: () => { defaultPreventedNonInput = true; } });
  assert.strictEqual(defaultPreventedNonInput, true);
  let defaultPreventedTextarea = false;
  docHandlers.selectstart({ target: { tagName: 'TEXTAREA' }, preventDefault: () => { defaultPreventedTextarea = true; } });
  assert.strictEqual(defaultPreventedTextarea, false);

  // 2. Chặn copy/paste/dragstart
  let pasteBlocked = false;
  docHandlers.paste({ type: 'paste', preventDefault: () => { pasteBlocked = true; } });
  assert.strictEqual(pasteBlocked, true);
  assert.strictEqual(violations.length, 1);

  // 3. F12 khóa ngay DevTools
  let f12Blocked = false;
  winHandlers.keydown({ key: 'F12', keyCode: 123, preventDefault: () => { f12Blocked = true; } });
  assert.strictEqual(f12Blocked, true);
  assert.ok(devtoolsPayload, 'Phải gọi onDevtoolsDetected khi nhấn F12');
  assert.strictEqual(devtoolsPayload.lockReason, 'devtools_detected');
  assert.strictEqual(devtoolsPayload.immediateLock, true);
  assert.strictEqual(ac.isLocked, true);

  // 4. Khi đã locked thì không bắn thêm vi phạm
  const prevViolations = violations.length;
  docHandlers.copy({ type: 'copy', preventDefault: () => {} });
  assert.strictEqual(violations.length, prevViolations);

  ac.stop();
  assert.strictEqual(Object.keys(docHandlers).length, 0);
  assert.strictEqual(Object.keys(winHandlers).length, 0);
});

test('syncRowToGoogleDrive & syncAllToGoogleDrive giữ nguyên số lượt > 20, tfPoints và durationSeconds', async () => {
  let capturedPayloads = [];
  const origPost = storage.postToWebhook;
  storage.saveConfig({
    googleDriveWebhookUrl: 'https://script.google.com/macros/s/demo/exec',
    googleDriveWebhookToken: 'tok123',
    examPeriod: 'final',
    practiceInstantFeedback: true
  });
  storage.postToWebhook = async (_url, payload) => {
    capturedPayloads.push(payload);
    return { success: true, data: { file: 'ok.json' } };
  };

  try {
    const samplePractice = {
      id: 'prac_test_25',
      mode: 'practice',
      grade: 10,
      studentId: 'HS1001',
      studentClass: '10/14',
      fullName: 'Nguyen Van A',
      attemptNumber: 25,
      totalAttempts: 25,
      mcqPoints: 4.5,
      tfPoints: 2.0,
      finalScore: 6.5,
      score: 6.5,
      maxScore: 7.75,
      correctCount: 18,
      totalQuestions: 19,
      violations: 1,
      startedAtMs: 1700000000000,
      durationSeconds: 742,
      durationFormatted: '12 phút 22 giây',
      submittedAt: '2026-12-04T02:00:00.000Z'
    };

    await storage.syncRowToGoogleDrive(samplePractice);
    assert.strictEqual(capturedPayloads.length, 1);
    const single = capturedPayloads[0].submission;
    assert.strictEqual(single.id, 'prac_test_25');
    assert.strictEqual(single.attemptNumber, 25);
    assert.strictEqual(single.tfPoints, 2.0);
    assert.strictEqual(single.finalScore, 6.5);
    assert.strictEqual(single.durationSeconds, 742);
    assert.strictEqual(single.durationFormatted, '12 phút 22 giây');
    assert.strictEqual(single.examPeriod, 'final');
    assert.strictEqual(single.instantFeedback, true);

    storage.savePracticeSubmission(samplePractice);
    // Tạo mock đọc lại bản ghi vừa lưu với attempt > 20
    const origGetPractice = storage.getPracticeSubmissions;
    storage.getPracticeSubmissions = () => [samplePractice];
    await storage.syncAllToGoogleDrive();
    storage.getPracticeSubmissions = origGetPractice;

    const batchPayload = capturedPayloads[1];
    assert.strictEqual(batchPayload.practiceSubmissions.length, 1);
    const batchRow = batchPayload.practiceSubmissions[0];
    assert.strictEqual(batchRow.attemptNumber, 25);
    assert.strictEqual(batchRow.tfPoints, 2.0);
    assert.strictEqual(batchRow.finalScore, 6.5);
    assert.strictEqual(batchRow.durationSeconds, 742);
    assert.strictEqual(batchRow.durationFormatted, '12 phút 22 giây');
    storage.deletePracticeSubmission('prac_test_25');
  } finally {
    storage.postToWebhook = origPost;
  }
});

test('toPracticeQueueRow lược bỏ maxScore: 10 để tương thích ngược Firestore rules cũ nhưng vẫn giữ thang 7 / 7.75 cũ', () => {
  const row10 = storage.toPracticeQueueRow({
    id: 'p_scale_10',
    mode: 'practice',
    grade: 8,
    studentId: 'HS8001',
    fullName: 'Nguyen A',
    studentClass: '8/19',
    score: 8.57,
    finalScore: 8.57,
    mcqPoints: 6.0,
    maxScore: 10,
    correctCount: 24,
    totalQuestions: 28
  });
  assert.strictEqual(row10.finalScore, 8.57);
  assert.strictEqual('maxScore' in row10, false, 'Thang 10 không gửi maxScore để tương thích Firestore rules hiện hành');

  const row7 = storage.toPracticeQueueRow({
    id: 'p_scale_7',
    mode: 'practice',
    grade: 8,
    studentId: 'HS8002',
    fullName: 'Nguyen B',
    studentClass: '8/19',
    score: 7,
    finalScore: 7,
    mcqPoints: 7,
    maxScore: 7
  });
  assert.strictEqual(row7.maxScore, 7);
});

test('Apps Script Google Drive đồng bộ sạch giữa file gốc và DriveSyncCard.jsx', () => {
  const gsPath = path.join(__dirname, '../../AHS-LMS/02_Bang_diem_va_Dong_bo/Dong_Bo_5_Sheets_Google_Apps_Script.js');
  const jsxPath = path.join(__dirname, '../src/admin/config/DriveSyncCard.jsx');
  const jsx = fs.readFileSync(jsxPath, 'utf8');

  assert.ok(!jsx.includes('pAttempts > 20'), 'DriveSyncCard không được ép pAttempts > 20 về 1');
  assert.ok(!jsx.includes('"30 phút"'), 'DriveSyncCard không được fallback "30 phút"');
  assert.ok(jsx.includes('Tong_Hop_On_Tap'), 'DriveSyncCard phải có sheet Tong_Hop_On_Tap');
  assert.ok(jsx.includes('Quy_Doi_KTTX'), 'DriveSyncCard phải có sheet Quy_Doi_KTTX');
  assert.ok(jsx.includes('MIN_VALID_PRACTICE_SECONDS = 120') && jsx.includes('MAX_VALID_PRACTICE_VIOLATIONS = 2'), 'DriveSyncCard phải lọc lượt hợp lệ >= 2 phút và <= 2 vi phạm');
  assert.ok(jsx.includes('Mã Bài Nộp') && jsx.includes('Thời Lượng (giây)'), 'On_Tap_De_Cuong phải có đủ 16 cột');

  if (fs.existsSync(gsPath)) {
    const gs = fs.readFileSync(gsPath, 'utf8').trim();
    assert.ok(!gs.includes('pAttempts > 20'), 'Apps Script không được ép pAttempts > 20 về 1');
    assert.ok(!gs.includes('"30 phút"'), 'Apps Script không được fallback "30 phút"');
    assert.ok(gs.includes('Tong_Hop_On_Tap'), 'Apps Script phải có sheet Tong_Hop_On_Tap');
    assert.ok(gs.includes('Quy_Doi_KTTX'), 'Apps Script phải có sheet Quy_Doi_KTTX');
    assert.ok(gs.includes('MIN_VALID_PRACTICE_SECONDS = 120') && gs.includes('MAX_VALID_PRACTICE_VIOLATIONS = 2'), 'Apps Script phải lọc lượt hợp lệ >= 2 phút và <= 2 vi phạm');
    assert.ok(gs.includes('Mã Bài Nộp') && gs.includes('Thời Lượng (giây)'), 'On_Tap_De_Cuong phải có đủ 16 cột');
    assert.ok(gs.includes('LockService') && gs.includes('sync_practice_batch') && gs.includes('rebuild_kttx'), 'Apps Script phải có LockService, sync_practice_batch và rebuild_kttx');
    assert.ok(jsx.includes(gs), 'DriveSyncCard.jsx phải nhúng chính xác mã Apps Script mới nhất');
  }
});

test('queuePracticeResult tự giải phóng cache Admin khi localStorage đầy quota nhưng bảo toàn nháp thi chính thức', () => {
  function runQuotaHarness({ failAlways = false } = {}) {
    const store = new Map([
      ['asian_school_practice_attempt_details_v1', 'X'.repeat(5000)],
      ['asian_school_audit_log_v1', 'L'.repeat(1000)],
      ['asian_school_exam_config_v1', '{"examPeriod":"final"}'],
      ['ahs_exam_draft_v1:demo', '{"version":1}']
    ]);
    const localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        if (k === 'asian_school_practice_pending_v1') {
          if (failAlways || store.has('asian_school_practice_attempt_details_v1')) {
            const err = new Error('QuotaExceededError');
            err.name = 'QuotaExceededError';
            throw err;
          }
        }
        store.set(k, String(v));
      },
      removeItem: k => store.delete(k),
      get length() { return store.size; },
      key: idx => Array.from(store.keys())[idx] ?? null
    };
    const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
    const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
    return { storageService: win.AsianSchoolStorage, store };
  }

  const h1 = runQuotaHarness();
  const sampleDoc = {
    id: 'prac_quota_1',
    mode: 'practice',
    grade: 8,
    studentId: '123456',
    fullName: 'Hoc Sinh A',
    studentClass: '8/19',
    score: 8,
    finalScore: 8,
    mcqPoints: 5.6,
    maxScore: 10
  };
  assert.strictEqual(h1.storageService.queuePracticeResult(sampleDoc), true);
  assert.strictEqual(h1.store.has('asian_school_practice_attempt_details_v1'), false, 'Phải giải phóng cache chi tiết ôn tập khi đầy quota');
  assert.strictEqual(h1.store.has('ahs_exam_draft_v1:demo'), true, 'Không được xóa nháp thi chính thức');
  assert.strictEqual(h1.store.has('asian_school_exam_config_v1'), true, 'Không được xóa config hệ thống');
  assert.strictEqual(h1.storageService.getPracticePending().length, 1);

  const h2 = runQuotaHarness({ failAlways: true });
  assert.throws(() => h2.storageService.queuePracticeResult(sampleDoc), /QuotaExceededError/);
});

test('processPracticeQueue tự động đẩy lại ngay khi nạp URL Webhook và báo lỗi rõ nếu Webhook từ chối', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  const sentIds = [];
  let shouldFail = false;
  svc.postToWebhook = async (_url, payload) => {
    if (shouldFail) return { success: false, error: 'Token không hợp lệ' };
    if (payload.action === 'sync_practice_batch' && Array.isArray(payload.submissions)) {
      payload.submissions.forEach(item => sentIds.push(item.id));
    } else if (payload.submission) {
      sentIds.push(payload.submission.id);
    }
    return { success: true, data: { success: true } };
  };

  const rows = [
    { id: 'q_race_1', mode: 'practice', grade: 9, studentClass: '9/20', studentId: '1111', fullName: 'Test9', score: 8, finalScore: 8, submittedAt: '2026-12-06T10:00:00Z' },
    { id: 'q_race_2', mode: 'practice', grade: 9, studentClass: '9/20', studentId: '1111', fullName: 'Test9', score: 9, finalScore: 9, submittedAt: '2026-12-06T10:05:00Z' }
  ];

  // 1. Hàng chờ đến trước khi Webhook nạp xong
  const pushedBefore = await svc.processPracticeQueue(rows);
  assert.strictEqual(pushedBefore, 0);
  assert.strictEqual(svc.getPracticeSyncStatus().hasWebhook, false);
  assert.strictEqual(svc.getPracticeSyncStatus().pendingCount, 2);

  // 2. Nạp URL Webhook (mô phỏng listener exam_secrets/drive chạy sau practice_results) -> retry đẩy đủ 2 dòng
  svc.saveConfig({ googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec' });
  const retryRes = await svc.retryPracticeQueueSync();
  assert.strictEqual(retryRes.pushed, 2);
  assert.deepStrictEqual(sentIds, ['q_race_1', 'q_race_2']);
  assert.strictEqual(svc.getPracticeSyncStatus().syncedCount, 2);
  assert.strictEqual(svc.getPracticeSyncStatus().pendingCount, 0);

  // 3. Nếu Webhook trả lỗi -> không nuốt im lặng, ghi nhận rõ vào lastError
  shouldFail = true;
  await svc.retryPracticeQueueSync({ forceResend: true });
  const errStatus = svc.getPracticeSyncStatus();
  assert.ok(errStatus.lastError.includes('Token không hợp lệ'), 'Phải giữ thông báo lỗi từ Webhook');
  assert.strictEqual(errStatus.pendingCount, 2);
});

test('syncAllToGoogleDrive gửi đủ tất cả 5 lượt làm bài cá nhân trong practiceAttempts và lược bỏ practiceSet/answers', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  let captured = null;
  svc.saveConfig({ googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec' });
  svc.postToWebhook = async (_url, payload) => {
    captured = payload;
    return { success: true, data: { file: 'ok.json' } };
  };

  for (let i = 1; i <= 5; i++) {
    svc.savePracticeSubmission({
      id: `test9_attempt_${i}`,
      mode: 'practice',
      grade: 9,
      studentClass: '9/20',
      studentId: '1111',
      fullName: 'Test9',
      attemptNumber: i,
      score: 5 + i,
      finalScore: 5 + i,
      mcqPoints: 3.5 + i * 0.5,
      maxScore: 10,
      durationSeconds: 180 + i * 10,
      submittedAt: `2026-12-06T10:0${i}:00Z`,
      answers: { mcq: { 1: 0 }, tf: {}, essay: { 1: 'abc' } },
      practiceSet: { mcqQuestions: [{ id: 1, question: 'Q', options: ['A'], correctAnswer: 0 }], tfQuestions: [], essayQuestions: [] }
    });
  }

  const res = await svc.syncAllToGoogleDrive();
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.practiceCount, 5);
  assert.strictEqual(captured.practiceSubmissions.length, 5, 'Phải gửi đủ 5 lượt cá nhân lên Sheets thay vì gộp thành 1 dòng');
  captured.practiceSubmissions.forEach(item => {
    assert.strictEqual('practiceSet' in item, false, 'Gói sync_all phải lược bỏ practiceSet nặng');
    assert.strictEqual('answers' in item, false, 'Gói sync_all phải lược bỏ answers nặng');
  });
});

test('clearPracticeSubmissionsByPeriod("midterm") xóa sạch ôn tập GK1 nhiều lớp và giữ nguyên ôn tập CK1 + bài thi chính thức', () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const deletedCloudIds = [];
  const fakeDb = {
    collection: (name) => ({
      get: async () => ({
        forEach: (cb) => {
          if (name !== 'practice_results') return;
          cb({
            id: 'q_gk1',
            data: () => ({ id: 'q_gk1', studentClass: '8/19', submittedAt: '2026-11-11T02:00:00Z' }),
            ref: { delete: async () => { deletedCloudIds.push('q_gk1'); } }
          });
          cb({
            id: 'q_ck1',
            data: () => ({ id: 'q_ck1', studentClass: '9/20', submittedAt: '2026-12-06T10:00:00Z' }),
            ref: { delete: async () => { deletedCloudIds.push('q_ck1'); } }
          });
        }
      })
    })
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), firebaseDb: fakeDb, addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  // Nạp bài thi chính thức GK1 + ôn tập GK1 ở 3 lớp + ôn tập CK1
  store.set('asian_school_submissions_v1', JSON.stringify([
    { id: 'exam_gk1_1', mode: 'exam', grade: 8, studentClass: '8/19', studentId: '819001', submittedAt: '2026-11-12T02:00:00Z' }
  ]));
  store.set('asian_school_practice_submissions_v1', JSON.stringify([
    { id: 'gk1_819', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '819001', submittedAt: '2026-11-10T02:00:00Z' },
    { id: 'gk1_920', mode: 'practice', grade: 9, studentClass: '9/20', studentId: '920001', submittedAt: '2026-11-11T02:00:00Z' },
    { id: 'ck1_1014', mode: 'practice', grade: 10, studentClass: '10/14', studentId: '1014001', submittedAt: '2026-12-06T03:00:00Z' }
  ]));
  store.set('asian_school_practice_attempt_details_v1', JSON.stringify([
    { id: 'gk1_att_1014', mode: 'practice', grade: 10, studentClass: '10/14', studentId: '1014002', submittedAt: '2026-11-12T04:00:00Z' },
    { id: 'ck1_att_920', mode: 'practice', grade: 9, studentClass: '9/20', studentId: '1111', submittedAt: '2026-12-06T10:00:00Z' }
  ]));

  const res = svc.clearPracticeSubmissionsByPeriod('midterm');
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.removedCount, 3);
  assert.strictEqual(res.remainingCount, 2);

  assert.deepStrictEqual(svc.getPracticeSubmissions().map(s => s.id), ['ck1_1014']);
  assert.deepStrictEqual(svc.getPracticeAttempts().map(s => s.id), ['ck1_att_920']);
  assert.strictEqual(svc.getSubmissions().length, 1, 'Bài thi chính thức GK1 phải được giữ nguyên 100%');
});

test('toPracticeQueueRow loại bỏ translations để giảm dung lượng nhưng giữ nguyên câu hỏi/đáp án, và batch/rebuildKttx truyền kttxDeductions', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  const queued = svc.toPracticeQueueRow({
    id: 'p_compact_1',
    mode: 'practice',
    grade: 8,
    studentClass: '8/19',
    studentId: '14190006',
    fullName: 'Nguyen Van A',
    score: 9,
    finalScore: 9,
    mcqPoints: 9,
    practiceSet: {
      mcqQuestions: [{ id: 1, question: 'Câu 1', options: ['A', 'B'], correctAnswer: 0, translations: { en: { question: 'Q1', options: ['A', 'B'] } } }],
      tfQuestions: [{ num: 1, context: 'Đ/S', statements: [], translations: { en: { context: 'TF' } } }],
      essayQuestions: [{ num: 1, question: 'Tự luận', modelAnswer: 'Đáp án mẫu', translations: { en: { question: 'Essay' } } }]
    }
  });
  assert.strictEqual('translations' in queued.practiceSet.mcqQuestions[0], false);
  assert.strictEqual('translations' in queued.practiceSet.tfQuestions[0], false);
  assert.strictEqual('translations' in queued.practiceSet.essayQuestions[0], false);
  assert.strictEqual(queued.practiceSet.mcqQuestions[0].question, 'Câu 1');
  assert.strictEqual(queued.practiceSet.mcqQuestions[0].correctAnswer, 0);
  assert.strictEqual(queued.practiceSet.essayQuestions[0].modelAnswer, 'Đáp án mẫu');

  const payloads = [];
  let simulateOldScript = false;
  svc.saveConfig({
    googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec',
    kttxDeductions: { '8|14190006': 2 }
  });
  svc.postToWebhook = async (_url, payload) => {
    payloads.push(payload);
    if (simulateOldScript && payload.action === 'sync_practice_batch') {
      return { success: false, error: 'Hành động không xác định' };
    }
    return { success: true, data: { success: true, message: 'OK' } };
  };

  // Batch >= 2 dòng -> dùng sync_practice_batch kèm kttxDeductions
  const rows = [
    { id: 'batch_1', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '14190006', fullName: 'HS 1', score: 8, finalScore: 8, submittedAt: '2026-12-08T01:00:00Z' },
    { id: 'batch_2', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '14190006', fullName: 'HS 1', score: 9, finalScore: 9, submittedAt: '2026-12-08T01:05:00Z' }
  ];
  const pushedBatch = await svc.processPracticeQueue(rows);
  assert.strictEqual(pushedBatch, 2);
  assert.strictEqual(payloads[0].action, 'sync_practice_batch');
  assert.strictEqual(payloads[0].submissions.length, 2);
  assert.deepStrictEqual(payloads[0].kttxDeductions, { '8|14190006': 2 });

  // Fallback về sync_practice từng dòng nếu Apps Script bản cũ báo "Hành động không xác định"
  payloads.length = 0;
  simulateOldScript = true;
  const pushedFallback = await svc.processPracticeQueue(rows, null, { forceResend: true });
  assert.strictEqual(pushedFallback, 2);
  assert.deepStrictEqual(payloads.map(p => p.action), ['sync_practice_batch', 'sync_practice', 'sync_practice']);

  // rebuildKttxOnGoogleSheets & syncAllToGoogleDrive đều gửi kèm kttxDeductions
  payloads.length = 0;
  simulateOldScript = false;
  const rebuildRes = await svc.rebuildKttxOnGoogleSheets();
  assert.strictEqual(rebuildRes.success, true);
  assert.strictEqual(payloads[0].action, 'rebuild_kttx');
  assert.deepStrictEqual(payloads[0].kttxDeductions, { '8|14190006': 2 });

  await svc.syncAllToGoogleDrive();
  assert.strictEqual(payloads[1].action, 'sync_all');
  assert.deepStrictEqual(payloads[1].kttxDeductions, { '8|14190006': 2 });
});

test('savePracticeAttemptsBatch bỏ qua ghi localStorage khi > 200 lượt nhưng giữ đủ trong RAM cache và processPracticeQueue hỗ trợ incremental', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  const manyRows = Array.from({ length: 210 }, (_, idx) => ({
    id: `ram_only_${idx + 1}`,
    mode: 'practice',
    grade: 10,
    studentClass: '10/15',
    studentId: `14170${String(idx).padStart(3, '0')}`,
    fullName: `Hoc Sinh ${idx + 1}`,
    score: 8.5,
    finalScore: 8.5,
    submittedAt: '2026-12-11T00:30:00Z'
  }));
  svc.savePracticeAttemptsBatch(manyRows);
  assert.strictEqual(store.has('asian_school_practice_attempt_details_v1'), false, 'Vượt 200 lượt phải bỏ qua ghi localStorage để không treo trình duyệt');
  assert.strictEqual(svc.getPracticeAttempts().length, 210, 'RAM cache vẫn phải giữ đủ 210 lượt');

  svc.saveConfig({ googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec' });
  const sentActions = [];
  svc.postToWebhook = async (_url, payload) => {
    sentActions.push(payload.action);
    return { success: true, data: { success: true } };
  };

  const initialRows = [
    { id: 'inc_1', mode: 'practice', grade: 10, studentClass: '10/15', studentId: '14170001', fullName: 'HS 1', score: 9, finalScore: 9, submittedAt: '2026-12-11T00:20:00Z' },
    { id: 'inc_2', mode: 'practice', grade: 10, studentClass: '10/15', studentId: '14170002', fullName: 'HS 2', score: 8, finalScore: 8, submittedAt: '2026-12-11T00:21:00Z' }
  ];
  await svc.processPracticeQueue(initialRows, null, { activeIds: new Set(['inc_1', 'inc_2']), incremental: false });
  const initialStatus = svc.getPracticeSyncStatus();
  assert.strictEqual(initialStatus.totalInQueue, 2);
  assert.strictEqual(initialStatus.syncedCount, 2);
  assert.strictEqual(initialStatus.pendingCount, 0);

  const deltaRows = [
    { id: 'inc_3', mode: 'practice', grade: 10, studentClass: '10/15', studentId: '14170003', fullName: 'HS 3', score: 9.5, finalScore: 9.5, submittedAt: '2026-12-11T00:25:00Z' }
  ];
  const pushedDelta = await svc.processPracticeQueue(deltaRows, null, { activeIds: new Set(['inc_1', 'inc_2', 'inc_3']), incremental: true });
  assert.strictEqual(pushedDelta, 1);
  assert.strictEqual(svc.getPracticeSyncStatus().totalInQueue, 3);
  assert.strictEqual(svc.getPracticeSyncStatus().syncedCount, 3);
  assert.strictEqual(svc.getPracticeSyncStatus().pendingCount, 0);

  sentActions.length = 0;
  const retryRes = await svc.retryPracticeQueueSync({ forceResend: true });
  assert.strictEqual(retryRes.pushed, 3, 'retryPracticeQueueSync phải gửi đủ cả 3 dòng đã tích lũy');
  assert.strictEqual(sentActions[0], 'sync_practice_batch');
});

test('excludedPracticeAttemptIds được gửi trong rebuildKttx/syncAll và Apps Script bỏ qua lượt bị admin đánh dấu khi tính Quy_Doi_KTTX', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  const sentPayloads = [];
  svc.saveConfig({
    googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec',
    excludedPracticeAttemptIds: { prac_zero_1: true }
  });
  svc.postToWebhook = async (_url, payload) => {
    sentPayloads.push(payload);
    return { success: true, data: { success: true, message: 'OK' } };
  };

  await svc.rebuildKttxOnGoogleSheets();
  assert.strictEqual(sentPayloads[0].action, 'rebuild_kttx');
  assert.strictEqual(sentPayloads[0].excludedPracticeAttemptIds.prac_zero_1, true);

  await svc.syncAllToGoogleDrive();
  assert.strictEqual(sentPayloads[1].action, 'sync_all');
  assert.strictEqual(sentPayloads[1].excludedPracticeAttemptIds.prac_zero_1, true);

  // Chạy trực tiếp mã Apps Script trong DriveSyncCard.jsx để kiểm chứng bỏ qua & khôi phục
  const jsx = fs.readFileSync(path.join(__dirname, '../src/admin/config/DriveSyncCard.jsx'), 'utf8');
  const startMarker = '{`/**';
  const endMarker = '`}\n';
  const sIdx = jsx.indexOf(startMarker);
  const eIdx = jsx.indexOf(endMarker, sIdx);
  assert.ok(sIdx >= 0 && eIdx > sIdx);
  const appsScriptCode = jsx.slice(sIdx + 2, eIdx);

  const sheets = new Map();
  const makeSheet = (name) => {
    const grid = [];
    const chain = { setFontWeight: () => chain, setBackground: () => chain, setFontColor: () => chain };
    return {
      _name: name,
      getLastRow: () => {
        while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined)) grid.pop();
        return grid.length;
      },
      getLastColumn: () => grid.reduce((m, r) => Math.max(m, r.length), 0),
      appendRow: (row) => grid.push([...row]),
      setFrozenRows: () => {},
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        ...chain,
        getValues: () => Array.from({ length: numRows }, (_, r) =>
          Array.from({ length: numCols }, (_, c) => {
            const v = (grid[row - 1 + r] || [])[col - 1 + c];
            return v === undefined ? '' : v;
          })
        ),
        setValues: (vals) => {
          for (let r = 0; r < vals.length; r++) {
            const rr = row - 1 + r;
            while (grid.length <= rr) grid.push([]);
            for (let c = 0; c < vals[r].length; c++) grid[rr][col - 1 + c] = vals[r][c];
          }
          return chain;
        },
        clearContent: () => {
          for (let r = 0; r < numRows; r++) {
            const rr = row - 1 + r;
            if (grid[rr]) for (let c = 0; c < numCols; c++) grid[rr][col - 1 + c] = '';
          }
          while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined)) grid.pop();
          return chain;
        }
      })
    };
  };
  const fakeSs = {
    getName: () => 'AHS_BangDiem_2026',
    getUrl: () => 'https://example.com',
    getSheetByName: (n) => sheets.get(n) || null,
    insertSheet: (n) => { const s = makeSheet(n); sheets.set(n, s); return s; }
  };
  const propsStore = new Map();
  const gsCtx = {
    Date, Math, JSON, String, Number, Boolean, Array, Object, RegExp, Error,
    Logger: { log() {} },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => propsStore.get(k) || '',
        setProperty: (k, v) => propsStore.set(k, String(v))
      })
    },
    Utilities: { formatDate: () => '2026_12_11_0800' },
    SpreadsheetApp: { getActiveSpreadsheet: () => fakeSs, create: () => fakeSs, open: () => fakeSs },
    DriveApp: { getFilesByName: () => ({ hasNext: () => false }), getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({ createFile() {} }) },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: (t) => ({ _text: t, setMimeType() { return this; } }) }
  };
  vm.runInNewContext(appsScriptCode, gsCtx);
  gsCtx.initSheet();

  const callGs = (payload) => JSON.parse(gsCtx.doPost({ postData: { contents: JSON.stringify(payload) } })._text);
  const resAdd = callGs({
    action: 'sync_practice_batch',
    submissions: [
      { id: 'prac_ok_1', studentId: '14170001', fullName: 'Nguyen A', grade: 10, studentClass: '10/15', attemptNumber: 1, finalScore: 8, mcqPoints: 5.6, durationSeconds: 200, violations: 0, submittedAt: '2026-12-10T01:00:00Z', examPeriod: 'final' },
      { id: 'prac_ok_2', studentId: '14170001', fullName: 'Nguyen A', grade: 10, studentClass: '10/15', attemptNumber: 2, finalScore: 9, mcqPoints: 6.3, durationSeconds: 210, violations: 0, submittedAt: '2026-12-10T01:10:00Z', examPeriod: 'final' },
      { id: 'prac_ok_3', studentId: '14170001', fullName: 'Nguyen A', grade: 10, studentClass: '10/15', attemptNumber: 3, finalScore: 7, mcqPoints: 4.9, durationSeconds: 220, violations: 0, submittedAt: '2026-12-10T01:20:00Z', examPeriod: 'final' },
      { id: 'prac_zero_1', studentId: '14170001', fullName: 'Nguyen A', grade: 10, studentClass: '10/15', attemptNumber: 4, finalScore: 0, mcqPoints: 0, durationSeconds: 300, violations: 0, submittedAt: '2026-12-10T01:30:00Z', examPeriod: 'final' }
    ],
    excludedPracticeAttemptIds: { prac_zero_1: true }
  });
  assert.strictEqual(resAdd.success, true);
  assert.strictEqual(sheets.get('On_Tap_De_Cuong').getLastRow(), 5, 'Nhật ký gốc On_Tap_De_Cuong vẫn giữ đủ 4 dòng');

  const kttxRowExcluded = sheets.get('Quy_Doi_KTTX').getRange(2, 1, 1, 12).getValues()[0];
  assert.strictEqual(kttxRowExcluded[7], 3, 'Quy_Doi_KTTX chỉ đếm 3 lượt hợp lệ khi prac_zero_1 bị bỏ');
  assert.strictEqual(kttxRowExcluded[8], 3, 'Tổng nộp tính KTTX là 3 khi prac_zero_1 bị bỏ');

  const tongHopExcluded = sheets.get('Tong_Hop_On_Tap').getRange(2, 1, 1, 14).getValues()[0];
  assert.strictEqual(tongHopExcluded[5], 3, 'Tong_Hop_On_Tap chỉ tổng hợp 3 lượt khi prac_zero_1 bị bỏ');

  // Kiểm chứng tinhLaiQuyDoiKTTX thủ công trên Sheets vẫn nhớ danh sách bỏ từ PropertiesService
  gsCtx.tinhLaiQuyDoiKTTX();
  assert.strictEqual(sheets.get('Quy_Doi_KTTX').getRange(2, 1, 1, 12).getValues()[0][7], 3);

  // Khôi phục lại prac_zero_1 bằng excludedPracticeAttemptIds rỗng
  callGs({ action: 'rebuild_kttx', excludedPracticeAttemptIds: {} });
  const kttxRowRestored = sheets.get('Quy_Doi_KTTX').getRange(2, 1, 1, 12).getValues()[0];
  assert.strictEqual(kttxRowRestored[7], 4, 'Khi bỏ đánh dấu loại, Quy_Doi_KTTX khôi phục đủ 4 lượt');
});

test('processPracticeQueue với 1.500 lượt có practiceSet chạy nhanh (< 2s), chỉ notify 1 lần và lược bỏ practiceSet khỏi summary', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  let summaryNotifyCount = 0;
  svc.onPracticeSubmissionChange(() => { summaryNotifyCount += 1; });

  const heavyPracticeSet = {
    mcqQuestions: Array.from({ length: 28 }, (_, qIdx) => ({
      id: qIdx + 1,
      question: `Câu hỏi ${qIdx + 1} mô phỏng nội dung dài để kiểm tra bộ nhớ`,
      options: ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'],
      correctAnswer: 0
    })),
    tfQuestions: [],
    essayQuestions: [{ num: 1, question: 'Tự luận mẫu' }]
  };

  const rows = Array.from({ length: 1500 }, (_, i) => ({
    id: `bulk_oom_${i + 1}`,
    mode: 'practice',
    grade: 10,
    studentClass: '10/15',
    studentId: `14170${String(i % 150).padStart(3, '0')}`,
    fullName: `Hoc Sinh ${(i % 150) + 1}`,
    score: 8.5,
    finalScore: 8.5,
    submittedAt: `2026-12-13T01:${String(i % 60).padStart(2, '0')}:00Z`,
    practiceSet: heavyPracticeSet
  }));

  const t0 = Date.now();
  await svc.processPracticeQueue(rows);
  const elapsedMs = Date.now() - t0;

  assert.ok(elapsedMs < 2000, `processPracticeQueue(1500 lượt) phải chạy nhanh < 2000ms (thực tế: ${elapsedMs}ms)`);
  assert.strictEqual(summaryNotifyCount, 1, 'Chỉ được notify listener bảng điểm tổng hợp đúng 1 lần theo lô');
  assert.strictEqual(svc.getPracticeAttempts().length, 1500, 'Phải giữ đủ 1.500 lượt chi tiết trong bộ nhớ');
  const summaries = svc.getPracticeSubmissions();
  assert.strictEqual(summaries.length, 150, 'Bảng tổng hợp phải gom đúng 150 học sinh');
  summaries.forEach((s) => {
    assert.strictEqual('practiceSet' in s, false, 'Bản tổng hợp không được ôm theo practiceSet nặng');
    assert.strictEqual(s._hasCloudPracticeSet, true);
  });
});

test('approvedPracticeAttemptIds được gửi trong rebuildKttx/syncAll và Apps Script giữ lại lượt bị loại (>2 VP) khi admin duyệt', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  const sentPayloads = [];
  svc.saveConfig({
    googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec',
    approvedPracticeAttemptIds: { prac_viol_keep: true }
  });
  svc.postToWebhook = async (_url, payload) => {
    sentPayloads.push(payload);
    return { success: true, data: { success: true, message: 'OK' } };
  };

  await svc.rebuildKttxOnGoogleSheets();
  assert.strictEqual(sentPayloads[0].action, 'rebuild_kttx');
  assert.strictEqual(sentPayloads[0].approvedPracticeAttemptIds.prac_viol_keep, true);

  await svc.syncAllToGoogleDrive();
  assert.strictEqual(sentPayloads[1].action, 'sync_all');
  assert.strictEqual(sentPayloads[1].approvedPracticeAttemptIds.prac_viol_keep, true);

  const jsx = fs.readFileSync(path.join(__dirname, '../src/admin/config/DriveSyncCard.jsx'), 'utf8');
  const startMarker = '{`/**';
  const endMarker = '`}\n';
  const sIdx = jsx.indexOf(startMarker);
  const eIdx = jsx.indexOf(endMarker, sIdx);
  const appsScriptCode = jsx.slice(sIdx + 2, eIdx);

  const sheets = new Map();
  const makeSheet = (name) => {
    const grid = [];
    const chain = { setFontWeight: () => chain, setBackground: () => chain, setFontColor: () => chain };
    return {
      _name: name,
      getLastRow: () => {
        while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined)) grid.pop();
        return grid.length;
      },
      getLastColumn: () => grid.reduce((m, r) => Math.max(m, r.length), 0),
      appendRow: (row) => grid.push([...row]),
      setFrozenRows: () => {},
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        ...chain,
        getValues: () => Array.from({ length: numRows }, (_, r) =>
          Array.from({ length: numCols }, (_, c) => {
            const v = (grid[row - 1 + r] || [])[col - 1 + c];
            return v === undefined ? '' : v;
          })
        ),
        setValues: (vals) => {
          for (let r = 0; r < vals.length; r++) {
            const rr = row - 1 + r;
            while (grid.length <= rr) grid.push([]);
            for (let c = 0; c < vals[r].length; c++) grid[rr][col - 1 + c] = vals[r][c];
          }
          return chain;
        },
        clearContent: () => {
          for (let r = 0; r < numRows; r++) {
            const rr = row - 1 + r;
            if (grid[rr]) for (let c = 0; c < numCols; c++) grid[rr][col - 1 + c] = '';
          }
          while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined)) grid.pop();
          return chain;
        }
      })
    };
  };
  const fakeSs = {
    getName: () => 'AHS_BangDiem_2026',
    getUrl: () => 'https://example.com',
    getSheetByName: (n) => sheets.get(n) || null,
    insertSheet: (n) => { const s = makeSheet(n); sheets.set(n, s); return s; }
  };
  const propsStore = new Map();
  const gsCtx = {
    Date, Math, JSON, String, Number, Boolean, Array, Object, RegExp, Error,
    Logger: { log() {} },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => propsStore.get(k) || '',
        setProperty: (k, v) => propsStore.set(k, String(v))
      })
    },
    Utilities: { formatDate: () => '2026_12_14_0800' },
    SpreadsheetApp: { getActiveSpreadsheet: () => fakeSs, create: () => fakeSs, open: () => fakeSs },
    DriveApp: { getFilesByName: () => ({ hasNext: () => false }), getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({ createFile() {} }) },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: (t) => ({ _text: t, setMimeType() { return this; } }) }
  };
  vm.runInNewContext(appsScriptCode, gsCtx);
  gsCtx.initSheet();

  const callGs = (payload) => JSON.parse(gsCtx.doPost({ postData: { contents: JSON.stringify(payload) } })._text);
  callGs({
    action: 'sync_practice_batch',
    submissions: [
      { id: 'prac_v_1', studentId: '14180041', fullName: 'Nguyen Huy Khanh', grade: 9, studentClass: '9/25', attemptNumber: 1, finalScore: 8.57, mcqPoints: 8.57, durationSeconds: 563, violations: 1, submittedAt: '2026-12-07T00:47:00Z', examPeriod: 'final' },
      { id: 'prac_v_2', studentId: '14180041', fullName: 'Nguyen Huy Khanh', grade: 9, studentClass: '9/25', attemptNumber: 2, finalScore: 7.5, mcqPoints: 7.5, durationSeconds: 677, violations: 2, submittedAt: '2026-12-07T00:48:00Z', examPeriod: 'final' },
      { id: 'prac_viol_keep', studentId: '14180041', fullName: 'Nguyen Huy Khanh', grade: 9, studentClass: '9/25', attemptNumber: 3, finalScore: 9.64, mcqPoints: 9.64, durationSeconds: 444, violations: 200, submittedAt: '2026-12-07T00:56:00Z', examPeriod: 'final' },
      { id: 'prac_v_4', studentId: '14180041', fullName: 'Nguyen Huy Khanh', grade: 9, studentClass: '9/25', attemptNumber: 4, finalScore: 8.93, mcqPoints: 8.93, durationSeconds: 474, violations: 0, submittedAt: '2026-12-07T00:57:00Z', examPeriod: 'final' }
    ],
    approvedPracticeAttemptIds: { prac_viol_keep: true }
  });

  const kttxKept = sheets.get('Quy_Doi_KTTX').getRange(2, 1, 1, 12).getValues()[0];
  assert.strictEqual(kttxKept[7], 4, 'Quy_Doi_KTTX phải tính đủ 4 lượt hợp lệ khi admin duyệt giữ lại');
  assert.strictEqual(kttxKept[10], 8.7, 'TB top 4 gồm 9.64 = (9.64 + 8.93 + 8.57 + 7.5) / 4 = 8.66 -> 8.7');

  // Chạy tay tinhLaiQuyDoiKTTX trên Sheets vẫn nhớ approvedPracticeAttemptIds từ PropertiesService
  gsCtx.tinhLaiQuyDoiKTTX();
  assert.strictEqual(sheets.get('Quy_Doi_KTTX').getRange(2, 1, 1, 12).getValues()[0][7], 4);

  // Hủy giữ lại -> trở về 3 lượt hợp lệ
  callGs({ action: 'rebuild_kttx', approvedPracticeAttemptIds: {} });
  const kttxReverted = sheets.get('Quy_Doi_KTTX').getRange(2, 1, 1, 12).getValues()[0];
  assert.strictEqual(kttxReverted[7], 3, 'Khi hủy giữ lại, Quy_Doi_KTTX quay về 3 lượt hợp lệ');
});

test('kttxClassRules & kttxStudentSelectedAttempts được gửi trong rebuildKttx/syncAll và Apps Script lọc đúng khung giờ lớp 8/21', async () => {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const win = { AsianSchoolExamTiming: require('../src/core/exam-timing.js'), addEventListener() {} };
  const ctx = { window: win, self: win, localStorage, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), ctx);
  const svc = win.AsianSchoolStorage;

  const sentPayloads = [];
  const rulesObj = { '8/21': { startAt: '2026-12-14T03:50:00.000Z', endAt: '', pickMode: 'latest' } };
  const selectedObj = { '8|819001': ['other_first_1', 'other_first_2'] };
  svc.saveConfig({
    googleDriveWebhookUrl: 'https://script.google.com/macros/s/test/exec',
    kttxClassRules: rulesObj,
    kttxStudentSelectedAttempts: selectedObj
  });
  svc.postToWebhook = async (_url, payload) => {
    sentPayloads.push(payload);
    return { success: true, data: { success: true, message: 'OK' } };
  };

  await svc.rebuildKttxOnGoogleSheets();
  assert.strictEqual(sentPayloads[0].action, 'rebuild_kttx');
  assert.strictEqual(sentPayloads[0].kttxClassRules['8/21'].pickMode, 'latest');
  assert.strictEqual(sentPayloads[0].kttxStudentSelectedAttempts['8|819001'].length, 2);

  await svc.syncAllToGoogleDrive();
  assert.strictEqual(sentPayloads[1].action, 'sync_all');
  assert.strictEqual(sentPayloads[1].kttxClassRules['8/21'].startAt, '2026-12-14T03:50:00.000Z');

  const jsx = fs.readFileSync(path.join(__dirname, '../src/admin/config/DriveSyncCard.jsx'), 'utf8');
  const startMarker = '{`/**';
  const endMarker = '`}\n';
  const sIdx = jsx.indexOf(startMarker);
  const eIdx = jsx.indexOf(endMarker, sIdx);
  const appsScriptCode = jsx.slice(sIdx + 2, eIdx);

  const sheets = new Map();
  const makeSheet = (name) => {
    const grid = [];
    const chain = { setFontWeight: () => chain, setBackground: () => chain, setFontColor: () => chain };
    return {
      _name: name,
      getLastRow: () => {
        while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined)) grid.pop();
        return grid.length;
      },
      getLastColumn: () => grid.reduce((m, r) => Math.max(m, r.length), 0),
      appendRow: (row) => grid.push([...row]),
      setFrozenRows: () => {},
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        ...chain,
        getValues: () => Array.from({ length: numRows }, (_, r) =>
          Array.from({ length: numCols }, (_, c) => {
            const v = (grid[row - 1 + r] || [])[col - 1 + c];
            return v === undefined ? '' : v;
          })
        ),
        setValues: (vals) => {
          for (let r = 0; r < vals.length; r++) {
            const rr = row - 1 + r;
            while (grid.length <= rr) grid.push([]);
            for (let c = 0; c < vals[r].length; c++) grid[rr][col - 1 + c] = vals[r][c];
          }
          return chain;
        },
        clearContent: () => {
          for (let r = 0; r < numRows; r++) {
            const rr = row - 1 + r;
            if (grid[rr]) for (let c = 0; c < numCols; c++) grid[rr][col - 1 + c] = '';
          }
          while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined)) grid.pop();
          return chain;
        }
      })
    };
  };
  const fakeSs = {
    getName: () => 'AHS_BangDiem_2026',
    getUrl: () => 'https://example.com',
    getSheetByName: (n) => sheets.get(n) || null,
    insertSheet: (n) => { const s = makeSheet(n); sheets.set(n, s); return s; }
  };
  const propsStore = new Map();
  const gsCtx = {
    Date, Math, JSON, String, Number, Boolean, Array, Object, RegExp, Error,
    Logger: { log() {} },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => propsStore.get(k) || '',
        setProperty: (k, v) => propsStore.set(k, String(v))
      })
    },
    Utilities: { formatDate: () => '2026_12_14_1100' },
    SpreadsheetApp: { getActiveSpreadsheet: () => fakeSs, create: () => fakeSs, open: () => fakeSs },
    DriveApp: { getFilesByName: () => ({ hasNext: () => false }), getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({ createFile() {} }) },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: (t) => ({ _text: t, setMimeType() { return this; } }) }
  };
  vm.runInNewContext(appsScriptCode, gsCtx);
  gsCtx.initSheet();

  const callGs = (payload) => JSON.parse(gsCtx.doPost({ postData: { contents: JSON.stringify(payload) } })._text);
  callGs({
    action: 'sync_practice_batch',
    submissions: [
      // Lớp 8/21: 2 lượt cũ (9, 10) ngày 08/12 + 4 lượt tại lớp (6, 7, 8, 9) ngày 14/12
      { id: 'c821_old_1', studentId: '821001', fullName: 'HS 8/21', grade: 8, studentClass: '8/21', attemptNumber: 1, finalScore: 9, mcqPoints: 9, durationSeconds: 200, violations: 0, submittedAt: '2026-12-08T01:00:00Z', examPeriod: 'final' },
      { id: 'c821_old_2', studentId: '821001', fullName: 'HS 8/21', grade: 8, studentClass: '8/21', attemptNumber: 2, finalScore: 10, mcqPoints: 10, durationSeconds: 200, violations: 0, submittedAt: '2026-12-08T02:00:00Z', examPeriod: 'final' },
      { id: 'c821_new_1', studentId: '821001', fullName: 'HS 8/21', grade: 8, studentClass: '8/21', attemptNumber: 3, finalScore: 6, mcqPoints: 6, durationSeconds: 200, violations: 0, submittedAt: '2026-12-14T03:55:00Z', examPeriod: 'final' },
      { id: 'c821_new_2', studentId: '821001', fullName: 'HS 8/21', grade: 8, studentClass: '8/21', attemptNumber: 4, finalScore: 7, mcqPoints: 7, durationSeconds: 200, violations: 0, submittedAt: '2026-12-14T04:00:00Z', examPeriod: 'final' },
      { id: 'c821_new_3', studentId: '821001', fullName: 'HS 8/21', grade: 8, studentClass: '8/21', attemptNumber: 5, finalScore: 8, mcqPoints: 8, durationSeconds: 200, violations: 0, submittedAt: '2026-12-14T04:05:00Z', examPeriod: 'final' },
      { id: 'c821_new_4', studentId: '821001', fullName: 'HS 8/21', grade: 8, studentClass: '8/21', attemptNumber: 6, finalScore: 9, mcqPoints: 9, durationSeconds: 200, violations: 0, submittedAt: '2026-12-14T04:10:00Z', examPeriod: 'final' },
      // Lớp 8/19 không bị giới hạn giờ, nhưng HS 819001 được chọn tay 2 lượt cụ thể (8, 6)
      { id: 'other_first_1', studentId: '819001', fullName: 'HS 8/19', grade: 8, studentClass: '8/19', attemptNumber: 1, finalScore: 8, mcqPoints: 8, durationSeconds: 200, violations: 0, submittedAt: '2026-12-08T01:00:00Z', examPeriod: 'final' },
      { id: 'other_first_2', studentId: '819001', fullName: 'HS 8/19', grade: 8, studentClass: '8/19', attemptNumber: 2, finalScore: 6, mcqPoints: 6, durationSeconds: 200, violations: 0, submittedAt: '2026-12-08T02:00:00Z', examPeriod: 'final' },
      { id: 'other_extra_3', studentId: '819001', fullName: 'HS 8/19', grade: 8, studentClass: '8/19', attemptNumber: 3, finalScore: 10, mcqPoints: 10, durationSeconds: 200, violations: 0, submittedAt: '2026-12-08T03:00:00Z', examPeriod: 'final' }
    ],
    kttxClassRules: rulesObj,
    kttxStudentSelectedAttempts: selectedObj
  });

  const kttxRows = sheets.get('Quy_Doi_KTTX').getRange(2, 1, 2, 12).getValues();
  const row821 = kttxRows.find(r => r[0] === '821001');
  const row819 = kttxRows.find(r => r[0] === '819001');
  assert.strictEqual(row821[7], 4, 'Lớp 8/21 chỉ tính đúng 4 lượt trong khung giờ');
  assert.strictEqual(row821[8], 4, 'Tổng lượt trong khung giờ lớp 8/21 là 4');
  assert.strictEqual(row821[10], 7.5, 'TB 4 lượt tại lớp = (6+7+8+9)/4 = 7.5');

  assert.strictEqual(row819[7], 2, 'HS 819001 chọn tay 2 lượt phải đếm đúng 2 lượt');
  assert.strictEqual(row819[10], 3.5, 'TB = (8+6)/4 = 3.5, bỏ qua lượt 10 điểm không chọn');

  // Chạy tay tinhLaiQuyDoiKTTX vẫn giữ nguyên quy tắc đã lưu
  gsCtx.tinhLaiQuyDoiKTTX();
  const afterManual = sheets.get('Quy_Doi_KTTX').getRange(2, 1, 2, 12).getValues().find(r => r[0] === '821001');
  assert.strictEqual(afterManual[10], 7.5);
});

test('AntiCheat tự nhận diện iPad/tablet để tắt polling kích thước DevTools nhưng vẫn bắt chuyển tab, còn máy tính vẫn bật đủ', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/core/anti-cheat.js'), 'utf8');

  function runAntiCheatEnv({ userAgent, platform = '', maxTouchPoints = 0 }) {
    let intervals = 0;
    const docHandlers = {};
    const winObj = {
      addEventListener() {},
      removeEventListener() {},
      setInterval: () => { intervals += 1; return intervals; },
      clearInterval() {}
    };
    const docObj = {
      hidden: true,
      addEventListener: (e, f) => { docHandlers[e] = f; },
      removeEventListener() {}
    };
    let nowMs = 2000;
    const ctx = {
      window: winObj,
      document: docObj,
      navigator: { userAgent, platform, maxTouchPoints },
      performance: { now: () => nowMs },
      clearInterval() {},
      console,
      Date
    };
    ctx.globalThis = ctx;
    vm.runInNewContext(src, ctx);
    const ac = winObj.AsianSchoolAntiCheat;
    let vioCount = 0;
    ac.start({ onViolation: () => { vioCount += 1; } });
    nowMs = 5000;
    docHandlers.visibilitychange({});
    const intervalCount = intervals;
    ac.stop();
    return { ac, intervalCount, vioCount };
  }

  // 1. iPadOS 13+ Safari (UA giả Mac nhưng maxTouchPoints = 5)
  const ipadRes = runAntiCheatEnv({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 5
  });
  assert.strictEqual(ipadRes.ac.isTouchMobileOrTabletDevice(), true);
  assert.strictEqual(ipadRes.intervalCount, 0, 'iPad không được bật timer đo kích thước DevTools (tránh khóa oan khi mở bàn phím ảo)');
  assert.strictEqual(ipadRes.vioCount, 1, 'iPad vẫn phải bắt vi phạm khi chuyển tab/app');

  // 2. Máy tính bảng Android
  const androidRes = runAntiCheatEnv({
    userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    platform: 'Linux armv8l',
    maxTouchPoints: 10
  });
  assert.strictEqual(androidRes.ac.isTouchMobileOrTabletDevice(), true);
  assert.strictEqual(androidRes.intervalCount, 0, 'Tablet Android không được bật timer DevTools');
  assert.strictEqual(androidRes.vioCount, 1, 'Tablet Android vẫn bắt chuyển tab');

  // 3. Máy tính để bàn / MacBook thật (maxTouchPoints = 0)
  const macRes = runAntiCheatEnv({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    platform: 'MacIntel',
    maxTouchPoints: 0
  });
  assert.strictEqual(macRes.ac.isTouchMobileOrTabletDevice(), false);
  assert.strictEqual(macRes.intervalCount, 2, 'Máy tính để bàn vẫn bật đủ 2 timer kiểm tra DevTools');
  assert.strictEqual(macRes.vioCount, 1);
});
