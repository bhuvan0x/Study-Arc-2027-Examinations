import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { FocusProvider } from './context/FocusContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';
import { DashboardView } from './components/views/DashboardView';
import { PlannerView } from './components/views/PlannerView';
import { FocusLabView } from './components/views/FocusLabView';
import { CalendarView } from './components/views/CalendarView';
import { GoalsView } from './components/views/GoalsView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { ReviewView } from './components/views/ReviewView';
import { SettingsView } from './components/views/SettingsView';
import { AcademicCommandCenter } from './components/views/AcademicCommandCenter';
import { TrainingLabView } from './components/views/TrainingLabView';
import { StrategyLabView } from './components/views/StrategyLabView';
import { ProjectLabView } from './components/views/ProjectLabView';
import { CareerLabView } from './components/views/CareerLabView';
import { CreatorLabView } from './components/views/CreatorLabView';
import { KnowledgeLabView } from './components/views/KnowledgeLabView';
import { FirstRunModal } from './components/modals/FirstRunModal';
import { TaskModal } from './components/modals/TaskModal';
import { ScoreBreakdownModal } from './components/modals/ScoreBreakdownModal';
import { MorningBriefingModal } from './components/modals/MorningBriefingModal';
import { NightReportModal } from './components/modals/NightReportModal';
import { KeyboardShortcutsModal } from './components/modals/KeyboardShortcutsModal';
import { FeatureCompendiumModal } from './components/modals/FeatureCompendiumModal';
import { CommandPaletteModal } from './components/modals/CommandPaletteModal';
import { QuickCaptureModal } from './components/modals/QuickCaptureModal';
import { Task } from './types';

