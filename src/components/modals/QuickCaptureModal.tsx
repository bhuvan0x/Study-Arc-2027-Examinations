import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Zap, CheckCircle2, ArrowRight } from 'lucide-react';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const detectDestination = (raw: string): { target: string; color: string } => {
  const lower = raw.trim().toLowerCase();
  if (!lower) return { target: 'Daily Planner', color: 'text-slate-400' };
  if (lower.startsWith('learned that') || lower.startsWith('learned:') || lower.includes('what i learned')) {
    return { target: 'Knowledge Lab', color: 'text-violet-400' };
  }
  if (lower.startsWith('project:') || lower.startsWith('new project') || lower.startsWith('idea:')) {
    return { target: 'Project Lab', color: 'text-sky-400' };
  }
  if (lower.startsWith('train:') || lower.startsWith('workout:') || lower.includes('shadowboxing') || lower.includes('judo')) {
    return { target: 'Training Lab', color: 'text-rose-400' };
  }
  if (lower.startsWith('revise:') || lower.startsWith('study:') || lower.startsWith('chapter:')) {
    return { target: 'Academics / Planner', color: 'text-amber-400' };
  }
  return { target: 'Daily Planner', color: 'text-emerald-400' };
};

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({ isOpen, onClose }) => {
  const { quickCapture, whiteRoomMode } = useApp();
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState<{ category: string; summary: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setText('');
      setFeedback(null);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const liveRoute = useMemo(() => detectDestination(text), [text]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const res = await quickCapture(text.trim());
    if (res.success) {
      setFeedback({ category: res.category, summary: res.summary });
      setTimeout(() => {
        onClose();
      }, 800);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[16vh] p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -4 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border p-5 shadow-2xl ${
              whiteRoomMode
                ? 'bg-[#0e0e0e] border-neutral-800 text-neutral-100'
                : 'bg-[#11131b] border-white/[0.1] text-slate-100'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                <Zap className="w-4 h-4 text-violet-400" />
                <span>Quick Capture</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500">Routes to</span>
                <ArrowRight className="w-3 h-3 text-slate-600" />
                <span className={`font-medium ${liveRoute.color}`}>{liveRoute.target}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <input
                ref={inputRef}
                type="text"
                placeholder='Type a thought: "Learned that…", "Project:…", "Train:…", or a task'
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                }}
                className="w-full px-3.5 h-11 rounded-xl bg-[#090a0f] border border-white/[0.08] text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-500/60 transition-colors"
              />

              {feedback ? (
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedback.summary}</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-500">
                  <span>“Learned that…” → Knowledge</span>
                  <span>“Project: …” → Projects</span>
                  <span>“Train: …” → Training Lab</span>
                  <span>Anything else → Daily Planner</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                <span className="text-[11px] text-slate-500 font-mono">↵ Capture · ESC Close</span>
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="px-4 h-8 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-medium text-xs transition-colors"
                >
                  Capture
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
