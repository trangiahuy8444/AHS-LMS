import { verifyStudentLms } from '../core/roster-data.js';
import { getRecordPeriod, getPracticeAttemptKey } from './practiceSubmissions.js';

export const MAX_KTTX_DEDUCTIONS = 99;
export const MAX_KTTX_REQUIRED_ATTEMPTS = 4 + MAX_KTTX_DEDUCTIONS;

export const ALL_PRINT_CLASSES = [
  '8/19', '8/20', '8/21', '8/22', '8/23',
  '9/20', '9/21', '9/22', '9/23', '9/24', '9/25', '9/26',
  '10/14', '10/15', '10/16'
];

export function matchRosterStudent(rosterStudent, sub) {
  if (!rosterStudent || !sub) return false;
  if (verifyStudentLms(rosterStudent, sub.studentId)) return true;
  const rId = String(rosterStudent.studentId || '').trim();
  const sId = String(sub.studentId || '').trim();
  return Boolean(rId && sId && rId === sId);
}

export function getRosterOrderIndex(roster, sub) {
  if (!Array.isArray(roster) || roster.length === 0 || !sub) return 999;
  const idx = roster.findIndex(st =>
    matchRosterStudent(st, sub) ||
    (st.fullName && sub.fullName && st.fullName.trim().toLowerCase() === sub.fullName.trim().toLowerCase())
  );
  return idx !== -1 ? idx : 999;
}

function getRequiredAttemptsForStudent(gradeVal, studentId, kttxDeductions = {}) {
  const key = String(studentId || '').trim();
  const deductionRaw = kttxDeductions[`${gradeVal}|${key}`] ?? kttxDeductions[key] ?? 0;
  const deductions = Math.max(0, Math.min(MAX_KTTX_DEDUCTIONS, Math.round(Number(deductionRaw) || 0)));
  return {
    deductions,
    requiredAttempts: 4 + deductions
  };
}

