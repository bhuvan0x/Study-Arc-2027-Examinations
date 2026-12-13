import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { useFocus } from '../../context/FocusContext';
import { DisciplineScoreDial } from '../dashboard/DisciplineScoreDial';
import { ExamCountdownSection } from '../academic/ExamCountdownSection';
import {
  SlidingNumber,
  MotionEffect,
  AnimatedTabs,
  AnimatedCheckbox,
  AnimatedProgress,
  SpotlightSurface,
} from '../animate-ui/MotionPrimitives';
import {
  getCircadianPhase,
  computeWorkloadBudget,
} from '../../utils/cognitiveEngine';
import {
  formatDisplayDate,
  formatTime12h,
  getCurrentTimeMinutes,
  parseTimeToMinutes,
  addDaysToDate,
} from '../../utils/dateUtils';
import { calculateDailyDisciplineScore } from '../../utils/scoring';
import { Task } from '../../types';
import {
  Play,
  Plus,
  Sunrise,
  Moon,
  ArrowRight,
  Clock,
  Sparkles,
  CalendarClock,
  Check,
  Pencil,
  Trash2,
  AudioLines,
  BookOpen,
  GraduationCap,
  BarChart3,
  ListChecks,
} from 'lucide-react';

interface DashboardViewProps {
  onOpenTaskModal: (task?: Task) => void;
  onOpenAAR: () => void;
  onOpenMorningBrief: () => void;
  onOpenNightReport: () => void;
  onOpenScoreBreakdown: () => void;
}

type MobileSection = 'TODAY' | 'EXAMS' | 'INSIGHTS';

