import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ExamMatrixResultsExport from '../src/admin/components/ExamMatrixResultsExport.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete window.AsianSchoolLatestExamBank;
  delete window.firebaseDb;
});

it('đọc bản chấm đã đồng bộ trước khi tải kết quả cho lớp đang chọn', async () => {
  const get = vi.fn().mockResolvedValue({ docs: [{ data: () => ({
    mode: 'exam', grade: 9, examCode: '220', studentClass: '9/98', studentId: '00999',
    sourceExamId: 'EX-01', sourceVariantId: 'VAR-01', autoGradedAt: '2026-11-30T04:00:00Z',
    mcqResults: { 1: { pointsEarned: 10 } }
  }) }] });
  const where = vi.fn(() => ({ get }));
  window.firebaseDb = { collection: vi.fn(() => ({ where })) };
  window.AsianSchoolLatestExamBank = { 9: { 220: {
    sourceExamId: 'EX-01', sourceVariantId: 'VAR-01', sourceExamTitle: 'Đề mẫu',
    sourceQuestions: [{ id:'Q1', sourceId:'BANK-Q1', num:1, type:'MC', points:10 }]
  } } };
  const urlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:example');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  let filename;
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { filename = this.download; });
  render(<ExamMatrixResultsExport filterGrade="9" filterClass="9/98" />);
  fireEvent.click(screen.getByRole('button', { name: 'Tải kết quả về ExamMatrix' }));
  expect(await screen.findByText('Đã tạo tệp kết quả cho 1 mã LMS.')).toBeTruthy();
  expect(window.firebaseDb.collection).toHaveBeenCalledWith('submissions');
  expect(where).toHaveBeenCalledWith('grade', '==', 9);
  expect(get).toHaveBeenCalledWith({ source:'server' });
  expect(urlSpy).toHaveBeenCalledOnce();
  expect(filename).toBe('AHS-LMS_Ket-qua_EX-01.json');
});
