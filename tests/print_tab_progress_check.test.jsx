// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { AdminContext } from '../src/admin/AdminContext.js';
import PrintTab from '../src/admin/tabs/PrintTab.jsx';
import { getStudentsByClass } from '../src/core/roster-data.js';
import {
  computeClassPracticeProgress,
  computeClassExamProgress,
  buildProgressReminderText
} from '../src/admin/classProgressCheck.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (typeof window !== 'undefined' && 'AsianSchoolCloud' in window) {
    delete window.AsianSchoolCloud;
  }
});

function makeValidPracticeAttempts(roster, countForAll = 4, overridesById = {}) {
  const attempts = [];
  roster.forEach((st) => {
    const n = overridesById[st.studentId] !== undefined ? overridesById[st.studentId] : countForAll;
    for (let i = 0; i < n; i++) {
      attempts.push({
        id: `prac_${st.studentId}_${i + 1}`,
        mode: 'practice',
        grade: 9,
        studentClass: '9/22',
        studentId: st.studentId,
        fullName: st.fullName,
        score: 9.0,
        finalScore: 9.0,
        correctCount: 25,
        totalQuestions: 28,
        durationSeconds: 200,
        violations: 0,
        submittedAt: `2026-12-16T0${i + 1}:00:00.000Z`
      });
    }
  });
  return attempts;
}

function ProgressHarness({
  initialClass = '9/22',
  initialType = 'practice',
  initialPeriod = 'final',
  practiceAttempts = [],
  submissions = [],
  cloudStatus = { connected: true, practiceLoaded: true, practiceLoading: false },
  initialConfig = { kttxDeductions: {} }
}) {
  const [printClass, setPrintClass] = useState(initialClass);
  const [printType, setPrintType] = useState(initialType);
  const [printPeriod, setPrintPeriod] = useState(initialPeriod);
  const [config, setConfig] = useState(initialConfig);
  const ctx = {
    submissions,
    printClass,
    setPrintClass,
    printType,
    setPrintType,
    printPeriod,
    setPrintPeriod,
    practiceSubs: [],
    practiceAttempts,
    cloudStatus,
    config,
    setConfig,
    handleClearPracticeClass: vi.fn(),
    handleClearAllPracticeByPeriod: vi.fn(),
    handleDeletePracticeSubmission: vi.fn(),
    handleAdminConfirmScore: vi.fn(),
    handleAdminConfirmBatchScores: vi.fn(),
    handleExportStudentHtml: vi.fn()
  };
  return (
    <AdminContext.Provider value={ctx}>
      <PrintTab />
    </AdminContext.Provider>
  );
}

