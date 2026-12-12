import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Sparkles,
  ChevronRight,
  X,
} from 'lucide-react';
import { MANIPULATION_DEFENSE_CONCEPTS } from '../../data/osSeedData';
import {
  AnimatedTabs,
  MotionEffect,
  SlidingNumber,
  SpotlightSurface,
} from '../animate-ui/MotionPrimitives';

export const StrategyLabView: React.FC = () => {
  const {
    strategyCases,
    logicExercises,
    saveStrategyCase,
    deleteStrategyCase,
    solveLogicExercise,
    effectiveToday,
    whiteRoomMode,
  } = useApp();

  type TabType = 'LOGIC_TRAINING' | 'STRATEGIC_REVIEW' | 'DEFENSE_LAB';
  const [activeTab, setActiveTab] = useState<TabType>('LOGIC_TRAINING');

  // Logic Exercise state
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());

  // Strategic Review form modal
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [caseSituation, setCaseSituation] = useState('');
  const [caseObjective, setCaseObjective] = useState('');
  const [caseInformation, setCaseInformation] = useState('');
  const [caseUnknowns, setCaseUnknowns] = useState('');
  const [caseOptions, setCaseOptions] = useState('');
  const [caseDecision, setCaseDecision] = useState('');
  const [caseResult, setCaseResult] = useState('');
  const [caseError, setCaseError] = useState('');
  const [caseCounterfactual, setCaseCounterfactual] = useState('');
  const [caseLesson, setCaseLesson] = useState('');

  const currentEx = logicExercises[currentExerciseIdx] || logicExercises[0];

  const handleSelectOption = (idx: number) => {
    if (currentEx?.solved) return;
    setSelectedOption(idx);
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    solveLogicExercise(currentEx.id, idx, elapsedSeconds);
    setShowExplanation(true);
  };

  const handleNextExercise = () => {
    const nextIdx = (currentExerciseIdx + 1) % logicExercises.length;
    setCurrentExerciseIdx(nextIdx);
    setSelectedOption(null);
    setShowExplanation(false);
    setStartTime(Date.now());
  };

  const handleSaveStrategicCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseSituation.trim()) return;

    await saveStrategyCase({
      situation: caseSituation.trim(),
      objective: caseObjective.trim(),
      information: caseInformation.trim(),
      unknowns: caseUnknowns.trim(),
      options: caseOptions.trim(),
      decision: caseDecision.trim(),
      result: caseResult.trim(),
      errorWeakness: caseError.trim(),
      counterfactual: caseCounterfactual.trim(),
      lessonLearned: caseLesson.trim(),
      date: effectiveToday,
    });

    setIsCaseModalOpen(false);
    setCaseSituation('');
    setCaseObjective('');
    setCaseInformation('');
    setCaseUnknowns('');
    setCaseOptions('');
    setCaseDecision('');
    setCaseResult('');
    setCaseError('');
    setCaseCounterfactual('');
    setCaseLesson('');
  };

  const solvedExercisesCount = logicExercises.filter((e) => e.solved).length;
  const correctCount = logicExercises.filter(
    (e) => e.solved && e.userSelectedIndex === e.correctOptionIndex
  ).length;
  const accuracyRate =
    solvedExercisesCount > 0 ? Math.round((correctCount / solvedExercisesCount) * 100) : 0;

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <MotionEffect delay={0}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Strategy Lab</h1>
            <p className="text-xs text-slate-400 mt-1">
              Deductive logic drills, 10-step decision reviews, and cognitive defense frameworks
            </p>
          </div>

          <button
            onClick={() => {
              setActiveTab('STRATEGIC_REVIEW');
              setIsCaseModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            New case review
          </button>
        </div>
      </MotionEffect>

      {/* Unified KPI Strip */}
      <MotionEffect delay={0.04}>
        <div
          className={`rounded-2xl border grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06] ${surfaceClass}`}
        >
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Drills solved</div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <SlidingNumber number={solvedExercisesCount} className="text-2xl font-semibold text-white" />
              <span className="text-xs font-mono text-slate-500">/ {logicExercises.length}</span>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Accuracy</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={accuracyRate}
                suffix="%"
                className="text-2xl font-semibold text-emerald-400"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Case reviews</div>
            <div className="mt-1.5">
              <SlidingNumber number={strategyCases.length} className="text-2xl font-semibold text-violet-300" />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Defense models</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={MANIPULATION_DEFENSE_CONCEPTS.length}
                className="text-2xl font-semibold text-rose-400"
              />
            </div>
          </div>
        </div>
      </MotionEffect>

      {/* Animate UI Tabs */}
      <MotionEffect delay={0.07}>
        <AnimatedTabs<TabType>
          layoutId="strategy-lab-tabs"
          value={activeTab}
          onChange={setActiveTab}
          whiteRoomMode={whiteRoomMode}
          options={[
            { value: 'LOGIC_TRAINING', label: 'Logic Drills', count: logicExercises.length },
            { value: 'STRATEGIC_REVIEW', label: 'Decision Cases', count: strategyCases.length },
            { value: 'DEFENSE_LAB', label: 'Cognitive Defense' },
          ]}
        />
      </MotionEffect>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {/* TAB 1: LOGIC DRILLS */}
          {activeTab === 'LOGIC_TRAINING' && currentEx && (
            <div className={`rounded-2xl border p-6 ${surfaceClass}`}>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
                <div className="text-xs text-slate-400 font-mono tabular-nums">
                  <span className="text-indigo-400 font-sans font-medium">{currentEx.category}</span>
                  <span className="mx-2 text-slate-600">·</span>
                  Drill {currentExerciseIdx + 1} of {logicExercises.length}
                </div>
                <button
                  onClick={handleNextExercise}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                >
                  Next drill
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="mt-5 text-base font-medium text-white leading-relaxed">
                {currentEx.prompt}
              </p>

              <div className="mt-5 space-y-2.5">
                {currentEx.options.map((option, idx) => {
                  const isSelected =
                    (currentEx.solved ? currentEx.userSelectedIndex : selectedOption) === idx;
                  const isCorrect = idx === currentEx.correctOptionIndex;
                  const showStatus = currentEx.solved || showExplanation;

                  let rowStyle = 'border-white/[0.07] hover:border-white/[0.15] bg-white/[0.02] text-slate-200';
                  if (showStatus) {
                    if (isCorrect) {
                      rowStyle = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      rowStyle = 'border-rose-500/50 bg-rose-500/10 text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={currentEx.solved}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full px-4 py-3.5 rounded-xl border text-left text-xs transition-colors flex items-start gap-3 ${rowStyle}`}
                    >
                      <span className="w-5 h-5 rounded-md border border-white/[0.12] flex items-center justify-center shrink-0 text-[11px] font-mono">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1 leading-relaxed">{option}</span>
                      {showStatus && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {showStatus && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {(currentEx.solved || showExplanation) && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 p-4 rounded-xl bg-indigo-500/[0.07] border border-indigo-500/25 text-xs space-y-1.5"
                >
                  <div className="font-medium text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>First-principles explanation</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{currentEx.explanation}</p>
                  {currentEx.solveTimeSeconds && (
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums pt-1">
                      Solved in {currentEx.solveTimeSeconds}s
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          )}

          {/* TAB 2: STRATEGIC CASES */}
          {activeTab === 'STRATEGIC_REVIEW' && (
            <div className="space-y-3">
              {strategyCases.length === 0 ? (
                <div className={`rounded-2xl border p-12 text-center text-sm text-slate-500 ${surfaceClass}`}>
                  No strategic case reviews logged yet. Document high-stakes decisions to refine your judgment.
                </div>
              ) : (
                strategyCases.map((c) => (
                  <SpotlightSurface key={c.id} whiteRoomMode={whiteRoomMode} className="p-5">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.06]">
                      <div>
                        <h3 className="text-sm font-semibold text-white">{c.situation}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                          {c.date} · Objective: {c.objective}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteStrategyCase(c.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-white/[0.05] transition-colors"
                        aria-label="Delete case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-indigo-400 font-medium block">Decision & Result</span>
                        <p className="text-slate-200">{c.decision}</p>
                        <p className="text-slate-400">{c.result}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-amber-400 font-medium block">Flaw & Counterfactual</span>
                        <p className="text-slate-200">{c.errorWeakness}</p>
                        <p className="text-slate-400">{c.counterfactual}</p>
                      </div>
                    </div>

                    {c.lessonLearned && (
                      <div className="mt-4 pt-3 border-t border-white/[0.06] text-xs text-violet-300">
                        <span className="text-violet-400 font-medium">Lesson:</span> {c.lessonLearned}
                      </div>
                    )}
                  </SpotlightSurface>
                ))
              )}
            </div>
          )}

          {/* TAB 3: COGNITIVE DEFENSE */}
          {activeTab === 'DEFENSE_LAB' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Strictly defensive framework: recognize social pressure or manufactured urgency, analyze the incentive, and respond calmly.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MANIPULATION_DEFENSE_CONCEPTS.map((concept) => (
                  <SpotlightSurface key={concept.id} whiteRoomMode={whiteRoomMode} className="p-5 space-y-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">{concept.name}</h3>
                      <div className="text-xs text-rose-400 mt-0.5">{concept.category}</div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {concept.tacticExplanation}
                    </p>

                    <div className="pt-3 border-t border-white/[0.06] space-y-1.5 text-xs">
                      <div className="text-amber-400 font-medium">Recognition cues</div>
                      <ul className="text-slate-400 space-y-1 list-disc list-inside">
                        {concept.recognitionClues.map((clue, i) => (
                          <li key={i}>{clue}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] text-xs">
                      <span className="text-indigo-400 font-medium block mb-1">Recommended counter</span>
                      <p className="text-slate-200 leading-relaxed">{concept.responseStrategy}</p>
                    </div>
                  </SpotlightSurface>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Modal: New Strategic Case */}
      <AnimatePresence>
        {isCaseModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsCaseModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl rounded-2xl border p-6 my-auto shadow-2xl ${
                whiteRoomMode
                  ? 'bg-[#0e0e0e] border-neutral-800 text-neutral-100'
                  : 'bg-[#11131b] border-white/[0.1] text-slate-100'
              }`}
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                <h2 className="text-sm font-semibold text-white">10-Step Decision Review</h2>
                <button
                  onClick={() => setIsCaseModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveStrategicCase} className="space-y-3 mt-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">1. Situation</label>
                  <input
                    type="text"
                    required
                    value={caseSituation}
                    onChange={(e) => setCaseSituation(e.target.value)}
                    placeholder="What happened?"
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none focus:border-indigo-500/60"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">2. Objective</label>
                    <input
                      type="text"
                      value={caseObjective}
                      onChange={(e) => setCaseObjective(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">3. Known information</label>
                    <input
                      type="text"
                      value={caseInformation}
                      onChange={(e) => setCaseInformation(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">4. Unknowns</label>
                    <input
                      type="text"
                      value={caseUnknowns}
                      onChange={(e) => setCaseUnknowns(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">5. Options considered</label>
                    <input
                      type="text"
                      value={caseOptions}
                      onChange={(e) => setCaseOptions(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">6. Decision chosen</label>
                    <input
                      type="text"
                      value={caseDecision}
                      onChange={(e) => setCaseDecision(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">7. Actual result</label>
                    <input
                      type="text"
                      value={caseResult}
                      onChange={(e) => setCaseResult(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-rose-400 block mb-1">8. Reasoning error</label>
                    <input
                      type="text"
                      value={caseError}
                      onChange={(e) => setCaseError(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-indigo-400 block mb-1">9. Counterfactual</label>
                    <input
                      type="text"
                      value={caseCounterfactual}
                      onChange={(e) => setCaseCounterfactual(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-emerald-400 block mb-1">10. Lesson to remember</label>
                  <textarea
                    rows={2}
                    required
                    value={caseLesson}
                    onChange={(e) => setCaseLesson(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setIsCaseModalOpen(false)}
                    className="px-3.5 h-9 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
                  >
                    Save case
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
