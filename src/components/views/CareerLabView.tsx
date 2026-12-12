import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Briefcase,
  GraduationCap,
  Award,
  Globe,
  Github,
  Linkedin,
  Plus,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { CareerItem } from '../../types';

export const CareerLabView: React.FC = () => {
  const {
    careerItems,
    createOrUpdateCareerItem,
    deleteCareerItem,
    skills,
    updateSkillProficiency,
    universityTrack,
    whiteRoomMode,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'MEXT_TRACK' | 'SKILL_MATRIX' | 'TIMELINE'>('MEXT_TRACK');

  // New Career Item Form Modal
  const [isCreating, setIsCreating] = useState(false);
  const [itemTitle, setItemTitle] = useState('');
  const [itemOrg, setItemOrg] = useState('');
  const [itemType, setItemType] = useState<CareerItem['type']>('ACHIEVEMENT');
  const [itemDate, setItemDate] = useState('2026-10-01');
  const [itemDesc, setItemDesc] = useState('');

  const handleSaveCareerItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim()) return;

    await createOrUpdateCareerItem({
      title: itemTitle.trim(),
      organization: itemOrg.trim(),
      type: itemType,
      date: itemDate,
      description: itemDesc.trim(),
      status: 'COMPLETED',
    });

    setIsCreating(false);
    setItemTitle('');
    setItemOrg('');
    setItemDesc('');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto font-mono">
      {/* Header */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all ${
        whiteRoomMode
          ? 'bg-neutral-950 border-neutral-800 text-neutral-100'
          : 'bg-[#0a0d18]/80 backdrop-blur-md border-slate-800 text-slate-100 shadow-[0_0_30px_rgba(0,0,0,0.5)]'
      }`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-center text-amber-300">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
              <span>CAREER LAB // MEXT FELLOWSHIP & SYSTEMS</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950/80 border border-amber-700 text-amber-300">
                UNIVERSITY & RESEARCH TRACK
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Tokyo Tech / Kyoto University admission, Skill matrix, and verifiable career credentials.
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold tracking-wider border transition-all ${
            whiteRoomMode
              ? 'bg-neutral-100 text-black border-neutral-300 hover:bg-neutral-200'
              : 'bg-amber-600/90 hover:bg-amber-600 text-white border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>LOG CAREER MILESTONE</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('MEXT_TRACK')}
          className={`px-4 py-2 text-xs font-bold tracking-wider border-b-2 transition-all ${
            activeTab === 'MEXT_TRACK' ? 'border-amber-500 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          01 // UNIVERSITY & MEXT RESEARCH TRACK
        </button>
        <button
          onClick={() => setActiveTab('SKILL_MATRIX')}
          className={`px-4 py-2 text-xs font-bold tracking-wider border-b-2 transition-all ${
            activeTab === 'SKILL_MATRIX' ? 'border-amber-500 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          02 // TECHNICAL SKILL MATRIX
        </button>
        <button
          onClick={() => setActiveTab('TIMELINE')}
          className={`px-4 py-2 text-xs font-bold tracking-wider border-b-2 transition-all ${
            activeTab === 'TIMELINE' ? 'border-amber-500 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          03 // CAREER TIMELINE ({careerItems.length})
        </button>
      </div>

      {/* TAB 1: UNIVERSITY & MEXT RESEARCH TRACK */}
      {activeTab === 'MEXT_TRACK' && (
        <div className="space-y-4">
          <div className={`p-6 rounded-2xl border space-y-4 ${
            whiteRoomMode ? 'bg-neutral-950 border-neutral-800' : 'bg-slate-900/50 border-slate-800'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div>
                <span className="text-xs font-bold text-amber-400 tracking-wider uppercase">PRIMARY STRATEGIC OBJECTIVE</span>
                <h2 className="text-sm font-bold text-white mt-1">{universityTrack.goalTitle}</h2>
                <p className="text-xs text-slate-400 mt-0.5">Field: {universityTrack.field} • Target: {universityTrack.targetYear}</p>
              </div>
              <span className="text-[10px] px-2.5 py-1 rounded bg-amber-950/80 border border-amber-700 text-amber-300 font-bold">
                MEXT ACTIVE
              </span>
            </div>

            {/* Hierarchical Breakdown Engine Display */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-300">
              <strong className="text-amber-400">Hierarchical Deconstruction:</strong>
              <div className="text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                <span>LONG-TERM GOAL</span>
                <ArrowRight className="w-3 h-3 text-amber-400" />
                <span>MILESTONE</span>
                <ArrowRight className="w-3 h-3 text-amber-400" />
                <span>PROJECT</span>
                <ArrowRight className="w-3 h-3 text-amber-400" />
                <span>TASK</span>
                <ArrowRight className="w-3 h-3 text-amber-400" />
                <span className="text-emerald-400 font-bold">DAILY ACTION</span>
              </div>
            </div>

            {/* Milestones to Daily Action breakdown */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Deconstructed Execution Pipeline:
              </div>

              {universityTrack.milestones.map((m) => (
                <div key={m.id} className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-white">• {m.milestone}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${
                      m.completed ? 'border-emerald-700 text-emerald-400 bg-emerald-950/40' : 'border-slate-700 text-slate-400'
                    }`}>
                      {m.completed ? 'COMPLETED' : 'IN PROGRESS'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                    {m.relatedProject && (
                      <div className="text-cyan-400">
                        <span className="text-slate-500 block text-[10px]">ASSOCIATED PROJECT:</span>
                        {m.relatedProject}
                      </div>
                    )}
                    {m.dailyAction && (
                      <div className="text-emerald-300">
                        <span className="text-slate-500 block text-[10px]">DAILY CONCRETE ACTION:</span>
                        ⚡ {m.dailyAction}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TECHNICAL SKILL MATRIX */}
      {activeTab === 'SKILL_MATRIX' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-400">
            Rate your empirical proficiency (1–5). Calibrate against real-world systems delivery rather than theoretical exposure.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className={`p-4 rounded-xl border space-y-2.5 ${
                  whiteRoomMode ? 'bg-neutral-950 border-neutral-800' : 'bg-slate-900/50 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{skill.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                    {skill.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400 text-[11px]">Proficiency Level:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => updateSkillProficiency(skill.id, lvl)}
                        className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold transition ${
                          skill.proficiency >= lvl
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'bg-slate-900 border border-slate-700 text-slate-500 hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all"
                    style={{ width: `${(skill.proficiency / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CAREER TIMELINE */}
      {activeTab === 'TIMELINE' && (
        <div className="space-y-4">
          {careerItems.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-800 text-center text-slate-500">
              No milestones logged yet. Click "Log Career Milestone" above to record competitions, hackathons, and certifications.
            </div>
          ) : (
            <div className="space-y-3">
              {careerItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border flex items-start justify-between gap-4 transition ${
                    whiteRoomMode ? 'bg-neutral-950 border-neutral-800' : 'bg-slate-900/50 border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{item.title}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800 text-amber-300 font-bold">
                        {item.type}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {item.organization} • {item.date}
                    </div>
                    {item.description && (
                      <p className="text-xs text-slate-300 pt-1">{item.description}</p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteCareerItem(item.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal: New Career Item */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-md rounded-2xl border p-6 my-auto shadow-2xl ${
            whiteRoomMode ? 'bg-neutral-950 border-neutral-800 text-neutral-100' : 'bg-[#0d101d] border-slate-800 text-slate-100'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="text-sm font-bold tracking-wider text-amber-300">
                LOG CAREER MILESTONE // TIMELINE
              </div>
              <button onClick={() => setIsCreating(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveCareerItem} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">TITLE</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1st Place Autonomous AI Hackathon"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">ORGANIZATION / ISSUER</label>
                <input
                  type="text"
                  placeholder="e.g. Tokyo Institute of Technology / IEEE"
                  value={itemOrg}
                  onChange={(e) => setItemOrg(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">TYPE</label>
                  <select
                    value={itemType}
                    onChange={(e) => setItemType(e.target.value as CareerItem['type'])}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="ACHIEVEMENT">Achievement</option>
                    <option value="HACKATHON">Hackathon</option>
                    <option value="COMPETITION">Competition</option>
                    <option value="CERTIFICATE">Certificate</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="PROJECT_SHOWCASE">Project Showcase</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">DATE</label>
                  <input
                    type="date"
                    value={itemDate}
                    onChange={(e) => setItemDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">SUMMARY / OUTCOME</label>
                <textarea
                  rows={2}
                  placeholder="Key technical milestones or recognition received"
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg shadow-md"
                >
                  SAVE RECORD
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
