// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { AdminContext } from '../src/admin/AdminContext.js';
import PrintTab from '../src/admin/tabs/PrintTab.jsx';
import { getRecordPeriod } from '../src/admin/practiceSubmissions.js';

afterEach(() => {
  cleanup();
});

const MIDTERM_PRACTICE = {
  id: 'prac_gk1_1',
  mode: 'practice',
  grade: 8,
  studentClass: '8/19',
  studentId: '819001',
  fullName: 'Học Sinh Giữa HK1',
  score: 6.5,
  finalScore: 6.5,
  maxScore: 7,
  attemptNumber: 3,
  totalAttempts: 3,
  correctCount: 26,
  totalQuestions: 28,
  submittedAt: '2026-11-11T02:30:00.000Z'
};

const FINAL_PRACTICE_1 = {
  id: 'prac_ck1_1',
  mode: 'practice',
  grade: 8,
  studentClass: '8/19',
  studentId: '819002',
  fullName: 'Học Sinh Cuối HK1',
  score: 8,
  finalScore: 8,
  mcqPoints: 5.6,
  maxScore: 10,
  attemptNumber: 1,
  correctCount: 22,
  totalQuestions: 28,
  submittedAt: '2026-12-06T03:00:00.000Z'
};

const FINAL_PRACTICE_2 = {
  id: 'prac_ck1_2',
  mode: 'practice',
  grade: 8,
  studentClass: '8/19',
  studentId: '819002',
  fullName: 'Học Sinh Cuối HK1',
  score: 9,
  finalScore: 9,
  mcqPoints: 6.3,
  maxScore: 10,
  attemptNumber: 1,
  correctCount: 25,
  totalQuestions: 28,
  submittedAt: '2026-12-06T04:00:00.000Z'
};

const MIDTERM_EXAM = {
  id: 'exam_gk1_1',
  mode: 'exam',
  grade: 8,
  studentClass: '8/19',
  studentId: '819001',
  fullName: 'Thí Sinh Giữa HK1',
  examCode: '101',
  mcqPoints: 6.5,
  isGraded: true,
  essayTotal: 2.5,
  finalScore: 9.0,
  submittedAt: '2026-11-12T02:00:00.000Z'
};

