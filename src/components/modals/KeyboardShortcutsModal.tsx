import React from 'react';
import { useApp } from '../../context/AppContext';
import { Command, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  const { whiteRoomMode } = useApp();

  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Ctrl + K', desc: 'Command Palette & Global Search' },
    { key: 'Ctrl + Shift + Space', desc: 'Universal Quick Capture' },
    { key: 'N', desc: 'Create New Task' },
    { key: 'D', desc: 'Command Center Dashboard' },
    { key: 'P', desc: 'Today (Tactical Timeline)' },
    { key: 'C', desc: 'Academics (CBSE & NCERT)' },
    { key: 'F', desc: 'Focus Lab (Pomodoro)' },
    { key: 'T', desc: 'Training Lab (Martial Arts & Conditioning)' },
    { key: 'S', desc: 'Strategy Lab (Reasoning & AAR)' },
    { key: 'J', desc: 'Project Lab (12-Phase ForgeAI)' },
    { key: 'M', desc: 'Career Lab (MEXT & Skill Matrix)' },
    { key: 'V', desc: 'Creator Lab (Production Pipeline)' },
    { key: 'L', desc: 'Knowledge Lab (Spaced Repetition)' },
    { key: 'G', desc: 'Goals & Learning Graph' },
    { key: 'A', desc: 'Analytics & Discipline Score' },
    { key: 'R', desc: 'Review & Daily After-Action Report' },
    { key: 'Esc', desc: 'Exit Mode / Dismiss Dialogs' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 font-mono">
      <div className={`w-full max-w-lg rounded-2xl border shadow-2xl p-6 text-xs transition-colors ${
        whiteRoomMode
          ? 'bg-neutral-950 border-neutral-700 text-neutral-200'
          : 'bg-[#090b16] border-slate-800 text-slate-200 shadow-[0_0_50px_rgba(0,0,0,0.8)]'
      }`}>
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Command className="w-4 h-4 text-violet-400" />
            <span className="font-bold tracking-wider text-white">WINTER ARC OS // KEYBOARD PROTOCOLS</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1 mb-4">
          {shortcuts.map((s) => (
            <div
              key={s.key}
              className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800/80"
            >
              <span className="text-slate-300 text-[11px]">{s.desc}</span>
              <kbd className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-violet-300 font-bold text-[10px] shadow-sm">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="text-[10px] text-slate-500 text-center">
          Zero-latency keyboard operation for maximum execution throughput.
        </div>
      </div>
    </div>
  );
};