const MainLayout: React.FC = () => {
  const {
    settings,
    isLoading,
    activeView,
    setActiveView,
    whiteRoomMode,
  } = useApp();

  // Modal States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultTaskStartTime, setDefaultTaskStartTime] = useState('08:00');
  const [defaultTaskEndTime, setDefaultTaskEndTime] = useState('09:00');

  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isMorningBriefOpen, setIsMorningBriefOpen] = useState(false);
  const [isNightReportOpen, setIsNightReportOpen] = useState(false);
  const [isScoreBreakdownOpen, setIsScoreBreakdownOpen] = useState(false);
  const [isFeatureCompendiumOpen, setIsFeatureCompendiumOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'Space') {
        e.preventDefault();
        setIsQuickCaptureOpen((prev) => !prev);
        return;
      }

      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        if (e.key === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault();
          handleOpenNewTask();
          break;
        case 'c':
          e.preventDefault();
          setActiveView('academics');
          break;
        case 'f':
          e.preventDefault();
          setActiveView('focus');
          break;
        case 'd':
          e.preventDefault();
          setActiveView('dashboard');
          break;
        case 'p':
          e.preventDefault();
          setActiveView('planner');
          break;
        case 't':
          e.preventDefault();
          setActiveView('training');
          break;
        case 's':
          e.preventDefault();
          setActiveView('strategy');
          break;
        case 'j':
          e.preventDefault();
          setActiveView('projects');
          break;
        case 'm':
          e.preventDefault();
          setActiveView('career');
          break;
        case 'v':
          e.preventDefault();
          setActiveView('creator');
          break;
        case 'l':
          e.preventDefault();
          setActiveView('knowledge');
          break;
        case 'g':
          e.preventDefault();
          setActiveView('goals');
          break;
        case 'k':
          e.preventDefault();
          setActiveView('calendar');
          break;
        case 'a':
          e.preventDefault();
          setActiveView('analytics');
          break;
        case 'r':
          e.preventDefault();
          setActiveView('review');
          break;
        case 'escape':
          e.preventDefault();
          setIsTaskModalOpen(false);
          setIsShortcutsOpen(false);
          setIsMorningBriefOpen(false);
          setIsNightReportOpen(false);
          setIsScoreBreakdownOpen(false);
          setIsFeatureCompendiumOpen(false);
          setIsCommandPaletteOpen(false);
          setIsQuickCaptureOpen(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveView]);

  const handleOpenNewTask = (task?: Task, start?: string, end?: string) => {
    setEditingTask(task || null);
    if (start) setDefaultTaskStartTime(start);
    if (end) setDefaultTaskEndTime(end);
    setIsTaskModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#090a0f] flex items-center justify-center text-slate-400">
        <div className="space-y-3 text-center">
          <div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs text-slate-500">Loading workspace…</div>
        </div>
      </div>
    );
  }

  const showFirstRun = !settings.hasCompletedInit;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors selection:bg-violet-500/30 selection:text-white ${
        whiteRoomMode
          ? 'bg-black text-neutral-100'
          : 'bg-[#090a0f] text-slate-100'
      }`}
    >
      <Header
        onNewTask={() => handleOpenNewTask()}
        onOpenMorningBrief={() => setIsMorningBriefOpen(true)}
        onOpenNightReport={() => setIsNightReportOpen(true)}
        onOpenScoreBreakdown={() => setIsScoreBreakdownOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <Sidebar
          onNewTask={() => handleOpenNewTask()}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
          onOpenFeatureCompendium={() => setIsFeatureCompendiumOpen(true)}
        />

        <main className="flex-1 min-w-0 px-3.5 sm:px-6 lg:px-10 py-4 sm:py-6 lg:py-8 pb-20 md:pb-10 overflow-x-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeView === 'dashboard' && (
                <DashboardView
                  onOpenTaskModal={(task) => handleOpenNewTask(task)}
                  onOpenAAR={() => setActiveView('review')}
                  onOpenMorningBrief={() => setIsMorningBriefOpen(true)}
                  onOpenNightReport={() => setIsNightReportOpen(true)}
                  onOpenScoreBreakdown={() => setIsScoreBreakdownOpen(true)}
                />
              )}

              {activeView === 'planner' && (
                <PlannerView onOpenTaskModal={(task, s, e) => handleOpenNewTask(task, s, e)} />
              )}

              {activeView === 'academics' && <AcademicCommandCenter />}
              {activeView === 'focus' && <FocusLabView />}
              {activeView === 'training' && <TrainingLabView />}
              {activeView === 'strategy' && <StrategyLabView />}
              {activeView === 'projects' && <ProjectLabView />}
              {activeView === 'career' && <CareerLabView />}
              {activeView === 'creator' && <CreatorLabView />}
              {activeView === 'knowledge' && <KnowledgeLabView />}
              {activeView === 'goals' && <GoalsView />}
              {activeView === 'analytics' && <AnalyticsView />}
              {activeView === 'review' && <ReviewView />}
              {activeView === 'settings' && <SettingsView />}
              {activeView === 'calendar' && <CalendarView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <BottomNav
        onNewTask={() => handleOpenNewTask()}
        onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
        onOpenMorningBrief={() => setIsMorningBriefOpen(true)}
        onOpenNightReport={() => setIsNightReportOpen(true)}
      />

      {showFirstRun && <FirstRunModal />}

      <TaskModal
        task={editingTask}
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        defaultStartTime={defaultTaskStartTime}
        defaultEndTime={defaultTaskEndTime}
      />

      <ScoreBreakdownModal
        isOpen={isScoreBreakdownOpen}
        onClose={() => setIsScoreBreakdownOpen(false)}
      />

      <MorningBriefingModal
        isOpen={isMorningBriefOpen}
        onClose={() => setIsMorningBriefOpen(false)}
      />

      <NightReportModal
        isOpen={isNightReportOpen}
        onClose={() => setIsNightReportOpen(false)}
        onOpenAAR={() => setActiveView('review')}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <FeatureCompendiumModal
        isOpen={isFeatureCompendiumOpen}
        onClose={() => setIsFeatureCompendiumOpen(false)}
      />

      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNewTask={() => handleOpenNewTask()}
      />

      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
      />
    </div>
  );
};

const FocusProviderWrapper: React.FC = () => {
  const { recordFocusSession } = useApp();
  return (
    <FocusProvider
      onSessionCompleteNotification={(session) => {
        recordFocusSession({
          date: session.date,
          taskId: session.taskId,
          taskTitle: session.objective,
          durationMinutes: session.actualFocusMinutes,
          type:
            session.actualFocusMinutes >= 90
              ? 'POMODORO_90'
              : session.actualFocusMinutes <= 30
              ? 'POMODORO_25'
              : 'POMODORO_50',
          completedAt: new Date().toISOString(),
          notes: session.reviewNote,
        });
      }}
    >
      <MainLayout />
    </FocusProvider>
  );
};

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected workspace error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090a0f] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-white/[0.08] bg-[#11131b] p-6 space-y-4">
            <h1 className="text-base font-semibold text-white">Workspace recovered from an error</h1>
            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors"
            >
              Reload workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <FocusProviderWrapper />
      </AppProvider>
    </AppErrorBoundary>
  );
}
