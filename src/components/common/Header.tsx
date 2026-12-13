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
      className={`sticky top-0 z-30 h-14 border-b backdrop-blur-xl transition-colors ${
        whiteRoomMode
          ? 'bg-black/90 border-white/[0.08]'
          : 'bg-[#090a0f]/82 border-white/[0.07]'
      }`}
    >
      <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Breadcrumb + Quiet Day Context */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-2.5 group text-left shrink-0"
          >
            <StudyArcLogo
              size={28}
              monochrome={whiteRoomMode}
              className="shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-sm font-semibold tracking-tight text-slate-100 group-hover:text-white transition-colors">
              Study Arc
            </span>
          </button>

          <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />

          <span className="text-sm font-medium text-slate-300 truncate">
            {viewTitle}
          </span>

          <span className="hidden md:inline text-slate-700 select-none">·</span>

          <span className="hidden md:inline text-xs font-mono tabular-nums text-slate-500 truncate">
            Day {dayNumber} · {formatDisplayDate(currentDate)}
          </span>
        </div>

        {/* Zone 2: Command Search Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden sm:flex items-center justify-between gap-3 w-full max-w-xs px-3 h-8 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-white/[0.12] text-slate-400 hover:text-slate-200 transition-colors"
          title="Open Command Palette (⌘K)"
        >
          <span className="flex items-center gap-2 text-xs truncate">
            <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Search or jump to…</span>
          </span>
          <kbd className="text-[10px] font-mono text-slate-500 bg-white/[0.04] border border-white/[0.08] px-1.5 py-0.5 rounded">
            ⌘K
          </kbd>
        </button>

        {/* Zone 3: Primary Actions & Quiet Score */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Mobile Search Icon */}
          <button
            onClick={onOpenCommandPalette}
            className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-colors"
            title="Search (⌘K)"
            aria-label="Open Command Palette"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Compact Score Link */}
          <button
            onClick={onOpenScoreBreakdown}
            className="hidden lg:flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] transition-colors"
            title="View Discipline Score Breakdown"
          >
            <span className="text-slate-500">Score</span>
            <span className="font-mono tabular-nums font-semibold text-slate-100">
              {disciplineBreakdown.score}
            </span>
          </button>

          {/* Ritual Quick Triggers */}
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

          {/* Quick Capture */}
          <button
            onClick={onOpenQuickCapture}
            className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition-colors"
            title="Quick Capture (⌘⇧Space)"
          >
            <Zap className="w-3.5 h-3.5 text-violet-400" />
            <span className="hidden md:inline">Capture</span>
          </button>

          {/* Primary CTA */}
          <button
            onClick={onNewTask}
            className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-600/20 transition-colors"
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
