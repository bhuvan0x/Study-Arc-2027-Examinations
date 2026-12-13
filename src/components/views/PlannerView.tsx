import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useFocus } from '../../context/FocusContext';
import {
  formatDateDisplay,
  formatDisplayDate,
  formatTime12h,
  addDaysToDate,
  getTodayDateString,
  formatMinutes,
  timeStringToMinutes,
} from '../../utils/dateUtils';
import { computeWorkloadBudget } from '../../utils/cognitiveEngine';
import { Task, DayType, TaskCategory } from '../../types';
import {
  AnimatedTabs,
  AnimatedCheckbox,
  AnimatedProgress,
  MotionEffect,
} from '../animate-ui/MotionPrimitives';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  Play,
  CalendarClock,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface PlannerViewProps {
  onOpenTaskModal: (task?: Task, defaultStart?: string, defaultEnd?: string) => void;
}

const CATEGORY_LABELS: Record<TaskCategory, string> = {
  ACADEMICS: 'Academics',
  FITNESS: 'Fitness',
  CODING: 'Coding',
  PROJECT: 'Project',
  READING: 'Reading',
  PERSONAL: 'Personal',
  RECOVERY: 'Recovery',
  OTHER: 'Other',
};

const PRIORITY_TEXT: Record<Task['priority'], { label: string; color: string }> = {
  CRITICAL: { label: 'Critical', color: 'text-rose-400' },
  HIGH: { label: 'High', color: 'text-amber-400' },
  NORMAL: { label: 'Normal', color: 'text-slate-500' },
  LOW: { label: 'Low', color: 'text-slate-600' },
};

