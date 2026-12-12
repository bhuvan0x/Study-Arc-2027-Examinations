import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Plus, CheckCircle2, Trash2, X } from 'lucide-react';
import { ProjectFeaturePriority } from '../../types';
import {
  AnimatedTabs,
  AnimatedCheckbox,
  AnimatedProgress,
  MotionEffect,
} from '../animate-ui/MotionPrimitives';

const PHASES_LIST = [
  { index: 1, code: '01', name: 'PRD', desc: 'Product requirements & problem framing' },
  { index: 2, code: '02', name: 'Architecture', desc: 'System topology & data boundaries' },
  { index: 3, code: '03', name: 'Database & API', desc: 'Schema models & interface contracts' },
  { index: 4, code: '04', name: 'AI Models', desc: 'Model selection, prompts & evals' },
  { index: 5, code: '05', name: 'Application', desc: 'Interactive frontend implementation' },
  { index: 6, code: '06', name: 'Testing', desc: 'Unit & integration test suites' },
  { index: 7, code: '07', name: 'DevOps', desc: 'Build pipeline & deployment scripts' },
  { index: 8, code: '08', name: 'Security', desc: 'Secrets, validation & threat modeling' },
  { index: 9, code: '09', name: 'Design', desc: 'Visual craft, motion & typography' },
  { index: 10, code: '10', name: 'Demo Script', desc: 'Walkthrough narrative & showcase' },
  { index: 11, code: '11', name: 'Documentation', desc: 'Technical README & usage guide' },
  { index: 12, code: '12', name: 'Launch', desc: 'Production verification checklist' },
];

const PRIORITY_META: Record<ProjectFeaturePriority, { label: string; color: string }> = {
  MUST_HAVE: { label: 'Must have · MVP', color: 'text-rose-400' },
  SHOULD_HAVE: { label: 'Should have · V1', color: 'text-amber-400' },
  NICE_TO_HAVE: { label: 'Nice to have · V2', color: 'text-sky-400' },
  FUTURE: { label: 'Backlog', color: 'text-slate-500' },
};

