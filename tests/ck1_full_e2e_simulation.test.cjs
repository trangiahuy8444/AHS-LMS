const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function extractAppsScriptCode() {
  const jsx = fs.readFileSync(path.join(__dirname, '../src/admin/config/DriveSyncCard.jsx'), 'utf8');
  const startMarker = '{`/**';
  const endMarker = '`}\n';
  const sIdx = jsx.indexOf(startMarker);
  const eIdx = jsx.indexOf(endMarker, sIdx);
  assert.ok(sIdx >= 0 && eIdx > sIdx, 'Phải trích xuất được mã Apps Script từ DriveSyncCard.jsx');
  return jsx.slice(sIdx + 2, eIdx);
}

function createFakeGoogleSheetsEnv(appsScriptCode) {
  const sheets = new Map();

  function makeSheet(name) {
    const grid = [];
    const trimBottom = () => {
      while (grid.length > 0 && grid[grid.length - 1].every(v => v === '' || v === undefined || v === null)) {
        grid.pop();
      }
    };
    const chain = {
      setFontWeight() { return chain; },
      setBackground() { return chain; },
      setFontColor() { return chain; }
    };
    return {
      _name: name,
      _grid: grid,
      getLastRow() {
        trimBottom();
        return grid.length;
      },
      getLastColumn() {
        trimBottom();
        let maxC = 0;
        for (const r of grid) {
          for (let c = r.length - 1; c >= 0; c--) {
            if (r[c] !== '' && r[c] !== undefined && r[c] !== null) {
              maxC = Math.max(maxC, c + 1);
              break;
            }
          }
        }
        return maxC;
      },
      appendRow(row) {
        grid.push([...row]);
      },
      setFrozenRows() {},
      getRange(row, col, numRows = 1, numCols = 1) {
        return {
          ...chain,
          getValues() {
            const out = [];
            for (let r = 0; r < numRows; r++) {
              const srcRow = grid[row - 1 + r] || [];
              const line = [];
              for (let c = 0; c < numCols; c++) {
                const val = srcRow[col - 1 + c];
                line.push(val === undefined ? '' : val);
              }
              out.push(line);
            }
            return out;
          },
          setValues(values) {
            for (let r = 0; r < values.length; r++) {
              const rr = row - 1 + r;
              while (grid.length <= rr) grid.push([]);
              for (let c = 0; c < values[r].length; c++) {
                grid[rr][col - 1 + c] = values[r][c];
              }
            }
            return chain;
          },
          clearContent() {
            for (let r = 0; r < numRows; r++) {
              const rr = row - 1 + r;
              if (!grid[rr]) continue;
              for (let c = 0; c < numCols; c++) {
                grid[rr][col - 1 + c] = '';
              }
            }
            trimBottom();
            return chain;
          }
        };
      }
    };
  }

  const fakeSpreadsheet = {
    getName: () => 'AHS_BangDiem_2026',
    getUrl: () => 'https://docs.google.com/spreadsheets/d/fake',
    getSheetByName: (name) => sheets.get(name) || null,
    insertSheet: (name) => {
      const sh = makeSheet(name);
      sheets.set(name, sh);
      return sh;
    }
  };

  const driveFiles = [];
  const ctx = {
    Date, Math, JSON, String, Number, Boolean, Array, Object, RegExp, Error,
    Logger: { log() {} },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k === 'WEBHOOK_TOKEN' ? 'CK1_TOKEN_2026' : '')
      })
    },
    Utilities: {
      formatDate: () => '2026_12_06_2330'
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => fakeSpreadsheet,
      create: () => fakeSpreadsheet,
      open: () => fakeSpreadsheet,
      getUi: () => ({ createMenu: () => ({ addItem() { return this; }, addToUi() {} }), alert() {} })
    },
    DriveApp: {
      getFilesByName: () => ({ hasNext: () => true, next: () => ({}) }),
      getFoldersByName: () => ({
        hasNext: () => true,
        next: () => ({ createFile: (name, content) => driveFiles.push({ name, content }) })
      }),
      createFolder: () => ({ createFile: (name, content) => driveFiles.push({ name, content }) })
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (txt) => ({
        _text: txt,
        setMimeType() { return this; }
      })
    }
  };
  vm.runInNewContext(appsScriptCode, ctx);
  ctx.initSheet();

  const readTable = (tabName) => {
    const sh = sheets.get(tabName);
    if (!sh) return [];
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr <= 1 || lc === 0) return [];
    return sh.getRange(2, 1, lr - 1, lc).getValues();
  };

  const callWebhook = (payload) => {
    const res = ctx.doPost({ postData: { contents: JSON.stringify(payload) } });
    return JSON.parse(res._text);
  };

  return { ctx, sheets, readTable, callWebhook, driveFiles };
}

