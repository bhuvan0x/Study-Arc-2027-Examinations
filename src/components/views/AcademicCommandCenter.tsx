import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useFocus } from '../../context/FocusContext';
import {
  StudentClass,
  ChapterDifficulty,
  ReadinessState,
  Chapter,
} from '../../types/academic';
import { calculateExamCountdown } from '../../utils/academicEngine';
import { formatDateShort, getTodayDateString } from '../../utils/dateUtils';
import { ExamCountdownSection } from '../academic/ExamCountdownSection';
import { AnimatedTabs } from '../animate-ui/MotionPrimitives';
import {
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  BookOpen,
  Layers,
  Calendar,
  Crosshair,
} from 'lucide-react';

type AcademicMobileTab = 'OVERVIEW' | 'CHAPTERS' | 'ROADMAP';

export const AcademicCommandCenter: React.FC = () => {
  const {
    settings,
    setStudentClass,
    setExamSchedule,
    effectiveToday,
    setSimulatedTodayDate,
    academicSubjects,
    academicMetrics,
    syllabusMeta,
    updateStudentDifficulty,
    updateReadinessState,
    recordChapterTestScore,
    checkSyllabusUpdates,
    syncAcademicTargetToPlanner,
    setActiveView,
    whiteRoomMode,
  } = useApp();

  const { launchFocusFromAcademic } = useFocus();

  const [mobileTab, setMobileTab] = useState<AcademicMobileTab>('OVERVIEW');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<string>('ALL');
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateNotification, setUpdateNotification] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Score Entry modal state
  const [scoreModalChapter, setScoreModalChapter] = useState<Chapter | null>(null);
  const [testNameInput, setTestNameInput] = useState('CBSE Sectional Test');
  const [scorePercentInput, setScorePercentInput] = useState<number>(75);

  // Simulated date edit state
  const [isSimulatingDate, setIsSimulatingDate] = useState(false);
  const [simDateInput, setSimDateInput] = useState(effectiveToday);

  // Exam Date Edit
  const [isEditingExamDate, setIsEditingExamDate] = useState(false);
  const [examDateInput, setExamDateInput] = useState(settings.examDate);
  const [examTypeInput, setExamTypeInput] = useState(settings.examDateType);

  const countdown = calculateExamCountdown(effectiveToday, settings.examDate);

  // Ensure selectedSubjectId stays valid if subjects change in Settings
  const effectiveSelectedSubjectId =
    selectedSubjectId === 'ALL' || academicSubjects.some((s) => s.id === selectedSubjectId)
      ? selectedSubjectId
      : 'ALL';

  // Filter chapters
  const allChapters = academicSubjects.flatMap((s) => s.chapters);
  const filteredChapters = allChapters.filter((ch) => {
    if (effectiveSelectedSubjectId !== 'ALL' && ch.subjectId !== effectiveSelectedSubjectId) return false;
    const finalDiff = ch.userDifficulty || ch.systemDifficulty;
    if (difficultyFilter !== 'ALL' && finalDiff !== difficultyFilter) return false;
    if (readinessFilter !== 'ALL' && ch.readinessState !== readinessFilter) return false;
    return true;
  });

  const handleManualSyllabusCheck = async () => {
    setIsCheckingUpdate(true);
    const result = await checkSyllabusUpdates(true);
    setUpdateNotification(result.message);
    setIsCheckingUpdate(false);
    setTimeout(() => setUpdateNotification(null), 5000);
  };

  const handleSyncToPlanner = async () => {
    const count = await syncAcademicTargetToPlanner();
    if (count > 0) {
      setSyncStatus(`Scheduled ${count} priority academic blocks into today's timeline.`);
      setTimeout(() => setSyncStatus(null), 4000);
    } else {
      setSyncStatus('All current syllabus targets are already mastered.');
      setTimeout(() => setSyncStatus(null), 3000);
    }
  };

  const handleSaveExamDate = async (e: React.FormEvent) => {
    e.preventDefault();
    await setExamSchedule(examDateInput, examTypeInput);
    setIsEditingExamDate(false);
  };

  const handleApplySimulatedDate = async () => {
    await setSimulatedTodayDate(simDateInput);
    setIsSimulatingDate(false);
  };

  const handleResetSimulatedDate = async () => {
    await setSimulatedTodayDate('');
    setSimDateInput(getTodayDateString());
    setIsSimulatingDate(false);
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scoreModalChapter) {
      await recordChapterTestScore(scoreModalChapter.id, testNameInput, Number(scorePercentInput));
      setScoreModalChapter(null);
    }
  };

  const handleSelectSubjectFromCountdown = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setMobileTab('CHAPTERS');
  };

  const showSection = (tab: AcademicMobileTab) =>
    mobileTab === tab ? 'block' : 'hidden lg:block';

  return (
    <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto text-xs">
      {/* 1. Official CBSE Header & Class Switcher */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4 transition-colors ${
          whiteRoomMode
            ? 'bg-neutral-950 border-neutral-800 text-neutral-200'
            : 'bg-[#11131b] border-white/[0.07] text-slate-100'
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] text-slate-400 mb-1">
            <GraduationCap className="w-4 h-4 text-violet-400 shrink-0" />
            <span className="font-medium text-violet-300">CBSE {settings.academicYear}</span>
            <span className="text-slate-600">·</span>
            <span className="font-mono text-slate-300">Class {settings.studentClass}</span>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              {syllabusMeta.statusText}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-semibold text-white">
            CBSE Syllabus &amp; Exam Mastery
          </h1>
        </div>

        {/* Class Switcher & Verification Trigger */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#090a0f] border border-white/[0.08] rounded-xl p-1">
            {(['9', '10', '11', '12'] as StudentClass[]).map((cls) => (
              <button
                key={cls}
                onClick={() => setStudentClass(cls)}
                className={`px-2.5 h-8 sm:h-7 rounded-lg text-[11px] font-semibold transition ${
                  settings.studentClass === cls
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Class {cls}
              </button>
            ))}
          </div>

          <button
            onClick={handleManualSyllabusCheck}
            disabled={isCheckingUpdate}
            className="px-3 h-10 sm:h-9 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-slate-200 flex items-center gap-1.5 transition"
            title="Check official CBSE curriculum updates"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                isCheckingUpdate ? 'animate-spin text-violet-400' : 'text-slate-400'
              }`}
            />
            <span className="hidden sm:inline">Verify Syllabus</span>
          </button>
        </div>
      </div>

      {/* Update notification toast */}
      {updateNotification && (
        <div className="p-3 rounded-xl border border-violet-500/40 bg-violet-950/30 text-violet-200 text-xs flex items-center justify-between">
          <span>{updateNotification}</span>
          <button onClick={() => setUpdateNotification(null)} className="text-violet-400 hover:text-white px-2">
            ✕
          </button>
        </div>
      )}

      {/* Mobile & Tablet Section Tabs (< lg) — Keeps One Clean Focus Per Screen */}
      <div className="lg:hidden">
        <AnimatedTabs<AcademicMobileTab>
          layoutId="academics-mobile-tabs"
          value={mobileTab}
          onChange={setMobileTab}
          whiteRoomMode={whiteRoomMode}
          fullWidth
          options={[
            {
              value: 'OVERVIEW',
              label: 'Overview',
              icon: <Calendar className="w-3.5 h-3.5" />,
            },
            {
              value: 'CHAPTERS',
              label: 'Chapters',
              icon: <BookOpen className="w-3.5 h-3.5" />,
              count: filteredChapters.length,
            },
            {
              value: 'ROADMAP',
              label: 'Roadmap',
              icon: <Layers className="w-3.5 h-3.5" />,
            },
          ]}
        />
      </div>

      {/* ===================================================================
          TAB 1 (OVERVIEW): Countdown, Capacity Audit & Subject Meters
         =================================================================== */}
      <div className={`${showSection('OVERVIEW')} space-y-4 sm:space-y-6`}>
        {/* Official 2027 CBSE Exam Date Sheet Analyzer & Live Day Timer */}
        <ExamCountdownSection
          variant="academics"
          onSelectSubject={handleSelectSubjectFromCountdown}
        />

        {/* Board Exam Window & Usable Capacity Audit */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Countdown Hero */}
          <div className="p-4 sm:p-5 rounded-2xl border border-violet-500/25 bg-[#11131b] lg:col-span-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                <span className="font-medium text-violet-300">
                  {settings.studentClass === '10' || settings.studentClass === '12'
                    ? 'Board Examination'
                    : 'Annual Examination'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {settings.examDateType}
                </span>
              </div>

              <div className="my-3 sm:my-4 text-center">
                <div className="text-5xl sm:text-6xl font-bold font-mono tracking-tighter text-white tabular-nums">
                  {countdown.daysRemaining}
                </div>
                <div className="text-xs text-violet-300 font-medium mt-1">
                  Days remaining
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-2 flex items-center justify-center gap-2">
                  <span>{countdown.monthsRemaining} mo</span>
                  <span>·</span>
                  <span>{countdown.weeksRemaining} wk</span>
                  <span>·</span>
                  <span>{formatDateShort(settings.examDate)}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.06] mt-3 flex items-center justify-between">
              <button
                onClick={() => setIsEditingExamDate(true)}
                className="text-xs text-violet-400 hover:text-violet-300 py-1"
              >
                Adjust Exam Date
              </button>
              <button
                onClick={() => setIsSimulatingDate(true)}
                className="text-xs text-slate-400 hover:text-white py-1"
              >
                Simulate Date
              </button>
            </div>
          </div>

          {/* Usable Capacity & Workload Balance */}
          <div className="p-4 sm:p-5 rounded-2xl border border-white/[0.07] bg-[#11131b] lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Usable Preparation Capacity
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Net study hours after school days, holidays, and revision buffers
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-400">
                {academicMetrics.syllabusCompletionPercent}% ready
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <div className="p-3 rounded-xl bg-[#090a0f]/80 border border-white/[0.06]">
                <div className="text-[11px] text-slate-500">School days</div>
                <div className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-slate-100 mt-1">
                  {academicMetrics.schoolDaysCount}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {settings.schoolDayStudyHours}h / day
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#090a0f]/80 border border-white/[0.06]">
                <div className="text-[11px] text-slate-500">Holidays</div>
                <div className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-violet-300 mt-1">
                  {academicMetrics.holidaysCount}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {settings.holidayStudyHours}h / day
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#090a0f]/80 border border-white/[0.06]">
                <div className="text-[11px] text-slate-500">Est. capacity</div>
                <div className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-sky-300 mt-1">
                  {academicMetrics.estimatedStudyCapacityHours}h
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Focused hours
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#090a0f]/80 border border-white/[0.06]">
                <div className="text-[11px] text-slate-500">Revision buffer</div>
                <div className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-amber-300 mt-1">
                  {academicMetrics.revisionBufferDays}d
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Pre-exam mocks
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#090a0f]/80 border border-violet-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                <span className="text-violet-300 font-medium">Target completion: </span>
                <span className="text-white font-semibold font-mono">
                  {formatDateShort(academicMetrics.recommendedSyllabusCompletionDate)}
                </span>
                <span className="text-slate-500 block sm:inline sm:ml-2 mt-0.5 sm:mt-0">
                  Protects {academicMetrics.revisionBufferDays} days for mocks &amp; revision
                </span>
              </div>

              <button
                onClick={handleSyncToPlanner}
                className="w-full sm:w-auto px-4 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium text-xs transition shrink-0"
              >
                Sync to Planner
              </button>
            </div>

            {syncStatus && (
              <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs">
                {syncStatus}
              </div>
            )}
          </div>
        </div>

        {/* Subject Syllabus Progress Meters */}
        <div className="p-4 sm:p-5 rounded-2xl border border-white/[0.07] bg-[#11131b] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <h2 className="text-sm font-semibold text-white">Subject Progress</h2>
            <span className="text-xs font-mono font-semibold text-violet-300">
              {academicMetrics.syllabusCompletionPercent}% overall
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {academicMetrics.subjectDistribution.map((sub) => (
              <button
                type="button"
                key={sub.subjectId}
                onClick={() => handleSelectSubjectFromCountdown(sub.subjectId)}
                className="p-3.5 rounded-xl bg-[#090a0f]/80 border border-white/[0.06] hover:border-violet-500/40 space-y-2 text-left transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-100 truncate">{sub.subjectName}</span>
                  <span className="text-xs font-mono font-semibold text-violet-300 shrink-0">
                    {sub.completionPercent}%
                  </span>
                </div>
                <div className="w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${sub.completionPercent}%`, backgroundColor: sub.color }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>{sub.completedChapters}/{sub.totalChapters} ch</span>
                  <span>{sub.remainingHours}h left</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===================================================================
          TAB 3 (ROADMAP & HEATMAP): Syllabus Heatmap + 6-Phase Roadmap
         =================================================================== */}
      <div className={`${showSection('ROADMAP')} space-y-4 sm:space-y-6`}>
        {/* Visual Syllabus Heatmap */}
        <div className="p-4 sm:p-5 rounded-2xl border border-white/[0.07] bg-[#11131b] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Syllabus Heatmap</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tap any chapter tile to log a quiz or mock score
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
              <span className="text-emerald-400">Mastered</span>
              <span>·</span>
              <span className="text-amber-400">Revised</span>
              <span>·</span>
              <span className="text-sky-400">Practicing</span>
              <span>·</span>
              <span className="text-orange-400">Learning</span>
            </div>
          </div>

          <div className="space-y-3.5">
            {academicSubjects.map((sub) => (
              <div key={sub.id} className="space-y-1.5">
                <div className="text-xs font-medium text-slate-300 flex items-center justify-between">
                  <span>
                    {sub.name} <span className="text-slate-500 font-mono">({sub.code})</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {sub.chapters.length} ch
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sub.chapters.map((ch) => {
                    let bgColor = 'bg-slate-800/80 border-slate-700/80 text-slate-400';
                    if (ch.progressPercent >= 100) bgColor = 'bg-emerald-950/80 border-emerald-500/70 text-emerald-200';
                    else if (ch.progressPercent >= 75) bgColor = 'bg-amber-950/80 border-amber-500/70 text-amber-200';
                    else if (ch.progressPercent >= 50) bgColor = 'bg-sky-950/80 border-sky-500/70 text-sky-200';
                    else if (ch.progressPercent >= 25) bgColor = 'bg-orange-950/80 border-orange-500/70 text-orange-200';

                    const isHard = (ch.userDifficulty || ch.systemDifficulty) === 'HARD';

                    return (
                      <button
                        type="button"
                        key={ch.id}
                        className={`px-2.5 py-1.5 min-h-[32px] rounded-lg border text-[11px] font-mono flex items-center gap-1.5 cursor-pointer hover:ring-1 hover:ring-violet-400 transition ${bgColor}`}
                        onClick={() => setScoreModalChapter(ch)}
                        title={`${ch.name} (${ch.progressPercent}% - ${ch.readinessState})`}
                      >
                        <span className="font-semibold">Ch{ch.chapterNumber}</span>
                        <span className="truncate max-w-[130px] hidden sm:inline font-sans">
                          {ch.name}
                        </span>
                        {isHard && <span className="text-rose-400 font-bold">•</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6-Phase Strategic Roadmap */}
        <div className="p-4 sm:p-5 rounded-2xl border border-white/[0.07] bg-[#11131b] space-y-4">
          <h2 className="text-sm font-semibold text-white border-b border-white/[0.06] pb-3">
            Preparation Phases Roadmap
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {academicMetrics.phases.map((ph) => (
              <div
                key={ph.phaseNumber}
                className={`p-4 rounded-xl border transition-all ${
                  ph.status === 'ACTIVE'
                    ? 'bg-violet-950/25 border-violet-500/50'
                    : 'bg-[#090a0f]/70 border-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-violet-300">{ph.name}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      ph.status === 'ACTIVE' ? 'text-emerald-400 font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {ph.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{ph.description}</p>
                <div className="text-[11px] font-mono text-slate-500 mt-3 border-t border-white/[0.06] pt-2 flex justify-between">
                  <span>
                    {formatDateShort(ph.startDate)} → {formatDateShort(ph.endDate)}
                  </span>
                  <span className="text-slate-300">{ph.durationDays}d</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===================================================================
          TAB 2 (CHAPTERS): Chapter Mastery & Interactive Matrix
         =================================================================== */}
      <div className={`${showSection('CHAPTERS')}`}>
        <div className="p-4 sm:p-5 rounded-2xl border border-white/[0.07] bg-[#11131b] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/[0.06] pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Chapter Mastery ({filteredChapters.length})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Rate difficulty, update readiness, or launch a focused study block
              </p>
            </div>

            {/* Responsive Filter Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto">
              <select
                value={effectiveSelectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="px-3 h-10 sm:h-9 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-200 text-xs focus:outline-none focus:border-violet-500"
              >
                <option value="ALL">All Subjects</option>
                {academicSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-3 h-10 sm:h-9 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-200 text-xs focus:outline-none focus:border-violet-500"
              >
                <option value="ALL">All Difficulty</option>
                <option value="HARD">Hard</option>
                <option value="MODERATE">Moderate</option>
                <option value="EASY">Easy</option>
              </select>

              <select
                value={readinessFilter}
                onChange={(e) => setReadinessFilter(e.target.value)}
                className="px-3 h-10 sm:h-9 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-200 text-xs focus:outline-none focus:border-violet-500"
              >
                <option value="ALL">All Readiness</option>
                <option value="NOT_STARTED">Not Started</option>
                <option value="LEARNING">Learning</option>
                <option value="PRACTICING">Practicing</option>
                <option value="REVISED">Revised</option>
                <option value="MASTERED">Mastered</option>
              </select>
            </div>
          </div>

          {/* Chapters List */}
          <div className="space-y-2.5">
            {filteredChapters.map((chapter) => {
              const currentDiff = chapter.userDifficulty || chapter.systemDifficulty;
              const subject = academicSubjects.find((s) => s.id === chapter.subjectId);

              return (
                <div
                  key={chapter.id}
                  className="p-3.5 sm:p-4 rounded-xl border border-white/[0.06] bg-[#090a0f]/75 hover:border-white/[0.12] transition flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  {/* Chapter Identity */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 font-mono mb-1">
                      <span>
                        {subject?.name || 'CBSE'} · Ch {chapter.chapterNumber}
                      </span>
                      <span>·</span>
                      <span>{chapter.estimatedStudyHours}h</span>
                      <span>·</span>
                      <span
                        className={
                          currentDiff === 'HARD'
                            ? 'text-rose-400 font-medium'
                            : currentDiff === 'MODERATE'
                            ? 'text-amber-400 font-medium'
                            : 'text-emerald-400 font-medium'
                        }
                      >
                        {currentDiff}
                      </span>
                    </div>

                    <h3 className="text-sm font-medium text-white leading-snug">
                      {chapter.name}
                    </h3>

                    {chapter.weakAreas.length > 0 && (
                      <div className="text-[11px] text-rose-300 mt-1 truncate">
                        Weak areas: {chapter.weakAreas.join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Touch-Friendly Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 bg-[#11131b] border border-white/[0.08] rounded-lg p-0.5">
                      {(['EASY', 'MODERATE', 'HARD'] as ChapterDifficulty[]).map((d) => (
                        <button
                          key={d}
                          onClick={() => updateStudentDifficulty(chapter.id, d)}
                          className={`w-7 h-7 rounded-md text-[10px] font-semibold transition ${
                            currentDiff === d
                              ? 'bg-violet-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                          title={`Set difficulty to ${d}`}
                        >
                          {d[0]}
                        </button>
                      ))}
                    </div>

                    <select
                      value={chapter.readinessState}
                      onChange={(e) => {
                        const state = e.target.value as ReadinessState;
                        let prog = 0;
                        if (state === 'LEARNING') prog = 25;
                        if (state === 'PRACTICING') prog = 50;
                        if (state === 'REVISED') prog = 75;
                        if (state === 'MASTERED') prog = 100;
                        updateReadinessState(chapter.id, state, prog);
                      }}
                      className="flex-1 sm:flex-initial px-2.5 h-9 rounded-lg bg-[#11131b] border border-white/[0.08] text-slate-200 text-xs focus:outline-none"
                    >
                      <option value="NOT_STARTED">Not Started (0%)</option>
                      <option value="LEARNING">Learning (25%)</option>
                      <option value="PRACTICING">Practicing (50%)</option>
                      <option value="REVISED">Revised (75%)</option>
                      <option value="MASTERED">Mastered (100%)</option>
                    </select>

                    <button
                      onClick={() => {
                        launchFocusFromAcademic(
                          subject?.name || 'CBSE',
                          chapter.name,
                          chapter.id,
                          chapter.subjectId,
                          90
                        );
                        setActiveView('focus');
                      }}
                      className="px-3 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium flex items-center gap-1.5 transition shrink-0"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Focus</span>
                    </button>

                    <button
                      onClick={() => setScoreModalChapter(chapter)}
                      className="px-3 h-9 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300 hover:text-white text-xs transition shrink-0"
                    >
                      {chapter.testScores.length > 0
                        ? `${chapter.testScores[0].scorePercent}%`
                        : '+ Score'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal for Logging Test Score */}
      {scoreModalChapter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#11131b] border border-white/[0.1] rounded-2xl p-5 text-slate-200 shadow-2xl">
            <h3 className="text-sm font-semibold text-white mb-1">Log Test / Quiz Score</h3>
            <p className="text-xs text-violet-300 mb-4 truncate">{scoreModalChapter.name}</p>

            <form onSubmit={handleSaveScore} className="space-y-3.5">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Assessment Title</label>
                <input
                  type="text"
                  required
                  value={testNameInput}
                  onChange={(e) => setTestNameInput(e.target.value)}
                  className="w-full px-3 h-10 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-100 text-xs focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">Score Percentage (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={scorePercentInput}
                  onChange={(e) => setScorePercentInput(Number(e.target.value))}
                  className="w-full px-3 h-10 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-100 text-xs focus:outline-none focus:border-violet-500"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Scores below 70% automatically flag weak areas for priority revision.
                </span>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setScoreModalChapter(null)}
                  className="px-4 h-10 rounded-xl border border-white/[0.08] text-slate-400 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium"
                >
                  Save Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Adjusting Exam Date */}
      {isEditingExamDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#11131b] border border-white/[0.1] rounded-2xl p-5 text-slate-200 shadow-2xl">
            <h3 className="text-sm font-semibold text-white mb-1">Configure Exam Schedule</h3>
            <p className="text-xs text-slate-400 mb-4">
              Set expected or official CBSE exam start date.
            </p>

            <form onSubmit={handleSaveExamDate} className="space-y-3.5">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Exam Start Date</label>
                <input
                  type="date"
                  required
                  value={examDateInput}
                  onChange={(e) => setExamDateInput(e.target.value)}
                  className="w-full px-3 h-10 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-100 text-xs focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">Schedule Type</label>
                <select
                  value={examTypeInput}
                  onChange={(e) => setExamTypeInput(e.target.value as any)}
                  className="w-full px-3 h-10 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-100 text-xs focus:outline-none"
                >
                  <option value="ESTIMATED">Estimated (Mid-Feb / March Baseline)</option>
                  <option value="OFFICIAL">Official (CBSE Published Date Sheet)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingExamDate(false)}
                  className="px-4 h-10 rounded-xl border border-white/[0.08] text-slate-400 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Simulating Today's Date */}
      {isSimulatingDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#11131b] border border-white/[0.1] rounded-2xl p-5 text-slate-200 shadow-2xl">
            <h3 className="text-sm font-semibold text-white mb-1">Simulate Today’s Date</h3>
            <p className="text-xs text-slate-400 mb-4">
              Test your preparation plan and countdown from any calendar date.
            </p>

            <div className="space-y-3.5">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Target Simulated Date</label>
                <input
                  type="date"
                  value={simDateInput}
                  onChange={(e) => setSimDateInput(e.target.value)}
                  className="w-full px-3 h-10 bg-[#090a0f] border border-white/[0.08] rounded-xl text-slate-100 text-xs focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleResetSimulatedDate}
                  className="text-xs text-rose-400 hover:text-rose-300"
                >
                  Reset to Today
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSimulatingDate(false)}
                    className="px-4 h-10 rounded-xl border border-white/[0.08] text-slate-400 hover:text-white text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleApplySimulatedDate}
                    className="px-4 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium"
                  >
                    Apply Date
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
