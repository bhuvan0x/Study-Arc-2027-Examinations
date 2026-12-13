import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Clock,
  GraduationCap,
  Crosshair,
  Flame,
  Cpu,
  FolderKanban,
  Briefcase,
  Video,
  BookOpen,
  Calendar,
  Target,
  BarChart3,
  BookCheck,
  Settings,
  Eye,
  Volume2,
  VolumeX,
  HelpCircle,
  BookMarked,
} from 'lucide-react';

interface SidebarProps {
  onNewTask: () => void;
  onOpenShortcuts: () => void;
  onOpenFeatureCompendium: () => void;
}

interface NavGroup {
  label: string;
  items: {
    id: string;
    label: string;
    icon: React.FC<{ className?: string }>;
    shortcut?: string;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, shortcut: 'D' },
      { id: 'planner', label: 'Daily Planner', icon: Clock, shortcut: 'P' },
      { id: 'focus', label: 'Focus Lab', icon: Crosshair, shortcut: 'F' },
      { id: 'calendar', label: 'Calendar', icon: Calendar, shortcut: 'K' },
    ],
  },
  {
    label: 'Labs',
    items: [
      { id: 'academics', label: 'Academics', icon: GraduationCap, shortcut: 'C' },
      { id: 'training', label: 'Training Lab', icon: Flame, shortcut: 'T' },
      { id: 'knowledge', label: 'Knowledge Lab', icon: BookOpen, shortcut: 'L' },
      { id: 'strategy', label: 'Strategy Lab', icon: Cpu, shortcut: 'S' },
      { id: 'projects', label: 'Projects', icon: FolderKanban, shortcut: 'J' },
      { id: 'career', label: 'Career', icon: Briefcase, shortcut: 'M' },
      { id: 'creator', label: 'Creator Studio', icon: Video, shortcut: 'V' },
    ],
  },
  {
    label: 'Reflection',
    items: [
      { id: 'goals', label: 'Goals', icon: Target, shortcut: 'G' },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, shortcut: 'A' },
      { id: 'review', label: 'Daily Review', icon: BookCheck, shortcut: 'R' },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenShortcuts,
  onOpenFeatureCompendium,
}) => {
  const {
    activeView,
    setActiveView,
    whiteRoomMode,
    toggleWhiteRoomMode,
    settings,
    saveSettings,
    streakStats,
  } = useApp();

  return (
    <aside
      className={`hidden md:flex flex-col md:w-[68px] lg:w-60 shrink-0 border-r h-[calc(100vh-3.5rem)] sticky top-14 select-none transition-[width] duration-200 ${
        whiteRoomMode
          ? 'bg-black border-white/[0.08]'
          : 'bg-[#090a0f] border-white/[0.06]'
      }`}
    >
      {/* Navigation Rail (Compact Icon Rail on Tablet md, Full Rail on Desktop lg) */}
      <nav className="flex-1 overflow-y-auto no-scrollbar px-2 lg:px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="hidden lg:block px-2.5 mb-1.5 text-[11px] font-medium text-slate-500 tracking-wide">
              {group.label}
            </div>
            <div className="lg:hidden h-px bg-white/[0.06] mx-2 mb-2 first:hidden" />
            <div className="space-y-1 lg:space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative w-full flex items-center justify-center lg:justify-between px-0 lg:px-2.5 h-10 lg:h-auto lg:py-2 rounded-lg text-[13px] transition-colors ${
                      isActive
                        ? 'text-white font-medium'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-rail"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className={`absolute inset-0 rounded-lg border ${
                          whiteRoomMode
                            ? 'bg-white/[0.08] border-white/[0.14]'
                            : 'bg-white/[0.06] border-white/[0.08]'
                        }`}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0 ${
                          isActive
                            ? whiteRoomMode
                              ? 'text-white'
                              : 'text-violet-400'
                            : 'text-slate-500'
                        }`}
                      />
                      <span className="hidden lg:inline truncate">{item.label}</span>
                    </span>
                    {item.shortcut && (
                      <span className="hidden lg:inline relative z-10 text-[10px] font-mono text-slate-600">
                        {item.shortcut}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Utility Dock */}
      <div className="p-2 lg:p-3 border-t border-white/[0.06] space-y-2.5">
        <div className="hidden lg:flex items-center justify-between px-2 text-xs text-slate-500">
          <span>Active streak</span>
          <span className="font-mono tabular-nums text-slate-200 font-medium">
            {streakStats.currentStreak}d
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-1.5 lg:gap-1">
          <button
            onClick={toggleWhiteRoomMode}
            className={`h-9 lg:h-8 rounded-lg flex items-center justify-center transition-colors border ${
              whiteRoomMode
                ? 'bg-white text-black border-white'
                : 'bg-white/[0.02] text-slate-400 border-white/[0.06] hover:text-slate-200 hover:bg-white/[0.05]'
            }`}
            title={whiteRoomMode ? 'Exit White Room Mode' : 'Enter White Room Mode'}
            aria-label="Toggle White Room Mode"
          >
            <Eye className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          </button>

          <button
            onClick={() => saveSettings({ soundEffects: !settings.soundEffects })}
            className="h-9 lg:h-8 rounded-lg flex items-center justify-center bg-white/[0.02] text-slate-400 border border-white/[0.06] hover:text-slate-200 hover:bg-white/[0.05] transition-colors"
            title={settings.soundEffects ? 'Mute Tactile Sound' : 'Enable Tactile Sound'}
            aria-label="Toggle Sound Effects"
          >
            {settings.soundEffects ? (
              <Volume2 className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
            ) : (
              <VolumeX className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-slate-600" />
            )}
          </button>

          <button
            onClick={onOpenFeatureCompendium}
            className="hidden lg:flex h-8 rounded-lg items-center justify-center bg-white/[0.02] text-slate-400 border border-white/[0.06] hover:text-slate-200 hover:bg-white/[0.05] transition-colors"
            title="System Guide"
            aria-label="Open System Guide"
          >
            <BookMarked className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenShortcuts}
            className="hidden lg:flex h-8 rounded-lg items-center justify-center bg-white/[0.02] text-slate-400 border border-white/[0.06] hover:text-slate-200 hover:bg-white/[0.05] transition-colors"
            title="Keyboard Shortcuts"
            aria-label="Keyboard Shortcuts"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