export function buildPracticeStudentSummaries({
  className,
  allPracticeRows = [],
  activePeriod = 'final',
  roster = [],
  kttxDeductions = {},
  excludedPracticeAttemptIds = {},
  approvedPracticeAttemptIds = {},
  kttxClassRules = {},
  kttxStudentSelectedAttempts = {}
}) {
  const classRule = activePeriod === 'final' && kttxClassRules[className] && typeof kttxClassRules[className] === 'object'
    ? kttxClassRules[className]
    : {};
  const pickMode = ['first', 'latest', 'highest'].includes(classRule.pickMode) ? classRule.pickMode : 'highest';
  const startMs = classRule.startAt ? Date.parse(classRule.startAt) : NaN;
  const endMs = classRule.endAt ? Date.parse(classRule.endAt) : NaN;
  const hasTimeWindow = Number.isFinite(startMs) || Number.isFinite(endMs);

  const classSubs = (allPracticeRows || []).filter(s => s && s.studentClass === className && getRecordPeriod(s) === activePeriod);
  const map = new Map();

  classSubs.forEach(sub => {
    const key = String(sub.studentId || '').trim();
    if (!key) return;
    const pts = Number(sub.finalScore !== undefined ? sub.finalScore : (sub.score !== undefined ? sub.score : 0)) || 0;
    const reportedAttempts = Math.max(1, Number(sub.totalAttempts) || Number(sub.attemptNumber) || 1);
    const hasDuration = sub.durationSeconds !== undefined && sub.durationSeconds !== null && sub.durationSeconds !== '' && Number.isFinite(Number(sub.durationSeconds));
    const durationSec = hasDuration ? Number(sub.durationSeconds) : null;
    const violations = Number(sub.violations || 0) || 0;
    const attemptKey = getPracticeAttemptKey(sub);
    const isExcluded = Boolean(attemptKey && excludedPracticeAttemptIds[attemptKey]);
    const isApprovedOverride = !isExcluded && Boolean(attemptKey && approvedPracticeAttemptIds[attemptKey]);
    const isFast = hasDuration && durationSec < 120;
    const isViolated = violations > 2;
    const isAutoRejected = isFast || isViolated;
    const subMs = sub.submittedAt ? Date.parse(sub.submittedAt) : NaN;
    const isOutsideWindow = activePeriod === 'final' && hasTimeWindow && (
      !Number.isFinite(subMs) ||
      (Number.isFinite(startMs) && subMs < startMs) ||
      (Number.isFinite(endMs) && subMs > endMs)
    );

    const attemptItem = {
      attemptKey,
      id: sub.id || '',
      score: pts,
      reportedAttempts,
      correctCount: sub.correctCount,
      totalQuestions: sub.totalQuestions,
      durationSeconds: durationSec,
      durationFormatted: sub.durationFormatted || (hasDuration ? `${Math.floor(durationSec / 60)}p ${String(durationSec % 60).padStart(2, '0')}s` : '—'),
      violations,
      submittedAt: sub.submittedAt || '',
      isExcluded,
      isApprovedOverride,
      isFast,
      isViolated,
      isAutoRejected,
      isOutsideWindow,
      isValidCk1: false,
      isManualSelected: false,
      isCountedInKttx: false,
      raw: sub
    };

    let entry = map.get(key);
    if (!entry) {
      entry = {
        fallbackSub: sub,
        attemptsList: [],
        maxReportedAttempts: 0,
        fallbackSubmittedAt: sub.submittedAt || '',
        allIds: []
      };
      map.set(key, entry);
    }
    entry.attemptsList.push(attemptItem);
    if (sub.id && !entry.allIds.includes(sub.id)) entry.allIds.push(sub.id);
    if (sub.submittedAt && (!entry.fallbackSubmittedAt || String(sub.submittedAt) > String(entry.fallbackSubmittedAt))) {
      entry.fallbackSubmittedAt = sub.submittedAt;
    }
    entry.maxReportedAttempts = Math.max(entry.maxReportedAttempts, reportedAttempts);
  });

  const pickByMode = (candidates, count, mode) => {
    if (mode === 'first') return candidates.slice(0, count);
    if (mode === 'latest') return candidates.slice(-count);
    return candidates.slice().sort((a, b) => b.score - a.score).slice(0, count);
  };

  return Array.from(map.values())
    .map(entry => {
      const sortedAttempts = entry.attemptsList.slice().sort((a, b) => {
        const cmp = String(a.submittedAt || '').localeCompare(String(b.submittedAt || ''));
        return cmp !== 0 ? cmp : String(a.attemptKey || '').localeCompare(String(b.attemptKey || ''));
      });
      const sampleSub = entry.fallbackSub;
      const key = String(sampleSub.studentId || '').trim();
      const gradeVal = Number(String(sampleSub.grade || String(className || '').split('/')[0] || '').trim()) || 0;
      const { deductions, requiredAttempts } = getRequiredAttemptsForStudent(gradeVal, key, kttxDeductions);

      const manualRaw = activePeriod === 'final' ? kttxStudentSelectedAttempts[`${gradeVal}|${key}`] : null;
      const isManualSelection = Array.isArray(manualRaw);
      const manualSet = isManualSelection ? new Set(manualRaw) : null;

      const annotatedAttempts = sortedAttempts.map(att => {
        const isManualSelected = isManualSelection && Boolean(att.attemptKey && manualSet.has(att.attemptKey));
        const isValidCk1 = isManualSelection
          ? isManualSelected
          : (!att.isExcluded && !att.isOutsideWindow && (att.isApprovedOverride || !att.isAutoRejected));
        return { ...att, isManualSelected, isValidCk1 };
      });

      const excludedCount = isManualSelection ? 0 : annotatedAttempts.filter(a => a.isExcluded).length;
      const outsideWindowCount = isManualSelection ? 0 : annotatedAttempts.filter(a => !a.isExcluded && a.isOutsideWindow).length;
      const activeAttempts = isManualSelection
        ? annotatedAttempts.filter(a => a.isManualSelected)
        : annotatedAttempts.filter(a => !a.isExcluded && !a.isOutsideWindow);
      const validCandidates = isManualSelection
        ? activeAttempts
        : activeAttempts.filter(a => a.isValidCk1);

      const chosen = isManualSelection
        ? validCandidates.slice(0, Math.max(requiredAttempts, validCandidates.length))
        : pickByMode(validCandidates, requiredAttempts, pickMode);
      const chosenKeys = new Set(chosen.map(c => c.attemptKey).filter(Boolean));
      const finalAttempts = annotatedAttempts.map(att => ({
        ...att,
        isCountedInKttx: Boolean(att.attemptKey && chosenKeys.has(att.attemptKey))
      }));

      const invalidFastCount = isManualSelection ? 0 : activeAttempts.filter(a => !a.isApprovedOverride && a.isFast).length;
      const invalidViolationCount = isManualSelection ? 0 : activeAttempts.filter(a => !a.isApprovedOverride && a.isViolated).length;
      const approvedOverrideCount = isManualSelection ? 0 : activeAttempts.filter(a => a.isApprovedOverride && a.isAutoRejected).length;

      let bestScore = 0;
      let hasActiveScore = false;
      let bestActiveSub = null;
      let latestActiveSubmittedAt = '';
      let activeMaxReported = 0;
      const scores = [];
      activeAttempts.forEach(a => {
        scores.push(a.score);
        activeMaxReported = Math.max(activeMaxReported, a.reportedAttempts);
        if (a.submittedAt && (!latestActiveSubmittedAt || String(a.submittedAt) > String(latestActiveSubmittedAt))) {
          latestActiveSubmittedAt = a.submittedAt;
        }
        if (!hasActiveScore || a.score >= bestScore) {
          hasActiveScore = true;
          bestScore = a.score;
          bestActiveSub = a.raw;
        }
      });

      const baseSub = bestActiveSub || sampleSub;
      const zeroedIfNoneActive = hasActiveScore
        ? {}
        : { score: 0, finalScore: 0, mcqPoints: 0, correctCount: undefined };

      const validCount = validCandidates.length;
      const denominator = isManualSelection ? Math.max(requiredAttempts, chosen.length) : requiredAttempts;
      const kttxScore = chosen.length > 0
        ? Math.round((chosen.reduce((sum, v) => sum + v.score, 0) / denominator) * 10) / 10
        : 0;
      const topAll4 = scores.slice().sort((a, b) => b - a).slice(0, 4);
      const avgTop4 = topAll4.length > 0
        ? Math.round((topAll4.reduce((sum, v) => sum + v, 0) / topAll4.length) * 10) / 10
        : 0;

      const recordCount = activeAttempts.length;
      const totalAttempts = (isManualSelection || excludedCount > 0 || hasTimeWindow)
        ? recordCount
        : (activePeriod === 'final'
            ? (recordCount > 1 ? recordCount : Math.max(recordCount, activeMaxReported))
            : Math.max(recordCount, activeMaxReported));

      return {
        ...baseSub,
        ...zeroedIfNoneActive,
        bestScore: hasActiveScore ? bestScore : 0,
        scores,
        validScores: validCandidates.map(c => c.score),
        attemptsList: finalAttempts,
        invalidFastCount,
        invalidViolationCount,
        excludedCount,
        outsideWindowCount,
        approvedOverrideCount,
        isManualSelection,
        recordCount,
        maxReportedAttempts: activeMaxReported,
        allIds: entry.allIds,
        gradeVal,
        deductions,
        requiredAttempts,
        validCount,
        kttxScore,
        kttxColLabel: gradeVal === 10 ? 'KTTX 3' : 'KTTX 2',
        avgTop4,
        totalAttempts,
        submittedAt: latestActiveSubmittedAt || entry.fallbackSubmittedAt || baseSub.submittedAt
      };
    })
    .sort((a, b) => {
      const posA = getRosterOrderIndex(roster, a);
      const posB = getRosterOrderIndex(roster, b);
      if (posA !== posB) return posA - posB;
      return (a.studentId || '').localeCompare(b.studentId || '', undefined, { numeric: true });
    });
}