describe('classProgressCheck pure helpers', () => {
  it('computeClassPracticeProgress phân loại chính xác đủ lượt, thiếu lượt (kể cả điểm trừ), chưa nộp và ngoài danh sách', () => {
    const roster = [
      { stt: 1, studentId: '9001', fullName: 'Nguyễn An' },
      { stt: 2, studentId: '9002', fullName: 'Trần Bình' },
      { stt: 3, studentId: '9003', fullName: 'Lê Chi' },
      { stt: 4, studentId: '9004', fullName: 'Phạm Dũng' }
    ];
    const subs = [
      { studentId: '9001', fullName: 'Nguyễn An', validCount: 4, requiredAttempts: 4, totalAttempts: 4, kttxScore: 9.2 },
      { studentId: '9002', fullName: 'Trần Bình', validCount: 2, requiredAttempts: 4, totalAttempts: 3, invalidFastCount: 1, kttxScore: 4.5 },
      { studentId: '9999', fullName: 'Khách Lạ', validCount: 4, requiredAttempts: 4, totalAttempts: 4, kttxScore: 8.0 }
    ];
    const res = computeClassPracticeProgress({
      className: '9/22',
      roster,
      uniquePracticeSubs: subs,
      activePeriod: 'final',
      kttxDeductions: { '9|9004': 2 }
    });

    expect(res.totalRoster).toBe(4);
    expect(res.completedCount).toBe(1);
    expect(res.incompleteCount).toBe(1);
    expect(res.notSubmittedCount).toBe(2);
    expect(res.pendingCount).toBe(3);
    expect(res.percentComplete).toBe(25);
    expect(res.isClassComplete).toBe(false);
    expect(res.incomplete[0]).toMatchObject({ studentId: '9002', validCount: 2, requiredAttempts: 4, missingAttempts: 2 });
    expect(res.notSubmitted.find(s => s.studentId === '9004')?.requiredAttempts).toBe(6);
    expect(res.unmatched).toHaveLength(1);
    expect(res.unmatched[0].studentId).toBe('9999');

    const fullRes = computeClassPracticeProgress({
      className: '9/22',
      roster: roster.slice(0, 2),
      uniquePracticeSubs: [
        { studentId: '9001', validCount: 4, requiredAttempts: 4 },
        { studentId: '9002', validCount: 5, requiredAttempts: 4 }
      ],
      activePeriod: 'final'
    });
    expect(fullRes.isClassComplete).toBe(true);
    expect(fullRes.percentComplete).toBe(100);
  });

  it('computeClassExamProgress đếm chính xác đã nộp, chưa nộp, đã xác nhận và trạng thái đủ bài', () => {
    const roster = [
      { stt: 1, studentId: '8001', fullName: 'HS 1' },
      { stt: 2, studentId: '8002', fullName: 'HS 2' }
    ];
    const partial = computeClassExamProgress({
      className: '8/19',
      roster,
      uniqueExamSubs: [{ studentId: '8001', fullName: 'HS 1', scoreConfirmed: true, isGraded: true }]
    });
    expect(partial.submittedCount).toBe(1);
    expect(partial.notSubmittedCount).toBe(1);
    expect(partial.confirmedCount).toBe(1);
    expect(partial.isClassComplete).toBe(false);
    expect(partial.percentComplete).toBe(50);

    const complete = computeClassExamProgress({
      className: '8/19',
      roster,
      uniqueExamSubs: [
        { studentId: '8001', scoreConfirmed: true, isGraded: true },
        { studentId: '8002', scoreConfirmed: false, isGraded: true }
      ]
    });
    expect(complete.isClassComplete).toBe(true);
    expect(complete.percentComplete).toBe(100);
    expect(complete.confirmedCount).toBe(1);
  });

  it('buildProgressReminderText tạo nội dung nhắc nhở đúng cho lớp chưa đủ và lớp đã đủ', () => {
    const roster = [
      { stt: 1, studentId: '14180232', fullName: 'Lê Hải Hoàng' },
      { stt: 2, studentId: '14180251', fullName: 'Trần Hoàng Thục Nghi' },
      { stt: 3, studentId: '14180076', fullName: 'Lưu Phúc Thịnh' }
    ];
    const progress = computeClassPracticeProgress({
      className: '9/22',
      roster,
      uniquePracticeSubs: [
        { studentId: '14180232', fullName: 'Lê Hải Hoàng', validCount: 2, requiredAttempts: 4 },
        { studentId: '14180076', fullName: 'Lưu Phúc Thịnh', validCount: 4, requiredAttempts: 4 }
      ],
      activePeriod: 'final'
    });
    const text = buildProgressReminderText({ className: '9/22', printType: 'practice', activePeriod: 'final', progress });
    expect(text).toContain('[TIẾN ĐỘ ÔN TẬP CK1 - LỚP 9/22] Hoàn thành: 1/3 HS (33%)');
    expect(text).toContain('Chưa nộp bài (1 HS): Trần Hoàng Thục Nghi (14180251)');
    expect(text).toContain('Còn thiếu lượt (1 HS): Lê Hải Hoàng (14180232 - thiếu 2 lượt, 2/4)');

    const doneProgress = computeClassPracticeProgress({
      className: '9/22',
      roster: [roster[2]],
      uniquePracticeSubs: [{ studentId: '14180076', validCount: 4, requiredAttempts: 4 }],
      activePeriod: 'final'
    });
    const doneText = buildProgressReminderText({ className: '9/22', printType: 'practice', activePeriod: 'final', progress: doneProgress });
    expect(doneText).toContain('✅ Cả lớp đã hoàn thành đủ bài.');
  });
});

