import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Video,
  Plus,
  Trash2,
  Calendar,
  Layers,
  Sparkles,
  Share2,
  CheckCircle2,
  Clock,
  ArrowRight,
  Youtube,
  Instagram,
  FileText,
} from 'lucide-react';
import { CreatorContentItem, ContentStatus } from '../../types';

const PIPELINE_STATUSES: { status: ContentStatus; label: string; step: number }[] = [
  { status: 'IDEA', label: '01 IDEA', step: 1 },
  { status: 'SCRIPT', label: '02 SCRIPT', step: 2 },
  { status: 'ASSET', label: '03 ASSET', step: 3 },
  { status: 'EDIT', label: '04 EDIT', step: 4 },
  { status: 'THUMBNAIL', label: '05 THUMBNAIL', step: 5 },
  { status: 'CAPTION', label: '06 CAPTION', step: 6 },
  { status: 'PUBLISH', label: '07 PUBLISH', step: 7 },
  { status: 'ANALYZE', label: '08 ANALYZE', step: 8 },
];

export const CreatorLabView: React.FC = () => {
  const {
    creatorItems,
    createOrUpdateCreatorItem,
    deleteCreatorItem,
    whiteRoomMode,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'PIPELINE' | 'DATABASE'>('PIPELINE');
  const [selectedItem, setSelectedItem] = useState<CreatorContentItem | null>(null);

  // New Content Form Modal
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<CreatorContentItem['platform']>('YOUTUBE');
  const [format, setFormat] = useState<CreatorContentItem['format']>('LONG_VIDEO');
  const [topic, setTopic] = useState('');
  const [visualConcept, setVisualConcept] = useState('');
  const [publishDate, setPublishDate] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createOrUpdateCreatorItem({
      title: title.trim(),
      platform,
      format,
      topic: topic.trim(),
      visualConcept: visualConcept.trim(),
      status: 'IDEA',
      publishDate: publishDate || undefined,
      description: description.trim() || undefined,
    });

    setIsCreating(false);
    setTitle('');
    setTopic('');
    setVisualConcept('');
    setDescription('');
  };

  const handleMoveStatus = async (item: CreatorContentItem, nextStatus: ContentStatus) => {
    await createOrUpdateCreatorItem({
      ...item,
      status: nextStatus,
    });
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
          <div className="w-10 h-10 rounded-xl bg-pink-950/60 border border-pink-500/40 flex items-center justify-center text-pink-300">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
              <span>CREATOR LAB // MULTI-CHANNEL PRODUCTION</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-pink-950/80 border border-pink-700 text-pink-300">
                8-STAGE PIPELINE
              </span>
            </div>
            <div className="text-xs text-slate-400">
              IDEA → SCRIPT → ASSET → EDIT → THUMBNAIL → CAPTION → PUBLISH → ANALYZE.
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold tracking-wider border transition-all ${
            whiteRoomMode
              ? 'bg-neutral-100 text-black border-neutral-300 hover:bg-neutral-200'
              : 'bg-pink-600/90 hover:bg-pink-600 text-white border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.3)]'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>NEW CONTENT ITEM</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('PIPELINE')}
          className={`px-4 py-2 text-xs font-bold tracking-wider border-b-2 transition-all ${
            activeTab === 'PIPELINE' ? 'border-pink-500 text-pink-300' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          01 // PRODUCTION KANBAN PIPELINE
        </button>
        <button
          onClick={() => setActiveTab('DATABASE')}
          className={`px-4 py-2 text-xs font-bold tracking-wider border-b-2 transition-all ${
            activeTab === 'DATABASE' ? 'border-pink-500 text-pink-300' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          02 // ALL CONTENT DATABASE ({creatorItems.length})
        </button>
      </div>

      {/* TAB 1: PRODUCTION KANBAN PIPELINE */}
      {activeTab === 'PIPELINE' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {['IDEA', 'SCRIPT', 'EDIT', 'PUBLISH'].map((colStatus) => {
              const itemsInCol = creatorItems.filter((i) => i.status === colStatus);

              return (
                <div
                  key={colStatus}
                  className={`p-4 rounded-xl border space-y-3 ${
                    whiteRoomMode ? 'bg-neutral-950 border-neutral-800' : 'bg-slate-900/40 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-300 border-b border-slate-800 pb-2">
                    <span>{colStatus} ({itemsInCol.length})</span>
                    <span className="w-2 h-2 rounded-full bg-pink-500" />
                  </div>

                  {itemsInCol.length === 0 ? (
                    <div className="p-4 text-center text-slate-600 text-[11px]">No items in {colStatus}</div>
                  ) : (
                    <div className="space-y-2.5">
                      {itemsInCol.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg border border-slate-800 bg-slate-950/80 space-y-2 text-xs hover:border-slate-700 transition"
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="font-bold text-white line-clamp-1">{item.title}</span>
                            <button
                              onClick={() => deleteCreatorItem(item.id)}
                              className="text-slate-600 hover:text-rose-400 p-0.5"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="text-[10px] text-slate-400 flex items-center gap-2">
                            <span>{item.platform === 'YOUTUBE' ? '🔴 YouTube' : '🟣 Instagram'}</span>
                            <span>• {item.format}</span>
                          </div>

                          {item.visualConcept && (
                            <p className="text-[10px] text-slate-400 line-clamp-2">
                              Visual: {item.visualConcept}
                            </p>
                          )}

                          {/* Move to next stage button */}
                          <div className="pt-1 flex justify-end">
                            {colStatus === 'IDEA' && (
                              <button
                                onClick={() => handleMoveStatus(item, 'SCRIPT')}
                                className="text-[10px] text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1"
                              >
                                <span>Advance to Script</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                            {colStatus === 'SCRIPT' && (
                              <button
                                onClick={() => handleMoveStatus(item, 'EDIT')}
                                className="text-[10px] text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1"
                              >
                                <span>Advance to Edit</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                            {colStatus === 'EDIT' && (
                              <button
                                onClick={() => handleMoveStatus(item, 'PUBLISH')}
                                className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                              >
                                <span>Mark Published</span>
                                <CheckCircle2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: ALL CONTENT DATABASE */}
      {activeTab === 'DATABASE' && (
        <div className="space-y-3">
          {creatorItems.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-800 text-center text-slate-500">
              No content items created yet. Click "New Content Item" above.
            </div>
          ) : (
            <div className="space-y-3">
              {creatorItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                    whiteRoomMode ? 'bg-neutral-950 border-neutral-800' : 'bg-slate-900/50 border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{item.title}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-pink-950/60 border border-pink-800 text-pink-300 font-bold">
                        {item.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-3">
                      <span>Platform: {item.platform}</span>
                      <span>Format: {item.format}</span>
                      {item.publishDate && <span>Target: {item.publishDate}</span>}
                    </div>
                    {item.topic && <p className="text-xs text-slate-300 pt-1">Topic: {item.topic}</p>}
                    {item.lessons && <p className="text-[11px] text-amber-300/90 pt-0.5">Lesson: {item.lessons}</p>}
                  </div>

                  <button
                    onClick={() => deleteCreatorItem(item.id)}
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

      {/* New Content Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-md rounded-2xl border p-6 my-auto shadow-2xl ${
            whiteRoomMode ? 'bg-neutral-950 border-neutral-800 text-neutral-100' : 'bg-[#0d101d] border-slate-800 text-slate-100'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="text-sm font-bold tracking-wider text-pink-300">
                INITIALIZE CONTENT ITEM // PRODUCTION
              </div>
              <button onClick={() => setIsCreating(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateContent} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">TITLE / HOOK</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Why Motivation Fails: The White Room Architecture"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">PLATFORM</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as CreatorContentItem['platform'])}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="YOUTUBE">YouTube</option>
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="BLOG">Technical Blog</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">FORMAT</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as CreatorContentItem['format'])}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="LONG_VIDEO">Long-Form Video</option>
                    <option value="SHORT">Short / Reel</option>
                    <option value="CAROUSEL">Carousel</option>
                    <option value="POST">Post</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">CORE TOPIC</label>
                <input
                  type="text"
                  placeholder="e.g. Mathematical discipline vs gamified to-do lists"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">VISUAL CONCEPT / B-ROLL</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Minimalist Tokyo cyber dashboard with audio oscilloscope visualizer"
                  value={visualConcept}
                  onChange={(e) => setVisualConcept(e.target.value)}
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
                  className="px-5 py-2 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-lg shadow-md"
                >
                  INITIALIZE ITEM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
