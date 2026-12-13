import React, { useState } from 'react';
import { useFocus } from '../../context/FocusContext';
import { useApp } from '../../context/AppContext';
import { CircularTimerRing } from './CircularTimerRing';
import { CycleTimelineBar } from './CycleTimelineBar';
import { WaveformVisualizer } from './WaveformVisualizer';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  CheckCircle2,
  Maximize2,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  AlertCircle,
  PauseCircle,
  HelpCircle,
} from 'lucide-react';

interface TimerDisplayProps {
  onOpenReviewModal: () => void;
  onOpenPresetBuilder: () => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  onOpenReviewModal,
  onOpenPresetBuilder,
}) => {
  const {
    timerStatus,
    secondsRemaining,
    currentBlockIndex,
    blocks,
    activePreset,
    sessionObjective,
    setSessionObjective,
    pauses,
    startSession,
    pauseSession,
    resumeSession,
    resetSession,
    skipBlock,
    completeSession,
    toggleFocusEnvironment,
    activeTrack,
    isPlayingAudio,
    togglePlayAudio,
    linkedChapterId,
  } = useFocus();

  const { whiteRoomMode } = useApp();
  const [pauseReasonInput, setPauseReasonInput] = useState('');
  const [showPauseReasonModal, setShowPauseReasonModal] = useState(false);
  const [isEditingObjective, setIsEditingObjective] = useState(false);
  const [objectiveInput, setObjectiveInput] = useState(sessionObjective);

  const currentBlock = blocks[currentBlockIndex] || blocks[0];
  const isFocusBlock = currentBlock?.type === 'FOCUS';
  const totalBlockSeconds = (currentBlock?.durationMinutes || 50) * 60;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((totalBlockSeconds - secondsRemaining) / totalBlockSeconds) * 100))
  );

  // Next block info
  const nextBlock = blocks[currentBlockIndex + 1];

  // Total pause time in seconds
  const totalPauseSeconds = pauses.reduce((sum, p) => sum + p.durationSeconds, 0);

  // Format MM:SS or HH:MM:SS
  const formatTime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handlePauseClick = () => {
    if (timerStatus === 'RUNNING' || timerStatus === 'BREAK') {
      setShowPauseReasonModal(true);
    } else if (timerStatus === 'PAUSED') {
      resumeSession();
    }
  };

  const confirmPause = () => {
    pauseSession(pauseReasonInput.trim() || undefined);
    setShowPauseReasonModal(false);
    setPauseReasonInput('');
  };

  const skipPauseReason = () => {
    pauseSession();
    setShowPauseReasonModal(false);
    setPauseReasonInput('');
  };

  const handleSaveObjective = () => {
    if (objectiveInput.trim()) {
      setSessionObjective(objectiveInput.trim());
    }
    setIsEditingObjective(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
      {/* Top Protocol Status Header */}
      <div className={`px-3.5 py-3 sm:p-4 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 ${
        whiteRoomMode
          ? 'bg-neutral-950 border-neutral-800'
          : 'bg-[#0b0d18]/90 border-slate-800'
      }`}>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${
            timerStatus === 'RUNNING'
              ? 'bg-violet-400 animate-pulse'
              : timerStatus === 'BREAK'
              ? 'bg-emerald-400 animate-pulse'
              : timerStatus === 'PAUSED'
              ? 'bg-amber-400'
              : 'bg-slate-600'
          }`} />
          <div className="font-mono text-xs font-semibold text-slate-300 truncate">
            <span className="text-white">{activePreset}</span>
          </div>
          <span className="text-slate-600">·</span>
          <div className="font-mono text-xs text-slate-400 tabular-nums">
            {String(currentBlockIndex + 1).padStart(2, '0')} / {String(blocks.length).padStart(2, '0')}
          </div>
          {linkedChapterId && (
            <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded bg-violet-950/80 border border-violet-500 text-violet-300 font-mono font-bold">
              CBSE LINKED
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onOpenPresetBuilder()}
            className="px-2.5 h-8 rounded-lg text-xs font-medium border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
          >
            Presets
          </button>
          <button
            onClick={() => toggleFocusEnvironment(true)}
            title="Enter Focus Environment (F)"
            className="hidden sm:flex px-2.5 h-8 rounded-lg text-xs font-mono border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 transition items-center gap-1"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="text-[10px]">ENV [F]</span>
          </button>
        </div>
      </div>

      {/* Main Focus Chamber Card */}
      <div className={`p-4 sm:p-8 lg:p-10 rounded-2xl border text-center relative overflow-hidden transition-all ${
        whiteRoomMode
          ? 'bg-black border-neutral-800 text-white'
          : 'bg-[#090b14] border-slate-800 text-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
      }`}>
        {/* Subtle background glow when running */}
        {!whiteRoomMode && timerStatus === 'RUNNING' && (
          <div className="absolute inset-0 bg-radial from-violet-950/20 via-transparent to-transparent pointer-events-none" />
        )}

        {/* Objective Display */}
        <div className="relative z-10 max-w-xl mx-auto mb-3 sm:mb-6">
          <div className="text-[11px] font-medium text-slate-500 mb-1">
            Focus objective
          </div>
          {isEditingObjective ? (
            <div className="flex items-center justify-center gap-2">
              <input
                type="text"
                value={objectiveInput}
                onChange={(e) => setObjectiveInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveObjective()}
                className="px-3 py-2 bg-slate-950 border border-violet-500 rounded-lg text-sm text-white w-full max-w-md focus:outline-none"
                autoFocus
              />
              <button
                onClick={handleSaveObjective}
                className="px-3.5 h-9 rounded-lg bg-violet-600 text-white text-xs font-medium shrink-0"
              >
                Save
              </button>
            </div>
          ) : (
            <div
              onClick={() => {
                setObjectiveInput(sessionObjective);
                setIsEditingObjective(true);
              }}
              title="Tap to edit objective"
              className="text-sm sm:text-lg font-semibold text-slate-200 hover:text-white cursor-pointer px-3 py-1 rounded-lg hover:bg-slate-900/60 transition inline-block max-w-full truncate"
            >
              {sessionObjective || 'Tap to set focus objective'}
            </div>
          )}
        </div>

        {/* Session Multi-Block Timeline */}
        <div className="relative z-10 max-w-xl mx-auto">
          <CycleTimelineBar
            blocks={blocks}
            currentBlockIndex={currentBlockIndex}
            whiteRoomMode={whiteRoomMode}
          />
        </div>

        {/* Centerpiece Circular Ring Timer HUD */}
        <div className="relative z-10 my-1 sm:my-2 flex justify-center">
          <CircularTimerRing
            secondsRemaining={secondsRemaining}
            totalBlockSeconds={totalBlockSeconds}
            currentBlock={currentBlock}
            currentBlockIndex={currentBlockIndex}
            totalBlocks={blocks.length}
            timerStatus={timerStatus}
            whiteRoomMode={whiteRoomMode}
          />
        </div>

        {/* Next Block Teaser */}
        {nextBlock && (
          <div className="relative z-10 text-xs text-slate-400 mb-4 sm:mb-6">
            Up next: <span className="text-slate-200 font-medium">{nextBlock.label} ({nextBlock.durationMinutes}m)</span>
          </div>
        )}

        {/* Main Controls Row (44px+ touch targets on mobile) */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-4 border-t border-slate-800/80 max-w-md mx-auto">
          {timerStatus === 'IDLE' ? (
            <button
              onClick={() => startSession()}
              className="w-full sm:w-auto px-7 h-11 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center gap-2 transition shadow-[0_0_20px_rgba(139,92,246,0.3)]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Focus</span>
              <span className="hidden sm:inline text-xs opacity-75 font-mono">[Space]</span>
            </button>
          ) : timerStatus === 'RUNNING' || timerStatus === 'BREAK' ? (
            <button
              onClick={handlePauseClick}
              className="flex-1 sm:flex-initial px-5 h-11 rounded-xl text-xs font-semibold border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 flex items-center justify-center gap-2 transition"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              onClick={resumeSession}
              className="flex-1 sm:flex-initial px-5 h-11 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center gap-2 transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume</span>
            </button>
          )}

          {timerStatus !== 'IDLE' && (
            <>
              <button
                onClick={skipBlock}
                title="Skip Block (S)"
                className="px-4 h-11 rounded-xl text-xs font-semibold border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-300 flex items-center gap-1.5 transition"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Skip</span>
              </button>

              <button
                onClick={onOpenReviewModal}
                className="px-4 h-11 rounded-xl text-xs font-semibold border border-emerald-600/80 bg-emerald-950/40 hover:bg-emerald-900/40 text-emerald-300 flex items-center gap-1.5 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete</span>
              </button>

              <button
                onClick={resetSession}
                title="Reset (R)"
                aria-label="Reset timer"
                className="w-11 h-11 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 flex items-center justify-center transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Active Pause Tracker Statistics */}
        {pauses.length > 0 && (
          <div className="relative z-10 mt-6 pt-4 border-t border-slate-800/40 flex items-center justify-center gap-6 font-mono text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>PAUSES: <strong className="text-white">{pauses.length}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>TOTAL PAUSED: <strong className="text-white">{formatTime(totalPauseSeconds)}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Procedural Audio Frequency Oscilloscope Visualizer */}
      <WaveformVisualizer />

      {/* Pause Reason Dialog Modal */}
      {showPauseReasonModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e101a] border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 font-mono shadow-2xl">
            <div className="flex items-center gap-2 text-amber-400 text-sm font-bold">
              <AlertCircle className="w-4 h-4" />
              <span>INTERRUPT PROTOCOL // RECORD PAUSE</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every pause is tracked analytically. Optionally record why this session was interrupted to diagnose time-waste patterns later.
            </p>
            <input
              type="text"
              placeholder="e.g. Phone notification, physical distraction, urgent call..."
              value={pauseReasonInput}
              onChange={(e) => setPauseReasonInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && confirmPause()}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-400"
              autoFocus
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={skipPauseReason}
                className="px-3 py-1.5 rounded border border-slate-800 bg-slate-900 text-slate-400 text-xs hover:text-white"
              >
                PAUSE WITHOUT NOTE
              </button>
              <button
                onClick={confirmPause}
                className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold"
              >
                RECORD & PAUSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
