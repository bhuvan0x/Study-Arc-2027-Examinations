import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatDisplayDate } from '../../utils/dateUtils';
import { StudyArcLogo } from './StudyArcLogo';
import {
  Search,
  Plus,
  Zap,
  ChevronRight,
  Sunrise,
  Moon,
} from 'lucide-react';

interface HeaderProps {
  onNewTask: () => void;
  onOpenCommandPalette: () => void;
  onOpenQuickCapture: () => void;
  onOpenMorningBrief: () => void;
  onOpenNightReport: () => void;
  onOpenScoreBreakdown: () => void;
}

const VIEW_TITLES: Record<string, string> = {
  dashboard: 'Command Center',
  planner: 'Daily Planner',
  academics: 'Academics',
  focus: 'Focus Lab',
  training: 'Training Lab',
  strategy: 'Strategy Lab',
  projects: 'Project Lab',
  career: 'Career Lab',
  creator: 'Creator Lab',
  knowledge: 'Knowledge Lab',
  calendar: 'Calendar',
  goals: 'Goals',
  analytics: 'Analytics',
  review: 'Daily Review',
  settings: 'Settings',
};

export const Header: React.FC<HeaderProps> = ({
  onNewTask,
  onOpenCommandPalette,
  onOpenQuickCapture,
  onOpenMorningBrief,
  onOpenNightReport,
  onOpenScoreBreakdown,
}) => {
  const {
    currentDate,
    dayNumber,
    disciplineBreakdown,
    whiteRoomMode,
    activeView,
    setActiveView,
  } = useApp();

  const viewTitle = VIEW_TITLES[activeView] || 'Workspace';

  return (
    <header
      className={`sticky top-0 z-30 h-12 md:h-14 border-b backdrop-blur-xl transition-colors ${
        whiteRoomMode
          ? 'bg-black/90 border-white/[0.08]'
          : 'bg-[#090a0f]/88 border-white/[0.07]'
      }`}
    >
      <div className="h-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand + Clean Page Context */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-2 group text-left shrink-0 min-h-[40px]"
            aria-label="Go to Study Arc Command Center"
          >
            <StudyArcLogo
              size={26}
              monochrome={whiteRoomMode}
              className="shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <span className="hidden sm:inline text-sm font-semibold tracking-tight text-slate-100 group-hover:text-white transition-colors whitespace-nowrap">
              Study Arc
            </span>
          </button>

          <ChevronRight className="hidden sm:block w-3.5 h-3.5 text-slate-600 shrink-0" />

          <span className="text-sm font-semibold sm:font-medium text-slate-100 sm:text-slate-300 truncate">
            {viewTitle}
          </span>

          <span className="hidden lg:inline text-slate-700 select-none">·</span>

          <span className="hidden lg:inline text-xs font-mono tabular-nums text-slate-500 truncate whitespace-nowrap">
            Day {dayNumber} · {formatDisplayDate(currentDate)}
          </span>
        </div>

        {/* Zone 2: Command Search Trigger (Tablet & Desktop) */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center justify-between gap-3 w-full max-w-[240px] lg:max-w-xs px-3 h-8 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-white/[0.12] text-slate-400 hover:text-slate-200 transition-colors"
          title="Open Command Palette (⌘K)"
        >
          <span className="flex items-center gap-2 text-xs truncate">
            <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Search or jump to…</span>
          </span>
          <kbd className="text-[10px] font-mono text-slate-500 bg-white/[0.04] border border-white/[0.08] px-1.5 py-0.5 rounded shrink-0">
            ⌘K
          </kbd>
        </button>

        {/* Zone 3: Right Actions (Lean on Phone, Full on Desktop) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Phone & Small Tablet Search Trigger */}
          <button
            onClick={onOpenCommandPalette}
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-colors"
            title="Search (⌘K)"
            aria-label="Open Command Palette"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Compact Score Link (Desktop) */}
          <button
            onClick={onOpenScoreBreakdown}
            className="hidden lg:flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] transition-colors whitespace-nowrap shrink-0"
            title="View Discipline Score Breakdown"
          >
            <span className="text-slate-500">Score</span>
            <span className="font-mono tabular-nums font-semibold text-slate-100">
              {disciplineBreakdown.score}
            </span>
          </button>

          {/* Ritual Quick Triggers (Large Desktop) */}
          <button
            onClick={onOpenMorningBrief}
            className="hidden xl:flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/[0.04] transition-colors"
            title="Morning Briefing"
            aria-label="Morning Briefing"
          >
            <Sunrise className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenNightReport}
            className="hidden xl:flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-white/[0.04] transition-colors"
            title="Night Report"
            aria-label="Night Report"
          >
            <Moon className="w-4 h-4" />
          </button>

          {/* Quick Capture (Tablet & Desktop; on Phone lives in Bottom Sheet) */}
          <button
            onClick={onOpenQuickCapture}
            className="hidden sm:flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition-colors whitespace-nowrap shrink-0"
            title="Quick Capture (⌘⇧Space)"
          >
            <Zap className="w-3.5 h-3.5 text-violet-400" />
            <span className="hidden lg:inline">Capture</span>
          </button>

          {/* Primary CTA */}
          <button
            onClick={onNewTask}
            className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-8 rounded-lg text-xs font-medium bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-600/20 transition-colors whitespace-nowrap shrink-0"
            title="New Task (N)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
};
