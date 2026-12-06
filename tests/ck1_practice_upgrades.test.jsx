// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { StudentContext } from '../src/student/StudentContext.js';
import { AdminContext } from '../src/admin/AdminContext.js';
import McqQuestion from '../src/student/questions/McqQuestion.jsx';
import TrueFalseQuestion from '../src/student/questions/TrueFalseQuestion.jsx';
import ExamScreen from '../src/student/screens/ExamScreen.jsx';
import LockScreen from '../src/student/components/LockScreen.jsx';
import ExamTimingCard from '../src/admin/config/ExamTimingCard.jsx';
import EntryScreen from '../src/student/screens/EntryScreen.jsx';
import StudentHeader from '../src/student/components/StudentHeader.jsx';
import { StudentLanguageProvider } from '../src/student/StudentLanguage.jsx';

afterEach(() => {
  cleanup();
});

const SAMPLE_MCQ = {
  id: 1,
  num: 1,
  question: 'Phép toán lấy phần nguyên trong Python là gì?',
  options: ['/', '//', '%', '**'],
  correctAnswer: 1
};

const SAMPLE_TF = {
  id: 1,
  num: 1,
  context: 'Xét câu lệnh rẽ nhánh trong Python:',
  subQuestions: [
    { letter: 'a', text: 'Từ khóa if dùng để kiểm tra điều kiện.', correctAnswer: true },
    { letter: 'b', text: 'Khối lệnh con không cần thụt lề.', correctAnswer: false },
    { letter: 'c', text: 'Cuối dòng if cần dấu hai chấm (:).', correctAnswer: true },
    { letter: 'd', text: 'else có thể đứng một mình không cần if.', correctAnswer: false }
  ]
};

function McqHarness({ mode = 'practice', practiceInstantFeedback = true }) {
  const [practiceAnswers, setPracticeAnswers] = useState({ mcq: {}, tf: {}, essay: {} });
  const [examAnswers, setExamAnswers] = useState({ mcq: {}, tf: {}, essay: {} });
  const ctx = {
    mode,
    config: { practiceInstantFeedback },
    practiceAnswers,
    setPracticeAnswers,
    examAnswers,
    setExamAnswers
  };
  const currentItem = { type: mode === 'practice' ? 'mcq' : 'exam_mcq', data: SAMPLE_MCQ };
  return (
    <StudentContext.Provider value={ctx}>
      <McqQuestion currentItem={currentItem} />
    </StudentContext.Provider>
  );
}

function TfHarness({ mode = 'practice', practiceInstantFeedback = true }) {
  const [practiceAnswers, setPracticeAnswers] = useState({ mcq: {}, tf: {}, essay: {} });
  const [examAnswers, setExamAnswers] = useState({ mcq: {}, tf: {}, essay: {} });
  const ctx = {
    mode,
    config: { practiceInstantFeedback },
    practiceAnswers,
    setPracticeAnswers,
    examAnswers,
    setExamAnswers
  };
  const currentItem = { type: mode === 'practice' ? 'tf' : 'exam_tf', data: SAMPLE_TF };
  return (
    <StudentContext.Provider value={ctx}>
      <TrueFalseQuestion currentItem={currentItem} />
    </StudentContext.Provider>
  );
}

