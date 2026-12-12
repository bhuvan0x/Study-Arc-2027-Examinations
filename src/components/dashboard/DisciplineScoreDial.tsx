import React from 'react';
import { motion } from 'motion/react';
import { DisciplineScoreBreakdown } from '../../types';
import { SlidingNumber, AnimatedProgress, SpotlightSurface } from '../animate-ui/MotionPrimitives';
import { ChevronRight } from 'lucide-react';

interface DisciplineScoreDialProps {
  breakdown: DisciplineScoreBreakdown;
  whiteRoomMode: boolean;
  onClick?: () => void;
}

const getTierSummary = (score: number): { label: string; colorClass: string; stroke: string } => {
  if (score >= 90) return { label: 'Peak execution', colorClass: 'text-emerald-400', stroke: '#34d399' };
  if (score >= 75) return { label: 'Strong discipline', colorClass: 'text-violet-400', stroke: '#8b5cf6' };
  if (score >= 50) return { label: 'Steady progress', colorClass: 'text-amber-400', stroke: '#fbbf24' };
  return { label: 'Needs focus', colorClass: 'text-slate-400', stroke: '#94a3b8' };
};

export const DisciplineScoreDial: React.FC<DisciplineScoreDialProps> = ({
  breakdown,
  whiteRoomMode,
  onClick,
}) => {
  const score = Math.max(0, Math.min(100, Math.round(breakdown.score)));
  const tier = getTierSummary(score);
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (score / 100) * circumference;

  const focusPercent = Math.min(100, Math.round((breakdown.focusMinutes / 90) * 100));

  const metrics = [
    {
      label: 'Schedule adherence',
      value: Math.round(breakdown.scheduleAdherencePercent),
      display: `${Math.round(breakdown.scheduleAdherencePercent)}%`,
      color: whiteRoomMode ? 'bg-white' : 'bg-violet-500',
    },
    {
      label: 'Priority completion',
      value: Math.round(breakdown.priorityCompletionPercent),
      display: `${Math.round(breakdown.priorityCompletionPercent)}%`,
      color: whiteRoomMode ? 'bg-neutral-300' : 'bg-emerald-500',
    },
    {
      label: 'Consistency',
      value: Math.round(breakdown.consistencyPercent),
      display: `${Math.round(breakdown.consistencyPercent)}%`,
      color: whiteRoomMode ? 'bg-neutral-400' : 'bg-sky-500',
    },
    {
      label: 'Deep focus',
      value: focusPercent,
      display: `${breakdown.focusMinutes}m`,
      color: whiteRoomMode ? 'bg-neutral-500' : 'bg-amber-400',
    },
  ];

  return (
    <SpotlightSurface
      whiteRoomMode={whiteRoomMode}
      onClick={onClick}
      className={`p-5 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Discipline Index</h3>
          <p className={`text-xs mt-0.5 ${whiteRoomMode ? 'text-neutral-400' : tier.colorClass}`}>
            {tier.label}
          </p>
        </div>
        {onClick && (
          <span className="text-xs text-slate-500 flex items-center gap-0.5">
            Details
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      <div className="flex items-center gap-5">
        {/* Radial Progress Ring */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="7"
            />
            <motion.circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke={whiteRoomMode ? '#ffffff' : tier.stroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: targetOffset }}
              transition={{ type: 'spring', stiffness: 90, damping: 20 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <SlidingNumber
              number={score}
              className="text-2xl font-bold text-white tracking-tight"
            />
            <span className="text-[10px] text-slate-500 mt-0.5 font-mono">/ 100</span>
          </div>
        </div>

        {/* Clean Metric Breakdown */}
        <div className="flex-1 space-y-2.5 min-w-0">
          {metrics.map((m) => (
            <div key={m.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 truncate">{m.label}</span>
                <span className="font-mono tabular-nums text-slate-200 ml-2 shrink-0">
                  {m.display}
                </span>
              </div>
              <AnimatedProgress value={m.value} colorClass={m.color} heightClass="h-1" />
            </div>
          ))}
        </div>
      </div>

      {breakdown.nonNegotiablesTotal > 0 && (
        <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
          <span>Non-negotiables</span>
          <span className="font-mono tabular-nums text-slate-200">
            {breakdown.nonNegotiablesCompleted} / {breakdown.nonNegotiablesTotal}
          </span>
        </div>
      )}
    </SpotlightSurface>
  );
};