const CATEGORY_LABELS: Record<Task['category'], string> = {
  ACADEMICS: 'Academics',
  FITNESS: 'Fitness',
  CODING: 'Coding',
  PROJECT: 'Project',
  READING: 'Reading',
  PERSONAL: 'Personal',
  RECOVERY: 'Recovery',
  OTHER: 'Other',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenTaskModal,
  onOpenAAR,
  onOpenMorningBrief,
  onOpenNightReport,
  onOpenScoreBreakdown,
}) => {
  const {
    settings,
    currentDate,
    effectiveToday,
    dayNumber,
    currentPlan,
    currentDayType,
    tasks,
    objectives,
    focusSessions,
    allTasks,
    allObjectives,
    allFocusSessions,
    disciplineBreakdown,
    streakStats,
    whiteRoomMode,
    toggleTaskComplete,
    createOrUpdateTask,
    updatePrimaryObjective,
    createObjective,
    toggleObjective,
    deleteObjective,
    setActiveView,
    knowledgeEntries,
    academicMetrics,
  } = useApp();

  const { launchFocusFromTask } = useFocus();

  const [mobileSection, setMobileSection] = useState<MobileSection>('TODAY');
  const [nowMinutes, setNowMinutes] = useState(getCurrentTimeMinutes());
  const [clockLabel, setClockLabel] = useState('');
  const [editingPrimary, setEditingPrimary] = useState(false);
  const [primaryDraft, setPrimaryDraft] = useState(currentPlan.primaryObjective || '');
  const [newObjectiveText, setNewObjectiveText] = useState('');
  const [rolloverNotice, setRolloverNotice] = useState<string | null>(null);

  useEffect(() => {
    setPrimaryDraft(currentPlan.primaryObjective || '');
  }, [currentPlan.primaryObjective]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
      setClockLabel(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  // Active & Next scheduled tasks
  const { currentBlock, nextBlock } = useMemo(() => {
    let active: Task | null = null;
    let upcoming: Task | null = null;

    for (const task of tasks) {
      const start = parseTimeToMinutes(task.startTime);
      const end = parseTimeToMinutes(task.endTime);
      if (nowMinutes >= start && nowMinutes < end) {
        active = task;
      } else if (!upcoming && start > nowMinutes && !task.completed) {
        upcoming = task;
      }
    }
    return { currentBlock: active, nextBlock: upcoming };
  }, [tasks, nowMinutes]);

  // Task completion counts & total planned duration
  const completedTasksCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const incompleteTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);
  const totalPlannedMinutes = useMemo(() => {
    return tasks
      .filter((t) => t.category !== 'RECOVERY')
      .reduce((acc, t) => {
        const diff = parseTimeToMinutes(t.endTime) - parseTimeToMinutes(t.startTime);
        return acc + (diff > 0 ? diff : t.estimatedDurationMinutes || 45);
      }, 0);
  }, [tasks]);

  const totalFocusMinutes = useMemo(
    () => focusSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0),
    [focusSessions]
  );

  // Endel-inspired circadian cognitive phase
  const circadian = useMemo(
    () => getCircadianPhase(settings.wakeTime, settings.sleepTime, nowMinutes),
    [settings.wakeTime, settings.sleepTime, nowMinutes]
  );

  // Sunsama-inspired realistic daily workload budget
  const budget = useMemo(
    () => computeWorkloadBudget(settings, currentDayType, totalPlannedMinutes),
    [settings, currentDayType, totalPlannedMinutes]
  );

  // Whoop/GitHub-inspired 14-day consistency strip
  const consistency14d = useMemo(() => {
    const days: { date: string; shortLabel: string; score: number; isCurrent: boolean }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = addDaysToDate(effectiveToday, -i);
      const dTasks = allTasks.filter((t) => t.date === d);
      const dObjs = allObjectives.filter((o) => o.date === d);
      const dFocus = allFocusSessions.filter((f) => f.date === d);
      const res = calculateDailyDisciplineScore(dTasks, dObjs, dFocus);
      const parsed = new Date(`${d}T00:00:00`);
      const shortLabel = parsed.toLocaleDateString([], { weekday: 'narrow' });
      days.push({
        date: d,
        shortLabel,
        score: dTasks.length === 0 && dFocus.length === 0 ? 0 : Math.round(res.score),
        isCurrent: d === currentDate,
      });
    }
    return days;
  }, [effectiveToday, allTasks, allObjectives, allFocusSessions, currentDate]);

  // Knowledge entries due for spaced repetition review
  const dueReviewsCount = useMemo(
    () => knowledgeEntries.filter((k) => k.nextReviewDate <= effectiveToday).length,
    [knowledgeEntries, effectiveToday]
  );

  const handleDeferUnfinished = async () => {
    if (incompleteTasks.length === 0) return;
    const tomorrow = addDaysToDate(currentDate, 1);
    for (const task of incompleteTasks) {
      await createOrUpdateTask({
        ...task,
        date: tomorrow,
      });
    }
    setRolloverNotice(
      `Moved ${incompleteTasks.length} unfinished ${
        incompleteTasks.length === 1 ? 'task' : 'tasks'
      } to ${formatDisplayDate(tomorrow)}`
    );
    setTimeout(() => setRolloverNotice(null), 4000);
  };

  const handleSavePrimaryObjective = async () => {
    const clean = primaryDraft.trim();
    if (clean) {
      await updatePrimaryObjective(clean);
    }
    setEditingPrimary(false);
  };

  const handleAddObjective = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newObjectiveText.trim();
    if (!clean) return;
    await createObjective('SECONDARY', clean);
    setNewObjectiveText('');
  };

  const handleStartFocus = (task: Task) => {
    launchFocusFromTask(task);
    setActiveView('focus');
  };

  const dayTypeLabel =
    currentDayType === 'SCHOOL'
      ? 'School day'
      : currentDayType === 'HOLIDAY'
      ? 'Holiday'
      : 'Custom schedule';

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  // Reusable Section Blocks (rendered cleanly in Desktop grid OR tabbed on Phone/Tablet)
  const primaryDirectiveCard = (
    <div className={`rounded-2xl border px-4 sm:px-5 py-3.5 sm:py-4 ${surfaceClass}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-medium text-slate-500 mb-1">
            Primary objective for today
          </div>
          {editingPrimary ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={primaryDraft}
                onChange={(e) => setPrimaryDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSavePrimaryObjective();
                  if (e.key === 'Escape') setEditingPrimary(false);
                }}
                autoFocus
                className="flex-1 min-w-0 bg-white/[0.04] border border-violet-500/50 rounded-lg px-3 py-2 text-sm text-white outline-none"
                placeholder="Define today's non-negotiable outcome…"
              />
              <button
                onClick={handleSavePrimaryObjective}
                className="px-3.5 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors shrink-0"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditingPrimary(true)}
              className="group flex items-center gap-2 text-left max-w-full min-h-[28px]"
            >
              <span className="text-sm sm:text-base font-medium text-slate-100 group-hover:text-white transition-colors truncate">
                {currentPlan.primaryObjective || 'Set your single most important objective…'}
              </span>
              <Pencil className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-300 transition-colors shrink-0" />
            </button>
          )}
        </div>

        {dueReviewsCount > 0 && (
          <button
            onClick={() => setActiveView('knowledge')}
            className="hidden md:flex items-center gap-2 text-xs text-slate-400 hover:text-violet-300 transition-colors shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-violet-400" />
            <span>{dueReviewsCount} recall cards due</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );

  const activeFocusBlockCard = (currentBlock || nextBlock) && (
    <div className={`rounded-2xl border p-4 sm:p-5 ${surfaceClass}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="min-w-0">
          <div className="text-xs text-violet-400 font-medium">
            {currentBlock ? 'In progress now' : 'Up next'}
          </div>
          <h3 className="text-base font-semibold text-white mt-0.5 truncate">
            {(currentBlock || nextBlock)?.title}
          </h3>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {formatTime12h((currentBlock || nextBlock)!.startTime)} –{' '}
            {formatTime12h((currentBlock || nextBlock)!.endTime)} ·{' '}
            {CATEGORY_LABELS[(currentBlock || nextBlock)!.category]}
          </div>
        </div>
        <button
          onClick={() => handleStartFocus((currentBlock || nextBlock)!)}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 sm:h-9 w-full sm:w-auto rounded-xl sm:rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white shrink-0 transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Start Focus Session
        </button>
      </div>
    </div>
  );

  const todayScheduleCard = (
    <div className={`rounded-2xl border overflow-hidden ${surfaceClass}`}>
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-white/[0.06] flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">Today’s Schedule</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {completedTasksCount} of {tasks.length} blocks completed
          </p>
        </div>
        <button
          onClick={() => onOpenTaskModal()}
          className="flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white px-3 h-9 sm:h-8 rounded-lg bg-white/[0.03] sm:bg-transparent hover:bg-white/[0.06] transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add block
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="px-4 py-10 text-center space-y-3">
          <Clock className="w-6 h-6 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-400">No blocks scheduled for today yet.</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={() => onOpenTaskModal()}
              className="px-4 h-10 sm:h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors"
            >
              Create first block
            </button>
            <button
              onClick={() => setActiveView('planner')}
              className="px-4 h-10 sm:h-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-300 transition-colors"
            >
              Load daily template
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.05]">
          {tasks.map((task) => {
            const isCurrent = currentBlock?.id === task.id;
            return (
              <div
                key={task.id}
                className={`group flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 min-h-[56px] transition-colors ${
                  isCurrent ? 'bg-violet-500/[0.05]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <AnimatedCheckbox
                    checked={task.completed}
                    onChange={() => toggleTaskComplete(task.id)}
                    accent={task.priority === 'CRITICAL' ? 'rose' : 'emerald'}
                    ariaLabel={`Mark ${task.title} complete`}
                  />

                  <div
                    onClick={() => onOpenTaskModal(task)}
                    className="min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-sm truncate transition-colors ${
                          task.completed
                            ? 'line-through text-slate-500'
                            : 'text-slate-100 font-medium'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.priority === 'CRITICAL' && !task.completed && (
                        <span className="text-[11px] text-rose-400 shrink-0">
                          · Critical
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums truncate">
                      {formatTime12h(task.startTime)} – {formatTime12h(task.endTime)} ·{' '}
                      {CATEGORY_LABELS[task.category]}
                    </div>
                  </div>
                </div>

                {/* Touch-ready subtle action buttons */}
                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                  {!task.completed && (
                    <button
                      onClick={() => handleStartFocus(task)}
                      className="w-9 h-9 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-violet-300 hover:bg-white/[0.06] transition-colors"
                      title="Start focus timer for this task"
                      aria-label="Start focus timer"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => onOpenTaskModal(task)}
                    className="w-9 h-9 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                    title="Edit task"
                    aria-label="Edit task"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const dailyObjectivesCard = (
    <div className={`rounded-2xl border p-4 sm:p-5 ${surfaceClass}`}>
      <div className="flex items-center justify-between mb-3.5">
        <h3 className="text-sm font-semibold text-white">Daily Objectives</h3>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {objectives.filter((o) => o.completed).length}/{objectives.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {objectives.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            Add 2–3 concrete outcomes you want finished before sleep.
          </p>
        ) : (
          objectives.map((obj) => (
            <div
              key={obj.id}
              className="group flex items-start justify-between gap-2.5 py-1"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="mt-0.5">
                  <AnimatedCheckbox
                    checked={obj.completed}
                    onChange={() => toggleObjective(obj.id)}
                    accent={obj.type === 'PRIMARY' ? 'violet' : 'emerald'}
                    ariaLabel={`Toggle objective ${obj.text}`}
                  />
                </div>
                <span
                  className={`text-xs leading-relaxed ${
                    obj.completed ? 'line-through text-slate-500' : 'text-slate-200'
                  }`}
                >
                  {obj.text}
                </span>
              </div>
              <button
                onClick={() => deleteObjective(obj.id)}
                className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all p-1"
                aria-label="Delete objective"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleAddObjective}
        className="mt-4 pt-3 border-t border-white/[0.06] flex items-center gap-2"
      >
        <input
          type="text"
          value={newObjectiveText}
          onChange={(e) => setNewObjectiveText(e.target.value)}
          placeholder="Add an objective…"
          className="flex-1 bg-transparent text-xs text-slate-200 placeholder:text-slate-600 outline-none min-h-[36px]"
        />
        <button
          type="submit"
          disabled={!newObjectiveText.trim()}
          className="w-9 h-9 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 transition-colors"
          aria-label="Add objective"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );

  const circadianCard = (
    <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
            <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span>Cognitive window</span>
            <span>·</span>
            <span>{circadian.windowLabel}</span>
          </div>
          <h2 className="text-base font-semibold text-white mt-1">{circadian.label}</h2>
        </div>
        <span className="font-mono tabular-nums text-xs text-slate-300 shrink-0">
          {circadian.energyPercent}% energy
        </span>
      </div>

      <div className="mt-3">
        <AnimatedProgress
          value={circadian.energyPercent}
          colorClass={
            whiteRoomMode
              ? 'bg-white'
              : circadian.energyPercent >= 80
              ? 'bg-emerald-400'
              : circadian.energyPercent >= 60
              ? 'bg-violet-400'
              : 'bg-amber-400'
          }
          heightClass="h-1.5"
        />
      </div>

      <p className="text-xs text-slate-400 mt-3 leading-relaxed">
        {circadian.recommendedWork}
      </p>

      <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400 flex items-center gap-1.5 min-w-0">
          <AudioLines className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">
            Soundscape: <strong className="text-slate-200 font-medium">{circadian.recommendedAudio}</strong>
          </span>
        </span>
        <button
          onClick={() => setActiveView('focus')}
          className="text-xs font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors shrink-0"
        >
          Enter Focus Lab
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </SpotlightSurface>
  );

  const workloadCard = (
    <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
            <CalendarClock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Daily workload budget</span>
            <span>·</span>
            <span>{dayTypeLabel}</span>
          </div>
          <h2 className="text-base font-semibold text-white mt-1">
            <span className="font-mono tabular-nums">{budget.plannedHours}h</span>
            <span className="text-slate-500 font-normal"> planned of </span>
            <span className="font-mono tabular-nums">{budget.targetHours}h</span>
          </h2>
        </div>
        <span
          className={`text-xs font-medium shrink-0 ${
            budget.status === 'OVERBOOKED'
              ? 'text-rose-400'
              : budget.status === 'STRETCH'
              ? 'text-amber-400'
              : 'text-emerald-400'
          }`}
        >
          {budget.status === 'OVERBOOKED'
            ? `Over ${budget.overbookedMinutes}m`
            : budget.status === 'STRETCH'
            ? 'Stretch load'
            : budget.status === 'LIGHT'
            ? 'Room available'
            : 'Balanced'}
        </span>
      </div>

      <div className="mt-3">
        <AnimatedProgress
          value={budget.utilizationPercent}
          colorClass={
            whiteRoomMode
              ? 'bg-white'
              : budget.status === 'OVERBOOKED'
              ? 'bg-rose-500'
              : budget.status === 'STRETCH'
              ? 'bg-amber-400'
              : 'bg-sky-400'
          }
          heightClass="h-1.5"
        />
      </div>

      <p className="text-xs text-slate-400 mt-3 leading-relaxed">
        {rolloverNotice
          ? rolloverNotice
          : budget.status === 'OVERBOOKED'
          ? 'Schedule exceeds realistic daily capacity. Defer lower-priority blocks to protect focus quality.'
          : 'Your planned blocks fit cleanly within your sustainable focus budget.'}
      </p>

      <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          {incompleteTasks.length} unfinished {incompleteTasks.length === 1 ? 'block' : 'blocks'}
        </span>
        <div className="flex items-center gap-3">
          {incompleteTasks.length > 0 && (
            <button
              onClick={handleDeferUnfinished}
              className="text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              Defer to tomorrow
            </button>
          )}
          <button
            onClick={() => setActiveView('planner')}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors"
          >
            Open Planner
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </SpotlightSurface>
  );

  const consistencyStripCard = (
    <div className={`rounded-2xl border p-4 sm:p-5 ${surfaceClass}`}>
      <div className="flex items-center justify-between mb-4 gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">14-Day Consistency</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily discipline trend across the last two weeks
          </p>
        </div>
        <button
          onClick={() => setActiveView('analytics')}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors shrink-0"
        >
          Analytics
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-14 gap-1 sm:gap-1.5 items-end h-20 pt-2">
        {consistency14d.map((day, i) => {
          const barHeight = day.score === 0 ? 10 : Math.max(16, day.score);
          const barColor = whiteRoomMode
            ? day.score >= 75
              ? 'bg-white'
              : day.score > 0
              ? 'bg-neutral-500'
              : 'bg-neutral-800'
            : day.score >= 80
            ? 'bg-emerald-400/90'
            : day.score >= 55
            ? 'bg-violet-400/90'
            : day.score > 0
            ? 'bg-amber-400/80'
            : 'bg-white/[0.07]';

          return (
            <div
              key={day.date}
              className="flex flex-col items-center gap-1.5 h-full justify-end group"
              title={`${formatDisplayDate(day.date)}: ${day.score}/100`}
            >
              <div className="w-full flex-1 flex items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${barHeight}%` }}
                  transition={{
                    type: 'spring',
                    stiffness: 180,
                    damping: 22,
                    delay: i * 0.02,
                  }}
                  className={`w-full rounded-sm transition-opacity group-hover:opacity-100 ${barColor} ${
                    day.isCurrent ? 'ring-1 ring-white/50' : 'opacity-85'
                  }`}
                />
              </div>
              <span
                className={`text-[10px] font-mono ${
                  day.isCurrent ? 'text-white font-semibold' : 'text-slate-600'
                }`}
              >
                {day.shortLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const reflectionCard = (
    <div className={`rounded-2xl border p-4 sm:p-5 ${surfaceClass}`}>
      <h3 className="text-sm font-semibold text-white">End-of-Day Reflection</h3>
      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
        Close the loop before sleep. Log what worked, identify friction, and lock in tomorrow’s first block.
      </p>
      <button
        onClick={onOpenAAR}
        className="mt-4 w-full h-10 sm:h-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-xs font-medium text-slate-200 hover:text-white transition-colors flex items-center justify-center gap-1.5"
      >
        Open Daily Review
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-6 max-w-6xl mx-auto">
      {/* Top Focal Bar */}
      <MotionEffect delay={0}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-mono tabular-nums truncate">
              Day {dayNumber} · {formatDisplayDate(currentDate)} · {dayTypeLabel}
            </p>
            <h1 className="text-xl sm:text-[26px] lg:text-[28px] font-semibold tracking-tight text-white mt-0.5 sm:mt-1 truncate">
              Good work ahead, {settings.name || 'Operator'}
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <span className="text-sm font-mono tabular-nums text-slate-400 mr-1">
              {clockLabel}
            </span>
            <button
              onClick={onOpenMorningBrief}
              className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors whitespace-nowrap"
            >
              <Sunrise className="w-3.5 h-3.5 text-amber-400" />
              Morning Brief
            </button>
            <button
              onClick={onOpenNightReport}
              className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors whitespace-nowrap"
            >
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
              Night Report
            </button>
          </div>
        </div>
      </MotionEffect>

      {/* Unified KPI Strip (Compact 2×2 on Phone/Tablet, 4-Column Row on Desktop) */}
      <MotionEffect delay={0.04}>
        <div
          className={`rounded-2xl border grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-white/[0.06] overflow-hidden ${surfaceClass}`}
        >
          <button
            onClick={onOpenScoreBreakdown}
            className="p-3.5 sm:p-5 text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="text-[11px] sm:text-xs text-slate-500">Discipline score</div>
            <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
              <SlidingNumber
                number={disciplineBreakdown.score}
                className="text-xl sm:text-2xl font-semibold text-white"
              />
              <span className="text-[11px] font-mono text-slate-500">/ 100</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 truncate">
              {Math.round(disciplineBreakdown.scheduleAdherencePercent)}% adherence
            </div>
          </button>

          <button
            onClick={() => setActiveView('planner')}
            className="p-3.5 sm:p-5 text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="text-[11px] sm:text-xs text-slate-500">Completed today</div>
            <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
              <SlidingNumber
                number={completedTasksCount}
                className="text-xl sm:text-2xl font-semibold text-white"
              />
              <span className="text-[11px] font-mono text-slate-500">/ {tasks.length}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 truncate">
              {incompleteTasks.length} remaining
            </div>
          </button>

          <button
            onClick={() => setActiveView('analytics')}
            className="p-3.5 sm:p-5 text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="text-[11px] sm:text-xs text-slate-500">Active streak</div>
            <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
              <SlidingNumber
                number={streakStats.currentStreak}
                suffix="d"
                className="text-xl sm:text-2xl font-semibold text-white"
              />
              <span className="text-[11px] font-mono text-slate-500">
                best {streakStats.longestStreak}d
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 truncate">
              Target {settings.streakMinimumPercent}%
            </div>
          </button>

          <button
            onClick={() => setActiveView('focus')}
            className="p-3.5 sm:p-5 text-left hover:bg-white/[0.02] transition-colors"
          >
            <div className="text-[11px] sm:text-xs text-slate-500">Deep focus</div>
            <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5">
              <SlidingNumber
                number={totalFocusMinutes}
                suffix="m"
                className="text-xl sm:text-2xl font-semibold text-white"
              />
              <span className="text-[11px] font-mono text-slate-500 truncate">
                {focusSessions.length} {focusSessions.length === 1 ? 'log' : 'logs'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 truncate">
              Board {academicMetrics.syllabusCompletionPercent}% ready
            </div>
          </button>
        </div>
      </MotionEffect>

      {/* =====================================================================
          PHONE & TABLET FOCUSED TABBED VIEW (< lg)
          Prevents 12 stacked cards from overwhelming small & medium screens!
         ===================================================================== */}
      <div className="lg:hidden space-y-4">
        <AnimatedTabs<MobileSection>
          layoutId="dashboard-mobile-sections"
          value={mobileSection}
          onChange={setMobileSection}
          whiteRoomMode={whiteRoomMode}
          fullWidth
          options={[
            {
              value: 'TODAY',
              label: 'Today',
              icon: <ListChecks className="w-3.5 h-3.5" />,
              count: incompleteTasks.length > 0 ? incompleteTasks.length : undefined,
            },
            {
              value: 'EXAMS',
              label: 'Exams',
              icon: <GraduationCap className="w-3.5 h-3.5" />,
            },
            {
              value: 'INSIGHTS',
              label: 'Insights',
              icon: <BarChart3 className="w-3.5 h-3.5" />,
            },
          ]}
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mobileSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="space-y-4"
          >
            {mobileSection === 'TODAY' && (
              <>
                {primaryDirectiveCard}
                {activeFocusBlockCard}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-7">{todayScheduleCard}</div>
                  <div className="md:col-span-5 space-y-4">
                    {dailyObjectivesCard}
                    {reflectionCard}
                  </div>
                </div>
              </>
            )}

            {mobileSection === 'EXAMS' && <ExamCountdownSection variant="dashboard" />}

            {mobileSection === 'INSIGHTS' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {circadianCard}
                  {workloadCard}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <DisciplineScoreDial
                    breakdown={disciplineBreakdown}
                    whiteRoomMode={whiteRoomMode}
                    onClick={onOpenScoreBreakdown}
                  />
                  {consistencyStripCard}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* =====================================================================
          DESKTOP FULL COMMAND CENTER LAYOUT (lg: 1024px+)
          Preserves the rich multi-panel overview on wide screens
         ===================================================================== */}
      <div className="hidden lg:block space-y-6">
        <MotionEffect delay={0.06}>{primaryDirectiveCard}</MotionEffect>

        <MotionEffect delay={0.09}>
          <ExamCountdownSection variant="dashboard" />
        </MotionEffect>

        <MotionEffect delay={0.11}>
          <div className="grid grid-cols-2 gap-4">
            {circadianCard}
            {workloadCard}
          </div>
        </MotionEffect>

        <div className="grid grid-cols-12 gap-6 items-start">
          <div className="col-span-8 space-y-6">
            {activeFocusBlockCard && <MotionEffect delay={0.13}>{activeFocusBlockCard}</MotionEffect>}
            <MotionEffect delay={0.16}>{todayScheduleCard}</MotionEffect>
            <MotionEffect delay={0.19}>{consistencyStripCard}</MotionEffect>
          </div>

          <div className="col-span-4 space-y-6">
            <MotionEffect delay={0.14}>
              <DisciplineScoreDial
                breakdown={disciplineBreakdown}
                whiteRoomMode={whiteRoomMode}
                onClick={onOpenScoreBreakdown}
              />
            </MotionEffect>
            <MotionEffect delay={0.18}>{dailyObjectivesCard}</MotionEffect>
            <MotionEffect delay={0.21}>{reflectionCard}</MotionEffect>
          </div>
        </div>
      </div>
    </div>
  );
};
