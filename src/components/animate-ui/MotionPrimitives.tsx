import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useSpring, useTransform } from 'motion/react';

/* ============================================================================
 * Animate UI Inspired Motion Primitives (built on motion/react)
 * - SlidingNumber (odometer rolling numeric display)
 * - MotionHighlight / MotionHighlightItem (spring-gliding active/hover pill)
 * - AnimatedTabs (segmented tabs with spring indicator)
 * - AnimatedCheckbox (spring SVG path-draw checkbox)
 * - MotionEffect (staggered compositor-only entrance)
 * - AnimatedProgress (spring-driven bar)
 * - SpotlightSurface (subtle Linear-grade cursor light)
 * ============================================================================ */

interface DigitProps {
  digit: number;
  className?: string;
}

const DigitRoller: React.FC<DigitProps> = ({ digit }) => {
  const spring = useSpring(digit, { stiffness: 280, damping: 28, mass: 0.6 });

  useEffect(() => {
    spring.set(digit);
  }, [digit, spring]);

  const y = useTransform(spring, (latest) => `${-latest * 10}%`);

  return (
    <span className="relative inline-block h-[1.15em] w-[0.65em] overflow-hidden align-top">
      <motion.span
        style={{ y }}
        className="absolute left-0 top-0 flex flex-col items-center leading-[1.15em]"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.15em] flex items-center justify-center">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

interface SlidingNumberProps {
  number: number;
  padStart?: boolean;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const SlidingNumber: React.FC<SlidingNumberProps> = ({
  number,
  padStart = false,
  suffix = '',
  prefix = '',
  className = '',
}) => {
  const safeVal = Number.isFinite(number) ? Math.round(number) : 0;
  const isNegative = safeVal < 0;
  const absStr = Math.abs(safeVal).toString();
  const padded = padStart && absStr.length < 2 ? `0${absStr}` : absStr;

  return (
    <span
      className={`inline-flex items-baseline font-mono tabular-nums leading-none ${className}`}
      aria-label={`${prefix}${safeVal}${suffix}`}
    >
      {prefix && <span>{prefix}</span>}
      {isNegative && <span>-</span>}
      {padded.split('').map((char, i) => {
        const parsed = parseInt(char, 10);
        if (Number.isNaN(parsed)) {
          return <span key={`${i}-${char}`}>{char}</span>;
        }
        return <DigitRoller key={`pos-${padded.length - i}`} digit={parsed} />;
      })}
      {suffix && <span className="ml-0.5">{suffix}</span>}
    </span>
  );
};

interface MotionEffectProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export const MotionEffect: React.FC<MotionEffectProps> = ({
  children,
  delay = 0,
  y = 10,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.24,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedTabOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

interface AnimatedTabsProps<T extends string> {
  options: AnimatedTabOption<T>[];
  value: T;
  onChange: (val: T) => void;
  layoutId: string;
  whiteRoomMode?: boolean;
  className?: string;
  fullWidth?: boolean;
}

export function AnimatedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  whiteRoomMode = false,
  className = '',
  fullWidth = false,
}: AnimatedTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex max-w-full'
      } items-center gap-1 p-1 rounded-xl border overflow-x-auto no-scrollbar ${
        whiteRoomMode
          ? 'bg-neutral-950 border-neutral-800'
          : 'bg-[#11131b] border-white/[0.07]'
      } ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative ${
              fullWidth ? 'flex-1 justify-center' : ''
            } px-3 sm:px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-[34px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              isActive
                ? whiteRoomMode
                  ? 'text-black'
                  : 'text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={`absolute inset-0 rounded-lg ${
                  whiteRoomMode
                    ? 'bg-white'
                    : 'bg-[#222638] border border-white/[0.09] shadow-sm'
                }`}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {opt.icon}
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    isActive
                      ? whiteRoomMode
                        ? 'text-neutral-600'
                        : 'text-violet-300'
                      : 'text-slate-500'
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface AnimatedCheckboxProps {
  checked: boolean;
  onChange: () => void;
  accent?: 'violet' | 'emerald' | 'rose';
  ariaLabel?: string;
}

export const AnimatedCheckbox: React.FC<AnimatedCheckboxProps> = ({
  checked,
  onChange,
  accent = 'emerald',
  ariaLabel = 'Toggle completion',
}) => {
  const colorClasses = {
    emerald: checked
      ? 'bg-emerald-500/90 border-emerald-400 text-black'
      : 'border-white/20 hover:border-emerald-400/70 bg-transparent',
    violet: checked
      ? 'bg-[#7c6af6] border-[#9687ff] text-white'
      : 'border-white/20 hover:border-[#7c6af6]/70 bg-transparent',
    rose: checked
      ? 'bg-rose-500 border-rose-400 text-white'
      : 'border-rose-400/40 hover:border-rose-400 bg-transparent',
  };

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      whileTap={{ scale: 0.86 }}
      className={`w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center shrink-0 transition-colors ${colorClasses[accent]}`}
    >
      <AnimatePresence initial={false}>
        {checked && (
          <motion.svg
            key="check"
            viewBox="0 0 14 14"
            fill="none"
            className="w-3 h-3"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.16 }}
          >
            <motion.path
              d="M2.5 7.3L5.6 10.4L11.5 3.6"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

interface AnimatedProgressProps {
  value: number; // 0 to 100
  colorClass?: string;
  heightClass?: string;
  trackClass?: string;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({
  value,
  colorClass = 'bg-[#7c6af6]',
  heightClass = 'h-1.5',
  trackClass = 'bg-white/[0.06]',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full rounded-full overflow-hidden ${heightClass} ${trackClass}`}>
      <motion.div
        className={`h-full rounded-full ${colorClass}`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ type: 'spring', stiffness: 140, damping: 24 }}
      />
    </div>
  );
};

interface SpotlightSurfaceProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  whiteRoomMode?: boolean;
}

export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  onClick,
  whiteRoomMode = false,
}) => {
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  return (
    <div
      onClick={onClick}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => setCoords(null)}
      className={`relative overflow-hidden rounded-2xl border transition-colors ${
        whiteRoomMode
          ? 'bg-[#0e0e0e] border-neutral-800 hover:border-neutral-700'
          : 'bg-[#11131b] border-white/[0.07] hover:border-white/[0.13]'
      } ${className}`}
    >
      {coords && !whiteRoomMode && (
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-200"
          style={{
            background: `radial-gradient(360px circle at ${coords.x}px ${coords.y}px, rgba(124, 106, 246, 0.09), transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
