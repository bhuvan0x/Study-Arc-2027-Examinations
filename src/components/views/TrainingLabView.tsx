import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  TrainingDiscipline,
  MartialArtsStyle,
  TrainingExercise,
} from '../../types';
import {
  AnimatedTabs,
  AnimatedProgress,
  MotionEffect,
  SlidingNumber,
  SpotlightSurface,
} from '../animate-ui/MotionPrimitives';
import {
  Plus,
  Shield,
  Trash2,
  HeartPulse,
  X,
} from 'lucide-react';

const formatLabel = (val?: string) =>
  (val || '')
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const TrainingLabView: React.FC = () => {
  const {
    trainingSessions,
    createOrUpdateTrainingSession,
    deleteTrainingSession,
    whiteRoomMode,
  } = useApp();

  type TabType = 'OVERVIEW' | 'MARTIAL_ARTS' | 'CONDITIONING';
  const [activeTab, setActiveTab] = useState<TabType>('OVERVIEW');

  // New session modal state
  const [isCreating, setIsCreating] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formDiscipline, setFormDiscipline] = useState<TrainingDiscipline>('MARTIAL_ARTS');
  const [formSubDiscipline, setFormSubDiscipline] = useState<MartialArtsStyle>('JUDO');
  const [formDuration, setFormDuration] = useState(45);
  const [formDifficulty, setFormDifficulty] = useState<'EASY' | 'MODERATE' | 'HARD' | 'CHALLENGING'>('MODERATE');
  const [formLeftHand, setFormLeftHand] = useState('');
  const [formRightHand, setFormRightHand] = useState('');
  const [formExercises, setFormExercises] = useState<TrainingExercise[]>([
    { id: 'e1', name: 'Joint Mobility & Kinetic Warmup', durationSeconds: 300, completed: false },
    { id: 'e2', name: 'Tsugi-Ashi Linear & Circular Footwork', sets: 4, reps: 20, completed: false },
    { id: 'e3', name: 'Left Hand Sleeve Tension Drill', sets: 4, reps: 15, completed: false },
    { id: 'e4', name: 'Right Hand Lapel Lift & Tsukuri', sets: 4, reps: 15, completed: false },
  ]);

  const handleAddExerciseRow = () => {
    setFormExercises((prev) => [
      ...prev,
      { id: `ex_${Date.now()}`, name: '', sets: 3, reps: 12, completed: false },
    ]);
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    await createOrUpdateTrainingSession({
      title: formTitle.trim(),
      discipline: formDiscipline,
      subDiscipline: formSubDiscipline,
      durationMinutes: Number(formDuration),
      perceivedDifficulty: formDifficulty,
      leftHandFocus: formLeftHand.trim() || undefined,
      rightHandFocus: formRightHand.trim() || undefined,
      exercises: formExercises.filter((x) => x.name.trim().length > 0),
      completed: true,
      recoveryRating: 4,
    });

    setIsCreating(false);
    setFormTitle('');
    setFormLeftHand('');
    setFormRightHand('');
  };

  const totalMinutesTrained = useMemo(
    () => trainingSessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    [trainingSessions]
  );

  const martialArtsCount = useMemo(
    () =>
      trainingSessions.filter(
        (s) =>
          s.discipline === 'MARTIAL_ARTS' ||
          s.subDiscipline === 'JUDO' ||
          s.subDiscipline === 'SHADOWBOXING'
      ).length,
    [trainingSessions]
  );

  const conditioningCount = useMemo(
    () =>
      trainingSessions.filter(
        (s) => s.discipline === 'STRENGTH' || s.discipline === 'CONDITIONING'
      ).length,
    [trainingSessions]
  );

  // Whoop-inspired Recovery & Strain Balance
  const strainMetrics = useMemo(() => {
    const recent = trainingSessions.slice(0, 7);
    const avgRecovery =
      recent.length > 0
        ? Math.round(
            (recent.reduce((acc, s) => acc + (s.recoveryRating || 4), 0) /
              (recent.length * 5)) *
              100
          )
        : 84;
    const strainLoad = Math.min(100, Math.round((totalMinutesTrained / 300) * 100));
    const status =
      avgRecovery >= 75
        ? 'Primed for technical & strength output'
        : avgRecovery >= 55
        ? 'Moderate load — focus on form & mobility'
        : 'Prioritize active recovery & sleep';
    return { avgRecovery, strainLoad, status };
  }, [trainingSessions, totalMinutesTrained]);

  const displayedSessions = useMemo(() => {
    if (activeTab === 'MARTIAL_ARTS') {
      return trainingSessions.filter(
        (s) =>
          s.discipline === 'MARTIAL_ARTS' ||
          s.subDiscipline === 'JUDO' ||
          s.subDiscipline === 'SHADOWBOXING'
      );
    }
    if (activeTab === 'CONDITIONING') {
      return trainingSessions.filter(
        (s) => s.discipline === 'STRENGTH' || s.discipline === 'CONDITIONING' || s.discipline === 'MOBILITY'
      );
    }
    return trainingSessions;
  }, [trainingSessions, activeTab]);

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <MotionEffect delay={0}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Training Lab</h1>
            <p className="text-xs text-slate-400 mt-1">
              Physical conditioning, Judo mechanics, bilateral kinetic balance, and recovery tracking
            </p>
          </div>

          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            Log session
          </button>
        </div>
      </MotionEffect>

      {/* Unified KPI Strip */}
      <MotionEffect delay={0.04}>
        <div
          className={`rounded-2xl border grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06] ${surfaceClass}`}
        >
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Total training time</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={totalMinutesTrained}
                suffix="m"
                className="text-2xl font-semibold text-white"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Martial arts drills</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={martialArtsCount}
                className="text-2xl font-semibold text-violet-300"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Conditioning</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={conditioningCount}
                className="text-2xl font-semibold text-amber-300"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Recovery readiness</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={strainMetrics.avgRecovery}
                suffix="%"
                className="text-2xl font-semibold text-emerald-400"
              />
            </div>
          </div>
        </div>
      </MotionEffect>

      {/* Whoop-Inspired Recovery & Strain Balance */}
      <MotionEffect delay={0.07}>
        <div className={`rounded-2xl border p-5 ${surfaceClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <HeartPulse className="w-4 h-4 text-emerald-400" />
              <span className="font-medium text-white">Recovery & Strain Balance</span>
              <span>·</span>
              <span>{strainMetrics.status}</span>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Consistency over intensity
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Recovery index</span>
                <span className="font-mono tabular-nums text-emerald-400">{strainMetrics.avgRecovery}%</span>
              </div>
              <AnimatedProgress value={strainMetrics.avgRecovery} colorClass="bg-emerald-400" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Accumulated strain</span>
                <span className="font-mono tabular-nums text-rose-400">{strainMetrics.strainLoad}%</span>
              </div>
              <AnimatedProgress value={strainMetrics.strainLoad} colorClass="bg-rose-400" />
            </div>
          </div>
        </div>
      </MotionEffect>

      {/* Tabs */}
      <MotionEffect delay={0.1}>
        <AnimatedTabs<TabType>
          layoutId="training-lab-tabs"
          value={activeTab}
          onChange={setActiveTab}
          whiteRoomMode={whiteRoomMode}
          options={[
            { value: 'OVERVIEW', label: 'All Sessions', count: trainingSessions.length },
            { value: 'MARTIAL_ARTS', label: 'Martial Arts', count: martialArtsCount },
            { value: 'CONDITIONING', label: 'Conditioning', count: conditioningCount },
          ]}
        />
      </MotionEffect>

      {/* Bilateral Martial Arts Protocol Panel (Preserving LEFT HAND / RIGHT HAND terminology) */}
      {activeTab === 'MARTIAL_ARTS' && (
        <MotionEffect delay={0.05}>
          <div className={`rounded-2xl border p-5 space-y-4 ${surfaceClass}`}>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Shield className="w-4 h-4 text-rose-400" />
              <span>Bilateral Martial Arts Mechanics</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every drill and reflection is logged strictly under <strong className="text-slate-200">Left Hand</strong> and{' '}
              <strong className="text-slate-200">Right Hand</strong> vectors to build balanced neuromuscular control.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="pt-3 border-t border-white/[0.06]">
                <div className="text-xs font-semibold text-violet-300 mb-1.5">
                  Left Hand (Hikite) Mechanics
                </div>
                <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                  <li>Sleeve control at elbow tricep fabric</li>
                  <li>Continuous horizontal drawing vector</li>
                  <li>Opens opponent chest plane for Tsukuri entry</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-white/[0.06]">
                <div className="text-xs font-semibold text-rose-300 mb-1.5">
                  Right Hand (Tsurite) Mechanics
                </div>
                <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                  <li>Lapel grip at collarbone elevation</li>
                  <li>Upward and rotational drive for Kuzushi</li>
                  <li>Anchors kinetic chain with hips and pivot foot</li>
                </ul>
              </div>
            </div>
          </div>
        </MotionEffect>
      )}

      {/* Sessions Grid */}
      {displayedSessions.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center text-sm text-slate-500 ${surfaceClass}`}>
          No training sessions logged in this view yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedSessions.map((s) => (
            <SpotlightSurface key={s.id} whiteRoomMode={whiteRoomMode} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate">{s.title}</h3>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {formatLabel(s.subDiscipline)} · {s.date} · {s.durationMinutes} min ·{' '}
                    <span className="text-amber-400">{formatLabel(s.perceivedDifficulty)}</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteTrainingSession(s.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-white/[0.05] transition-colors shrink-0"
                  aria-label="Delete session"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {(s.leftHandFocus || s.rightHandFocus) && (
                <div className="mt-4 pt-3 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {s.leftHandFocus && (
                    <div>
                      <span className="text-violet-400 font-medium block mb-0.5">Left Hand</span>
                      <span className="text-slate-300">{s.leftHandFocus}</span>
                    </div>
                  )}
                  {s.rightHandFocus && (
                    <div>
                      <span className="text-rose-400 font-medium block mb-0.5">Right Hand</span>
                      <span className="text-slate-300">{s.rightHandFocus}</span>
                    </div>
                  )}
                </div>
              )}

              {s.exercises && s.exercises.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-500">
                    Exercises ({s.exercises.length})
                  </div>
                  {s.exercises.map((ex, idx) => (
                    <div
                      key={ex.id || idx}
                      className="text-xs text-slate-300 flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{ex.name}</span>
                      <span className="text-slate-500 font-mono tabular-nums text-[11px] shrink-0">
                        {ex.sets ? `${ex.sets} × ${ex.reps}` : `${ex.durationSeconds}s`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </SpotlightSurface>
          ))}
        </div>
      )}

      {/* Create Session Modal */}
      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsCreating(false)}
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
                <h2 className="text-sm font-semibold text-white">Log Training Session</h2>
                <button
                  onClick={() => setIsCreating(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveSession} className="space-y-4 mt-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Session title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Judo Uchi-Komi & Core Conditioning"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none focus:border-rose-500/60"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Discipline</label>
                    <select
                      value={formDiscipline}
                      onChange={(e) => setFormDiscipline(e.target.value as TrainingDiscipline)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    >
                      <option value="MARTIAL_ARTS">Martial Arts</option>
                      <option value="STRENGTH">Strength</option>
                      <option value="CONDITIONING">Conditioning</option>
                      <option value="MOBILITY">Mobility</option>
                      <option value="RECOVERY">Recovery</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Style</label>
                    <select
                      value={formSubDiscipline}
                      onChange={(e) => setFormSubDiscipline(e.target.value as MartialArtsStyle)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    >
                      <option value="JUDO">Judo</option>
                      <option value="SHADOWBOXING">Shadowboxing</option>
                      <option value="FOOTWORK">Footwork</option>
                      <option value="REACTION_DRILLS">Reaction Drills</option>
                      <option value="CONDITIONING">Conditioning</option>
                      <option value="MOBILITY">Mobility</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Duration (min)</label>
                    <input
                      type="number"
                      min="5"
                      max="180"
                      value={formDuration}
                      onChange={(e) => setFormDuration(Number(e.target.value))}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white font-mono outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-violet-400 block mb-1">Left Hand focus</label>
                    <input
                      type="text"
                      placeholder="e.g. Sleeve grip control & rotational draw"
                      value={formLeftHand}
                      onChange={(e) => setFormLeftHand(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-rose-400 block mb-1">Right Hand focus</label>
                    <input
                      type="text"
                      placeholder="e.g. Lapel lift for Kuzushi"
                      value={formRightHand}
                      onChange={(e) => setFormRightHand(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-400">Drills & exercises</label>
                    <button
                      type="button"
                      onClick={handleAddExerciseRow}
                      className="text-rose-400 hover:text-rose-300 font-medium"
                    >
                      + Add drill
                    </button>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {formExercises.map((ex, idx) => (
                      <div key={ex.id || idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Drill name"
                          value={ex.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormExercises((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                            );
                          }}
                          className="flex-1 px-2.5 h-8 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                        />
                        <input
                          type="number"
                          placeholder="Sets"
                          value={ex.sets || 3}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setFormExercises((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, sets: val } : item))
                            );
                          }}
                          className="w-16 px-2 h-8 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white text-center font-mono outline-none"
                        />
                        <input
                          type="number"
                          placeholder="Reps"
                          value={ex.reps || 12}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setFormExercises((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, reps: val } : item))
                            );
                          }}
                          className="w-16 px-2 h-8 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white text-center font-mono outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="px-3.5 h-9 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors"
                  >
                    Save session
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
