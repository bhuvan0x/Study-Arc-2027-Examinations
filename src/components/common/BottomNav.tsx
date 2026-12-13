import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Clock,
  GraduationCap,
  Crosshair,
  MoreHorizontal,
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
  X,
  Zap,
  Sunrise,
  Moon,
  Eye,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface BottomNavProps {
  onNewTask: () => void;
  onOpenQuickCapture: () => void;
  onOpenMorningBrief: () => void;
  onOpenNightReport: () => void;
}

const PRIMARY_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'planner', label: 'Plan', icon: Clock },
  { id: 'focus', label: 'Focus', icon: Crosshair },
  { id: 'academics', label: 'Study', icon: GraduationCap },
];

const DRAWER_ITEMS = [
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'review', label: 'Review', icon: BookCheck },
  { id: 'training', label: 'Training', icon: Flame },
  { id: 'strategy', label: 'Strategy', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'career', label: 'Career', icon: Briefcase },
  { id: 'creator', label: 'Creator', icon: Video },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  onOpenQuickCapture,
  onOpenMorningBrief,
  onOpenNightReport,
}) => {
  const {
    activeView,
    setActiveView,
    whiteRoomMode,
    toggleWhiteRoomMode,
    settings,
    saveSettings,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isDrawerActive = DRAWER_ITEMS.some((i) => i.id === activeView);

  return (
    <>
      {/* Mobile Bottom Sheet Drawer (< md only; tablets use compact icon rail) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="md:hidden fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-end"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className={`w-full rounded-t-3xl border-t px-5 pt-3 pb-24 max-h-[82vh] overflow-y-auto ${
                whiteRoomMode
                  ? 'bg-black border-white/[0.12]'
                  : 'bg-[#11131b] border-white/[0.08]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle Affordance */}
              <div className="w-10 h-1 rounded-full bg-white/15 mx-auto mb-3" />

              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-100">Workspace Menu</h3>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Actions Row */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenQuickCapture();
                  }}
                  className="min-h-[48px] flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-violet-500/12 border border-violet-500/30 text-violet-200 text-xs font-medium active:scale-[0.98] transition-transform"
                >
                  <Zap className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                  <span>Capture</span>
                </button>
                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenMorningBrief();
                  }}
                  className="min-h-[48px] flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-slate-200 text-xs font-medium active:scale-[0.98] transition-transform"
                >
                  <Sunrise className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Morning</span>
                </button>
                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenNightReport();
                  }}
                  className="min-h-[48px] flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-slate-200 text-xs font-medium active:scale-[0.98] transition-transform"
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Night</span>
                </button>
              </div>

              {/* All Modules Grid */}
              <div className="grid grid-cols-3 gap-2">
                {DRAWER_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`min-h-[60px] flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-center transition-colors active:scale-[0.97] ${
                        active
                          ? 'bg-violet-500/15 border-violet-500/40 text-violet-200'
                          : 'bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px] font-medium leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Environment Toggles */}
              <div className="mt-4 pt-3.5 border-t border-white/[0.06] grid grid-cols-2 gap-2">
                <button
                  onClick={toggleWhiteRoomMode}
                  className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors ${
                    whiteRoomMode
                      ? 'bg-white text-black border-white'
                      : 'bg-white/[0.02] border-white/[0.07] text-slate-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{whiteRoomMode ? 'Exit White Room' : 'White Room'}</span>
                </button>
                <button
                  onClick={() => saveSettings({ soundEffects: !settings.soundEffects })}
                  className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border bg-white/[0.02] border-white/[0.07] text-slate-300 text-xs font-medium transition-colors"
                >
                  {settings.soundEffects ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-violet-400" />
                      <span>Sound On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                      <span>Sound Off</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Phone Bottom Tab Bar (56px height + safe area; keeps sticky chrome <= 15%) */}
      <nav
        aria-label="Primary mobile navigation"
        className={`md:hidden fixed bottom-0 left-0 right-0 z-50 border-t backdrop-blur-xl pb-safe ${
          whiteRoomMode
            ? 'bg-black/95 border-white/[0.1]'
            : 'bg-[#090a0f]/94 border-white/[0.07]'
        }`}
      >
        <div className="grid grid-cols-5 items-center h-14 px-1">
          {PRIMARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setDrawerOpen(false);
                }}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 transition-colors ${
                  isActive ? 'text-violet-400' : 'text-slate-500 active:text-slate-200'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[10px] font-medium tracking-tight">{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 transition-colors ${
              drawerOpen || isDrawerActive ? 'text-violet-400' : 'text-slate-500 active:text-slate-200'
            }`}
            aria-expanded={drawerOpen}
          >
            <MoreHorizontal className="w-[19px] h-[19px]" />
            <span className="text-[10px] font-medium tracking-tight">More</span>
          </button>
        </div>
      </nav>
    </>
  );
};
