import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  analyzeDateSheet2027,
  CBSE_2027_DATESHEET_META,
  CBSEStream,
  AnalyzedExamPaper,
} from '../../data/cbseDateSheet2027';
import { calculatePreciseExamCountdown } from '../../utils/academicEngine';
import { formatDisplayDate } from '../../utils/dateUtils';
import {
  SlidingNumber,
  AnimatedTabs,
  AnimatedProgress,
  SpotlightSurface,
} from '../animate-ui/MotionPrimitives';
import {
  Calendar,
  Clock,
  AlertTriangle,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface ExamCountdownSectionProps {
  variant?: 'dashboard' | 'academics';
  onSelectSubject?: (subjectId: string) => void;
}

const STREAM_STORAGE_KEY = 'winter_arc_cbse_stream_v2';

export const ExamCountdownSection: React.FC<ExamCountdownSectionProps> = ({
  variant = 'dashboard',
  onSelectSubject,
}) => {
  const {
    settings,
    effectiveToday,
    academicMetrics,
    whiteRoomMode,
    setActiveView,
  } = useApp();

  const studentClass = settings.studentClass || '12';
  const isClass12Or11 = studentClass === '12' || studentClass === '11';

  const [stream, setStream] = useState<CBSEStream>(() => {
    try {
      const saved = localStorage.getItem(STREAM_STORAGE_KEY) as CBSEStream | null;
      return saved || 'MY_SUBJECTS';
    } catch {
      return 'MY_SUBJECTS';
    }
  });

  // Mobile/Tablet progressive disclosure states to keep screens calm & uncluttered
  const [showAllMobilePapers, setShowAllMobilePapers] = useState(false);
  const [showMobileStrategy, setShowMobileStrategy] = useState(false);

  const handleStreamChange = (next: CBSEStream) => {
    setStream(next);
    try {
      localStorage.setItem(STREAM_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const analysis = useMemo(
    () =>
      analyzeDateSheet2027(
        studentClass,
        isClass12Or11 ? stream : 'MY_SUBJECTS',
        effectiveToday,
        settings.selectedSubjects
      ),
    [studentClass, isClass12Or11, stream, effectiveToday, settings.selectedSubjects]
  );

  // User can click any paper to focus the live timer on that subject
  const [selectedPaperId, setSelectedPaperId] = useState<string | null>(null);

  const focusedPaper: AnalyzedExamPaper | null = useMemo(() => {
    if (selectedPaperId) {
      const found = analysis.papers.find((p) => p.id === selectedPaperId);
      if (found) return found;
    }
    return analysis.nextPaper;
  }, [analysis, selectedPaperId]);

  const targetDate = focusedPaper?.date || settings.examDate || '2027-02-16';

  const [timer, setTimer] = useState(() =>
    calculatePreciseExamCountdown(targetDate, settings.simulatedTodayDate)
  );

  useEffect(() => {
    const tick = () => {
      setTimer(calculatePreciseExamCountdown(targetDate, settings.simulatedTodayDate));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetDate, settings.simulatedTodayDate]);

  // Match subject completion % from academicMetrics when available
  const subjectProgressById = useMemo(() => {
    const map = new Map<string, { percent: number; remainingHours: number }>();
    for (const sub of academicMetrics.subjectDistribution) {
      map.set(sub.subjectId, {
        percent: sub.completionPercent,
        remainingHours: sub.remainingHours,
      });
    }
    return map;
  }, [academicMetrics.subjectDistribution]);

  const displayedPapers =
    variant === 'dashboard' ? analysis.papers.slice(0, 5) : analysis.papers;

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  const getGapMeta = (paper: AnalyzedExamPaper) => {
    if (paper.gapPressure === 'FIRST') {
      return { text: 'Opening paper', color: 'text-violet-400' };
    }
    if (paper.gapPressure === 'CRUNCH') {
      return {
        text: `${paper.fullPrepGapDays}d gap · Crunch`,
        color: 'text-rose-400',
      };
    }
    if (paper.gapPressure === 'GENEROUS') {
      return {
        text: `${paper.fullPrepGapDays}d gap · Buffer`,
        color: 'text-emerald-400',
      };
    }
    return {
      text: `${paper.fullPrepGapDays}d gap`,
      color: 'text-slate-400',
    };
  };

  return (
    <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-4 sm:p-5 lg:p-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 sm:pb-4 border-b border-white/[0.06]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-400 flex-wrap">
            <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-violet-400 shrink-0" />
            <span className="font-medium text-violet-300">CBSE 2027 Date Sheet</span>
            <span className="text-slate-600">·</span>
            <span>Class {isClass12Or11 ? '12' : '10'}</span>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span className="hidden sm:inline text-slate-500 font-mono">
              {isClass12Or11
                ? CBSE_2027_DATESHEET_META.class12Window
                : CBSE_2027_DATESHEET_META.class10Window}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-semibold text-white mt-1 truncate">
            {focusedPaper
              ? `Countdown to ${focusedPaper.subject}`
              : 'Board Examination Countdown'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isClass12Or11 && (
            <AnimatedTabs<CBSEStream>
              layoutId={`cbse-stream-tabs-${variant}`}
              value={stream}
              onChange={(val) => {
                handleStreamChange(val);
                setSelectedPaperId(null);
              }}
              whiteRoomMode={whiteRoomMode}
              options={[
                { value: 'MY_SUBJECTS', label: 'My Subjects' },
                { value: 'SCIENCE_PCM', label: 'PCM' },
                { value: 'SCIENCE_PCB', label: 'PCB' },
                { value: 'COMMERCE', label: 'Commerce' },
                { value: 'ALL', label: 'All' },
              ]}
            />
          )}

          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            <button
              onClick={() => setActiveView('settings')}
              className="text-xs font-medium text-slate-400 hover:text-white transition-colors px-2 py-1"
            >
              Edit subjects
            </button>

            {variant === 'dashboard' && (
              <button
                onClick={() => setActiveView('academics')}
                className="text-xs font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors shrink-0"
              >
                Full analysis
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Day Timer + Strategic Gap Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 py-4 sm:py-5 border-b border-white/[0.06] items-center">
        {/* Live 4-Unit Countdown Timer */}
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-500 mb-2.5 sm:mb-3 font-mono tabular-nums truncate">
            <Clock className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span className="truncate">
              {focusedPaper
                ? `${formatDisplayDate(focusedPaper.date)}, 2027 · ${focusedPaper.timing} · ${focusedPaper.code}`
                : `${formatDisplayDate(targetDate)} · 10:30 AM IST`}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
            {[
              { label: 'Days', value: timer.days, pad: false, accent: 'text-white' },
              { label: 'Hours', value: timer.hours, pad: true, accent: 'text-slate-100' },
              { label: 'Mins', value: timer.minutes, pad: true, accent: 'text-slate-200' },
              { label: 'Secs', value: timer.seconds, pad: true, accent: 'text-violet-300' },
            ].map((unit) => (
              <div
                key={unit.label}
                className={`rounded-xl border px-1.5 sm:px-3 py-2.5 sm:py-4 text-center ${
                  whiteRoomMode
                    ? 'bg-black border-neutral-800'
                    : 'bg-[#090a0f]/80 border-white/[0.07]'
                }`}
              >
                <div
                  className={`text-xl sm:text-3xl lg:text-4xl font-semibold tracking-tight ${unit.accent}`}
                >
                  <SlidingNumber number={unit.value} padStart={unit.pad} />
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1">{unit.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile/Tablet Collapsible Strategy Summary (< lg) */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobileStrategy((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06] text-left"
          >
            <div className="flex items-center gap-2 min-w-0 text-xs">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="text-slate-300 truncate">
                {analysis.crunchPapers.length > 0
                  ? `Crunch gap: ${analysis.crunchPapers[0].subject} (${analysis.crunchPapers[0].fullPrepGapDays}d)`
                  : `Prep strategy & ${analysis.papers.length} papers overview`}
              </span>
            </div>
            {showMobileStrategy ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
            )}
          </button>

          {showMobileStrategy && (
            <div className="mt-2.5 px-3 py-3 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-2.5 text-xs">
              {focusedPaper && (
                <p className="text-slate-300 leading-relaxed">{focusedPaper.strategicNote}</p>
              )}
              {analysis.crunchPapers.length > 0 && (
                <p className="text-slate-400 leading-relaxed pt-2 border-t border-white/[0.06]">
                  <span className="text-rose-300 font-medium">Tightest gaps:</span>{' '}
                  {analysis.crunchPapers
                    .map((p) => `${p.subject} (${p.fullPrepGapDays}d)`)
                    .join(', ')}
                </p>
              )}
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>{analysis.papers.length} papers · {analysis.examSpanDays}d span</span>
                <span>{academicMetrics.syllabusCompletionPercent}% ready</span>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Full Date Sheet Intelligence Summary (lg+) */}
        <div className="hidden lg:block lg:col-span-5 space-y-3">
          {focusedPaper && (
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-200">
                Strategy for {focusedPaper.subject}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {focusedPaper.strategicNote}
              </p>
            </div>
          )}

          {analysis.crunchPapers.length > 0 && (
            <div className="pt-3 border-t border-white/[0.06] flex items-start gap-2 text-xs">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-slate-400 leading-relaxed">
                <span className="text-rose-300 font-medium">Tightest prep gap:</span>{' '}
                {analysis.crunchPapers
                  .map((p) => `${p.subject} (${p.fullPrepGapDays}d)`)
                  .join(', ')}{' '}
                — complete syllabus &amp; mocks before exams start.
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
            <span>{analysis.papers.length} papers · {analysis.examSpanDays}d exam span</span>
            <span>Syllabus {academicMetrics.syllabusCompletionPercent}% ready</span>
          </div>
        </div>
      </div>

      {/* Subject-by-Subject Official Schedule */}
      <div className="pt-3.5 sm:pt-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-medium text-slate-400 truncate">
            {variant === 'dashboard'
              ? 'Tap any subject to target timer'
              : 'Official 2027 schedule & gap analysis'}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-500 font-mono shrink-0">
            Released Nov 6, 2026
          </span>
        </div>

        <div className={`rounded-xl border divide-y divide-white/[0.05] overflow-hidden ${surfaceClass}`}>
          {displayedPapers.map((paper, idx) => {
            const isSelected = focusedPaper?.id === paper.id;
            const gap = getGapMeta(paper);
            const prog = paper.subjectId ? subjectProgressById.get(paper.subjectId) : undefined;
            const hideOnMobileCompact = !showAllMobilePapers && idx >= 2;

            return (
              <div
                key={paper.id}
                onClick={() => setSelectedPaperId(paper.id)}
                className={`${
                  hideOnMobileCompact ? 'hidden md:flex' : 'flex'
                } px-3.5 sm:px-4 py-3 flex-row items-center justify-between gap-2.5 cursor-pointer transition-colors min-h-[58px] ${
                  isSelected ? 'bg-violet-500/[0.08]' : 'hover:bg-white/[0.025]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-sm font-medium truncate ${
                        paper.isPast ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {paper.subject}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      · {paper.code}
                    </span>
                    {isSelected && (
                      <span className="text-[11px] text-violet-400 font-medium">
                        · Active
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {formatDisplayDate(paper.date)}
                    </span>
                    <span>·</span>
                    <span className={gap.color}>{gap.text}</span>
                    {prog && (
                      <span className="hidden sm:inline text-slate-400">
                        · {prog.percent}% ready ({prog.remainingHours}h left)
                      </span>
                    )}
                  </div>

                  {variant === 'academics' && (
                    <p className="hidden sm:block text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {paper.strategicNote}
                    </p>
                  )}

                  {variant === 'academics' && prog && (
                    <div className="mt-2 max-w-xs">
                      <AnimatedProgress
                        value={prog.percent}
                        colorClass={prog.percent >= 80 ? 'bg-emerald-400' : 'bg-violet-400'}
                        heightClass="h-1"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  {paper.isPast ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Done</span>
                    </span>
                  ) : (
                    <div className="text-right">
                      <div className="text-xs sm:text-sm font-mono tabular-nums font-semibold text-white whitespace-nowrap">
                        {paper.isToday ? 'Today' : `${paper.daysLeft}d left`}
                      </div>
                      <div className="hidden sm:block text-[10px] font-mono text-slate-500">
                        10:30 AM IST
                      </div>
                    </div>
                  )}

                  {variant === 'academics' && paper.subjectId && onSelectSubject && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectSubject(paper.subjectId!);
                      }}
                      className="px-2.5 h-8 sm:h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                    >
                      Chapters
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Show All / Show Fewer Papers Toggle */}
        {displayedPapers.length > 2 && (
          <button
            type="button"
            onClick={() => setShowAllMobilePapers((prev) => !prev)}
            className="md:hidden mt-2.5 w-full h-10 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] text-xs font-medium text-slate-300 flex items-center justify-center gap-1.5 transition-colors"
          >
            {showAllMobilePapers ? (
              <>
                <span>Show fewer papers</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>Show all {displayedPapers.length} scheduled papers</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        )}
      </div>
    </SpotlightSurface>
  );
};