export const ProjectLabView: React.FC = () => {
  const {
    projects,
    createOrUpdateProject,
    deleteProject,
    toggleProjectFeature,
    whiteRoomMode,
  } = useApp();

  type TabType = 'OVERVIEW' | 'MVP_FEATURES' | 'FORGE_WORKFLOW';
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [activeTab, setActiveTab] = useState<TabType>('OVERVIEW');

  // New Project Modal
  const [isCreating, setIsCreating] = useState(false);
  const [pName, setPName] = useState('');
  const [pProblem, setPProblem] = useState('');
  const [pTargetUsers, setPTargetUsers] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pMvp, setPMvp] = useState('');
  const [pTech, setPTech] = useState('React, TypeScript, IndexedDB');
  const [pDeadline, setPDeadline] = useState('2026-12-01');

  // Quick Feature Adder
  const [featureName, setFeatureName] = useState('');
  const [featurePriority, setFeaturePriority] = useState<ProjectFeaturePriority>('MUST_HAVE');

  const selectedProj = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;

    const newProj = await createOrUpdateProject({
      name: pName.trim(),
      problem: pProblem.trim(),
      targetUsers: pTargetUsers.trim(),
      oneLineDescription: pDesc.trim(),
      mvpScope: pMvp.trim(),
      technology: pTech
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      deadline: pDeadline,
      currentPhase: 1,
      status: 'PLANNING',
      features: [
        { id: 'f1', name: 'Core local-first architecture', priority: 'MUST_HAVE', done: false },
        { id: 'f2', name: 'Interactive UI implementation', priority: 'MUST_HAVE', done: false },
        { id: 'f3', name: 'Data export & import pipeline', priority: 'SHOULD_HAVE', done: false },
      ],
      originalIdea: pDesc.trim(),
      structuredPlan: `MVP Scope: ${pMvp.trim()}\nTechnology Stack: ${pTech}`,
    });

    setSelectedProjectId(newProj.id);
    setIsCreating(false);
    setPName('');
    setPProblem('');
    setPDesc('');
    setPMvp('');
  };

  const handleAddFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!featureName.trim() || !selectedProj) return;

    await createOrUpdateProject({
      ...selectedProj,
      features: [
        ...selectedProj.features,
        {
          id: `feat_${Date.now()}`,
          name: featureName.trim(),
          priority: featurePriority,
          done: false,
        },
      ],
    });
    setFeatureName('');
  };

  const handlePhaseClick = async (phaseIndex: number) => {
    if (!selectedProj) return;
    await createOrUpdateProject({
      ...selectedProj,
      currentPhase: phaseIndex,
    });
  };

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  const phasePercent = selectedProj ? Math.round((selectedProj.currentPhase / 12) * 100) : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <MotionEffect delay={0}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Projects</h1>
            <p className="text-xs text-slate-400 mt-1">
              12-phase build workflow, MVP scoping, and shipping checklists
            </p>
          </div>

          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            New project
          </button>
        </div>
      </MotionEffect>

      {/* Project Switcher */}
      {projects.length > 0 && (
        <MotionEffect delay={0.04}>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {projects.map((proj) => {
              const isSelected = selectedProj?.id === proj.id;
              return (
                <button
                  key={proj.id}
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`px-3.5 h-9 rounded-lg text-xs font-medium border shrink-0 transition-colors flex items-center gap-2 ${
                    isSelected
                      ? 'border-sky-500/40 bg-sky-500/12 text-white'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{proj.name}</span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {proj.currentPhase}/12
                  </span>
                </button>
              );
            })}
          </div>
        </MotionEffect>
      )}

      {selectedProj ? (
        <MotionEffect delay={0.07}>
          <div className={`rounded-2xl border p-6 space-y-6 ${surfaceClass}`}>
            {/* Active Project Summary */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-lg font-semibold text-white">{selectedProj.name}</h2>
                  <span className="text-xs text-sky-400 font-mono">
                    · Phase {selectedProj.currentPhase}/12
                  </span>
                </div>
                {selectedProj.oneLineDescription && (
                  <p className="text-xs text-slate-300 mt-1">{selectedProj.oneLineDescription}</p>
                )}
                <div className="text-xs text-slate-500 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {selectedProj.problem && <span>Problem: {selectedProj.problem}</span>}
                  {selectedProj.targetUsers && <span>· Users: {selectedProj.targetUsers}</span>}
                  {selectedProj.deadline && (
                    <span className="font-mono tabular-nums">· Target {selectedProj.deadline}</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteProject(selectedProj.id)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-white/[0.05] transition-colors shrink-0"
                title="Delete project"
                aria-label="Delete project"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Pipeline completion</span>
                <span className="font-mono tabular-nums text-slate-200">{phasePercent}%</span>
              </div>
              <AnimatedProgress value={phasePercent} colorClass="bg-sky-400" heightClass="h-1.5" />
            </div>

            {/* Animate UI Tabs */}
            <AnimatedTabs<TabType>
              layoutId="project-lab-tabs"
              value={activeTab}
              onChange={setActiveTab}
              whiteRoomMode={whiteRoomMode}
              options={[
                { value: 'OVERVIEW', label: '12-Phase Pipeline' },
                { value: 'MVP_FEATURES', label: 'MVP Features', count: selectedProj.features.length },
                { value: 'FORGE_WORKFLOW', label: 'Specification' },
              ]}
            />

            {/* TAB 1: 12-PHASE PIPELINE */}
            {activeTab === 'OVERVIEW' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {PHASES_LIST.map((ph) => {
                  const isCurrent = selectedProj.currentPhase === ph.index;
                  const isDone = selectedProj.currentPhase > ph.index;
                  return (
                    <button
                      key={ph.index}
                      onClick={() => handlePhaseClick(ph.index)}
                      className={`p-3.5 rounded-xl border text-left transition-colors ${
                        isCurrent
                          ? 'border-sky-500/50 bg-sky-500/10'
                          : isDone
                          ? 'border-emerald-500/25 bg-emerald-500/[0.05]'
                          : 'border-white/[0.06] bg-white/[0.015] hover:border-white/[0.12]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span
                          className={
                            isCurrent
                              ? 'text-sky-400'
                              : isDone
                              ? 'text-emerald-400'
                              : 'text-slate-500'
                          }
                        >
                          {ph.code}
                        </span>
                        {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        {isCurrent && <span className="text-[10px] text-sky-400 font-sans">Active</span>}
                      </div>
                      <div
                        className={`text-xs font-semibold mt-1.5 ${
                          isCurrent || isDone ? 'text-white' : 'text-slate-400'
                        }`}
                      >
                        {ph.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{ph.desc}</div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 2: MVP FEATURES */}
            {activeTab === 'MVP_FEATURES' && (
              <div className="space-y-5">
                {selectedProj.mvpScope && (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <span className="text-sky-400 font-medium">MVP scope:</span> {selectedProj.mvpScope}
                  </p>
                )}

                <form onSubmit={handleAddFeature} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Add a feature or deliverable…"
                    value={featureName}
                    onChange={(e) => setFeatureName(e.target.value)}
                    className="flex-1 px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-500/60"
                  />
                  <select
                    value={featurePriority}
                    onChange={(e) => setFeaturePriority(e.target.value as ProjectFeaturePriority)}
                    className="px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-xs text-slate-200 outline-none"
                  >
                    <option value="MUST_HAVE">Must have (MVP)</option>
                    <option value="SHOULD_HAVE">Should have (V1)</option>
                    <option value="NICE_TO_HAVE">Nice to have (V2)</option>
                    <option value="FUTURE">Backlog</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition-colors"
                  >
                    Add
                  </button>
                </form>

                <div className="space-y-4">
                  {(['MUST_HAVE', 'SHOULD_HAVE', 'NICE_TO_HAVE', 'FUTURE'] as const).map((pri) => {
                    const filtered = selectedProj.features.filter((f) => f.priority === pri);
                    if (filtered.length === 0) return null;
                    const meta = PRIORITY_META[pri];
                    return (
                      <div key={pri} className="space-y-1.5">
                        <div className={`text-xs font-medium ${meta.color}`}>
                          {meta.label} ({filtered.length})
                        </div>
                        <div className="divide-y divide-white/[0.05] border border-white/[0.06] rounded-xl overflow-hidden">
                          {filtered.map((feat) => (
                            <div
                              key={feat.id}
                              onClick={() => toggleProjectFeature(selectedProj.id, feat.id)}
                              className="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <AnimatedCheckbox
                                  checked={feat.done}
                                  onChange={() => toggleProjectFeature(selectedProj.id, feat.id)}
                                  accent="emerald"
                                  ariaLabel={`Toggle ${feat.name}`}
                                />
                                <span
                                  className={`text-xs truncate ${
                                    feat.done ? 'line-through text-slate-500' : 'text-slate-200'
                                  }`}
                                >
                                  {feat.name}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-500 shrink-0">
                                {feat.done ? 'Done' : 'Open'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: SPECIFICATION */}
            {activeTab === 'FORGE_WORKFLOW' && (
              <div className="space-y-4 text-xs">
                <div className="pt-2 space-y-1">
                  <div className="text-sky-400 font-medium">Original idea</div>
                  <p className="text-slate-300 leading-relaxed">
                    {selectedProj.originalIdea || 'Initial concept captured during planning.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] space-y-1">
                  <div className="text-violet-400 font-medium">Structured specification</div>
                  <p className="text-slate-300 whitespace-pre-line leading-relaxed">
                    {selectedProj.structuredPlan || 'Architecture boundaries and key milestones.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] space-y-1.5">
                  <div className="text-emerald-400 font-medium">Technology stack</div>
                  <div className="text-slate-300 font-mono">
                    {selectedProj.technology.join(' · ')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </MotionEffect>
      ) : (
        <div className={`rounded-2xl border p-12 text-center text-sm text-slate-500 ${surfaceClass}`}>
          No active projects yet. Create one to track phases and MVP deliverables.
        </div>
      )}

      {/* New Project Modal */}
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
              className={`w-full max-w-xl rounded-2xl border p-6 my-auto shadow-2xl ${
                whiteRoomMode
                  ? 'bg-[#0e0e0e] border-neutral-800 text-neutral-100'
                  : 'bg-[#11131b] border-white/[0.1] text-slate-100'
              }`}
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                <h2 className="text-sm font-semibold text-white">New Project</h2>
                <button
                  onClick={() => setIsCreating(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-3.5 mt-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Project name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Winter Arc OS"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none focus:border-sky-500/60"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">One-line description</label>
                  <input
                    type="text"
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Problem solved</label>
                    <input
                      type="text"
                      value={pProblem}
                      onChange={(e) => setPProblem(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Target users</label>
                    <input
                      type="text"
                      value={pTargetUsers}
                      onChange={(e) => setPTargetUsers(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">MVP scope</label>
                  <textarea
                    rows={2}
                    required
                    value={pMvp}
                    onChange={(e) => setPMvp(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Tech stack (comma separated)</label>
                    <input
                      type="text"
                      value={pTech}
                      onChange={(e) => setPTech(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Target deadline</label>
                    <input
                      type="date"
                      value={pDeadline}
                      onChange={(e) => setPDeadline(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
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
                    className="px-4 h-9 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors"
                  >
                    Create project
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