function assertMatchesFirestorePracticeRules(doc, uid) {
  const allowedTopKeys = new Set([
    'id', 'uid', 'mode', 'studentId', 'fullName', 'studentClass', 'grade', 'attemptNumber',
    'score', 'finalScore', 'mcqPoints', 'tfPoints', 'correctCount', 'totalQuestions',
    'violations', 'durationSeconds', 'durationFormatted', 'submittedAt',
    'answers', 'practiceSet', 'maxScore', 'sessionId', 'startedAtMs'
  ]);
  for (const k of Object.keys(doc)) {
    assert.ok(allowedTopKeys.has(k), `Trường lạ không được phép trong practice_results: ${k}`);
  }
  assert.ok(typeof doc.id === 'string' && doc.id.length > 0 && doc.id.length <= 80);
  assert.strictEqual(doc.uid, uid);
  assert.strictEqual(doc.mode, 'practice');
  assert.ok([8, 9, 10].includes(doc.grade));
  assert.ok(typeof doc.studentId === 'string' && doc.studentId.length <= 30);
  assert.ok(typeof doc.fullName === 'string' && doc.fullName.length <= 80);
  assert.ok(typeof doc.studentClass === 'string' && doc.studentClass.length <= 10);
  assert.ok(typeof doc.score === 'number' && doc.score >= 0 && doc.score <= 10);
  assert.ok(typeof doc.finalScore === 'number' && doc.finalScore >= 0 && doc.finalScore <= 10);
  assert.ok(typeof doc.durationFormatted === 'string' && doc.durationFormatted.length <= 40);
  assert.ok(typeof doc.submittedAt === 'string' && doc.submittedAt.length <= 40);
  assert.ok(Number.isFinite(doc.startedAtMs) && doc.startedAtMs > 0, 'Phải giữ được startedAtMs > 0 khi examStartTime là Date');
  if ('maxScore' in doc) assert.ok([7, 7.75, 10].includes(doc.maxScore));
  assert.ok(doc.answers && ['mcq', 'tf', 'essay'].every(k => k in doc.answers));
  assert.ok(Object.keys(doc.answers).length <= 3);
  assert.ok(Object.keys(doc.answers.essay).every(k => ['1', '2', '3'].includes(k)));
  assert.ok(doc.practiceSet && doc.practiceSet.mcqQuestions.length <= 40);
  assert.ok(doc.practiceSet.tfQuestions.length <= 10);
  assert.ok(doc.practiceSet.essayQuestions.length <= 3);
}