export function buildExamStudentSummaries({
  className,
  submissions = [],
  activePeriod = 'final',
  roster = []
}) {
  const classSubs = (submissions || []).filter(s => s && s.studentClass === className && getRecordPeriod(s) === activePeriod);
  const map = new Map();
  classSubs.forEach(sub => {
    const key = String(sub.studentId || '').trim();
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, sub);
    } else {
      const existing = map.get(key);
      if (sub.scoreConfirmed && !existing.scoreConfirmed) {
        map.set(key, {
          ...existing,
          scoreConfirmed: true,
          scoreConfirmedAt: sub.scoreConfirmedAt || existing.scoreConfirmedAt
        });
      }
    }
  });
  return Array.from(map.values()).sort((a, b) => {
    const posA = getRosterOrderIndex(roster, a);
    const posB = getRosterOrderIndex(roster, b);
    if (posA !== posB) return posA - posB;
    return (a.studentId || '').localeCompare(b.studentId || '', undefined, { numeric: true });
  });
}

export function computeClassPracticeProgress({
  className,
  roster = [],
  uniquePracticeSubs = [],
  activePeriod = 'final',
  kttxDeductions = {}
}) {
  const gradeVal = Number(String(className || '').split('/')[0]) || 0;
  const completed = [];
  const incomplete = [];
  const notSubmitted = [];
  const matchedSubs = new Set();

  (roster || []).forEach((rosterSt) => {
    const matchedSub = (uniquePracticeSubs || []).find(sub => matchRosterStudent(rosterSt, sub));
    if (matchedSub) {
      matchedSubs.add(matchedSub);
      if (activePeriod === 'final') {
        if ((matchedSub.validCount || 0) >= (matchedSub.requiredAttempts || 4)) {
          completed.push(matchedSub);
        } else {
          incomplete.push({
            stt: rosterSt.stt,
            studentId: rosterSt.studentId,
            fullName: rosterSt.fullName,
            validCount: matchedSub.validCount || 0,
            requiredAttempts: matchedSub.requiredAttempts || 4,
            missingAttempts: Math.max(0, (matchedSub.requiredAttempts || 4) - (matchedSub.validCount || 0)),
            totalAttempts: matchedSub.totalAttempts || 0,
            invalidFastCount: matchedSub.invalidFastCount || 0,
            invalidViolationCount: matchedSub.invalidViolationCount || 0,
            kttxScore: matchedSub.kttxScore ?? 0,
            sub: matchedSub
          });
        }
      } else {
        completed.push(matchedSub);
      }
    } else {
      const cleanId = String(rosterSt.studentId || '').trim();
      const { deductions, requiredAttempts } = getRequiredAttemptsForStudent(gradeVal, cleanId, kttxDeductions);
      notSubmitted.push({
        stt: rosterSt.stt,
        studentId: cleanId,
        fullName: rosterSt.fullName,
        gradeVal,
        deductions,
        requiredAttempts,
        kttxColLabel: gradeVal === 10 ? 'KTTX 3' : 'KTTX 2'
      });
    }
  });

  const unmatched = (uniquePracticeSubs || []).filter(sub => !matchedSubs.has(sub));
  const totalRoster = Array.isArray(roster) ? roster.length : 0;
  const completedCount = completed.length;
  const incompleteCount = incomplete.length;
  const notSubmittedCount = notSubmitted.length;
  const submittedCount = completedCount + incompleteCount;
  const pendingCount = incompleteCount + notSubmittedCount;
  const percentComplete = totalRoster > 0 ? Math.round((completedCount / totalRoster) * 100) : 0;
  const isClassComplete = totalRoster > 0 && pendingCount === 0;

  return {
    className,
    totalRoster,
    completed,
    incomplete,
    notSubmitted,
    unmatched,
    completedCount,
    incompleteCount,
    notSubmittedCount,
    submittedCount,
    pendingCount,
    percentComplete,
    isClassComplete
  };
}