describe('PrintTab Progress Check UI', () => {
  it('Hiển thị kiểm tra tiến độ lớp 9/22: lọc HS chưa đủ bài, hiện HS chưa nộp trong bảng, sao chép nhắc nhở và tổng quan 15 lớp', async () => {
    const roster922 = getStudentsByClass('9/22');
    expect(roster922.length).toBe(22);

    // 19 HS đủ 4 lượt, Lê Hải Hoàng (14180232) có 2 lượt, Trần Hoàng Thục Nghi (14180251) & Lương Triệu Quân (14180010) 0 lượt
    const attempts = makeValidPracticeAttempts(roster922, 4, {
      '14180232': 2,
      '14180251': 0,
      '14180010': 0
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true
    });

    render(<ProgressHarness initialClass="9/22" initialType="practice" initialPeriod="final" practiceAttempts={attempts} />);

    expect(screen.getByText('📊 Kiểm Tra Tiến Độ Lớp 9/22')).toBeTruthy();
    expect(screen.getByText(/⚠️ CHƯA ĐỦ BÀI — Đủ 19\/22 HS \(86%\) • Còn 3 HS chưa xong/i)).toBeTruthy();
    expect(screen.getByText(/Trần Hoàng Thục Nghi \(14180251\)/)).toBeTruthy();
    expect(screen.getByText(/Lương Triệu Quân \(14180010\)/)).toBeTruthy();
    expect(screen.getByText(/Lê Hải Hoàng \(14180232 • 2\/4\)/)).toBeTruthy();

    // Mặc định bảng chưa hiện HS 0 lượt; bấm toggle sẽ chèn vào bảng theo đúng STT
    expect(screen.queryAllByText('Chưa nộp bài')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: /Hiện HS chưa nộp trong bảng/i }));
    expect(screen.getAllByText('Chưa nộp bài').length).toBe(2);

    // Lọc chỉ xem HS chưa đủ bài (1 thiếu lượt + 2 chưa nộp = 3 HS)
    fireEvent.click(screen.getByRole('button', { name: /Chưa đủ bài \(3 HS\)/i }));
    const tables = screen.getAllByRole('table');
    const gradeTable = tables[tables.length - 1];
    const bodyRows = within(gradeTable).getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(3);
    expect(within(gradeTable).getByText('Lê Hải Hoàng')).toBeTruthy();
    expect(within(gradeTable).getByText('Trần Hoàng Thục Nghi')).toBeTruthy();
    expect(within(gradeTable).getByText('Lương Triệu Quân')).toBeTruthy();

    // Lọc chỉ xem HS đã đủ bài -> 19 dòng
    fireEvent.click(screen.getByRole('button', { name: /Đã đủ bài \(19 HS\)/i }));
    expect(within(gradeTable).getAllByRole('row').slice(1)).toHaveLength(19);
    expect(within(gradeTable).queryByText('Lê Hải Hoàng')).toBeNull();

    // Copy danh sách nhắc nhở
    fireEvent.click(screen.getByRole('button', { name: /Copy danh sách nhắc nhở/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain('[TIẾN ĐỘ ÔN TẬP CK1 - LỚP 9/22]');
    expect(writeText.mock.calls[0][0]).toContain('Lê Hải Hoàng (14180232 - thiếu 2 lượt, 2/4)');
    expect(writeText.mock.calls[0][0]).toContain('Trần Hoàng Thục Nghi (14180251)');

    // Mở tổng quan 15 lớp và bấm chuyển sang lớp 8/19
    fireEvent.click(screen.getByRole('button', { name: /Tổng quan 15 lớp/i }));
    expect(screen.getByText(/Tổng Quan Tiến Độ Toàn Trường/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Xem lớp 8/19' }));
    expect(screen.getByText('📊 Kiểm Tra Tiến Độ Lớp 8/19')).toBeTruthy();
  });

  it('Ưu tiên tải lớp đang chọn, ẩn số thiếu giả khi đang tải và hiện đủ ngay khi lớp đó xong dù 14 lớp khác còn đang tải nền', () => {
    const roster922 = getStudentsByClass('9/22');
    const fullAttempts = makeValidPracticeAttempts(roster922, 4);
    const loadPracticeClass = vi.fn().mockResolvedValue({ loaded: true });
    window.AsianSchoolCloud = { loadPracticeClass };

    const { rerender } = render(
      <ProgressHarness
        initialClass="9/22"
        practiceAttempts={fullAttempts.slice(0, 1)}
        cloudStatus={{
          connected: true,
          practiceLoading: true,
          practiceLoaded: false,
          practiceLoadedClasses: [],
          practiceTotalClasses: 15
        }}
      />
    );
    expect(loadPracticeClass).toHaveBeenCalledWith('9/22');
    expect(screen.getByText(/Đang ưu tiên tải dữ liệu ôn tập Lớp 9\/22 từ máy chủ Firestore/i)).toBeTruthy();
    expect(screen.getByText('⏳ Đang tải từ máy chủ...')).toBeTruthy();
    expect(screen.queryByText(/Đang thiếu lượt/i)).toBeNull();
    expect(screen.queryByText(/❌ Chưa nộp bài/i)).toBeNull();

    // Lớp 9/22 vừa tải xong dù 14 lớp kia vẫn đang tải nền -> hiển thị đủ ngay, tắt banner
    rerender(
      <ProgressHarness
        initialClass="9/22"
        practiceAttempts={fullAttempts}
        cloudStatus={{
          connected: true,
          practiceLoading: true,
          practiceLoaded: false,
          practiceLoadedClasses: ['9/22'],
          practiceTotalClasses: 15
        }}
      />
    );
    expect(screen.queryByText(/Đang ưu tiên tải dữ liệu ôn tập Lớp 9\/22/i)).toBeNull();
    expect(screen.getByText('✅ ĐÃ LÀM ĐỦ BÀI (22/22 HS • 100%)')).toBeTruthy();

    // Tổng quan 15 lớp lúc đang tải nền: lớp 9/22 hiện ✓ Đủ bài, các lớp chưa tải hiện ⏳ Đang tải...
    fireEvent.click(screen.getByRole('button', { name: /Tổng quan 15 lớp/i }));
    expect(screen.getByText(/Đang tải nền: 1\/15 lớp/i)).toBeTruthy();
    expect(screen.getByText('✓ Đủ bài')).toBeTruthy();
    expect(screen.getAllByText('⏳ Đang tải...').length).toBe(14);
  });

  it('Kiểm tra tiến độ hoạt động cho chế độ Thi Chính Thức (exam)', () => {
    const roster819 = getStudentsByClass('8/19');
    const firstStudent = roster819[0];
    render(
      <ProgressHarness
        initialClass="8/19"
        initialType="exam"
        initialPeriod="final"
        submissions={[{
          id: 'exam_1',
          mode: 'exam',
          grade: 8,
          studentClass: '8/19',
          studentId: firstStudent.studentId,
          fullName: firstStudent.fullName,
          examCode: '101',
          mcqPoints: 6.5,
          isGraded: true,
          essayTotal: 2.5,
          finalScore: 9.0,
          scoreConfirmed: true,
          submittedAt: '2026-12-16T02:00:00.000Z'
        }]}
      />
    );

    expect(screen.getByText('📊 Kiểm Tra Tiến Độ Lớp 8/19')).toBeTruthy();
    expect(screen.getByText(new RegExp(`Đủ 1/${roster819.length} HS`))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Hiện HS chưa nộp trong bảng/i }));
    expect(screen.getAllByText('Chưa nộp bài').length).toBe(roster819.length - 1);
  });

  it('Cho phép nhập Điểm Trừ > 10 (tối đa 99) và cập nhật Lượt Y/C tương ứng không bị kẹt ở 10', () => {
    const roster922 = getStudentsByClass('9/22');
    const st = roster922[0];
    const attempts = makeValidPracticeAttempts(roster922.slice(0, 1), 4);
    render(<ProgressHarness initialClass="9/22" practiceAttempts={attempts} />);

    const dedInput = screen.getByLabelText(`Điểm trừ ${st.fullName}`);
    const reqInput = screen.getByLabelText(`Số lượt yêu cầu ${st.fullName}`);

    fireEvent.change(dedInput, { target: { value: '15' } });
    expect(dedInput.value).toBe('15');
    expect(reqInput.value).toBe('19');
    expect(screen.getByText('4/19 (4 lượt)')).toBeTruthy();

    fireEvent.change(reqInput, { target: { value: '20' } });
    expect(reqInput.value).toBe('20');
    expect(dedInput.value).toBe('16');
    expect(screen.getByText('4/20 (4 lượt)')).toBeTruthy();
  });
});