describe('Hiện đáp án ngay khi chọn trong Ôn tập (CK1)', () => {
  it('McqQuestion: hiện đáp án Đúng/Sai ngay khi practiceInstantFeedback bật và khóa lựa chọn câu đó', () => {
    render(<McqHarness mode="practice" practiceInstantFeedback={true} />);
    const buttons = screen.getAllByRole('button');
    // Chọn sai (A. /)
    fireEvent.click(buttons[0]);
    const status = screen.getByRole('status');
    expect(status.textContent).toContain('Chưa đúng');
    expect(status.textContent).toContain('Đáp án đúng là B');
    // Tất cả nút phải bị khóa trong lượt này
    buttons.forEach(btn => expect(btn.disabled).toBe(true));
    // Bấm lại vào C vẫn giữ nguyên phản hồi ban đầu
    fireEvent.click(buttons[2]);
    expect(screen.getByRole('status').textContent).toContain('Bạn chọn A');
  });

  it('McqQuestion: cho phép chọn đúng và hiện banner Chính xác', () => {
    render(<McqHarness mode="practice" practiceInstantFeedback={true} />);
    fireEvent.click(screen.getAllByRole('button')[1]);
    expect(screen.getByRole('status').textContent).toContain('Chính xác!');
    expect(screen.getByRole('status').textContent).toContain('B');
  });

  it('McqQuestion: khi Admin tắt practiceInstantFeedback thì không hiện đáp án và cho phép đổi lựa chọn', () => {
    render(<McqHarness mode="practice" practiceInstantFeedback={false} />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);
    expect(screen.queryByRole('status')).toBeNull();
    buttons.forEach(btn => expect(btn.disabled).toBe(false));
    fireEvent.click(buttons[1]);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('McqQuestion: tuyệt đối KHÔNG hiện đáp án ngay trong chế độ Thi chính thức', () => {
    render(<McqHarness mode="exam" practiceInstantFeedback={true} />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);
    expect(screen.queryByRole('status')).toBeNull();
    buttons.forEach(btn => expect(btn.disabled).toBe(false));
  });

  it('TrueFalseQuestion: hiện phản hồi theo từng ý a/b/c/d và chỉ khóa ý đã chọn', () => {
    render(<TfHarness mode="practice" practiceInstantFeedback={true} />);
    const dungButtons = screen.getAllByRole('button', { name: /ĐÚNG/i });
    const saiButtons = screen.getAllByRole('button', { name: /SAI/i });
    // Ý a chọn ĐÚNG -> đúng
    fireEvent.click(dungButtons[0]);
    expect(screen.getAllByRole('status')[0].textContent).toContain('Chính xác');
    expect(dungButtons[0].disabled).toBe(true);
    expect(saiButtons[0].disabled).toBe(true);
    // Ý b vẫn chưa khóa
    expect(dungButtons[1].disabled).toBe(false);
    expect(saiButtons[1].disabled).toBe(false);
    // Ý b chọn ĐÚNG -> sai (đáp án là SAI)
    fireEvent.click(dungButtons[1]);
    expect(screen.getAllByRole('status')[1].textContent).toContain('Đáp án đúng: SAI');
  });

  it('TrueFalseQuestion: không hiện đáp án khi ở chế độ Thi chính thức', () => {
    render(<TfHarness mode="exam" practiceInstantFeedback={true} />);
    fireEvent.click(screen.getAllByRole('button', { name: /ĐÚNG/i })[0]);
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('Ẩn nội dung đề khi bị khóa & Thông báo DevTools & Công tắc Admin', () => {
  it('ExamScreen trả về null (ẩn hoàn toàn câu hỏi khỏi DOM) khi isSessionLocked = true', () => {
    const ctx = {
      grade: 10,
      mode: 'practice',
      examState: 'in_progress',
      activeQuestionIdx: 0,
      setActiveQuestionIdx: () => {},
      practiceItems: [{ id: 'mcq-1', type: 'mcq', data: SAMPLE_MCQ, label: 'Câu 1', section: 'Phần I' }],
      examItems: [],
      config: {},
      practiceSet: {},
      isSessionLocked: true,
      isProctorUnlocked: false,
      lockReason: 'devtools_detected',
      handleStudentResumeFromLock: () => {},
      draftSaveFailed: false,
      setIsCalculatorOpen: () => {}
    };
    const { container } = render(
      <StudentContext.Provider value={ctx}>
        <ExamScreen />
        <LockScreen />
      </StudentContext.Provider>
    );
    expect(container.querySelector('.exam-workspace-grid')).toBeNull();
    expect(screen.getByText(/kiểm tra mã nguồn \(DevTools\)/i)).toBeTruthy();
  });

  it('ExamTimingCard hiển thị công tắc bật/tắt practiceInstantFeedback cho Admin', () => {
    let latestFeedback = true;
    function AdminHarness() {
      const [practiceInstantFeedback, setPracticeInstantFeedback] = useState(true);
      latestFeedback = practiceInstantFeedback;
      const adminCtx = {
        examPeriod: 'final', setExamPeriod: () => {},
        examDurationMinutes: 45, setExamDurationMinutes: () => {},
        practiceDurationMinutes: 0, setPracticeDurationMinutes: () => {},
        shuffleQuestions: true, setShuffleQuestions: () => {},
        shuffleOptions: true, setShuffleOptions: () => {},
        requireAllQuestionsAnswered: false, setRequireAllQuestionsAnswered: () => {},
        lockOnExamViolation: true, setLockOnExamViolation: () => {},
        lockOnPracticeViolation: true, setLockOnPracticeViolation: () => {},
        practiceInstantFeedback, setPracticeInstantFeedback,
        preventEarlySubmission: true, setPreventEarlySubmission: () => {},
        minExamMinutes: 15, setMinExamMinutes: () => {},
        reminderDurationSeconds: 5, setReminderDurationSeconds: () => {},
        handleSaveExamConfig: (e) => { if (e?.preventDefault) e.preventDefault(); }
      };
      return <AdminContext.Provider value={adminCtx}><ExamTimingCard /></AdminContext.Provider>;
    }
    render(<AdminHarness />);
    const toggle = screen.getByLabelText('Hiện đáp án ngay khi chọn (Ôn tập)');
    expect(toggle.checked).toBe(true);
    fireEvent.click(toggle);
    expect(latestFeedback).toBe(false);
  });
});

describe('Hiển thị đúng nhãn Cuối HK1 / Giữa HK1 theo cấu hình đợt thi', () => {
  const baseStudentCtx = (examPeriod) => ({
    grade: 8,
    mode: 'practice',
    examState: 'entry',
    fullName: '',
    studentClass: '8/19',
    studentId: '',
    classAccessMode: 'practice_only',
    examPasswordInput: '',
    showExamPassword: false,
    isContactingServer: false,
    config: { examPeriod, examDurationMinutes: 45 },
    setGrade: () => {},
    setMode: () => {},
    setFullName: () => {},
    setStudentClass: () => {},
    setStudentId: () => {},
    setExamPasswordInput: () => {},
    setShowExamPassword: () => {},
    showDialog: () => {},
    handleStart: () => {}
  });

  it('Hiển thị THI CUỐI HK1 và Cuối HK1 khi examPeriod là final', () => {
    render(
      <StudentLanguageProvider>
        <StudentContext.Provider value={baseStudentCtx('final')}>
          <StudentHeader />
          <EntryScreen />
        </StudentContext.Provider>
      </StudentLanguageProvider>
    );
    expect(screen.getByText('THI CUỐI HK1')).toBeTruthy();
    expect(screen.getByText(/Kiểm Tra Cuối HK1/i)).toBeTruthy();
  });

  it('Hiển thị THI GIỮA HK1 và Giữa HK1 khi examPeriod là midterm', () => {
    render(
      <StudentLanguageProvider>
        <StudentContext.Provider value={baseStudentCtx('midterm')}>
          <StudentHeader />
          <EntryScreen />
        </StudentContext.Provider>
      </StudentLanguageProvider>
    );
    expect(screen.getByText('THI GIỮA HK1')).toBeTruthy();
    expect(screen.getByText(/Kiểm Tra Giữa HK1/i)).toBeTruthy();
  });
});