export function computeClassExamProgress({
  className,
  roster = [],
  uniqueExamSubs = []
}) {
  const submitted = [];
  const notSubmitted = [];
  const matchedSubs = new Set();

  (roster || []).forEach((rosterSt) => {
    const matchedSub = (uniqueExamSubs || []).find(sub => matchRosterStudent(rosterSt, sub));
    if (matchedSub) {
      matchedSubs.add(matchedSub);
      submitted.push(matchedSub);
    } else {
      notSubmitted.push({
        stt: rosterSt.stt,
        studentId: String(rosterSt.studentId || '').trim(),
        fullName: rosterSt.fullName
      });
    }
  });

  const unmatched = (uniqueExamSubs || []).filter(sub => !matchedSubs.has(sub));
  const totalRoster = Array.isArray(roster) ? roster.length : 0;
  const submittedCount = submitted.length;
  const notSubmittedCount = notSubmitted.length;
  const confirmedCount = submitted.filter(s => Boolean(s.scoreConfirmed)).length;
  const gradedCount = submitted.filter(s => Boolean(s.isGraded)).length;
  const percentComplete = totalRoster > 0 ? Math.round((submittedCount / totalRoster) * 100) : 0;
  const isClassComplete = totalRoster > 0 && notSubmittedCount === 0;

  return {
    className,
    totalRoster,
    submitted,
    incomplete: [],
    notSubmitted,
    unmatched,
    submittedCount,
    completedCount: submittedCount,
    incompleteCount: 0,
    notSubmittedCount,
    pendingCount: notSubmittedCount,
    confirmedCount,
    gradedCount,
    percentComplete,
    isClassComplete
  };
}

