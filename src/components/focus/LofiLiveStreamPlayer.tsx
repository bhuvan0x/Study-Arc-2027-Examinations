import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useFocus } from '../../context/FocusContext';
import { SlidingNumber, SpotlightSurface } from '../animate-ui/MotionPrimitives';
import {
  Radio,
  Play,
  Square,
  Maximize2,
  Minimize2,
  ExternalLink,
  Clock,
  Volume2,
  Flame,
  Calendar,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const LOFI_VIDEO_ID = 'rFZHOHl-L8A';
const LOFI_WATCH_URL = `https://www.youtube.com/watch?v=${LOFI_VIDEO_ID}`;
const LOFI_EMBED_URL = `https://www.youtube-nocookie.com/embed/${LOFI_VIDEO_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

interface LofiLiveStreamPlayerProps {
  expandedByDefault?: boolean;
}

export const LofiLiveStreamPlayer: React.FC<LofiLiveStreamPlayerProps> = ({
  expandedByDefault = false,
}) => {
  const { whiteRoomMode, focusSessions, academicMetrics } = useApp();
  const { isPlayingAudio, togglePlayAudio, timerStatus, currentBlockIndex, blocks } = useFocus();

  const [isStreamActive, setIsStreamActive] = useState(false);
  const [isVideoExpanded, setIsVideoExpanded] = useState(expandedByDefault);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(expandedByDefault);
  const [streamSeconds, setStreamSeconds] = useState(0);
  const [now, setNow] = useState(() => new Date());

  // Automatically expand video when user switches to Audio Lab tab
  useEffect(() => {
    if (expandedByDefault) {
      setIsVideoExpanded(true);
      setMobileDetailsOpen(true);
    }
  }, [expandedByDefault]);

  // Live 1-second clock & stream listening timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
      if (isStreamActive) {
        setStreamSeconds((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isStreamActive]);

  const handleToggleStream = () => {
    if (!isStreamActive) {
      if (isPlayingAudio) {
        togglePlayAudio();
      }
      setIsStreamActive(true);
    } else {
      setIsStreamActive(false);
    }
  };

  const streamHours = Math.floor(streamSeconds / 3600);
  const streamMins = Math.floor((streamSeconds % 3600) / 60);
  const streamSecs = streamSeconds % 60;

  const clockHours = now.getHours();
  const clockMins = now.getMinutes();
  const clockSecs = now.getSeconds();

  const todayFocusMinutes = focusSessions.reduce(
    (sum, s) => sum + (s.durationMinutes || 0),
    0
  );

  const liveMetrics = [
    {
      index: '01',
      label: 'Stream Time',
      icon: <Volume2 className="w-3.5 h-3.5 text-violet-400" />,
      content: (
        <div className="flex items-center font-mono text-base sm:text-xl font-semibold text-white tabular-nums">
          <SlidingNumber number={streamHours} padStart />
          <span className="text-slate-500 mx-0.5">:</span>
          <SlidingNumber number={streamMins} padStart />
          <span className="text-slate-500 mx-0.5">:</span>
          <SlidingNumber number={streamSecs} padStart />
        </div>
      ),
      sub: isStreamActive ? 'Streaming live' : 'Standby',
    },
    {
      index: '02',
      label: 'Live Clock',
      icon: <Clock className="w-3.5 h-3.5 text-sky-400" />,
      content: (
        <div className="flex items-center font-mono text-base sm:text-xl font-semibold text-slate-100 tabular-nums">
          <SlidingNumber number={clockHours} padStart />
          <span className="text-slate-500 mx-0.5">:</span>
          <SlidingNumber number={clockMins} padStart />
          <span className="text-slate-500 mx-0.5">:</span>
          <SlidingNumber number={clockSecs} padStart />
        </div>
      ),
      sub: '24-hour live sync',
    },
    {
      index: '03',
      label: 'Focus Cycle',
      icon: <Flame className="w-3.5 h-3.5 text-amber-400" />,
      content: (
        <div className="flex items-baseline gap-1 font-mono text-base sm:text-xl font-semibold text-slate-100 tabular-nums">
          <SlidingNumber number={currentBlockIndex + 1} padStart />
          <span className="text-xs text-slate-500">/</span>
          <SlidingNumber number={Math.max(1, blocks.length)} padStart />
        </div>
      ),
      sub: `${todayFocusMinutes}m logged · ${timerStatus.toLowerCase()}`,
    },
    {
      index: '04',
      label: 'Exam Days',
      icon: <Calendar className="w-3.5 h-3.5 text-emerald-400" />,
      content: (
        <div className="flex items-baseline gap-1 font-mono text-base sm:text-xl font-semibold text-emerald-300 tabular-nums">
          <SlidingNumber number={academicMetrics.totalCalendarDays} />
          <span className="text-xs font-normal text-slate-400">days</span>
        </div>
      ),
      sub: `Syllabus ${academicMetrics.syllabusCompletionPercent}% ready`,
    },
  ];

  return (
    <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-3.5 sm:p-5 lg:p-6 space-y-3.5 sm:space-y-5">
      {/* Header Row (Ultra-compact 1-row bar on phones; rich header on tablet/desktop) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:pb-4 sm:border-b sm:border-white/[0.06]">
        <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                isStreamActive
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  : 'bg-violet-500/12 border-violet-500/30 text-violet-300'
              }`}
            >
              <Radio className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm sm:text-base font-semibold text-white truncate">
                  Lofi Girl Live
                </h2>
                <span
                  className={`text-[11px] font-mono font-medium ${
                    isStreamActive ? 'text-rose-400' : 'text-slate-500'
                  }`}
                >
                  · {isStreamActive ? 'ON AIR' : 'READY'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                {isStreamActive ? (
                  <span className="font-mono tabular-nums text-slate-300">
                    {String(streamHours).padStart(2, '0')}:{String(streamMins).padStart(2, '0')}:
                    {String(streamSecs).padStart(2, '0')} · 24/7 study radio
                  </span>
                ) : (
                  '24/7 beats to study & relax'
                )}
              </p>
            </div>
          </div>

          {/* Phone Quick Controls Right Side */}
          <div className="flex sm:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleStream}
              className={`px-3 h-9 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                isStreamActive
                  ? 'bg-rose-500/15 border border-rose-500/40 text-rose-200'
                  : 'bg-violet-600 text-white'
              }`}
            >
              {isStreamActive ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileDetailsOpen((prev) => !prev)}
              className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 flex items-center justify-center"
              aria-label={mobileDetailsOpen ? 'Collapse radio details' : 'Expand radio details'}
            >
              {mobileDetailsOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Tablet & Desktop Controls */}
        <div className="hidden sm:flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleStream}
            className={`px-3.5 h-9 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
              isStreamActive
                ? 'bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200'
                : 'bg-violet-600 hover:bg-violet-500 text-white'
            }`}
          >
            {isStreamActive ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Stream</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Tune In Live</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsVideoExpanded((prev) => !prev)}
            className="px-3 h-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
            title={isVideoExpanded ? 'Collapse to audio-only mode' : 'Expand live video'}
          >
            {isVideoExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Audio Only</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Show Video</span>
              </>
            )}
          </button>

          <a
            href={LOFI_WATCH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-2.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.07] text-slate-400 hover:text-white flex items-center gap-1 text-xs transition-colors"
            title="Open live stream on YouTube"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">YouTube</span>
          </a>
        </div>
      </div>

      {/* Live Numbering Telemetry Strip (Always visible on sm+; toggleable on phones so Timer stays above the fold) */}
      <div className={`${mobileDetailsOpen ? 'block' : 'hidden'} sm:block space-y-3`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {liveMetrics.map((item) => (
            <div
              key={item.index}
              className={`rounded-xl border px-3 py-2.5 sm:px-3.5 sm:py-3 transition-colors ${
                whiteRoomMode
                  ? 'bg-black border-neutral-800'
                  : 'bg-[#090a0f]/80 border-white/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-600">{item.index}</span>
              </div>
              {item.content}
              <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1 truncate">
                {item.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Phone Video / YouTube Controls inside expanded drawer */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setIsVideoExpanded((prev) => !prev)}
            className="flex-1 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-slate-300 flex items-center justify-center gap-1.5"
          >
            {isVideoExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Audio Only</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Show Video</span>
              </>
            )}
          </button>
          <a
            href={LOFI_WATCH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3 rounded-lg bg-white/[0.03] border border-white/[0.07] text-slate-300 flex items-center gap-1.5 text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>YouTube</span>
          </a>
        </div>
      </div>

      {/* Embedded YouTube Lofi Girl Player (stays mounted when active so Audio-Only works seamlessly) */}
      {isStreamActive ? (
        <div
          className={`overflow-hidden rounded-xl border border-white/[0.08] bg-black transition-all duration-300 ${
            isVideoExpanded ? 'aspect-video w-full' : 'h-0 border-0 opacity-0 pointer-events-none'
          }`}
        >
          <iframe
            src={LOFI_EMBED_URL}
            title="Lofi Girl YouTube Live Study Radio"
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : isVideoExpanded && mobileDetailsOpen ? (
        <div
          onClick={handleToggleStream}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleToggleStream();
            }
          }}
          className={`rounded-xl border border-dashed p-5 sm:p-8 text-center cursor-pointer transition-colors ${
            whiteRoomMode
              ? 'bg-black border-neutral-800 hover:border-neutral-600'
              : 'bg-[#090a0f]/60 border-white/[0.1] hover:border-violet-500/40'
          }`}
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-300 flex items-center justify-center mx-auto mb-2.5">
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
          </div>
          <div className="text-sm font-medium text-white">
            Start Lofi Girl YouTube Live Stream
          </div>
          <div className="text-xs font-mono text-slate-500 mt-1">
            youtube.com/watch?v={LOFI_VIDEO_ID}
          </div>
        </div>
      ) : null}
    </SpotlightSurface>
  );
};
