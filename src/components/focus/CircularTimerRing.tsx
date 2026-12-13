import React from 'react';
import { FocusBlockConfig, FocusTimerStatus } from '../../types/focus';
import { SlidingNumber } from '../animate-ui/MotionPrimitives';

interface CircularTimerRingProps {
  secondsRemaining: number;
  totalBlockSeconds: number;
  currentBlock: FocusBlockConfig;
  currentBlockIndex: number;
  totalBlocks: number;
  timerStatus: FocusTimerStatus;
  whiteRoomMode?: boolean;
}

export const CircularTimerRing: React.FC<CircularTimerRingProps> = ({
  secondsRemaining,
  totalBlockSeconds,
  currentBlock,
  currentBlockIndex,
  totalBlocks,
  timerStatus,
  whiteRoomMode = false,
}) => {
  const isFocusBlock = currentBlock?.type === 'FOCUS';
  const isBreakBlock = currentBlock?.type === 'SHORT_BREAK' || currentBlock?.type === 'LONG_BREAK';

  const progressPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round(((totalBlockSeconds - secondsRemaining) / Math.max(1, totalBlockSeconds)) * 100)
    )
  );

  // SVG dimensions
  const size = 300;
  const strokeWidth = 10;
  const center = size / 2;
  const radius = center - strokeWidth - 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Format HH:MM:SS or MM:SS
  const safeSeconds = Math.max(0, Math.floor(secondsRemaining || 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  // Theme colors
  const activeColor = isFocusBlock
    ? '#8b5cf6' // Violet
    : isBreakBlock
    ? '#10b981' // Emerald
    : '#38bdf8'; // Sky

  const statusColor =
    timerStatus === 'RUNNING'
      ? activeColor
      : timerStatus === 'BREAK'
      ? '#10b981'
      : timerStatus === 'PAUSED'
      ? '#f59e0b'
      : '#64748b';

  return (
    <div className="relative flex flex-col items-center justify-center my-2 sm:my-4 select-none">
      {/* Outer ambient glow effect */}
      {!whiteRoomMode && timerStatus === 'RUNNING' && (
        <div
          className="absolute w-52 h-52 sm:w-72 sm:h-72 rounded-full pointer-events-none blur-3xl opacity-25"
          style={{ backgroundColor: activeColor }}
        />
      )}

      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-[228px] h-[228px] sm:w-[276px] sm:h-[276px] md:w-[300px] md:h-[300px] transform -rotate-90"
      >
        <defs>
          <linearGradient id="focusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="breakGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <filter id="timerGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer subtle calibrated tick ring */}
        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i * 6 * Math.PI) / 180;
          const isMajor = i % 5 === 0;
          const tickLen = isMajor ? 8 : 4;
          const r1 = radius + 14;
          const r2 = r1 - tickLen;
          const x1 = center + r1 * Math.cos(angle);
          const y1 = center + r1 * Math.sin(angle);
          const x2 = center + r2 * Math.cos(angle);
          const y2 = center + r2 * Math.sin(angle);

          const isPassed = (i / 60) * 100 <= progressPercent;

          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={
                isPassed
                  ? activeColor
                  : isMajor
                  ? 'rgba(148, 163, 184, 0.25)'
                  : 'rgba(100, 116, 139, 0.12)'
              }
              strokeWidth={isMajor ? 1.5 : 1}
            />
          );
        })}

        {/* Background track circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={whiteRoomMode ? '#262626' : 'rgba(255, 255, 255, 0.05)'}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Active progress arc with smooth transitions */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={isFocusBlock ? 'url(#focusGradient)' : 'url(#breakGradient)'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          filter={!whiteRoomMode ? 'url(#timerGlow)' : undefined}
          className="transition-all duration-700 ease-linear"
        />
      </svg>

      {/* Centerpiece Content Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 sm:p-6 pointer-events-none">
        {/* Cycle & Status */}
        <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
          <span
            className="w-2 h-2 rounded-full transition-colors"
            style={{ backgroundColor: statusColor }}
          />
          <span className="font-mono text-[10px] tracking-widest text-slate-400 font-semibold uppercase flex items-center gap-1">
            CYCLE <SlidingNumber number={currentBlockIndex + 1} padStart /> / <SlidingNumber number={Math.max(1, totalBlocks)} padStart />
          </span>
        </div>

        {/* Dominant Live Rolling Digital Time */}
        <div
          className={`font-mono font-bold tracking-tight transition-colors flex items-center justify-center tabular-nums ${
            hours > 0 ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-5xl md:text-6xl'
          } ${isFocusBlock ? 'text-white' : 'text-emerald-300'}`}
        >
          {hours > 0 && (
            <>
              <SlidingNumber number={hours} padStart />
              <span className="opacity-50 mx-0.5">:</span>
            </>
          )}
          <SlidingNumber number={minutes} padStart />
          <span className="opacity-50 mx-0.5">:</span>
          <SlidingNumber number={seconds} padStart />
        </div>

        {/* Block descriptor */}
        <div className="mt-1 text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-slate-300">
          {currentBlock?.label || (isFocusBlock ? 'Deep Work' : 'Recovery')}
        </div>

        {/* Live Percentage Readout */}
        <div className="mt-1.5 font-mono text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-1 tabular-nums">
          <SlidingNumber number={progressPercent} />% · {currentBlock?.durationMinutes}m
        </div>
      </div>
    </div>
  );
};
