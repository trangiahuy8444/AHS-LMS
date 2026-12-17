const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function makeSnapshot(docs) {
  const wrapped = docs.map((d) => ({
    id: d.id,
    data: () => ({ ...d })
  }));
  return {
    empty: wrapped.length === 0,
    forEach: (cb) => wrapped.forEach(cb),
    docChanges: () => wrapped.map((doc) => ({ type: 'added', doc }))
  };
}

function createHarness({ docsByClass = {}, failFirstForClass = null } = {}) {
  const store = new Map();
  store.set('ahs_admin_last_print_class_v1', '10/16');
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };

  const queryCalls = [];
  let tailListenerCb = null;
  let failedOnce = false;
  const processedBatches = [];
  const syncEvents = [];

  const mockPracticeCol = {
    where: (field, op, value) => ({
      get: async () => {
        queryCalls.push({ type: 'get', field, op, value });
        if (failFirstForClass && value === failFirstForClass && !failedOnce) {
          failedOnce = true;
          throw new Error('SSL EOF transient error');
        }
        return makeSnapshot(docsByClass[value] || []);
      },
      onSnapshot: (cb) => {
        queryCalls.push({ type: 'onSnapshot', field, op, value });
        tailListenerCb = cb;
        return () => {};
      }
    }),
    doc: () => ({
      delete: async () => {}
    })
  };

  const makeEmptyCol = () => ({
    onSnapshot: () => () => {},
    doc: () => ({
      onSnapshot: () => () => {},
      get: async () => ({ exists: false, data: () => ({}) }),
      set: async () => {}
    })
  });

  const db = {
    collection: (name) => (name === 'practice_results' ? mockPracticeCol : makeEmptyCol())
  };

  let authChangeCb = null;
  const auth = {
    currentUser: { uid: 'teacher-uid', isAnonymous: false, emailVerified: true, email: 'trangiahuy8444@gmail.com' },
    onAuthStateChanged: (cb) => {
      authChangeCb = cb;
      cb(auth.currentUser);
      return () => {};
    }
  };

  const windowObj = {
    location: { hostname: 'trangiahuy8444.github.io', pathname: '/AHS-LMS/admin/', protocol: 'https:' },
    addEventListener: () => {},
    dispatchEvent: (ev) => {
      if (ev && ev.type === 'asian-school-cloud-sync') syncEvents.push(ev.detail);
    },
    AsianSchoolStorage: {
      getSubmissions: () => [],
      getLiveSessions: () => [],
      getProctorCommandsRaw: () => [],
      getConfig: () => ({}),
      onSubmissionsChange: () => () => {},
      autoGradeExamSubmissions: () => {},
      safeSetLocal: (k, v) => localStorage.setItem(k, v),
      notify: () => {},
      processPracticeQueue: async (rows) => {
        processedBatches.push(rows);
        return rows.length;
      }
    }
  };

  const ctx = {
    window: windowObj,
    self: windowObj,
    document: {
      readyState: 'complete',
      addEventListener: () => {}
    },
    localStorage,
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    firebase: {
      apps: [{}],
      app: () => ({}),
      firestore: () => db,
      auth: () => auth
    },
    console: { log: () => {}, warn: () => {}, error: () => {} },
    setTimeout,
    clearTimeout,
    Promise,
    Date,
    Math,
    Map,
    Set,
    Array,
    JSON,
    String,
    Number,
    Boolean,
    Object
  };

  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/core/firebase-config.js'), 'utf8'), ctx);

  return {
    window: windowObj,
    localStorage,
    queryCalls,
    processedBatches,
    syncEvents,
    triggerTailSnapshot: (docs) => tailListenerCb && tailListenerCb(makeSnapshot(docs)),
    authChangeCb
  };
}

