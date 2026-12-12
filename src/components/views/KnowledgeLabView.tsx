import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { addDaysToDate } from '../../utils/dateUtils';
import {
  AnimatedTabs,
  MotionEffect,
  SlidingNumber,
  SpotlightSurface,
} from '../animate-ui/MotionPrimitives';
import {
  BookOpen,
  Plus,
  Trash2,
  RotateCcw,
  Search,
  Network,
  Sparkles,
  Eye,
  X,
} from 'lucide-react';
import { KnowledgeEntry, KnowledgeCategory } from '../../types';

const CATEGORIES: KnowledgeCategory[] = [
  'ACADEMICS',
  'CODING',
  'AI',
  'PROJECTS',
  'STRATEGY',
  'MARTIAL_ARTS',
  'PRODUCTIVITY',
  'CAREER',
  'CREATOR',
  'COMMUNICATION',
  'DESIGN',
  'TECHNOLOGY',
  'PERSONAL_DEVELOPMENT',
];

const INTERVALS = [1, 3, 7, 14, 30, 90];

const formatCat = (c: string) =>
  c
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const KnowledgeLabView: React.FC = () => {
  const {
    knowledgeEntries,
    createOrUpdateKnowledgeEntry,
    deleteKnowledgeEntry,
    reviewKnowledgeEntry,
    effectiveToday,
    whiteRoomMode,
  } = useApp();

  type TabType = 'ALL_ENTRIES' | 'DUE_FOR_REVIEW' | 'GRAPH' | 'WHAT_DID_I_LEARN';
  const [activeTab, setActiveTab] = useState<TabType>('ALL_ENTRIES');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Anki Active Recall Flip State
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Obsidian Graph Selected Node
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // New Knowledge Entry Form Modal
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<KnowledgeCategory>('STRATEGY');
  const [source, setSource] = useState('Direct Observation');
  const [whatILearned, setWhatILearned] = useState('');
  const [whyItMatters, setWhyItMatters] = useState('');
  const [example, setExample] = useState('');
  const [mistakeToAvoid, setMistakeToAvoid] = useState('');
  const [correctApproach, setCorrectApproach] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // Night reflection capture state
  const [nightNotes, setNightNotes] = useState('');
  const [nightCategory, setNightCategory] = useState<KnowledgeCategory>('PERSONAL_DEVELOPMENT');

  const dueForReviewList = useMemo(
    () =>
      knowledgeEntries.filter(
        (k) => !k.nextReviewDate || k.nextReviewDate <= effectiveToday
      ),
    [knowledgeEntries, effectiveToday]
  );

  const filteredEntries = useMemo(
    () =>
      knowledgeEntries.filter((k) => {
        const matchesCat = selectedCategory === 'ALL' || k.category === selectedCategory;
        const matchesSearch =
          !searchQuery ||
          k.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          k.whatILearned.toLowerCase().includes(searchQuery.toLowerCase()) ||
          k.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCat && matchesSearch;
      }),
    [knowledgeEntries, selectedCategory, searchQuery]
  );

  // Obsidian-Inspired Connection Graph Computation
  const graphData = useMemo(() => {
    const entries = knowledgeEntries.slice(0, 24);
    const cx = 320;
    const cy = 190;
    const nodes = entries.map((entry, idx) => {
      const ring = idx % 2 === 0 ? 130 : 78;
      const angle = (idx / Math.max(1, entries.length)) * Math.PI * 2 - Math.PI / 2;
      return {
        entry,
        x: cx + Math.cos(angle) * (entries.length <= 4 ? 95 : ring),
        y: cy + Math.sin(angle) * (entries.length <= 4 ? 75 : ring * 0.85),
      };
    });

    const edges: { from: number; to: number; reason: string }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i].entry;
        const b = nodes[j].entry;
        const sharedTag = a.tags.find((t) =>
          b.tags.some((bt) => bt.toLowerCase() === t.toLowerCase())
        );
        if (sharedTag) {
          edges.push({ from: i, to: j, reason: `#${sharedTag}` });
        } else if (a.category === b.category) {
          edges.push({ from: i, to: j, reason: formatCat(a.category) });
        }
      }
    }

    return { nodes, edges };
  }, [knowledgeEntries]);

  const selectedGraphEntry = useMemo(
    () => knowledgeEntries.find((k) => k.id === selectedNodeId) || null,
    [knowledgeEntries, selectedNodeId]
  );

  const handleEasyRecall = async (entry: KnowledgeEntry) => {
    const newStage = Math.min(INTERVALS.length - 1, entry.reviewStage + 2);
    const newInterval = INTERVALS[newStage];
    await createOrUpdateKnowledgeEntry({
      ...entry,
      reviewStage: newStage,
      reviewIntervalDays: newInterval,
      nextReviewDate: addDaysToDate(effectiveToday, newInterval),
      confidence: 5,
    });
    setRevealedIds((prev) => ({ ...prev, [entry.id]: false }));
  };

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createOrUpdateKnowledgeEntry({
      title: title.trim(),
      category,
      source: source.trim(),
      dateLearned: effectiveToday,
      whatILearned: whatILearned.trim(),
      whyItMatters: whyItMatters.trim(),
      example: example.trim() || undefined,
      mistakeToAvoid: mistakeToAvoid.trim() || undefined,
      correctApproach: correctApproach.trim() || undefined,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      confidence: 4,
    });

    setIsCreating(false);
    setTitle('');
    setWhatILearned('');
    setWhyItMatters('');
    setExample('');
    setMistakeToAvoid('');
    setCorrectApproach('');
    setTagsInput('');
  };

  const handleNightCaptureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nightNotes.trim()) return;

    await createOrUpdateKnowledgeEntry({
      title: nightNotes.slice(0, 60).trim(),
      category: nightCategory,
      source: 'Evening Reflection',
      dateLearned: effectiveToday,
      whatILearned: nightNotes.trim(),
      whyItMatters: 'Captured during evening review.',
      tags: ['reflection', nightCategory.toLowerCase()],
    });

    setNightNotes('');
    setActiveTab('ALL_ENTRIES');
  };

  const surfaceClass = whiteRoomMode
    ? 'bg-[#0e0e0e] border-neutral-800'
    : 'bg-[#11131b] border-white/[0.07]';

  const masteredCount = knowledgeEntries.filter((k) => k.reviewStage >= 3).length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <MotionEffect delay={0}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Knowledge Lab</h1>
            <p className="text-xs text-slate-400 mt-1">
              Spaced repetition recall cards, connected mental models, and permanent learning notes
            </p>
          </div>

          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            New entry
          </button>
        </div>
      </MotionEffect>

      {/* Unified KPI Strip */}
      <MotionEffect delay={0.04}>
        <div
          className={`rounded-2xl border grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06] ${surfaceClass}`}
        >
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Total entries</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={knowledgeEntries.length}
                className="text-2xl font-semibold text-white"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Due for recall</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={dueForReviewList.length}
                className={`text-2xl font-semibold ${
                  dueForReviewList.length > 0 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Graph links</div>
            <div className="mt-1.5">
              <SlidingNumber
                number={graphData.edges.length}
                className="text-2xl font-semibold text-violet-300"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500">Consolidated</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <SlidingNumber
                number={masteredCount}
                className="text-2xl font-semibold text-white"
              />
              <span className="text-xs font-mono text-slate-500">stage 3+</span>
            </div>
          </div>
        </div>
      </MotionEffect>

      {/* Animate UI Tabs */}
      <MotionEffect delay={0.07}>
        <AnimatedTabs<TabType>
          layoutId="knowledge-lab-tabs"
          value={activeTab}
          onChange={setActiveTab}
          whiteRoomMode={whiteRoomMode}
          options={[
            {
              value: 'ALL_ENTRIES',
              label: 'Library',
              icon: <BookOpen className="w-3.5 h-3.5" />,
              count: knowledgeEntries.length,
            },
            {
              value: 'DUE_FOR_REVIEW',
              label: 'Active Recall',
              icon: <RotateCcw className="w-3.5 h-3.5" />,
              count: dueForReviewList.length,
            },
            {
              value: 'GRAPH',
              label: 'Connection Map',
              icon: <Network className="w-3.5 h-3.5" />,
            },
            {
              value: 'WHAT_DID_I_LEARN',
              label: 'Night Capture',
              icon: <Sparkles className="w-3.5 h-3.5" />,
            },
          ]}
        />
      </MotionEffect>

      {/* Tab Content */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {/* TAB 1: LIBRARY */}
          {activeTab === 'ALL_ENTRIES' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search insights, models, or tags…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 h-9 rounded-lg bg-[#11131b] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 outline-none focus:border-violet-500/60"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 h-9 rounded-lg bg-[#11131b] border border-white/[0.08] text-xs text-slate-200 outline-none focus:border-violet-500/60"
                >
                  <option value="ALL">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {formatCat(c)}
                    </option>
                  ))}
                </select>
              </div>

              {filteredEntries.length === 0 ? (
                <div className={`rounded-2xl border p-12 text-center text-sm text-slate-500 ${surfaceClass}`}>
                  No entries match this filter yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEntries.map((k) => (
                    <SpotlightSurface key={k.id} whiteRoomMode={whiteRoomMode} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-white">{k.title}</h3>
                          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                            {formatCat(k.category)} · {k.source} · Stage {k.reviewStage} · Next {k.nextReviewDate}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteKnowledgeEntry(k.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-white/[0.05] transition-colors shrink-0"
                          aria-label="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed mt-3">
                        {k.whatILearned}
                      </p>

                      {k.whyItMatters && (
                        <p className="text-xs text-slate-400 mt-2">
                          <span className="text-violet-400 font-medium">Why it matters:</span> {k.whyItMatters}
                        </p>
                      )}

                      {(k.mistakeToAvoid || k.correctApproach) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-3 border-t border-white/[0.06] text-xs">
                          {k.mistakeToAvoid && (
                            <div>
                              <span className="text-rose-400 font-medium block mb-0.5">Avoid</span>
                              <span className="text-slate-300">{k.mistakeToAvoid}</span>
                            </div>
                          )}
                          {k.correctApproach && (
                            <div>
                              <span className="text-emerald-400 font-medium block mb-0.5">Instead</span>
                              <span className="text-slate-300">{k.correctApproach}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {k.tags.length > 0 && (
                        <div className="text-[11px] text-slate-500 mt-3">
                          {k.tags.map((t) => `#${t}`).join('  ')}
                        </div>
                      )}
                    </SpotlightSurface>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ANKI-STYLE ACTIVE RECALL FLIP CARDS */}
          {activeTab === 'DUE_FOR_REVIEW' && (
            <div className="space-y-4">
              {dueForReviewList.length === 0 ? (
                <div className={`rounded-2xl border p-12 text-center space-y-2 ${surfaceClass}`}>
                  <p className="text-sm font-medium text-white">All caught up</p>
                  <p className="text-xs text-slate-500">
                    Every concept in your knowledge base is scheduled ahead on its retention curve.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    Test recall before flipping. Rate honestly to tune your Day 1 → 3 → 7 → 14 → 30 → 90 spacing curve.
                  </p>
                  {dueForReviewList.map((k) => {
                    const isRevealed = Boolean(revealedIds[k.id]);
                    const nextStageInterval =
                      INTERVALS[Math.min(INTERVALS.length - 1, k.reviewStage + 1)];
                    const easyStageInterval =
                      INTERVALS[Math.min(INTERVALS.length - 1, k.reviewStage + 2)];

                    return (
                      <div key={k.id} className={`rounded-2xl border p-6 ${surfaceClass}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-xs text-slate-500 font-mono tabular-nums">
                              {formatCat(k.category)} · Stage {k.reviewStage} · Interval {k.reviewIntervalDays}d
                            </div>
                            <h3 className="text-base font-semibold text-white mt-1.5">
                              {k.title}
                            </h3>
                          </div>
                        </div>

                        {!isRevealed ? (
                          <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span className="text-xs text-slate-500">
                              Recall the core mechanism and why it matters before revealing.
                            </span>
                            <button
                              onClick={() =>
                                setRevealedIds((prev) => ({ ...prev, [k.id]: true }))
                              }
                              className="inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors shrink-0"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Reveal answer
                            </button>
                          </div>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.18 }}
                            className="mt-5 pt-5 border-t border-white/[0.06] space-y-4"
                          >
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {k.whatILearned}
                            </p>
                            {k.whyItMatters && (
                              <p className="text-xs text-slate-400">
                                <span className="text-violet-400 font-medium">Why it matters:</span>{' '}
                                {k.whyItMatters}
                              </p>
                            )}
                            {(k.mistakeToAvoid || k.correctApproach) && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                                {k.mistakeToAvoid && (
                                  <div className="text-rose-300">
                                    <span className="text-rose-400 font-medium">Avoid:</span> {k.mistakeToAvoid}
                                  </div>
                                )}
                                {k.correctApproach && (
                                  <div className="text-emerald-300">
                                    <span className="text-emerald-400 font-medium">Approach:</span> {k.correctApproach}
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                              <span className="text-xs text-slate-500">Rate your recall</span>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  onClick={() => {
                                    reviewKnowledgeEntry(k.id, false);
                                    setRevealedIds((prev) => ({ ...prev, [k.id]: false }));
                                  }}
                                  className="px-3.5 h-9 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium transition-colors"
                                >
                                  Again · 1d
                                </button>
                                <button
                                  onClick={() => {
                                    reviewKnowledgeEntry(k.id, true);
                                    setRevealedIds((prev) => ({ ...prev, [k.id]: false }));
                                  }}
                                  className="px-3.5 h-9 rounded-lg bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium transition-colors"
                                >
                                  Good · {nextStageInterval}d
                                </button>
                                <button
                                  onClick={() => handleEasyRecall(k)}
                                  className="px-3.5 h-9 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/35 text-violet-200 text-xs font-medium transition-colors"
                                >
                                  Easy · {easyStageInterval}d
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: OBSIDIAN-STYLE INTERACTIVE SVG CONNECTION MAP */}
          {activeTab === 'GRAPH' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className={`lg:col-span-8 rounded-2xl border p-4 overflow-hidden ${surfaceClass}`}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Knowledge Connection Map</h3>
                    <p className="text-xs text-slate-500">
                      Nodes link automatically by shared categories and tags. Click any node to inspect.
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {graphData.nodes.length} nodes · {graphData.edges.length} links
                  </span>
                </div>

                {graphData.nodes.length === 0 ? (
                  <div className="h-80 flex items-center justify-center text-xs text-slate-500">
                    Add entries to visualize your connected knowledge graph.
                  </div>
                ) : (
                  <svg viewBox="0 0 640 380" className="w-full h-[360px] select-none">
                    {/* Edges */}
                    {graphData.edges.map((edge, idx) => {
                      const a = graphData.nodes[edge.from];
                      const b = graphData.nodes[edge.to];
                      const isHighlighted =
                        selectedNodeId &&
                        (a.entry.id === selectedNodeId || b.entry.id === selectedNodeId);
                      return (
                        <line
                          key={idx}
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={
                            isHighlighted
                              ? 'rgba(139, 92, 246, 0.7)'
                              : 'rgba(255, 255, 255, 0.08)'
                          }
                          strokeWidth={isHighlighted ? 1.8 : 1}
                        />
                      );
                    })}

                    {/* Nodes */}
                    {graphData.nodes.map((node) => {
                      const isSelected = selectedNodeId === node.entry.id;
                      const label =
                        node.entry.title.length > 22
                          ? `${node.entry.title.slice(0, 22)}…`
                          : node.entry.title;
                      return (
                        <g
                          key={node.entry.id}
                          onClick={() => setSelectedNodeId(node.entry.id)}
                          className="cursor-pointer group"
                        >
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isSelected ? 10 : 7}
                            fill={
                              isSelected
                                ? '#8b5cf6'
                                : whiteRoomMode
                                ? '#e5e5e5'
                                : '#6366f1'
                            }
                            stroke={isSelected ? '#ffffff' : 'rgba(255,255,255,0.2)'}
                            strokeWidth={isSelected ? 2 : 1}
                          />
                          <text
                            x={node.x}
                            y={node.y + 19}
                            textAnchor="middle"
                            className={`text-[10px] fill-current ${
                              isSelected ? 'text-white font-medium' : 'text-slate-400'
                            }`}
                          >
                            {label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>

              <div className={`lg:col-span-4 rounded-2xl border p-5 ${surfaceClass}`}>
                {selectedGraphEntry ? (
                  <div className="space-y-3">
                    <div className="text-xs font-mono text-violet-400">
                      {formatCat(selectedGraphEntry.category)} · Stage {selectedGraphEntry.reviewStage}
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      {selectedGraphEntry.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedGraphEntry.whatILearned}
                    </p>
                    {selectedGraphEntry.whyItMatters && (
                      <p className="text-xs text-slate-400 pt-2 border-t border-white/[0.06]">
                        {selectedGraphEntry.whyItMatters}
                      </p>
                    )}
                    {selectedGraphEntry.tags.length > 0 && (
                      <div className="text-[11px] text-slate-500 pt-2">
                        {selectedGraphEntry.tags.map((t) => `#${t}`).join('  ')}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2">
                    <Network className="w-6 h-6 text-slate-600" />
                    <p className="text-sm font-medium text-slate-300">Inspect a concept</p>
                    <p className="text-xs text-slate-500">
                      Click any node in the graph to explore its notes and connections.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: NIGHT CAPTURE */}
          {activeTab === 'WHAT_DID_I_LEARN' && (
            <div className={`rounded-2xl border p-6 space-y-4 ${surfaceClass}`}>
              <div>
                <h2 className="text-base font-semibold text-white">What did you learn today?</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Capture one clear observation. It enters your spaced repetition queue automatically.
                </p>
              </div>

              <form onSubmit={handleNightCaptureSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Category</label>
                  <select
                    value={nightCategory}
                    onChange={(e) => setNightCategory(e.target.value as KnowledgeCategory)}
                    className="w-full sm:w-64 h-9 px-3 rounded-lg bg-[#090a0f] border border-white/[0.08] text-xs text-white outline-none focus:border-violet-500/60"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {formatCat(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Insight or lesson</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Write the principle clearly in your own words…"
                    value={nightNotes}
                    onChange={(e) => setNightNotes(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#090a0f] border border-white/[0.08] text-sm text-white placeholder:text-slate-600 outline-none focus:border-violet-500/60"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors"
                  >
                    Save to Knowledge Lab
                  </button>
                </div>
              </form>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Create Entry Modal */}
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
                <h2 className="text-sm font-semibold text-white">New Knowledge Entry</h2>
                <button
                  onClick={() => setIsCreating(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateEntry} className="space-y-3.5 mt-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Concise concept or principle title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none focus:border-violet-500/60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as KnowledgeCategory)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {formatCat(c)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Source</label>
                    <input
                      type="text"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">What I learned</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Core mechanism, model, or insight"
                    value={whatILearned}
                    onChange={(e) => setWhatILearned(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none focus:border-violet-500/60"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Why it matters</label>
                  <input
                    type="text"
                    placeholder="Practical leverage or implication"
                    value={whyItMatters}
                    onChange={(e) => setWhyItMatters(e.target.value)}
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-rose-400 block mb-1">Mistake to avoid</label>
                    <input
                      type="text"
                      placeholder="Common pitfall"
                      value={mistakeToAvoid}
                      onChange={(e) => setMistakeToAvoid(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-emerald-400 block mb-1">Correct approach</label>
                    <input
                      type="text"
                      placeholder="Better heuristic"
                      value={correctApproach}
                      onChange={(e) => setCorrectApproach(e.target.value)}
                      className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    placeholder="strategy, physics, heuristics"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full px-3 h-9 rounded-lg bg-[#090a0f] border border-white/[0.08] text-white outline-none"
                  />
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
                    className="px-4 h-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium transition-colors"
                  >
                    Save entry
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