export const PlannerView: React.FC<PlannerViewProps> = ({ onOpenTaskModal }) => {
  const {
    settings,
    currentDate,
    setCurrentDate,
    currentDayType,
    setDayTypeOverride,
    tasks,
    toggleTaskComplete,
    createOrUpdateTask,
    deleteTask,
    loadPresetForCurrentDate,
    clearCurrentDateTasks,
    whiteRoomMode,
    disciplineBreakdown,
    setActiveView,
  } = useApp();

  const { launchFocusFromTask } = useFocus();
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | TaskCategory>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const categories: TaskCategory[] = [
    'ACADEMICS',
    'FITNESS',
    'CODING',
    'PROJECT',
    'READING',
    'PERSONAL',
    'RECOVERY',
    'OTHER',
  ];

  const filteredTasks = useMemo(
    () =>
      tasks.filter((t) =>
        categoryFilter === 'ALL' ? true : t.category === categoryFilter
      ),
    [tasks, categoryFilter]
  );

  const incompleteTasks = useMemo(
    () => tasks.filter((t) => !t.completed),
    [tasks]
  );

  const totalPlannedMinutes = useMemo(() => {
    return tasks
      .filter((t) => t.category !== 'RECOVERY')
      .reduce((acc, t) => {
        const diff = timeStringToMinutes(t.endTime) - timeStringToMinutes(t.startTime);
        return acc + (diff > 0 ? diff : t.estimatedDurationMinutes || 45);
      }, 0);
  }, [tasks]);

  const budget = useMemo(
    () => computeWorkloadBudget(settings, currentDayType, totalPlannedMinutes),
    [settings, currentDayType, totalPlannedMinutes]
  );

  const handleDeferUnfinished = async () => {
    if (incompleteTasks.length === 0) return;
    const tomorrow = addDaysToDate(currentDate, 1);
    for (const task of incompleteTasks) {
      await createOrUpdateTask({ ...task, date: tomorrow });
    }
    setStatusNotice(
      `Deferred ${incompleteTasks.length} unfinished ${
        incompleteTasks.length === 1 ? 'block' : 'blocks'
      } to ${formatDisplayDate(tomorrow)}`
    );
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleApplyPreset = async (preset: DayType) => {
    await loadPresetForCurrentDate(preset);
    setStatusNotice(
      `Loaded ${preset === 'SCHOOL' ? 'School day' : 'Holiday'} template`
    );
    setTimeout(() => setStatusNotice(null), 3500);
  };

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  return (
    <div className="space-y-4 sm:space-y-6 max-w-6xl mx-auto">
      {/* Header & Date Navigator */}
      <MotionEffect delay={0}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="inline-flex items-center self-start rounded-xl border border-white/[0.08] bg-white/[0.02] p-0.5">
              <button
                onClick={() => setCurrentDate(addDaysToDate(currentDate, -1))}
                className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors"
                title="Previous day"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentDate(getTodayDateString())}
                className="px-3 h-9 sm:h-8 text-xs font-medium text-slate-200 hover:text-white transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentDate(addDaysToDate(currentDate, 1))}
                className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors"
                title="Next day"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-semibold tracking-tight text-white truncate">
                {formatDateDisplay(currentDate)}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                {tasks.length} blocks · {formatMinutes(totalPlannedMinutes)} planned ·{' '}
                {disciplineBreakdown.completedTasks} done
              </p>
            </div>
          </div>

          <AnimatedTabs<DayType>
            layoutId="planner-daytype-tabs"
            value={currentDayType}
            onChange={(val) => setDayTypeOverride(val)}
            whiteRoomMode={whiteRoomMode}
            fullWidth
            className="sm:w-auto sm:inline-flex"
            options={[
              { value: 'SCHOOL', label: 'School Day' },
              { value: 'HOLIDAY', label: 'Holiday' },
              { value: 'CUSTOM', label: 'Custom' },
            ]}
          />
        </div>
      </MotionEffect>

      {/* Sunsama-Inspired Workload Capacity Strip */}
      <MotionEffect delay={0.05}>
        <div className={`rounded-2xl border p-4 sm:p-5 ${surfaceClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <CalendarClock className="w-4 h-4 text-sky-400 shrink-0" />
              <div className="text-xs sm:text-sm text-slate-200">
                <span className="font-mono tabular-nums font-semibold text-white">
                  {budget.plannedHours}h
                </span>{' '}
                <span className="text-slate-400">of</span>{' '}
                <span className="font-mono tabular-nums font-semibold text-white">
                  {budget.targetHours}h
                </span>{' '}
                <span className="text-slate-400">budget</span>
              </div>
              <span className="text-slate-600">·</span>
              <span
                className={`text-xs font-medium ${
                  budget.status === 'OVERBOOKED'
                    ? 'text-rose-400'
                    : budget.status === 'STRETCH'
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {budget.status === 'OVERBOOKED'
                  ? `Over by ${budget.overbookedMinutes}m`
                  : budget.status === 'STRETCH'
                  ? 'Stretch load'
                  : 'Balanced'}
              </span>
            </div>

            {incompleteTasks.length > 0 && (
              <button
                onClick={handleDeferUnfinished}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors shrink-0 self-start sm:self-auto"
              >
                <span>Defer {incompleteTasks.length} to tomorrow</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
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

          {statusNotice && (
            <p className="text-xs text-emerald-400 mt-2.5">{statusNotice}</p>
          )}
        </div>
      </MotionEffect>

      {/* Action & Filter Toolbar */}
      <MotionEffect delay={0.08}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenTaskModal()}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New block
            </button>

            <button
              onClick={() => handleApplyPreset('SCHOOL')}
              className="px-3 h-9 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors"
            >
              School template
            </button>

            <button
              onClick={() => handleApplyPreset('HOLIDAY')}
              className="px-3 h-9 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors"
            >
              Holiday template
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | TaskCategory)}
              className="h-9 px-3 rounded-lg bg-[#11131b] border border-white/[0.08] text-xs text-slate-200 outline-none focus:border-violet-500/60"
            >
              <option value="ALL">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>

            {tasks.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={async () => {
                      await clearCurrentDateTasks();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 h-9 rounded-lg bg-rose-500/20 border border-rose-500/40 text-xs font-medium text-rose-300 hover:bg-rose-500/30 transition-colors"
                  >
                    Confirm clear
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-2 h-9 rounded-lg text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center border border-white/[0.07] text-slate-500 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                  title="Clear day schedule"
                  aria-label="Clear day schedule"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )
            )}
          </div>
        </div>
      </MotionEffect>

      {/* Clean Linear-Grade Block List */}
      <MotionEffect delay={0.11}>
        <div className={`rounded-2xl border overflow-hidden ${surfaceClass}`}>
          {filteredTasks.length === 0 ? (
            <div className="px-6 py-14 text-center space-y-3">
              <Clock className="w-6 h-6 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">
                No time blocks scheduled for this view.
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  onClick={() => onOpenTaskModal()}
                  className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors"
                >
                  Create block
                </button>
                <button
                  onClick={() => handleApplyPreset(currentDayType)}
                  className="px-3.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-300 transition-colors"
                >
                  Load {currentDayType === 'SCHOOL' ? 'School' : 'Holiday'} template
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {filteredTasks.map((task) => {
                const priorityMeta = PRIORITY_TEXT[task.priority];
                return (
                  <div
                    key={task.id}
                    className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 transition-colors ${
                      task.completed ? 'opacity-55' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="mt-0.5">
                        <AnimatedCheckbox
                          checked={task.completed}
                          onChange={() => toggleTaskComplete(task.id)}
                          accent={task.priority === 'CRITICAL' ? 'rose' : 'emerald'}
                          ariaLabel={`Toggle ${task.title}`}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tabular-nums text-slate-500">
                          <span className="text-slate-300">
                            {formatTime12h(task.startTime)} – {formatTime12h(task.endTime)}
                          </span>
                          <span>·</span>
                          <span>{CATEGORY_LABELS[task.category]}</span>
                          <span>·</span>
                          <span className={priorityMeta.color}>{priorityMeta.label}</span>
                          <span>·</span>
                          <span>{task.estimatedDurationMinutes}m</span>
                        </div>

                        <h3
                          onClick={() => onOpenTaskModal(task)}
                          className={`text-sm mt-1 cursor-pointer ${
                            task.completed
                              ? 'line-through text-slate-500'
                              : 'text-slate-100 font-medium hover:text-white'
                          }`}
                        >
                          {task.title}
                        </h3>

                        {task.description && (
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {task.tags.length > 0 && (
                          <div className="text-[11px] text-slate-500 mt-1.5">
                            {task.tags.map((t) => `#${t}`).join('  ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      {!task.completed && (
                        <button
                          onClick={() => {
                            launchFocusFromTask(task);
                            setActiveView('focus');
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-violet-500/12 hover:bg-violet-500/20 text-violet-300 text-xs font-medium transition-colors"
                          title="Start deep work session"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Focus
                        </button>
                      )}

                      <button
                        onClick={() => onOpenTaskModal(task)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                        title="Edit block"
                        aria-label="Edit block"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-white/[0.06] transition-colors"
                        title="Delete block"
                        aria-label="Delete block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </MotionEffect>
    </div>
  );
};