test('loadPracticeClass ưu tiên tải lớp đang chọn trước, loại bỏ practiceSet nặng và gắn realtime tail listener', async () => {
  const h = createHarness({
    docsByClass: {
      '10/16': [
        {
          id: 'p_1016_1',
          studentId: '14170038',
          fullName: 'Hoàng Long',
          studentClass: '10/16',
          grade: 10,
          score: 9.5,
          submittedAt: '2026-12-16T10:00:00.000Z',
          practiceSet: { mcqQuestions: [{ id: 1, question: 'Big payload' }], tfQuestions: [], essayQuestions: [] }
        }
      ],
      '9/22': [
        {
          id: 'p_922_1',
          studentId: '14180232',
          fullName: 'Lê Hải Hoàng',
          studentClass: '9/22',
          grade: 9,
          score: 6.79,
          submittedAt: '2026-12-16T14:36:00.000Z'
        }
      ]
    },
    failFirstForClass: '8/19'
  });

  // Đợi tick setTimeout(..., 0) khởi chạy attachTeacherListeners & background queue
  await new Promise((r) => setTimeout(r, 150));

  const onSnapCall = h.queryCalls.find((c) => c.type === 'onSnapshot');
  assert.ok(onSnapCall, 'Phải gắn realtime tail listener cho submittedAt >= 60 phút gần nhất');
  assert.strictEqual(onSnapCall.field, 'submittedAt');
  assert.strictEqual(onSnapCall.op, '>=');

  const getCalls = h.queryCalls.filter((c) => c.type === 'get');
  assert.ok(getCalls.length >= 1);
  assert.strictEqual(getCalls[0].value, '10/16', 'Phải ưu tiên tải lớp 10/16 lưu trong localStorage đầu tiên');

  // Gọi trực tiếp loadPracticeClass('9/22') -> tải được ngay & lược bỏ practiceSet nặng
  const res922 = await h.window.AsianSchoolCloud.loadPracticeClass('9/22');
  assert.strictEqual(res922.loaded, true);

  // Chờ nền hoàn tất hết 15 lớp (8/19 có lỗi tạm thời lần 1 phải tự retry thành công)
  for (let i = 0; i < 40; i++) {
    if (h.window.AsianSchoolCloudSyncStatus?.practiceLoaded) break;
    await new Promise((r) => setTimeout(r, 80));
  }

  const finalStatus = h.window.AsianSchoolCloudSyncStatus;
  assert.strictEqual(finalStatus.practiceLoaded, true, 'Tất cả 15 lớp phải tải xong sau khi retry lỗi thoáng qua');
  assert.strictEqual(finalStatus.practiceLoading, false);
  assert.strictEqual(finalStatus.practiceLoadedClasses.length, 15);
  assert.ok(finalStatus.practiceLoadedClasses.includes('8/19'));

  const ingested1016 = h.processedBatches.flat().find((d) => d.id === 'p_1016_1');
  assert.ok(ingested1016, 'Dữ liệu lớp 10/16 phải được đưa vào storage');
  assert.strictEqual('practiceSet' in ingested1016, false, 'Phải lược bỏ practiceSet khỏi RAM');
  assert.strictEqual(ingested1016._hasCloudPracticeSet, true);

  // Gọi lại loadPracticeClass('10/16') sau khi đã tải xong -> trả về cached không query dư thừa
  const beforeGets = h.queryCalls.filter((c) => c.type === 'get').length;
  const cachedRes = await h.window.AsianSchoolCloud.loadPracticeClass('10/16');
  const afterGets = h.queryCalls.filter((c) => c.type === 'get').length;
  assert.strictEqual(cachedRes.loaded, true);
  assert.strictEqual(cachedRes.cached, true);
  assert.strictEqual(afterGets, beforeGets);

  // Realtime tail listener nhận thêm lượt mới nộp
  h.triggerTailSnapshot([
    {
      id: 'p_live_new',
      studentId: '14180232',
      fullName: 'Lê Hải Hoàng',
      studentClass: '9/22',
      grade: 9,
      score: 9.0,
      submittedAt: new Date().toISOString()
    }
  ]);
  const liveRow = h.processedBatches.flat().find((d) => d.id === 'p_live_new');
  assert.ok(liveRow, 'Realtime tail listener phải nhận ngay lượt ôn tập mới nộp');
});
