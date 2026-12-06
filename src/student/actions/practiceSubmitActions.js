import { clearPracticeDraft } from './practiceDraft.js';
import { clearPracticeLock } from './startActions.js';

// Nộp bài ôn tập đề cương: tự chấm và lưu bảng điểm ôn tập
// s: state và hàm của cổng học sinh (xem hooks/useStudentController.js)
export function createPracticeSubmitActions(s) {
  const { grade, mode, setExamState, fullName, studentClass, studentId, sessionId,
    setShowSubmitModal, practiceAnswers, totalViolations, setScoreResult, showDialog, examStartTime,
    config, practiceQuestions, practiceTfQuestions, practiceEssayQuestions } = s;

  // Nộp bài ôn tập
  // isForced: giám thị thu bài hoặc hết giờ thì nộp luôn, bỏ qua yêu cầu làm hết câu
  const handleSubmitPractice = (isForced = false) => {
    setShowSubmitModal(false);
    if (s.practiceSet?.targeted) {
      const api = window.AsianSchoolPracticePackage;
      const objectiveItems = api.practiceItems(s.practiceSet, practiceAnswers).filter(q => q.type !== 'essay');
      const missing = objectiveItems.filter(q => !q.isAnswered).length;
      if (!isForced && config.requireAllQuestionsAnswered && missing) {
        showDialog('Chưa làm đủ câu khách quan', `Em còn ${missing} câu cần hoàn thành.`, 'warning');
        return;
      }
      setScoreResult(api.gradePractice(s.practiceSet, practiceAnswers));
      setExamState('submitted');
      return;
    }
    if (!isForced && config.requireAllQuestionsAnswered) {
      const missing = [];
      practiceQuestions.forEach((q, idx) => {
        if (practiceAnswers.mcq[q.id] === undefined) {
          missing.push(`Câu ${idx + 1} (Trắc nghiệm)`);
        }
      });
      if (grade === 10) {
        practiceTfQuestions.forEach((tf, idx) => {
          const userSub = practiceAnswers.tf[tf.num] || {};
          const unans = (tf.subQuestions || []).filter(sub => userSub[sub.letter] === undefined);
          if (unans.length > 0) {
            missing.push(`Câu ${idx + 1} Đ/S (ý ${unans.map(s => s.letter).join(', ')})`);
          }
        });
      }
      // Ôn tập: 3 câu tự luận để tự luyện, không tính điểm nên không bắt buộc làm

      if (missing.length > 0) {
        showDialog(
          'Chưa Hoàn Thành Tất Cả Câu Hỏi',
          `⚠️ Thầy Cô yêu cầu em phải làm hết 100% câu hỏi trước khi nộp bài!\n\nHiện em còn ${missing.length} phần chưa hoàn thành:\n• ${missing.slice(0, 8).join('\n• ')}${missing.length > 8 ? `\n... và còn ${missing.length - 8} câu nữa` : ''}\n\nEm vui lòng hoàn thành đầy đủ nhé!`,
          'warning'
        );
        return;
      }
    }


    let correctMcq = 0;
    practiceQuestions.forEach(q => {
      if (practiceAnswers.mcq[q.id] === q.correctAnswer) {
        correctMcq++;
      }
    });

    let correctTfSub = 0;
    let totalTfSub = 0;
    let tfPoints = 0;
    if (grade === 10) {
      practiceTfQuestions.forEach(tf => {
        const userSub = practiceAnswers.tf[tf.num] || {};
        let subCorrect = 0;
        tf.subQuestions.forEach(sub => {
          totalTfSub++;
          if (userSub[sub.letter] === sub.correctAnswer) {
            correctTfSub++;
            subCorrect++;
          }
        });
        // Điểm Đúng/Sai theo chuẩn Bộ GD: 1 ý = 0.1đ, 2 ý = 0.25đ, 3 ý = 0.5đ, 4 ý = 1.0đ
        if (subCorrect === 1) tfPoints += 0.1;
        else if (subCorrect === 2) tfPoints += 0.25;
        else if (subCorrect === 3) tfPoints += 0.5;
        else if (subCorrect === 4) tfPoints += 1.0;
      });
    }

    const totalMcq = practiceQuestions.length;
    let mcqPoints = Math.round(correctMcq * 0.25 * 100) / 100;
    tfPoints = Math.round(tfPoints * 100) / 100;

    // Ôn tập: tự luận không tính điểm (máy không chấm tự luận).
    // Quy đổi điểm phần trắc nghiệm/khách quan sang THANG ĐIỂM 10 để phục vụ lấy cột KTTX:
    // - Khối 8, 9: điểm gốc = correctMcq * 0.25 / (totalMcq * 0.25) -> quy đổi * 10
    // - Khối 10: điểm gốc = (mcqPoints + tfPoints) / (totalMcq * 0.25 + tfCount * 1.0) -> quy đổi * 10
    const rawObjectiveMax = grade === 10
      ? (totalMcq * 0.25 + practiceTfQuestions.length * 1.0)
      : (totalMcq * 0.25);
    const rawObjectiveScore = grade === 10 ? (mcqPoints + tfPoints) : mcqPoints;
    const maxScore = 10;
    const finalScore = rawObjectiveMax > 0
      ? Math.round((rawObjectiveScore / rawObjectiveMax) * 10 * 100) / 100
      : 0;

    const durationSec = Number.isFinite(s.elapsedSeconds) ? Math.max(0, Math.floor(s.elapsedSeconds)) : (examStartTime ? Math.max(0, Math.round((Date.now() - examStartTime) / 1000)) : 0);
    const mins = Math.floor(durationSec / 60);
    const secs = durationSec % 60;
    const durationFormatted = `${mins} phút ${secs < 10 ? '0' : ''}${secs} giây`;

    const result = {
      mode: 'practice',
      correctCount: correctMcq,
      totalQuestions: totalMcq,
      correctTfSub,
      totalTfSub,
      tfPoints,
      mcqPoints,
      score: finalScore,
      maxScore,
      essayAnswered: Object.keys(practiceAnswers.essay).length,
      violations: totalViolations,
      durationSeconds: durationSec,
      durationFormatted,
      submittedAt: new Date().toISOString()
    };

    const startedAtMs = examStartTime instanceof Date ? examStartTime.getTime() : Number(examStartTime);

    // Lưu vào phiên tạm theo Mã LMS (không lưu vĩnh viễn vào CSDL)
    let savedPracticeDoc;
    try {
      savedPracticeDoc = window.AsianSchoolStorage.saveSubmission({
      sessionId,
      fullName,
      studentClass,
      studentId,
      grade,
      mode: 'practice',
      score: finalScore,
      finalScore,
      mcqPoints,
      tfPoints,
      maxScore,
      correctCount: correctMcq,
      totalQuestions: totalMcq,
      violations: totalViolations,
      durationSeconds: durationSec,
      durationFormatted,
      answers: JSON.parse(JSON.stringify(practiceAnswers)),
      practiceSet: JSON.parse(JSON.stringify({ mcqQuestions: practiceQuestions, tfQuestions: practiceTfQuestions, essayQuestions: practiceEssayQuestions })),
      ...(Number.isFinite(startedAtMs) && startedAtMs > 0 ? { startedAtMs } : {})
      });
    } catch (error) {
      showDialog('Chưa lưu được bài ôn tập', 'Giữ nguyên trang và bản nháp. Chưa xác nhận nộp bài vì không lưu được bản sao trên máy: ' + error.message, 'error');
      return;
    }

    // Phiên ôn tập kết thúc: lần ôn tập sau không bắt đầu trong trạng thái khóa
    clearPracticeLock();
    window.AsianSchoolAntiCheat.setSubmitting(true);
    window.AsianSchoolAntiCheat.stop();
    window.AsianSchoolAntiCheat.exitFullscreen();

    // Chỉ báo hoàn thành trên máy sau khi đã lưu nguyên bài. Cloud vẫn cần xác nhận riêng.
    if (typeof window.AsianSchoolStorage.flushPracticePending === 'function') {
      const checkCloud = async () => {
        let timeout;
        try {
          const status = await Promise.race([
            window.AsianSchoolStorage.flushPracticePending(),
            new Promise(resolve => { timeout = setTimeout(() => resolve({ success: false }), 8000); })
          ]);
          if (!status.success) showDialog('Bài đã lưu trên máy, chưa xác nhận máy chủ', 'Không đóng trang hoặc bấm làm lại. Bài làm đầy đủ đang được giữ trên máy và chờ gửi lại khi kết nối được. Báo giáo viên để sao lưu trước khi rời máy.', 'warning');
        } catch {
          showDialog('Bài đã lưu trên máy, chưa xác nhận máy chủ', 'Giữ nguyên trang và báo giáo viên để sao lưu bài làm trên máy.', 'warning');
        } finally { clearTimeout(timeout); }
      };
      checkCloud();
    }

    result.attemptNumber = savedPracticeDoc?.attemptNumber || 1;
    setScoreResult(result);
    clearPracticeDraft({grade,studentClass,studentId});
    if(s.setPracticeDraftSession)s.setPracticeDraftSession(null);
    setExamState('submitted');

    // Báo trạng thái hoàn thành phiên ôn tập lên bảng giám sát giáo viên
    window.AsianSchoolStorage.updateLiveSession({
      sessionId,
      fullName,
      studentClass,
      studentId,
      grade,
      mode: 'practice',
      examCode: 'DE_CUONG',
      violations: totalViolations,
      status: 'submitted',
      score: finalScore,
      maxScore,
      attemptNumber: result.attemptNumber
    });
  };

  return { handleSubmitPractice };
}
