// Gói ExamMatrix giữ mã riêng để các bài đã nộp vẫn gắn với đúng đề và barem.
export async function uploadExamMatrixPackage(db, pkg, teacherEmail, api, archive) {
  const { grade, variants } = api.importExamMatrix(pkg);
  const bank = db.collection('exam_bank');
  const publicBank = db.collection('exam_public');
  const existing = await bank.where('grade', '==', grade).get({ source:'server' });
  const occupied = new Set(existing.docs.map(doc => doc.id));
  if (existing.docs.some(doc => doc.data().exam?.sourceExamId === variants[0].sourceExamId)) {
    throw new Error('Hồ sơ ExamMatrix này đã có trong kho. Hãy dùng các mã đã tải hoặc tạo một hồ sơ ExamMatrix mới.');
  }

  const uploadedAt = new Date().toISOString();
  return db.runTransaction(async tx => {
    const packages = [];
    const registryRef = bank.doc(`g${grade}_bridge_registry`);
    const registry = await tx.get(registryRef);
    const assigned = registry.exists ? registry.data().packages || [] : [];
    if (assigned.includes(variants[0].sourceExamId)) {
      throw new Error('Hồ sơ ExamMatrix này đã có trong kho. Hãy dùng các mã đã tải trước đó.');
    }
    for (let n = 200; n <= 999 && packages.length < variants.length; n++) {
      const code = String(n);
      const id = `g${grade}_${code}`;
      if (occupied.has(id)) continue;
      const privateRef = bank.doc(id);
      const publicRef = publicBank.doc(id);
      const privateDoc = await tx.get(privateRef);
      const publicDoc = await tx.get(publicRef);
      if (!privateDoc.exists && !publicDoc.exists) packages.push({ code, privateRef, publicRef });
    }
    if (packages.length !== variants.length) throw new Error('Kho đề không còn đủ mã LMS trống cho gói này.');
    const output = variants.map((variant, i) => {
      const { code, privateRef, publicRef } = packages[i];
      const exam = { ...variant, code };
      tx.set(privateRef, { grade, code, active:false, exam, uploadedAt, uploadedBy:teacherEmail });
      archive?.addArchiveWrite(tx, 'exam_bank', privateRef.id, { grade });
      tx.set(publicRef, { grade, code, active:false, exam:api.stripAnswers(exam) });
      return { code, originalCode:variant.sourceOriginalCode };
    });
    tx.set(registryRef, { examMatrixRegistry:true, packages:[...assigned, variants[0].sourceExamId] });
    return output;
  });
}

