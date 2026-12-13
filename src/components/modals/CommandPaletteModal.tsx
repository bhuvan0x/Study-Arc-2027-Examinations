import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { StudyArcLogo } from '../common/StudyArcLogo';
import {
  Search,
  LayoutDashboard,
  Clock,
  GraduationCap,
  Crosshair,
  Activity,
  Brain,
  FolderGit2,
  Briefcase,
  Video,
  BookOpen,
  Target,
  BarChart3,
  FileCheck2,
  Settings,
  Plus,
  Moon,
  Sun,
  ArrowRight,
  Calendar,
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNewTask: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNewTask,
}) => {
  const {
    setActiveView,
    searchGlobal,
    toggleWhiteRoomMode,
    whiteRoomMode,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const navCommands = [
    { id: 'dashboard', label: 'Command Center', desc: 'Daily overview & smart insights', icon: LayoutDashboard, shortcut: 'D' },
    { id: 'planner', label: 'Daily Planner', desc: 'Timeline, workload budget & blocks', icon: Clock, shortcut: 'P' },
    { id: 'focus', label: 'Focus Lab', desc: 'Deep focus timer & soundscapes', icon: Crosshair, shortcut: 'F' },
    { id: 'calendar', label: 'Calendar', desc: 'Month view & exam schedule', icon: Calendar, shortcut: 'K' },
    { id: 'academics', label: 'Academics', desc: 'CBSE syllabus & chapter mastery', icon: GraduationCap, shortcut: 'C' },
    { id: 'training', label: 'Training Lab', desc: 'Martial arts, conditioning & recovery', icon: Activity, shortcut: 'T' },
    { id: 'knowledge', label: 'Knowledge Lab', desc: 'Active recall cards & connection map', icon: BookOpen, shortcut: 'L' },
    { id: 'strategy', label: 'Strategy Lab', desc: 'Logic drills & strategic reviews', icon: Brain, shortcut: 'S' },
    { id: 'projects', label: 'Projects', desc: 'Execution phases & milestones', icon: FolderGit2, shortcut: 'J' },
    { id: 'career', label: 'Career', desc: 'MEXT track & skill matrix', icon: Briefcase, shortcut: 'M' },
    { id: 'creator', label: 'Creator Studio', desc: 'Content pipeline & ideas', icon: Video, shortcut: 'V' },
    { id: 'goals', label: 'Goals', desc: 'Long-term targets & milestones', icon: Target, shortcut: 'G' },
    { id: 'analytics', label: 'Analytics', desc: 'Discipline trends & focus metrics', icon: BarChart3, shortcut: 'A' },
    { id: 'review', label: 'Daily Review', desc: 'Evening after-action reflection', icon: FileCheck2, shortcut: 'R' },
    { id: 'settings', label: 'Settings', desc: 'Preferences & local data export', icon: Settings },
  ];

  const searchResults = query.trim() ? searchGlobal(query) : [];

  const filteredCommands = query.trim()
    ? navCommands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.desc.toLowerCase().includes(query.toLowerCase())
      )
    : navCommands;

  const totalItems = filteredCommands.length + searchResults.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, totalItems));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalItems) % Math.max(1, totalItems));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex < filteredCommands.length) {
        const cmd = filteredCommands[selectedIndex];
        if (cmd) {
          setActiveView(cmd.id);
          onClose();
        }
      } else {
        const sRes = searchResults[selectedIndex - filteredCommands.length];
        if (sRes) {
          setActiveView(sRes.targetView);
          onClose();
        }
      }
    } else if (e.key === 'Escape') {
      onClose();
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[12vh] p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -4 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${
              whiteRoomMode
                ? 'bg-[#0e0e0e] border-neutral-800 text-neutral-100'
                : 'bg-[#11131b] border-white/[0.1] text-slate-100'
            }`}
          >
            {/* Input Bar */}
            <div className="px-4 h-12 border-b border-white/[0.06] flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search views, tasks, chapters, or knowledge…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
              />
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-slate-500">
                ESC
              </kbd>
            </div>

            {/* Results Body */}
            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {!query && (
                <div className="grid grid-cols-2 gap-1.5 pb-2 mb-1 border-b border-white/[0.06]">
                  <button
                    onClick={() => {
                      onNewTask();
                      onClose();
                    }}
                    className="px-3 h-9 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium flex items-center gap-2 text-violet-300 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create new task</span>
                  </button>
                  <button
                    onClick={() => {
                      toggleWhiteRoomMode();
                      onClose();
                    }}
                    className="px-3 h-9 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium flex items-center gap-2 text-slate-300 transition-colors"
                  >
                    {whiteRoomMode ? (
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-violet-400" />
                    )}
                    <span>{whiteRoomMode ? 'Standard theme' : 'White Room mode'}</span>
                  </button>
                </div>
              )}

              {filteredCommands.length > 0 && (
                <div>
                  <div className="text-[11px] font-medium text-slate-500 px-2.5 py-1">
                    Modules
                  </div>
                  {filteredCommands.map((cmd, idx) => {
                    const Icon = cmd.icon;
                    const isSelected = selectedIndex === idx;
                    return (
                      <button
                        key={cmd.id}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => {
                          setActiveView(cmd.id);
                          onClose();
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-left text-xs transition-colors flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-white/[0.07] text-white'
                            : 'text-slate-300 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="font-medium truncate">{cmd.label}</span>
                          <span className="text-slate-500 truncate hidden sm:inline">
                            {cmd.desc}
                          </span>
                        </div>
                        {cmd.shortcut && (
                          <kbd className="text-[10px] font-mono text-slate-500 shrink-0">
                            {cmd.shortcut}
                          </kbd>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="pt-2">
                  <div className="text-[11px] font-medium text-slate-500 px-2.5 py-1 border-t border-white/[0.06]">
                    Matches ({searchResults.length})
                  </div>
                  {searchResults.map((res, idx) => {
                    const isSelected = selectedIndex === filteredCommands.length + idx;
                    return (
                      <button
                        key={res.id}
                        onMouseEnter={() => setSelectedIndex(filteredCommands.length + idx)}
                        onClick={() => {
                          setActiveView(res.targetView);
                          onClose();
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-left text-xs transition-colors flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-white/[0.07] text-white'
                            : 'text-slate-300 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-white truncate">
                            {res.title}
                            <span className="text-slate-500 font-normal ml-2">
                              · {res.category.toLowerCase()}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{res.subtitle}</div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}

              {totalItems === 0 && (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No matches for “{query}”.
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-3 font-mono">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>ESC Close</span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-400">
                <StudyArcLogo size={15} />
                Study Arc
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
