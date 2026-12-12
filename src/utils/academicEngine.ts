import {
  Chapter,
  AcademicSubject,
  StudentClass,
  ExamDateType,
  PreparationPlanMetrics,
  PreparationPlanPhase,
} from '../types/academic';
import { UserSettings, CalendarEvent } from '../types';
import { addDaysToDate, getTodayDateString } from './dateUtils';
import { OFFICIAL_INDIAN_HOLIDAYS_2026_2027 } from '../data/indianHolidays';

export function calculateExamCountdown(todayDateStr: string, examDateStr: string) {
  const safeToday = todayDateStr && todayDateStr.includes('-') ? todayDateStr : getTodayDateString();
  const safeExam = examDateStr && examDateStr.includes('-') ? examDateStr : '2027-02-16';
  const [ty, tm, td] = safeToday.split('-').map(Number);
  const [ey, em, ed] = safeExam.split('-').map(Number);

  const today = new Date(ty || 2026, (tm || 1) - 1, td || 1);
  const exam = new Date(ey || 2027, (em || 2) - 1, ed || 16);

  const diffMs = exam.getTime() - today.getTime();
  const totalDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  const months = Math.floor(totalDays / 30);
  const weeks = Math.floor(totalDays / 7);

  return {
    daysRemaining: totalDays,
    weeksRemaining: weeks,
    monthsRemaining: months,
  };
}

export interface PreciseCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isPast: boolean;
  isToday: boolean;
}

/**
 * Live ticking countdown anchored to official CBSE 10:30 AM IST (+05:30) exam start time.
 * If a simulatedTodayDate is active, offsets from simulated date preserving live clock time.
 */
export function calculatePreciseExamCountdown(
  examDateStr: string,
  simulatedTodayDate?: string
): PreciseCountdown {
  const safeExam = examDateStr && examDateStr.includes('-') ? examDateStr : '2027-02-16';
  // Official CBSE exam start: 10:30:00 AM IST (+05:30)
  const targetMs = new Date(`${safeExam}T10:30:00+05:30`).getTime();

  let nowMs = Date.now();
  if (simulatedTodayDate && simulatedTodayDate.includes('-')) {
    const now = new Date();
    const [sy, sm, sd] = simulatedTodayDate.split('-').map(Number);
    const sim = new Date(sy, sm - 1, sd, now.getHours(), now.getMinutes(), now.getSeconds());
    nowMs = sim.getTime();
  }

  const diffMs = targetMs - nowMs;
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    const todayStr = simulatedTodayDate || getTodayDateString();
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isPast: todayStr > safeExam,
      isToday: todayStr === safeExam,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diffMs,
    isPast: false,
    isToday: days === 0,
  };
}

export function calculateChapterWeight(chapter: Chapter): number {
  const difficulty = chapter.userDifficulty || chapter.systemDifficulty;
  if (difficulty === 'EASY') return 1;
  if (difficulty === 'MODERATE') return 2;
  return 3; // HARD
}