// Kho mã đề chính thức và lượt thi theo mã LMS
// s: state của Cổng Quản Trị (xem hooks/useAdminController.js)
export function createExamBankActions(s) {
  const { teacherEmail, config, setConfig, setExamBankStatus, maxExamAttempts, setMaxExamAttempts,
    attemptGrade, attemptClass, attemptLms, setAttemptStatus } = s;

  // Tải mã đề chính thức (JSON kèm đáp án) lên exam_bank. Học sinh không đọc được collection này.
  const handleUploadExamBank = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (config.examBankLocked) {
      setExamBankStatus('🔒 Kho đề đang khóa. Mở khóa trước khi tải mã đề mới.');
      return;
    }
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Tệp nạp kho đề vượt 5 MB.');
      const pkg = JSON.parse(await file.text());
      const api = window.AsianSchoolExamPackage;
      const db = window.firebaseDb;
      if (pkg.format === 'exammatrix-ahs-exam') {
        const mapping = await uploadExamMatrixPackage(db, pkg, teacherEmail, api, window.AsianSchoolDriveArchive);
        const labels = mapping.map(row => `${row.originalCode} → ${row.code}`).join(', ');
        window.AsianSchoolStorage.logAudit('Tải gói ExamMatrix', `Khối ${pkg.grade}: ${labels}`);
        setExamBankStatus(`Đã nhập gói ExamMatrix Khối ${pkg.grade}. Mã gốc → mã LMS: ${labels}. Các mã đang tắt. Bật mã, gán gói cho lớp rồi mở ca trong Bảng điều phối.`);
        return;
      }
      const grade = Number(pkg.grade);
      const exams = pkg.officialExams || {};
      if (![8, 9, 10].includes(grade)) throw new Error('Tệp phải có "grade" là 8, 9 hoặc 10.');
      const codes = Object.keys(exams);
      if (!codes.length) throw new Error('Tệp không có "officialExams".');
      const problems = [];
      codes.forEach(code => {
        if (!/^\d{3}$/.test(code) || String(exams[code]?.code) !== code || exams[code].bridgeExam) {
          problems.push(`Mã ${code}: mã đề và khóa JSON phải là cùng ba chữ số.`);
          return;
        }
        api.validateExam(exams[code]).forEach(msg => problems.push(`Mã ${code}: ${msg}`));
      });
      if (problems.length) throw new Error(problems.slice(0, 6).join('\n'));
      await db.runTransaction(async tx => {
        const refs = codes.map(code => ({
          code,
          privateRef:db.collection('exam_bank').doc(`g${grade}_${code}`),
          publicRef:db.collection('exam_public').doc(`g${grade}_${code}`)
        }));
        const snapshots = await Promise.all(refs.map(ref => tx.get(ref.privateRef)));
        if (snapshots.some(snap => snap.exists && snap.data().exam?.bridgeExam)) {
          throw new Error('Một mã đề trong tệp đang dành riêng cho một hồ sơ ExamMatrix.');
        }
        refs.forEach(({ code, privateRef, publicRef }) => {
          tx.set(privateRef, { grade, code, active:true, exam:exams[code], uploadedAt:new Date().toISOString(), uploadedBy:teacherEmail });
          window.AsianSchoolDriveArchive?.addArchiveWrite(tx, 'exam_bank', privateRef.id, { grade });
          tx.set(publicRef, { grade, code, active:true, exam:api.stripAnswers(exams[code]) });
        });
      });
      window.AsianSchoolStorage.logAudit('Tải mã đề lên exam_bank', `Khối ${grade}: ${codes.join(', ')}`);
      setExamBankStatus(`✅ Đã tải ${codes.length} mã đề Khối ${grade}: ${codes.join(', ')}`);
    } catch (err) {
      setExamBankStatus('❌ ' + err.message);
    }
  };

  // Lượt thi chính thức theo mã LMS (exam_attempts/g<khối>_<LỚP>_<MÃ LMS> hoặc g<khối>_<MÃ LMS>)
  const findAttemptDocRef = async () => {
    const key = window.AsianSchoolNormalize ? window.AsianSchoolNormalize.normalizeLmsCode(attemptLms)
      : String(attemptLms || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!key) return null;
    const col = window.firebaseDb?.collection('exam_attempts');
    if (!col) return null;
    const classKey = attemptClass ? String(attemptClass).trim().replace(/[^a-zA-Z0-9]/g, '_') : '';
    if (classKey) {
      const scoped = col.doc(`g${attemptGrade}_${classKey}_${key}`);
      try {
        const s = await scoped.get();
        if (s?.exists) return { ref: scoped, snap: s };
      } catch (e) { /* ignore */ }
    }
    const legacy = col.doc(`g${attemptGrade}_${key}`);
    try {
      const ls = await legacy.get();
      if (ls?.exists && (!attemptClass || ls.data().studentClass === attemptClass)) {
        return { ref: legacy, snap: ls };
      }
    } catch (e) { /* ignore */ }
    if (!classKey && typeof col.where === 'function') {
      try {
        const q = await col.where('grade', '==', Number(attemptGrade)).where('studentId', '==', key).get();
        if (q && !q.empty) {
          const doc = q.docs[0];
          return { ref: doc.ref, snap: doc, allDocs: q.docs };
        }
      } catch (e) { /* ignore */ }
    }
    const defRef = classKey ? col.doc(`g${attemptGrade}_${classKey}_${key}`) : legacy;
    let defSnap = { exists: false };
    try { defSnap = await defRef.get(); } catch (e) { /* ignore */ }
    return { ref: defRef, snap: defSnap };
  };

  const attemptDocRef = () => {
    const key = window.AsianSchoolNormalize ? window.AsianSchoolNormalize.normalizeLmsCode(attemptLms)
      : String(attemptLms || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!key || !window.firebaseDb) return null;
    const classKey = attemptClass ? String(attemptClass).trim().replace(/[^a-zA-Z0-9]/g, '_') : '';
    return classKey
      ? window.firebaseDb.collection('exam_attempts').doc(`g${attemptGrade}_${classKey}_${key}`)
      : window.firebaseDb.collection('exam_attempts').doc(`g${attemptGrade}_${key}`);
  };

  const describeAttempt = (d) => {
    const allowed = Number.isInteger(d.allowedAttempts) ? d.allowedAttempts : (config.maxExamAttempts || 1);
    const state = d.submitted ? 'đã nộp' : 'đang làm dở';
    return `${d.fullName || ''} (${d.studentClass || ''}) - mã LMS ${d.studentId}: đã dùng ${d.attemptsUsed || 0}/${allowed} lượt; lượt gần nhất mã đề ${d.examCode || '?'}, ${state}${d.deviceChanges ? `, đổi thiết bị ${d.deviceChanges} lần` : ''}.`;
  };

  const handleLookupAttempt = async () => {
    const key = window.AsianSchoolNormalize ? window.AsianSchoolNormalize.normalizeLmsCode(attemptLms)
      : String(attemptLms || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!key) return setAttemptStatus('Nhập mã LMS.');
    const found = await findAttemptDocRef();
    if (found?.allDocs && found.allDocs.length > 1) {
      const descriptions = found.allDocs.map(d => describeAttempt(d.data())).join('\n• ');
      return setAttemptStatus(`Tìm thấy ${found.allDocs.length} lượt thi của mã LMS ${key} ở các lớp khác nhau:\n• ${descriptions}`);
    }
    if (!found?.snap?.exists) {
      return setAttemptStatus('Mã LMS này chưa vào phòng thi lần nào.');
    }
    setAttemptStatus(describeAttempt(found.snap.data()));
  };

  const handleGrantAttempt = async () => {
    const key = window.AsianSchoolNormalize ? window.AsianSchoolNormalize.normalizeLmsCode(attemptLms)
      : String(attemptLms || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!key) return setAttemptStatus('Nhập mã LMS.');
    const found = await findAttemptDocRef();
    const ref = found?.ref || attemptDocRef();
    if (!ref) return setAttemptStatus('Nhập mã LMS.');
    try {
      const updated = await window.firebaseDb.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) throw new Error('Mã LMS này chưa vào phòng thi lần nào, chưa cần cấp thêm lượt.');
        const d = snap.data();
        const allowed = Number.isInteger(d.allowedAttempts) ? d.allowedAttempts : (config.maxExamAttempts || 1);
        if (d.submitted !== true) throw new Error('Học sinh đang làm dở lượt hiện tại; chờ nộp bài rồi mới cấp thêm lượt.');
        tx.update(ref, { allowedAttempts: Math.max(allowed, d.attemptsUsed || 0) + 1 });
        window.AsianSchoolDriveArchive?.addArchiveWrite(tx, 'exam_attempts', ref.id, d);
        return { ...d, allowedAttempts: Math.max(allowed, d.attemptsUsed || 0) + 1 };
      });
      window.AsianSchoolStorage.logAudit('Cấp thêm lượt thi', `Khối ${attemptGrade} - ${updated.studentClass ? `Lớp ${updated.studentClass} - ` : ''}Mã LMS ${updated.studentId}: ${updated.allowedAttempts} lượt`);
      setAttemptStatus('✅ Đã cấp thêm 1 lượt. ' + describeAttempt(updated));
    } catch (err) {
      setAttemptStatus('❌ ' + err.message);
    }
  };

  const handleResetAttempt = async () => {
    const key = window.AsianSchoolNormalize ? window.AsianSchoolNormalize.normalizeLmsCode(attemptLms)
      : String(attemptLms || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!key) return setAttemptStatus('Nhập mã LMS cần reset lượt thi.');
    try {
      const db = window.firebaseDb;
      const col = db?.collection('exam_attempts');
      if (!col) throw new Error('Chưa kết nối máy chủ.');
      const refs = new Map();
      const addExisting = (ref, snapshot, fallbackId) => {
        if (!snapshot.exists) return;
        const data = snapshot.data();
        if (attemptClass && data.studentClass !== attemptClass) return;
        if (data.grade !== undefined && Number(data.grade) !== Number(attemptGrade)) return;
        if (data.studentId !== key) return;
        refs.set(ref.path || ref.id || fallbackId, ref);
      };
      const classKey = attemptClass ? String(attemptClass).trim().replace(/[^a-zA-Z0-9]/g, '_') : '';
      const ids = [...new Set([...(classKey ? [`g${attemptGrade}_${classKey}_${key}`] : []), `g${attemptGrade}_${key}`])];
      // Không xóa ID giả định: rules lưu Drive có thể từ chối tài liệu không tồn tại.
      for (const id of ids) {
        const ref = col.doc(id);
        addExisting(ref, await ref.get({ source: 'server' }), id);
      }
      if (!attemptClass && typeof col.where === 'function') {
        const snapshots = await col.where('grade', '==', Number(attemptGrade)).where('studentId', '==', key).get();
        for (const snapshot of snapshots.docs || []) addExisting(snapshot.ref, snapshot, snapshot.id);
      }
      if (!refs.size) throw new Error('Không tìm thấy lượt thi phù hợp để reset.');
      const batch = db.batch();
      for (const ref of refs.values()) batch.delete(ref);
      await batch.commit();
      window.AsianSchoolStorage.logAudit('Reset lượt thi', `Khối ${attemptGrade} - ${attemptClass ? `Lớp ${attemptClass} - ` : ''}Mã LMS ${key}`);
      setAttemptStatus(`✅ Đã reset lượt thi cho Mã LMS ${key} thành công! Học sinh có thể đăng nhập vào làm bài thi mới từ đầu.`);
    } catch (err) {
      setAttemptStatus('❌ Lỗi khi reset lượt thi: ' + err.message);
    }
  };

  const handleSaveMaxAttempts = () => {
    const n = Math.max(1, Math.min(10, parseInt(maxExamAttempts, 10) || 1));
    setMaxExamAttempts(n);
    setConfig(window.AsianSchoolStorage.saveConfig({ maxExamAttempts: n }));
    window.AsianSchoolStorage.logAudit('Đổi số lượt thi tối đa', `${n} lượt/mã LMS`);
    setAttemptStatus(`✅ Mỗi mã LMS được làm bài thi chính thức tối đa ${n} lượt.`);
  };

  const handleToggleExamBankLock = () => {
    const locked = !config.examBankLocked;
    setConfig(window.AsianSchoolStorage.saveConfig({ examBankLocked: locked }));
    window.AsianSchoolStorage.logAudit(locked ? 'Khóa kho đề' : 'Mở khóa kho đề', locked ? 'Giữ nguyên nội dung mã đề' : 'Cho phép tải mã đề mới');
    setExamBankStatus(locked ? '🔒 Đã khóa kho đề: không thể tải đè, sửa hay xóa mã đề.' : '🔓 Đã mở khóa kho đề.');
  };

  const handleToggleExamCode = async (grade, code, active) => {
    const batch = window.firebaseDb.batch();
    batch.set(window.firebaseDb.collection('exam_bank').doc(`g${grade}_${code}`), { active }, { merge: true });
    batch.set(window.firebaseDb.collection('exam_public').doc(`g${grade}_${code}`), { active }, { merge: true });
    window.AsianSchoolDriveArchive?.addArchiveWrite(batch, 'exam_bank', `g${grade}_${code}`, { grade });
    await batch.commit();
    window.AsianSchoolStorage.logAudit(active ? 'Bật mã đề' : 'Tắt mã đề', `Khối ${grade} - Mã ${code}`);
  };

  return { handleUploadExamBank, attemptDocRef, describeAttempt, handleLookupAttempt, handleGrantAttempt, handleResetAttempt, handleSaveMaxAttempts, handleToggleExamBankLock, handleToggleExamCode };
}