export function buildProgressReminderText({
  className,
  printType = 'practice',
  activePeriod = 'final',
  progress
}) {
  if (!progress) return '';
  const periodLabel = activePeriod === 'final' ? 'CK1' : 'GK1';
  const modeLabel = printType === 'exam' ? `THI ${periodLabel}` : `ÔN TẬP ${periodLabel}`;
  const header = `[TIẾN ĐỘ ${modeLabel} - LỚP ${className}] Hoàn thành: ${progress.completedCount}/${progress.totalRoster} HS (${progress.percentComplete}%)`;

  if (progress.totalRoster === 0) {
    return `${header}\nChưa có danh sách sĩ số chuẩn cho lớp ${className}.`;
  }
  if (progress.isClassComplete) {
    return `${header}\n✅ Cả lớp đã hoàn thành đủ bài.`;
  }

  const lines = [header];
  if (Array.isArray(progress.notSubmitted) && progress.notSubmitted.length > 0) {
    const names = progress.notSubmitted.map(st => `${st.fullName} (${st.studentId})`).join(', ');
    lines.push(`- Chưa nộp bài (${progress.notSubmitted.length} HS): ${names}`);
  }
  if (printType === 'practice' && activePeriod === 'final' && Array.isArray(progress.incomplete) && progress.incomplete.length > 0) {
    const names = progress.incomplete
      .map(st => `${st.fullName} (${st.studentId} - thiếu ${st.missingAttempts} lượt, ${st.validCount}/${st.requiredAttempts})`)
      .join(', ');
    lines.push(`- Còn thiếu lượt (${progress.incomplete.length} HS): ${names}`);
  }
  return lines.join('\n');
}