export function computeAcademicPlanMetrics(
  todayDateStr: string,
  settings: UserSettings,
  subjects: AcademicSubject[],
  calendarEvents: CalendarEvent[] = []
): PreparationPlanMetrics {
  const examStartDate = settings.examDate || '2027-02-16';
  const countdown = calculateExamCountdown(todayDateStr, examStartDate);
  const totalCalendarDays = countdown.daysRemaining;

  // 1. Gather all chapters across selected subjects
  const allChapters = subjects.flatMap((s) => s.chapters);
  const totalChapters = allChapters.length;
  const completedChapters = allChapters.filter(
    (c) => c.readinessState === 'MASTERED' || c.progressPercent >= 100
  ).length;

  const totalWorkloadUnits = allChapters.reduce((acc, c) => acc + calculateChapterWeight(c), 0);
  const completedWorkloadUnits = allChapters
    .filter((c) => c.readinessState === 'MASTERED' || c.progressPercent >= 100)
    .reduce((acc, c) => acc + calculateChapterWeight(c), 0);
  const remainingWorkloadUnits = Math.max(0, totalWorkloadUnits - completedWorkloadUnits);

  const syllabusCompletionPercent =
    totalWorkloadUnits > 0
      ? Math.round((completedWorkloadUnits / totalWorkloadUnits) * 100)
      : 0;

  // 2. Calendar Intelligence: School Days vs Holidays vs Festivals
  let schoolDaysCount = 0;
  let holidaysCount = 0;
  let festivalsCount = 0;
  let estimatedStudyCapacityHours = 0;

  const schoolDayCapacity = settings.schoolDayStudyHours || 3.5;
  const holidayCapacity = settings.holidayStudyHours || 7.0;
  const festivalCapacity = settings.festivalStudyHours || 2.0;

  const schoolDaysConfig = settings.schoolDays || [1, 2, 3, 4, 5, 6];

  let iterDate = todayDateStr;
  for (let i = 0; i < totalCalendarDays; i++) {
    const [y, m, d] = iterDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayOfWeek = dateObj.getDay();

    // Check custom calendar event
    const calEvent = calendarEvents.find((e) => e.date === iterDate);
    const indianHoliday = OFFICIAL_INDIAN_HOLIDAYS_2026_2027.find((h) => h.date === iterDate);

    if (calEvent?.type === 'HOLIDAY' || indianHoliday?.type === 'SCHOOL_HOLIDAY') {
      holidaysCount++;
      estimatedStudyCapacityHours += holidayCapacity;
    } else if (indianHoliday?.type === 'FESTIVAL') {
      festivalsCount++;
      estimatedStudyCapacityHours += festivalCapacity;
    } else if (dayOfWeek === 0 || !schoolDaysConfig.includes(dayOfWeek)) {
      // Sunday or weekend off
      holidaysCount++;
      estimatedStudyCapacityHours += holidayCapacity;
    } else {
      // Regular school day
      schoolDaysCount++;
      estimatedStudyCapacityHours += schoolDayCapacity;
    }

    iterDate = addDaysToDate(iterDate, 1);
  }

  // 3. Revision Buffer Calculation (Default 25% of total remaining days reserved)
  const bufferPercent = Math.min(40, Math.max(15, settings.revisionBufferPercent || 25));
  const revisionBufferDays = Math.max(7, Math.round((totalCalendarDays * bufferPercent) / 100));

  // Target Syllabus Completion Date (Buffer reserved right before exam)
  const recommendedSyllabusCompletionDate = addDaysToDate(examStartDate, -revisionBufferDays);

  // Available days specifically for Phase 1 syllabus teaching
  const daysForSyllabusCompletion = Math.max(1, totalCalendarDays - revisionBufferDays);

  // 4. Generate 6-Phase Breakdown
  const phases: PreparationPlanPhase[] = [
    {
      phaseNumber: 1,
      name: 'PHASE 1 — SYLLABUS COMPLETION',
      jpTitle: '基礎完遂',
      description: 'Execute untouched chapters. Target hard & conceptual foundations first.',
      startDate: todayDateStr,
      endDate: recommendedSyllabusCompletionDate,
      durationDays: daysForSyllabusCompletion,
      status: 'ACTIVE',
    },
    {
      phaseNumber: 2,
      name: 'PHASE 2 — CONSOLIDATION & PROBLEM DRILLS',
      jpTitle: '演習定着',
      description: 'Solve past CBSE 10-year question banks and NCERT exemplar problems.',
      startDate: recommendedSyllabusCompletionDate,
      endDate: addDaysToDate(recommendedSyllabusCompletionDate, Math.max(3, Math.round(revisionBufferDays * 0.25))),
      durationDays: Math.max(3, Math.round(revisionBufferDays * 0.25)),
      status: 'UPCOMING',
    },
    {
      phaseNumber: 3,
      name: 'PHASE 3 — SYSTEMATIC CHAPTER-WISE REVISION',
      jpTitle: '全域復習',
      description: 'Spaced repetition cycles across all core formulas, reactions, and theorems.',
      startDate: addDaysToDate(recommendedSyllabusCompletionDate, Math.max(3, Math.round(revisionBufferDays * 0.25)) + 1),
      endDate: addDaysToDate(recommendedSyllabusCompletionDate, Math.max(6, Math.round(revisionBufferDays * 0.55))),
      durationDays: Math.max(3, Math.round(revisionBufferDays * 0.3)),
      status: 'UPCOMING',
    },
    {
      phaseNumber: 4,
      name: 'PHASE 4 — FULL-LENGTH MOCK TESTS & TIME AUDIT',
      jpTitle: '実戦模試',
      description: 'Timed 3-hour exam simulations in exact CBSE examination format.',
      startDate: addDaysToDate(recommendedSyllabusCompletionDate, Math.max(6, Math.round(revisionBufferDays * 0.55)) + 1),
      endDate: addDaysToDate(recommendedSyllabusCompletionDate, Math.max(9, Math.round(revisionBufferDays * 0.8))),
      durationDays: Math.max(3, Math.round(revisionBufferDays * 0.25)),
      status: 'UPCOMING',
    },
    {
      phaseNumber: 5,
      name: 'PHASE 5 — HIGH-YIELD FORMULA & DIAGRAM REVISION',
      jpTitle: '要点総覧',
      description: 'Condense notes to 1-pagers: definitions, error log audit, derivations.',
      startDate: addDaysToDate(recommendedSyllabusCompletionDate, Math.max(9, Math.round(revisionBufferDays * 0.8)) + 1),
      endDate: addDaysToDate(examStartDate, -3),
      durationDays: Math.max(2, Math.round(revisionBufferDays * 0.15)),
      status: 'UPCOMING',
    },
    {
      phaseNumber: 6,
      name: 'PHASE 6 — EXAM PROTOCOL // TARGETED PEAK',
      jpTitle: '本番態勢',
      description: 'Zero new material. Rest, mental calmness, formula sheets, peak recovery.',
      startDate: addDaysToDate(examStartDate, -2),
      endDate: examStartDate,
      durationDays: 3,
      status: 'UPCOMING',
    },
  ];

  // 5. Subject Distribution stats
  const subjectDistribution = subjects.map((sub) => {
    const sTotal = sub.chapters.length;
    const sComp = sub.chapters.filter((c) => c.progressPercent >= 100).length;
    const sPct = sTotal > 0 ? Math.round((sComp / sTotal) * 100) : 0;
    const remainingHours = sub.chapters
      .filter((c) => c.progressPercent < 100)
      .reduce((acc, c) => acc + (c.estimatedStudyHours * (1 - c.progressPercent / 100)), 0);

    return {
      subjectId: sub.id,
      subjectName: sub.name,
      totalChapters: sTotal,
      completedChapters: sComp,
      completionPercent: sPct,
      remainingHours: Math.round(remainingHours),
      color: sub.color,
    };
  });

  // 6. Weak Chapters identification
  const weakChapters = allChapters.filter((c) => {
    const isHard = (c.userDifficulty || c.systemDifficulty) === 'HARD';
    const isLowScore = c.testScores.some((t) => t.scorePercent < 70);
    const hasWeakAreas = c.weakAreas.length > 0;
    const isBehind = c.progressPercent < 50;
    return isHard && (isBehind || isLowScore || hasWeakAreas);
  });

  // 7. Tactical Alerts Generation
  const alerts: PreparationPlanMetrics['alerts'] = [];

  if (settings.examDateType === 'OFFICIAL') {
    alerts.push({
      type: 'INFO',
      message: 'Official CBSE 2027 board datesheet locked. Real-time timetable active.',
    });
  } else if (settings.examDateType === 'CUSTOM') {
    alerts.push({
      type: 'INFO',
      message: 'Custom exam countdown date active. Study capacity and buffer adjusted automatically.',
    });
  } else {
    alerts.push({
      type: 'INFO',
      message: 'Exam schedule currently on estimated official baseline (mid-February / March).',
    });
  }

  if (revisionBufferDays >= 20) {
    alerts.push({
      type: 'SUCCESS',
      message: `Strategic revision buffer secured: ${revisionBufferDays} days reserved before final exams.`,
    });
  } else {
    alerts.push({
      type: 'WARNING',
      message: `Revision buffer contracted to ${revisionBufferDays} days. Prioritize high-weight chapters.`,
    });
  }

  if (weakChapters.length > 0) {
    alerts.push({
      type: 'ALERT',
      message: `${weakChapters.length} high-friction chapters detected. System has increased their revision priority.`,
    });
  }

  return {
    totalCalendarDays,
    schoolDaysCount,
    holidaysCount,
    festivalsCount,
    availableStudyDays: totalCalendarDays,
    estimatedStudyCapacityHours: Math.round(estimatedStudyCapacityHours),
    totalWorkloadUnits,
    completedWorkloadUnits,
    remainingWorkloadUnits,
    syllabusCompletionPercent,
    revisionBufferDays,
    recommendedSyllabusCompletionDate,
    examStartDate,
    examDateType: settings.examDateType || 'ESTIMATED',
    phases,
    subjectDistribution,
    weakChapters,
    alerts,
  };
}

// Balanced Daily Subject Rotation generator (adapts dynamically to the user's selected subjects)
export function getRecommendedDailySubjects(
  dayOfWeek: number,
  activeSubjectNames?: string[]
): string[] {
  if (dayOfWeek === 0) {
    return ['Full Revision Block', 'Subject Mock Test'];
  }

  const pool =
    activeSubjectNames && activeSubjectNames.length > 0
      ? activeSubjectNames
      : ['Physics', 'Chemistry', 'Mathematics', 'English Core', 'Physical Education'];

  if (pool.length === 1) return [pool[0]];

  // Pair subjects cleanly across Mon (1) .. Sat (6)
  const firstIdx = ((dayOfWeek - 1) * 2) % pool.length;
  const secondIdx = (firstIdx + 1) % pool.length;
  return pool[firstIdx] === pool[secondIdx]
    ? [pool[firstIdx]]
    : [pool[firstIdx], pool[secondIdx]];
}
