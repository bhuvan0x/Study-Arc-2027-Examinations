import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Clock,
  GraduationCap,
  Crosshair,
  MoreHorizontal,
  Plus,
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
} from 'lucide-react';

interface BottomNavProps {
  onNewTask: () => void;
}

const PRIMARY_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'planner', label: 'Plan', icon: Clock },
  { id: 'focus', label: 'Focus', icon: Crosshair },
  { id: 'academics', label: 'Study', icon: GraduationCap },
];

const DRAWER_ITEMS = [
  { id: 'training', label: 'Training Lab', icon: Flame },
  { id: 'knowledge', label: 'Knowledge Lab', icon: BookOpen },
  { id: 'strategy', label: 'Strategy Lab', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'career', label: 'Career', icon: Briefcase },
  { id: 'creator', label: 'Creator Studio', icon: Video },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'review', label: 'Daily Review', icon: BookCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({ onNewTask }) => {
  const { activeView, setActiveView, whiteRoomMode } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isDrawerActive = DRAWER_ITEMS.some((i) => i.id === activeView);

  return (
    <>
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="lg:hidden fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-end"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className={`w-full rounded-t-2xl border-t p-5 pb-24 max-h-[75vh] overflow-y-auto ${
                whiteRoomMode
                  ? 'bg-black border-white/[0.12]'
                  : 'bg-[#11131b] border-white/[0.08]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-100">All Modules</h3>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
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
                      className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-center transition-colors ${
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t backdrop-blur-xl ${
          whiteRoomMode
            ? 'bg-black/95 border-white/[0.1]'
            : 'bg-[#090a0f]/92 border-white/[0.07]'
        }`}
      >
        <div className="flex items-center justify-around h-16 px-2">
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
                className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
                  isActive ? 'text-violet-400' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              drawerOpen || isDrawerActive ? 'text-violet-400' : 'text-slate-500'
            }`}
          >
            <MoreHorizontal className="w-4 h-4" />
            <span className="text-[10px] font-medium">More</span>
          </button>

          <button
            onClick={onNewTask}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-600/30 mx-1 transition-colors"
            title="New Task"
            aria-label="New Task"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </nav>
    </>
  );
};
