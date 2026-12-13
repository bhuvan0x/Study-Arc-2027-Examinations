import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useFocus } from '../../context/FocusContext';
import { useApp } from '../../context/AppContext';
import { TimerDisplay } from '../focus/TimerDisplay';
import { SessionBuilder } from '../focus/SessionBuilder';
import { AudioLabSection } from '../focus/AudioLabSection';
import { FocusHistoryView } from '../focus/FocusHistoryView';
import { CompactAudioPlayer } from '../focus/CompactAudioPlayer';
import { LofiLiveStreamPlayer } from '../focus/LofiLiveStreamPlayer';
import { FocusEnvironmentModal } from '../focus/FocusEnvironmentModal';
import { SessionReviewModal } from '../focus/SessionReviewModal';
import { AnimatedTabs, MotionEffect } from '../animate-ui/MotionPrimitives';
import { getCircadianPhase } from '../../utils/cognitiveEngine';
import { getCurrentTimeMinutes } from '../../utils/dateUtils';
import {
  Crosshair,
  Sliders,
  Music,
  BarChart2,
  Maximize2,
  Bell,
  BellOff,
  AudioLines,
} from 'lucide-react';

export const FocusLabView: React.FC = () => {
  const {
    timerStatus,
    focusEnvironmentActive,
    toggleFocusEnvironment,
    pauseSession,
    resumeSession,
    resetSession,
    skipBlock,
    nextTrack,
    toggleMuteAudio,
    browserNotifications,
    requestNotificationPermission,
  } = useFocus();

  const { whiteRoomMode, settings } = useApp();

  type TabType = 'TIMER' | 'PRESETS' | 'AUDIO' | 'HISTORY';
  const [activeTab, setActiveTab] = useState<TabType>('TIMER');
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const circadian = useMemo(
    () => getCircadianPhase(settings.wakeTime, settings.sleepTime, getCurrentTimeMinutes()),
    [settings.wakeTime, settings.sleepTime]
  );

  // Focus Lab keyboard shortcut listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          if (timerStatus === 'RUNNING' || timerStatus === 'BREAK') {
            pauseSession();
          } else if (timerStatus === 'PAUSED') {
            resumeSession();
          }
          break;
        case 'r':
          e.preventDefault();
          resetSession();
          break;
        case 's':
          e.preventDefault();
          skipBlock();
          break;
        case 'f':
          e.preventDefault();
          toggleFocusEnvironment();
          break;
        case 'm':
          e.preventDefault();
          toggleMuteAudio();
          break;
        case 'n':
          e.preventDefault();
          nextTrack();
          break;
        case 'escape':
          if (focusEnvironmentActive) {
            e.preventDefault();
            toggleFocusEnvironment(false);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    timerStatus,
    focusEnvironmentActive,
    pauseSession,
    resumeSession,
    resetSession,
    skipBlock,
    toggleFocusEnvironment,
    toggleMuteAudio,
    nextTrack,
  ]);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-6xl mx-auto pb-8 sm:pb-12">
      {/* Clean Header */}
      <MotionEffect delay={0}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Focus Lab</h1>
            <p className="hidden sm:block text-xs text-slate-400 mt-1">
              Deep concentration timer, Lofi Girl YouTube live radio, procedural soundscapes, and session history
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => requestNotificationPermission()}
              className={`px-2.5 sm:px-3 h-9 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                browserNotifications
                  ? 'bg-violet-500/12 border-violet-500/30 text-violet-300'
                  : 'bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white'
              }`}
              title={browserNotifications ? 'Browser notifications active' : 'Enable browser notifications'}
              aria-label="Toggle browser notifications"
            >
              {browserNotifications ? (
                <Bell className="w-3.5 h-3.5" />
              ) : (
                <BellOff className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {browserNotifications ? 'Alerts On' : 'Alerts Off'}
              </span>
            </button>

            <button
              onClick={() => toggleFocusEnvironment(true)}
              className="px-3 sm:px-3.5 h-9 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-100 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="Fullscreen Focus Environment (F)"
            >
              <Maximize2 className="w-3.5 h-3.5 text-violet-400" />
              <span>Fullscreen</span>
              <kbd className="hidden md:inline text-[10px] font-mono text-slate-500 ml-1">F</kbd>
            </button>
          </div>
        </div>
      </MotionEffect>

      {/* Endel-Inspired Adaptive Soundscape Hint (Tablet & Desktop only to keep mobile focused) */}
      <MotionEffect delay={0.04} className="hidden sm:block">
        <div
          className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
            whiteRoomMode
              ? 'bg-[#0e0e0e] border-neutral-800'
              : 'bg-[#11131b] border-white/[0.07]'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <AudioLines className="w-4 h-4 text-violet-400 shrink-0" />
            <span>
              <strong className="font-medium text-white">{circadian.label}</strong>
              <span className="text-slate-500 mx-1.5">·</span>
              Recommended audio: <span className="text-violet-300">{circadian.recommendedAudio}</span>
            </span>
          </div>
          {activeTab !== 'AUDIO' && (
            <button
              onClick={() => setActiveTab('AUDIO')}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              Open Audio Lab
            </button>
          )}
        </div>
      </MotionEffect>

      {/* Animate UI Spring Tabs */}
      <MotionEffect delay={0.06}>
        <AnimatedTabs<TabType>
          layoutId="focus-lab-tabs"
          value={activeTab}
          onChange={setActiveTab}
          whiteRoomMode={whiteRoomMode}
          fullWidth
          className="sm:w-auto sm:inline-flex"
          options={[
            { value: 'TIMER', label: 'Timer', icon: <Crosshair className="w-3.5 h-3.5" /> },
            { value: 'PRESETS', label: 'Presets', icon: <Sliders className="w-3.5 h-3.5" /> },
            { value: 'AUDIO', label: 'Audio', icon: <Music className="w-3.5 h-3.5" /> },
            { value: 'HISTORY', label: 'History', icon: <BarChart2 className="w-3.5 h-3.5" /> },
          ]}
        />
      </MotionEffect>

      {/* Persistent YouTube Lofi Girl Live Radio + Live Numbering Telemetry */}
      <MotionEffect delay={0.08}>
        <LofiLiveStreamPlayer expandedByDefault={activeTab === 'AUDIO'} />
      </MotionEffect>

      {/* Animated Tab Content */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="py-0.5"
        >
          {activeTab === 'TIMER' && (
            <TimerDisplay
              onOpenReviewModal={() => setIsReviewModalOpen(true)}
              onOpenPresetBuilder={() => setActiveTab('PRESETS')}
            />
          )}

          {activeTab === 'PRESETS' && (
            <SessionBuilder onClose={() => setActiveTab('TIMER')} />
          )}

          {activeTab === 'AUDIO' && <AudioLabSection />}

          {activeTab === 'HISTORY' && <FocusHistoryView />}
        </motion.div>
      </AnimatePresence>

      {/* Compact Audio Player Dock */}
      <div className="pt-2">
        <CompactAudioPlayer />
      </div>

      {focusEnvironmentActive && <FocusEnvironmentModal />}

      <SessionReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
      />
    </div>
  );
};