function PrintTabHarness({ initialType = 'practice', initialPeriod = 'final', onClear, onClearAll, extraAttempts = [] }) {
  const [printClass, setPrintClass] = useState('8/19');
  const [printType, setPrintType] = useState(initialType);
  const [printPeriod, setPrintPeriod] = useState(initialPeriod);
  const [config, setConfig] = useState({ kttxDeductions: {} });
  const ctx = {
    submissions: [MIDTERM_EXAM],
    printClass,
    setPrintClass,
    printType,
    setPrintType,
    printPeriod,
    setPrintPeriod,
    practiceSubs: [MIDTERM_PRACTICE],
    practiceAttempts: [FINAL_PRACTICE_1, FINAL_PRACTICE_2, ...extraAttempts],
    config,
    setConfig,
    handleClearPracticeClass: onClear || vi.fn(),
    handleClearAllPracticeByPeriod: onClearAll || vi.fn(),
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

describe('Phân tách dữ liệu Giữa HK1 và Cuối HK1 trong PrintTab', () => {
  it('getRecordPeriod phân biệt chính xác đợt midterm và final theo trường examPeriod hoặc mốc ngày', () => {
    expect(getRecordPeriod({ submittedAt: '2026-11-15T01:00:00Z' })).toBe('midterm');
    expect(getRecordPeriod({ submittedAt: '2026-12-06T01:00:00Z' })).toBe('final');
    expect(getRecordPeriod({ examPeriod: 'midterm', submittedAt: '2026-12-06T01:00:00Z' })).toBe('midterm');
    expect(getRecordPeriod({ examPeriod: 'final', submittedAt: '2026-11-15T01:00:00Z' })).toBe('final');
  });

  it('Ôn Tập Cuối HK1 chỉ hiển thị học sinh Cuối HK1, không lẫn dữ liệu ôn tập Giữa HK1 cũ', () => {
    render(<PrintTabHarness initialType="practice" initialPeriod="final" />);
    expect(screen.getByText('BẢNG TỔNG HỢP KẾT QUẢ ÔN TẬP ĐỀ CƯƠNG TIN HỌC — CUỐI HỌC KỲ 1')).toBeTruthy();
    expect(screen.getByText('Học Sinh Cuối HK1')).toBeTruthy();
    expect(screen.queryByText('Học Sinh Giữa HK1')).toBeNull();
    expect(screen.getByText('2/4 (2 lượt)')).toBeTruthy();
    expect(screen.getByText('4.3')).toBeTruthy();
    expect(screen.getByText('Thiếu 2 lượt (2/4)')).toBeTruthy();
  });

  it('Loại lượt < 120s và > 2 vi phạm, cập nhật Điểm Trừ làm tăng lượt yêu cầu 4 -> 5 và hỗ trợ xuất CSV', () => {
    const extraAttempts = [
      {
        id: 'prac_ck1_3',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 7,
        finalScore: 7,
        durationSeconds: 150,
        violations: 0,
        submittedAt: '2026-12-06T05:00:00.000Z'
      },
      {
        id: 'prac_ck1_4',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 8,
        finalScore: 8,
        durationSeconds: 200,
        violations: 2,
        submittedAt: '2026-12-06T06:00:00.000Z'
      },
      {
        id: 'prac_ck1_fast',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 10,
        finalScore: 10,
        durationSeconds: 45,
        violations: 0,
        submittedAt: '2026-12-06T06:10:00.000Z'
      },
      {
        id: 'prac_ck1_viol',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 10,
        finalScore: 10,
        durationSeconds: 180,
        violations: 3,
        submittedAt: '2026-12-06T06:20:00.000Z'
      }
    ];

    render(<PrintTabHarness initialType="practice" initialPeriod="final" extraAttempts={extraAttempts} />);
    expect(screen.getByText('4/4 (6 lượt)')).toBeTruthy();
    expect(screen.getByText('Loại: 1 <2p, 1 >2 VP')).toBeTruthy();
    // Top 4 hop le = (9 + 8 + 8 + 7) / 4 = 8
    expect(screen.getByText('8')).toBeTruthy();
    expect(screen.getByText('✓ Đủ KTTX 2 (4/4)')).toBeTruthy();

    const deductionInput = screen.getByLabelText('Điểm trừ Học Sinh Cuối HK1');
    fireEvent.change(deductionInput, { target: { value: '1' } });

    expect(screen.getByText('4/5 (6 lượt)')).toBeTruthy();
    // (9 + 8 + 8 + 7) / 5 = 6.4
    expect(screen.getByText('6.4')).toBeTruthy();
    expect(screen.getByText('Thiếu 1 lượt (4/5)')).toBeTruthy();

    const exportBtn = screen.getByRole('button', { name: /Xuất CSV Quy Đổi KTTX Lớp 8\/19/i });
    fireEvent.click(exportBtn);

    const reqAttemptsInput = screen.getByLabelText('Số lượt yêu cầu Học Sinh Cuối HK1');
    fireEvent.change(reqAttemptsInput, { target: { value: '6' } });
    expect(deductionInput.value).toBe('2');
    expect(screen.getByText('4/6 (6 lượt)')).toBeTruthy();
    // (9 + 8 + 8 + 7) / 6 = 5.333... -> 5.3
    expect(screen.getByText('5.3')).toBeTruthy();
    expect(screen.getByText('Thiếu 2 lượt (4/6)')).toBeTruthy();
  });

  it('Chuyển sang Ôn Tập Giữa HK1 (Cũ) vẫn xem lại được dữ liệu cũ mà không lẫn Cuối HK1', () => {
    render(<PrintTabHarness initialType="practice" initialPeriod="final" />);
    fireEvent.click(screen.getByRole('button', { name: /Ôn Tập Giữa HK1 \(Cũ\)/i }));
    expect(screen.getByText('BẢNG TỔNG HỢP KẾT QUẢ ÔN TẬP ĐỀ CƯƠNG TIN HỌC — GIỮA HỌC KỲ 1')).toBeTruthy();
    expect(screen.getByText('Học Sinh Giữa HK1')).toBeTruthy();
    expect(screen.queryByText('Học Sinh Cuối HK1')).toBeNull();
    expect(screen.getByText('3 lượt')).toBeTruthy();
  });

  it('Nút xóa lớp trong Ôn tập truyền đúng đợt đang chọn (final/midterm)', () => {
    const onClear = vi.fn();
    render(<PrintTabHarness initialType="practice" initialPeriod="final" onClear={onClear} />);
    fireEvent.click(screen.getByRole('button', { name: /Xóa Ôn Tập CK1 Lớp 8\/19/i }));
    expect(onClear).toHaveBeenCalledWith('8/19', 'final');
  });

  it('Nút Xóa Toàn Bộ Ôn Tập GK1 (Cả 15 Lớp) chỉ hiện ở tab Giữa HK1 (Cũ) và gọi handleClearAllPracticeByPeriod("midterm")', () => {
    const onClearAll = vi.fn();
    render(<PrintTabHarness initialType="practice" initialPeriod="final" onClearAll={onClearAll} />);
    expect(screen.queryByRole('button', { name: /Xóa Toàn Bộ Ôn Tập GK1 \(Cả 15 Lớp\)/i })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Ôn Tập Giữa HK1 \(Cũ\)/i }));
    const clearAllBtn = screen.getByRole('button', { name: /Xóa Toàn Bộ Ôn Tập GK1 \(Cả 15 Lớp\)/i });
    fireEvent.click(clearAllBtn);
    expect(onClearAll).toHaveBeenCalledWith('midterm');
  });

  it('Thi Cuối HK1 không lẫn bài thi Giữa HK1 cũ, còn Thi Giữa HK1 vẫn hiển thị đầy đủ', () => {
    render(<PrintTabHarness initialType="exam" initialPeriod="final" />);
    expect(screen.getByText('BẢNG TỔNG HỢP ĐIỂM KIỂM TRA ĐÁNH GIÁ CUỐI HỌC KỲ 1')).toBeTruthy();
    expect(screen.queryByText('Thí Sinh Giữa HK1')).toBeNull();
    expect(screen.getByText(/Chưa có dữ liệu bài nộp nào của Lớp 8\/19/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Thi Giữa HK1/i }));
    expect(screen.getByText('BẢNG TỔNG HỢP ĐIỂM KIỂM TRA ĐÁNH GIÁ GIỮA HỌC KỲ 1')).toBeTruthy();
    expect(screen.getByText('Thí Sinh Giữa HK1')).toBeTruthy();
  });

  it('Admin có thể chọn bỏ lượt làm 0 điểm do tắt máy/sự cố và khôi phục lại ngay trong PrintTab', () => {
    const attemptsWithZeroGlitch = [
      {
        id: 'prac_ck1_3',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 7,
        finalScore: 7,
        durationSeconds: 180,
        violations: 0,
        submittedAt: '2026-12-06T05:00:00.000Z'
      },
      {
        id: 'prac_ck1_zero_crash',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 0,
        finalScore: 0,
        correctCount: 0,
        totalQuestions: 28,
        durationSeconds: 300,
        violations: 0,
        submittedAt: '2026-12-06T05:30:00.000Z'
      }
    ];

    const { rerender } = render(<PrintTabHarness initialType="practice" initialPeriod="final" extraAttempts={attemptsWithZeroGlitch} />);
    expect(screen.getByText('4/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('✓ Đủ KTTX 2 (4/4)')).toBeTruthy();
    expect(screen.getByText('6')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Chọn lượt làm Học Sinh Cuối HK1/i }));
    // Lượt 4 (theo thứ tự thời gian) là lượt 0 điểm lúc 05:30Z
    fireEvent.click(screen.getByRole('button', { name: /Bỏ lượt 4 của Học Sinh Cuối HK1/i }));

    expect(screen.getByText('3/4 (3 lượt)')).toBeTruthy();
    expect(screen.getByText('Đã bỏ: 1 lượt')).toBeTruthy();
    expect(screen.getByText('Thiếu 1 lượt (3/4)')).toBeTruthy();

    // Khi HS làm bù thêm 1 lượt 8 điểm mới -> TB top 4 = (9+8+8+7)/4 = 8 (không bị lượt 0 điểm đã bỏ ảnh hưởng)
    rerender(
      <PrintTabHarness
        initialType="practice"
        initialPeriod="final"
        extraAttempts={[
          ...attemptsWithZeroGlitch,
          {
            id: 'prac_ck1_makeup',
            mode: 'practice',
            grade: 8,
            studentClass: '8/19',
            studentId: '819002',
            fullName: 'Học Sinh Cuối HK1',
            score: 8,
            finalScore: 8,
            durationSeconds: 210,
            violations: 0,
            submittedAt: '2026-12-06T06:00:00.000Z'
          }
        ]}
      />
    );
    expect(screen.getByText('4/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('✓ Đủ KTTX 2 (4/4)')).toBeTruthy();
    expect(screen.getAllByText('8').length).toBeGreaterThanOrEqual(1);

    // Khôi phục lại lượt đã bỏ -> tổng lại về 5 lượt
    fireEvent.click(screen.getByRole('button', { name: /Khôi phục lượt 4 của Học Sinh Cuối HK1/i }));
    expect(screen.getByText('5/4 (5 lượt)')).toBeTruthy();
  });

  it('Admin có thể bấm Giữ lại để công nhận lượt bị loại (>2 VP hoặc <2p) vào KTTX và Hủy giữ lại ngay trong PrintTab', () => {
    const attemptsWithHighViol = [
      {
        id: 'prac_ck1_3',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 7,
        finalScore: 7,
        durationSeconds: 180,
        violations: 0,
        submittedAt: '2026-12-06T05:00:00.000Z'
      },
      {
        id: 'prac_ck1_viol200',
        mode: 'practice',
        grade: 8,
        studentClass: '8/19',
        studentId: '819002',
        fullName: 'Học Sinh Cuối HK1',
        score: 9.64,
        finalScore: 9.64,
        correctCount: 27,
        totalQuestions: 28,
        durationSeconds: 444,
        violations: 200,
        submittedAt: '2026-12-06T05:30:00.000Z'
      }
    ];

    render(<PrintTabHarness initialType="practice" initialPeriod="final" extraAttempts={attemptsWithHighViol} />);
    expect(screen.getByText('3/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('Loại: 1 >2 VP')).toBeTruthy();
    expect(screen.getByText('Thiếu 1 lượt (3/4)')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Chọn lượt làm Học Sinh Cuối HK1/i }));
    expect(screen.getByText('Loại (>2 VP)')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Giữ lại lượt 4 của Học Sinh Cuối HK1/i }));
    expect(screen.getByText('✅ GV đã giữ lại')).toBeTruthy();
    expect(screen.getByText('GV giữ lại: 1 lượt')).toBeTruthy();
    expect(screen.getByText('4/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('✓ Đủ KTTX 2 (4/4)')).toBeTruthy();
    expect(screen.getByText('8.4')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Hủy giữ lại lượt 4 của Học Sinh Cuối HK1/i }));
    expect(screen.getByText('3/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('Thiếu 1 lượt (3/4)')).toBeTruthy();
    expect(screen.queryByText('GV giữ lại: 1 lượt')).toBeNull();
  });

  it('Admin có thể lọc khung giờ theo lớp, đổi cách lấy lượt (đầu tiên / gần nhất / cao nhất) và tích chọn từng lượt riêng', () => {
    const inClassAttempts = [
      { id: 'dec14_1', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '819002', fullName: 'Học Sinh Cuối HK1', score: 6.5, finalScore: 6.5, durationSeconds: 200, violations: 0, submittedAt: '2026-12-14T03:56:00.000Z' },
      { id: 'dec14_2', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '819002', fullName: 'Học Sinh Cuối HK1', score: 7.5, finalScore: 7.5, durationSeconds: 210, violations: 0, submittedAt: '2026-12-14T04:00:00.000Z' },
      { id: 'dec14_3', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '819002', fullName: 'Học Sinh Cuối HK1', score: 7, finalScore: 7, durationSeconds: 220, violations: 0, submittedAt: '2026-12-14T04:05:00.000Z' },
      { id: 'dec14_4', mode: 'practice', grade: 8, studentClass: '8/19', studentId: '819002', fullName: 'Học Sinh Cuối HK1', score: 8.5, finalScore: 8.5, durationSeconds: 230, violations: 0, submittedAt: '2026-12-14T04:10:00.000Z' }
    ];

    render(<PrintTabHarness initialType="practice" initialPeriod="final" extraAttempts={inClassAttempts} />);
    expect(screen.getByText('6/4 (6 lượt)')).toBeTruthy();
    // Top 4 highest = (9 + 8.5 + 8 + 7.5) / 4 = 8.25 -> 8.3
    expect(screen.getByText('8.3')).toBeTruthy();

    // Lọc chỉ lấy các lượt tại lớp từ ngày 14/12/2026
    const startInput = screen.getByLabelText('Từ thời điểm lớp 8/19');
    fireEvent.change(startInput, { target: { value: '2026-12-14T00:00' } });
    expect(screen.getByText('4/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('Ngoài khung giờ: 2 lượt')).toBeTruthy();
    // TB 4 lượt ngày 14/12 = (8.5 + 7.5 + 7 + 6.5) / 4 = 7.375 -> 7.4
    expect(screen.getByText('7.4')).toBeTruthy();

    // Đưa lớp về mặc định -> lại đủ 6 lượt & 8.3
    fireEvent.click(screen.getByRole('button', { name: /Về mặc định/i }));
    expect(screen.getByText('6/4 (6 lượt)')).toBeTruthy();
    expect(screen.getByText('8.3')).toBeTruthy();

    // Đổi cách lấy sang "Các lượt hợp lệ đầu tiên" -> (8 + 9 + 6.5 + 7.5) / 4 = 7.75 -> 7.8
    const pickSelect = screen.getByLabelText('Cách lấy lượt lớp 8/19');
    fireEvent.change(pickSelect, { target: { value: 'first' } });
    expect(screen.getByText('7.8')).toBeTruthy();

    // Đổi sang "Các lượt hợp lệ gần nhất" -> (6.5 + 7.5 + 7 + 8.5) / 4 = 7.4
    fireEvent.change(pickSelect, { target: { value: 'latest' } });
    expect(screen.getByText('7.4')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Về mặc định/i }));
    expect(screen.getByText('8.3')).toBeTruthy();

    // Chọn tay từng lượt cho HS trong 📋 Chọn lượt
    fireEvent.click(screen.getByRole('button', { name: /Chọn lượt làm Học Sinh Cuối HK1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn 4 lượt gần nhất/i }));
    expect(screen.getByText('🎯 GV chọn tay (4 lượt)')).toBeTruthy();
    expect(screen.getByText('4/4 (4 lượt)')).toBeTruthy();
    expect(screen.getByText('7.4')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Theo quy tắc lớp/i }));
    expect(screen.getByText('6/4 (6 lượt)')).toBeTruthy();
    expect(screen.getByText('8.3')).toBeTruthy();
  });
});