test('Mô phỏng End-to-End 5 lượt/khối (Khối 8, 9, 10 — đủ trường hợp tính KTTX, vi phạm, thời lượng, quota và đồng bộ 7 tab Sheets)', async () => {
  const appsScriptCode = extractAppsScriptCode();
  const sheetsEnv = createFakeGoogleSheetsEnv(appsScriptCode);

  // Nạp sẵn 1 dòng Giữa HK1 cũ (10 cột, cột A là Date 11/11/2026, cột P trống) để kiểm chứng không bị lẫn vào CK1 Quy_Doi_KTTX
  sheetsEnv.sheets.get('On_Tap_De_Cuong').appendRow([
    new Date('2026-11-11T02:00:00.000Z'),
    '819999',
    'Học Sinh GK1 Cũ',
    8,
    '8/19',
    4,
    6.5,
    26,
    0,
    '15 phút 00 giây'
  ]);
  // Nạp sẵn cột F (Điểm trừ = 1) do GV nhập sẵn cho HS802 trong Quy_Doi_KTTX
  sheetsEnv.sheets.get('Quy_Doi_KTTX').appendRow([
    '802', 'Học Sinh Có Điểm Trừ', 8, '8/19', 'KTTX 2', 1, 5, 0, 0, '', 0, 'Thiếu 5 lượt (0/5)'
  ]);

  // Chuẩn bị VM giả lập storage-service + anti-cheat + Firestore hàng chờ + Webhook thật tới Google Apps Script giả lập
  const store = new Map([
    ['asian_school_practice_attempt_details_v1', 'HEAVY_CACHE_TO_RECLAIM'.repeat(50)]
  ]);
  let simulateQuotaOnNextPendingWrite = false;
  const localStorageMock = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      if (k === 'asian_school_practice_pending_v1' && simulateQuotaOnNextPendingWrite && store.has('asian_school_practice_attempt_details_v1')) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      store.set(k, String(v));
    },
    removeItem: k => store.delete(k),
    get length() { return store.size; },
    key: idx => Array.from(store.keys())[idx] ?? null
  };
  const firestorePracticeResults = new Map();
  let currentStudentUid = 'uid-student-e2e';
  const win = {
    AsianSchoolExamTiming: require('../src/core/exam-timing.js'),
    AsianSchoolAuth: { uid: () => currentStudentUid },
    addEventListener() {},
    firebaseDb: {
      collection: (name) => ({
        doc: (id) => ({
          set: async (data) => {
            if (name === 'practice_results') firestorePracticeResults.set(id, JSON.parse(JSON.stringify(data)));
          },
          get: async () => ({ exists: false, data: () => null })
        })
      })
    }
  };
  const storageCtx = { window: win, self: win, localStorage: localStorageMock, console, Date, Math, Map, Set, JSON, require, setTimeout, clearTimeout };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/normalize.js'), 'utf8'), storageCtx);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/storage-service.js'), 'utf8'), storageCtx);
  const storage = win.AsianSchoolStorage;

  storage.saveConfig({
    examPeriod: 'final',
    practiceInstantFeedback: true,
    lockOnPracticeViolation: true,
    requireAllQuestionsAnswered: false,
    googleDriveWebhookUrl: 'https://script.google.com/macros/s/ck1-e2e/exec',
    googleDriveWebhookToken: 'CK1_TOKEN_2026'
  });
  storage.postToWebhook = async (_url, payload) => {
    const out = sheetsEnv.callWebhook(payload);
    return out && out.success ? { success: true, data: out } : { success: false, error: out?.error || 'Webhook failed' };
  };

  // Nạp essayPresentation và practiceSubmitActions thật
  const { essayPresentation } = await import('../src/shared/essayPresentation.js');
  const { createPracticeSubmitActions } = await import('../src/student/actions/practiceSubmitActions.js');

  // Nạp AntiCheat thật trong VM phụ để kiểm chứng Bài 19 (3 lần tab -> lock; F12 -> lock ngay)
  const docHandlers = {};
  const winHandlers = {};
  const acCtx = {
    window: { addEventListener: (e, f) => { winHandlers[e] = f; }, removeEventListener: (e, f) => { if (winHandlers[e] === f) delete winHandlers[e]; }, setInterval: () => 1, clearInterval() {} },
    document: { hidden: true, addEventListener: (e, f) => { docHandlers[e] = f; }, removeEventListener: (e, f) => { if (docHandlers[e] === f) delete docHandlers[e]; } },
    performance: { now: () => 2000 },
    navigator: { userAgent: 'Mozilla/5.0' },
    process, clearInterval() {}, console, Date
  };
  acCtx.globalThis = acCtx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/anti-cheat.js'), 'utf8'), acCtx);
  const antiCheat = acCtx.window.AsianSchoolAntiCheat;

  const banks = {
    8: require('../data/questions_grade8.js'),
    9: require('../data/questions_grade9.js'),
    10: require('../data/questions_grade10.js')
  };

  // Kiểm chứng AntiCheat: 3 lần vi phạm ẩn tab -> khóa; F12 -> khóa ngay DevTools
  let lockReasonObserved = null;
  let vioCountObserved = 0;
  antiCheat.start({
    disableDevtoolsPolling: true,
    onViolation: () => { vioCountObserved++; },
    onDevtoolsDetected: (v) => { lockReasonObserved = v.lockReason; }
  });
  acCtx.performance.now = () => 5000;
  docHandlers.visibilitychange({});
  acCtx.performance.now = () => 9000;
  docHandlers.visibilitychange({});
  acCtx.performance.now = () => 13000;
  docHandlers.visibilitychange({});
  assert.strictEqual(vioCountObserved, 3, 'Ẩn tab 3 lần phải ghi nhận đủ 3 vi phạm');
  antiCheat.resetViolations();
  antiCheat.setLocked(false);
  winHandlers.keydown({ key: 'F12', keyCode: 123, preventDefault() {} });
  assert.strictEqual(lockReasonObserved, 'devtools_detected', 'F12 phải khóa ngay devtools_detected');
  antiCheat.stop();

  // Lưu và khôi phục global window cho createPracticeSubmitActions
  const prevWindow = global.window;
  global.window = {
    AsianSchoolAntiCheat: { setSubmitting() {}, stop() {}, exitFullscreen() {} },
    AsianSchoolTimer: { stop() {} },
    AsianSchoolStorage: storage
  };

  const makeMcqAnswers = (mcqQuestions, rightCount) => {
    const out = {};
    mcqQuestions.forEach((q, idx) => {
      out[q.id] = idx < rightCount ? q.correctAnswer : (q.correctAnswer + 1) % q.options.length;
    });
    return out;
  };
  const makeTfAnswers = (tfQuestions, correctCountsPerQ) => {
    const out = {};
    tfQuestions.forEach((tf, idx) => {
      const want = correctCountsPerQ[idx] ?? 0;
      const subObj = {};
      tf.subQuestions.forEach((sub, sIdx) => {
        subObj[sub.letter] = sIdx < want ? sub.correctAnswer : !sub.correctAnswer;
      });
      out[tf.num] = subObj;
    });
    return out;
  };

  async function submitAttempt({ grade, studentClass, studentId, fullName, rightMcq, tfCorrectCounts = [], durationSeconds, violations, essayText = '', requireAll = false, triggerQuota = false, timestampIso }) {
    const set = storage.generatePracticeSet(grade, banks[grade], { shuffleQuestions: true, shuffleOptions: true });
    // Xác nhận essayPresentation giữ nguyên 100% câu tự luận sinh ra
    for (const eq of set.essayQuestions) {
      const pres = essayPresentation(eq);
      assert.strictEqual(pres.stem, eq.context.trim(), `Câu tự luận khối ${grade} không được cắt cụt`);
    }

    const answers = {
      mcq: makeMcqAnswers(set.mcqQuestions, rightMcq),
      tf: grade === 10 ? makeTfAnswers(set.tfQuestions, tfCorrectCounts) : {},
      essay: essayText ? { 1: essayText } : {}
    };

    if (triggerQuota) simulateQuotaOnNextPendingWrite = true;

    let result = null;
    const dialogs = [];
    const startMs = new Date(timestampIso).getTime() - durationSeconds * 1000;
    const ctrl = createPracticeSubmitActions({
      grade,
      mode: 'practice',
      sessionId: `sess_${studentId}_${timestampIso}`,
      fullName,
      studentClass,
      studentId,
      setExamState() {},
      setShowSubmitModal() {},
      practiceAnswers: answers,
      totalViolations: violations,
      elapsedSeconds: durationSeconds,
      examStartTime: new Date(startMs),
      setScoreResult: r => { result = r; },
      showDialog: (...a) => dialogs.push(a),
      config: { ...storage.getConfig(), requireAllQuestionsAnswered: requireAll },
      practiceQuestions: set.mcqQuestions,
      practiceTfQuestions: set.tfQuestions,
      practiceEssayQuestions: set.essayQuestions
    });
    ctrl.handleSubmitPractice();
    simulateQuotaOnNextPendingWrite = false;
    assert.ok(result, `Phải nộp thành công cho ${studentId}: dialogs=${JSON.stringify(dialogs)}`);
    await storage.flushPracticePending();
    return result;
  }

  try {
    // --- KHỐI 8 (HS801: 5 lượt đủ biên + quota, HS802: 5 lượt + 1 điểm trừ) ---
    await submitAttempt({ grade: 8, studentClass: '8/19', studentId: '801', fullName: 'Học Sinh Khối 8A', rightMcq: 21, durationSeconds: 240, violations: 0, essayText: 'Trả lời tự luận mẫu', timestampIso: '2026-12-06T08:00:00.000Z' });
    await submitAttempt({ grade: 8, studentClass: '8/19', studentId: '801', fullName: 'Học Sinh Khối 8A', rightMcq: 28, durationSeconds: 310, violations: 0, essayText: '', requireAll: true, timestampIso: '2026-12-06T08:10:00.000Z' });
    await submitAttempt({ grade: 8, studentClass: '8/19', studentId: '801', fullName: 'Học Sinh Khối 8A', rightMcq: 28, durationSeconds: 45, violations: 0, timestampIso: '2026-12-06T08:15:00.000Z' });
    await submitAttempt({ grade: 8, studentClass: '8/19', studentId: '801', fullName: 'Học Sinh Khối 8A', rightMcq: 24, durationSeconds: 200, violations: 3, timestampIso: '2026-12-06T08:20:00.000Z' });
    await submitAttempt({ grade: 8, studentClass: '8/19', studentId: '801', fullName: 'Học Sinh Khối 8A', rightMcq: 22, durationSeconds: 180, violations: 2, triggerQuota: true, timestampIso: '2026-12-06T08:25:00.000Z' });
    assert.strictEqual(store.has('asian_school_practice_attempt_details_v1'), false, 'Lượt 5 gặp quota phải tự giải phóng cache cũ và vẫn nộp thành công');

    for (const [idx, right] of [[1, 28], [2, 26], [3, 24], [4, 22], [5, 20]]) {
      await submitAttempt({ grade: 8, studentClass: '8/19', studentId: '802', fullName: 'Học Sinh Có Điểm Trừ', rightMcq: right, durationSeconds: 160 + idx * 10, violations: 0, timestampIso: `2026-12-06T09:0${idx}:00.000Z` });
    }

    // --- KHỐI 9 (HS901: 5 lượt) ---
    for (const [idx, right, dur, viol] of [[1, 20, 180, 0], [2, 25, 220, 1], [3, 26, 260, 0], [4, 28, 300, 0], [5, 14, 30, 0]]) {
      await submitAttempt({ grade: 9, studentClass: '9/20', studentId: '901', fullName: 'Học Sinh Khối 9', rightMcq: right, durationSeconds: dur, violations: viol, timestampIso: `2026-12-06T10:0${idx}:00.000Z` });
    }

    // --- KHỐI 10 (HS1001: 5 lượt với MCQ=0+TF=3, thang 0.1/0.25/0.5/1.0, và lượt 4 vi phạm) ---
    const r10_1 = await submitAttempt({ grade: 10, studentClass: '10/14', studentId: '1001', fullName: 'Học Sinh Khối 10', rightMcq: 0, tfCorrectCounts: [4, 4, 4], durationSeconds: 150, violations: 0, timestampIso: '2026-12-06T11:01:00.000Z' });
    assert.strictEqual(r10_1.mcqPoints, 0);
    assert.strictEqual(r10_1.tfPoints, 3);
    assert.strictEqual(r10_1.score, 3.87);

    const r10_2 = await submitAttempt({ grade: 10, studentClass: '10/14', studentId: '1001', fullName: 'Học Sinh Khối 10', rightMcq: 19, tfCorrectCounts: [1, 2, 3], durationSeconds: 240, violations: 0, timestampIso: '2026-12-06T11:02:00.000Z' });
    assert.strictEqual(r10_2.tfPoints, 0.85);
    assert.strictEqual(r10_2.score, 7.23);

    await submitAttempt({ grade: 10, studentClass: '10/14', studentId: '1001', fullName: 'Học Sinh Khối 10', rightMcq: 19, tfCorrectCounts: [4, 4, 4], durationSeconds: 290, violations: 0, timestampIso: '2026-12-06T11:03:00.000Z' });
    await submitAttempt({ grade: 10, studentClass: '10/14', studentId: '1001', fullName: 'Học Sinh Khối 10', rightMcq: 15, tfCorrectCounts: [4, 4, 2], durationSeconds: 210, violations: 2, timestampIso: '2026-12-06T11:04:00.000Z' });
    await submitAttempt({ grade: 10, studentClass: '10/14', studentId: '1001', fullName: 'Học Sinh Khối 10', rightMcq: 19, tfCorrectCounts: [4, 4, 4], durationSeconds: 180, violations: 4, timestampIso: '2026-12-06T11:05:00.000Z' });
  } finally {
    global.window = prevWindow;
  }

  // Xác nhận cả 20 lượt đã vào Firestore practice_results hợp lệ với firestore.rules
  assert.strictEqual(firestorePracticeResults.size, 20, 'Phải có đúng 20 lượt trong hàng chờ practice_results');
  for (const [, row] of firestorePracticeResults) {
    assertMatchesFirestorePracticeRules(row, currentStudentUid);
  }
  // Đặc biệt kiểm tra HS1001 lượt 1 giữ mcqPoints === 0 (không bị fallback thành 3.87)
  const hs1001Attempt1 = Array.from(firestorePracticeResults.values()).find(r => r.studentId === '1001' && r.tfPoints === 3 && r.correctCount === 0);
  assert.ok(hs1001Attempt1, 'Phải tìm thấy lượt 0/19 TN + 3/3 Đ/S của HS1001');
  assert.strictEqual(hs1001Attempt1.mcqPoints, 0);

  // Admin chạy processPracticeQueue đẩy cả 20 lượt lên Google Sheets 7 tab
  const queueRows = Array.from(firestorePracticeResults.values());
  const pushedCount = await storage.processPracticeQueue(queueRows, (id) => firestorePracticeResults.delete(id));
  assert.strictEqual(pushedCount, 20, 'Admin phải đẩy đủ 20 lượt lên Google Sheets');
  assert.strictEqual(storage.getPracticeSyncStatus().syncedCount, 20);
  assert.strictEqual(storage.getPracticeSyncStatus().pendingCount, 0);

  // Chạy syncAllToGoogleDrive() 2 lần liên tiếp để kiểm tra chống trùng
  await storage.syncAllToGoogleDrive();
  await storage.syncAllToGoogleDrive();

  const onTapRows = sheetsEnv.readTable('On_Tap_De_Cuong');
  assert.strictEqual(onTapRows.length, 21, 'Phải giữ đúng 1 dòng GK1 cũ + 20 lượt CK1, không sinh dòng trùng khi sync_all lặp lại');
  // Kiểm tra tất cả 20 dòng CK1 đều có startedAt (cột L / index 11) không bị rỗng
  onTapRows.slice(1).forEach(r => {
    assert.ok(String(r[11]).includes('T'), `Phải có Thời Điểm Bắt Đầu ISO hợp lệ, thấy: ${r[11]}`);
  });

  // Kiểm tra Tong_Hop_On_Tap tách đúng GK1 ('midterm') và CK1 ('final')
  const tongHopRows = sheetsEnv.readTable('Tong_Hop_On_Tap');
  const gk1Summary = tongHopRows.find(r => String(r[0]) === '819999');
  assert.ok(gk1Summary, 'Dữ liệu GK1 cũ vẫn nằm ở Tong_Hop_On_Tap');
  assert.strictEqual(gk1Summary[4], 'midterm', 'Dữ liệu GK1 10 cột phải được nhận diện là midterm');

  // Kiểm tra bảng Quy_Doi_KTTX cho đủ 4 học sinh của 3 khối (và không có HS GK1 819999)
  const kttxRows = sheetsEnv.readTable('Quy_Doi_KTTX');
  assert.strictEqual(kttxRows.length, 4, 'Quy_Doi_KTTX chỉ chứa đúng 4 HS CK1 (801, 802, 901, 1001), loại HS GK1');
  const byId = Object.fromEntries(kttxRows.map(r => [String(r[0]), r]));

  // HS801: 5 nộp, 3 hợp lệ (loại 45s và 3 vi phạm), yêu cầu 4 -> TB (10+7.86+7.5)/4 = 6.3
  assert.strictEqual(byId['801'][4], 'KTTX 2');
  assert.strictEqual(byId['801'][6], 4);
  assert.strictEqual(byId['801'][7], 3);
  assert.strictEqual(byId['801'][8], 5);
  assert.strictEqual(byId['801'][10], 6.3);
  assert.strictEqual(byId['801'][11], 'Thiếu 1 lượt (3/4)');

  // HS802: có 1 điểm trừ trên lớp -> yêu cầu 5, hợp lệ 5 -> TB (10+9.29+8.57+7.86+7.14)/5 = 8.6
  assert.strictEqual(byId['802'][4], 'KTTX 2');
  assert.strictEqual(byId['802'][5], 1);
  assert.strictEqual(byId['802'][6], 5);
  assert.strictEqual(byId['802'][7], 5);
  assert.strictEqual(byId['802'][10], 8.6);
  assert.strictEqual(byId['802'][11], 'Đủ lượt (5/5)');

  // HS901: 5 nộp, 4 hợp lệ (loại 30s) -> TB (10+9.29+8.93+7.14)/4 = 8.8
  assert.strictEqual(byId['901'][4], 'KTTX 2');
  assert.strictEqual(byId['901'][6], 4);
  assert.strictEqual(byId['901'][7], 4);
  assert.strictEqual(byId['901'][8], 5);
  assert.strictEqual(byId['901'][10], 8.8);
  assert.strictEqual(byId['901'][11], 'Đủ lượt (4/4)');

  // HS1001: 5 nộp, 4 hợp lệ (loại 4 vi phạm) -> TB (10+7.74+7.23+3.87)/4 = 7.2
  assert.strictEqual(byId['1001'][4], 'KTTX 3');
  assert.strictEqual(byId['1001'][6], 4);
  assert.strictEqual(byId['1001'][7], 4);
  assert.strictEqual(byId['1001'][8], 5);
  assert.strictEqual(byId['1001'][10], 7.2);
  assert.strictEqual(byId['1001'][11], 'Đủ lượt (4/4)');

  // Mô phỏng GV nhập tay +1 điểm trừ ở cột F cho HS1001 rồi chạy tinhLaiQuyDoiKTTX()
  const kttxSheet = sheetsEnv.sheets.get('Quy_Doi_KTTX');
  const idx1001 = kttxRows.findIndex(r => String(r[0]) === '1001');
  kttxSheet.getRange(2 + idx1001, 6, 1, 1).setValues([[1]]);
  sheetsEnv.ctx.tinhLaiQuyDoiKTTX();
  const afterRecalc = Object.fromEntries(sheetsEnv.readTable('Quy_Doi_KTTX').map(r => [String(r[0]), r]));
  assert.strictEqual(afterRecalc['1001'][5], 1);
  assert.strictEqual(afterRecalc['1001'][6], 5);
  assert.strictEqual(afterRecalc['1001'][7], 4);
  assert.strictEqual(afterRecalc['1001'][10], 5.8);
  assert.strictEqual(afterRecalc['1001'][11], 'Thiếu 1 lượt (4/5)');

  // Hồi quy: dòng nộp ngày >= 2026-12-05 dù bị gắn nhầm tag "midterm | Hiện đáp án ngay" vẫn phải được tính vào CK1
  const onTapSheet = sheetsEnv.sheets.get('On_Tap_De_Cuong');
  onTapSheet.getRange(onTapSheet.getLastRow() + 1, 1, 1, 16).setValues([[
    '2026-12-06T09:30:00.000Z',
    '803',
    'Học Sinh Test Tag Nhầm',
    8,
    '8/20',
    1,
    8.5,
    24,
    0,
    '3 phút 00 giây',
    'prac-803-1',
    '2026-12-06T09:27:00.000Z',
    180,
    0,
    8.5,
    'midterm | Hiện đáp án ngay'
  ]]);
  sheetsEnv.ctx.tinhLaiQuyDoiKTTX();
  const afterMisTag = Object.fromEntries(sheetsEnv.readTable('Quy_Doi_KTTX').map(r => [String(r[0]), r]));
  assert.ok(afterMisTag['803'], 'Dòng ngày 2026-12-06 bị gắn nhầm midterm vẫn phải xuất hiện ở Quy_Doi_KTTX');
  assert.strictEqual(afterMisTag['803'][4], 'KTTX 2');
  assert.strictEqual(afterMisTag['803'][7], 1);
  assert.strictEqual(afterMisTag['803'][10], 2.1);
  assert.strictEqual(afterMisTag['803'][11], 'Thiếu 3 lượt (1/4)');
});
