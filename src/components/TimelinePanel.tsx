import React, { useRef, useState } from 'react';
import {
  Copy,
  Minus,
  Plus,
  Scissors,
  Trash2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AudioClip, TimelineClip } from '../types/editor';

interface TimelinePanelProps {
  videoClips: TimelineClip[];
  audioClips: AudioClip[];
  currentTime: number;
  totalDuration: number;
  selectedVideoClipId: string | null;
  selectedAudioClipId: string | null;
  onSeek: (time: number) => void;
  onSelectVideoClip: (id: string) => void;
  onSelectAudioClip: (id: string) => void;
  onSplitAtPlayhead: () => void;
  onAdjustDuration: (deltaSec: number) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  videoClips,
  audioClips,
  currentTime,
  totalDuration,
  selectedVideoClipId,
  selectedAudioClipId,
  onSeek,
  onSelectVideoClip,
  onSelectAudioClip,
  onSplitAtPlayhead,
  onAdjustDuration,
  onDuplicateSelected,
  onDeleteSelected,
}) => {
  const [pxPerSec, setPxPerSec] = useState(56);
  const trackContainerRef = useRef<HTMLDivElement>(null);

  const timelineSeconds = Math.max(16, Math.ceil(totalDuration + 3));
  const timelineWidth = timelineSeconds * pxPerSec;

  const handleRulerPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, e.clientX - rect.left);
    const sec = Math.min(totalDuration, Math.max(0, x / pxPerSec));
    onSeek(sec);
  };

  const selectedVideo = videoClips.find((c) => c.id === selectedVideoClipId);
  const selectedAudio = audioClips.find((c) => c.id === selectedAudioClipId);
  const hasSelection = Boolean(selectedVideo || selectedAudio);

  return (
    <section
      aria-label="Multi-track editing timeline"
      className="h-[260px] bg-[#15181E] border-t border-white/[0.08] flex flex-col shrink-0 select-none"
    >
      {/* Timeline Toolbar */}
      <div className="px-4 py-2 border-b border-white/[0.08] bg-[#111419] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSplitAtPlayhead}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#1F242D] text-white border border-white/[0.1] rounded hover:bg-[#3B82F6] transition-colors cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Split at Playhead</span>
          </button>

          <div className="inline-flex items-center border border-white/[0.1] rounded overflow-hidden bg-[#1F242D]">
            <button
              type="button"
              disabled={!hasSelection}
              onClick={() => onAdjustDuration(-0.5)}
              aria-label="Trim clip shorter by 0.5 seconds"
              className="px-2 py-1 text-xs text-[#D1D5DB] hover:bg-white/10 disabled:opacity-35 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-[#9CA3AF]">Trim 0.5s</span>
            <button
              type="button"
              disabled={!hasSelection}
              onClick={() => onAdjustDuration(0.5)}
              aria-label="Extend clip longer by 0.5 seconds"
              className="px-2 py-1 text-xs text-[#D1D5DB] hover:bg-white/10 disabled:opacity-35 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={!hasSelection}
            onClick={onDuplicateSelected}
            aria-label="Duplicate selected clip"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#1F242D] text-[#D1D5DB] border border-white/[0.08] rounded hover:text-white disabled:opacity-35 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Duplicate</span>
          </button>

          <button
            type="button"
            disabled={!hasSelection}
            onClick={onDeleteSelected}
            aria-label="Delete selected clip"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#1F242D] text-[#FCA5A5] border border-white/[0.08] rounded hover:bg-[#DC2626] hover:text-white disabled:opacity-35 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {hasSelection && (
            <span className="hidden md:inline font-mono text-[11px] text-[#9CA3AF] truncate max-w-[200px]">
              Selected: {selectedVideo?.name ?? selectedAudio?.name}
            </span>
          )}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPxPerSec((p) => Math.max(28, p - 10))}
              aria-label="Zoom out timeline"
              className="p-1.5 rounded bg-[#1F242D] text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPxPerSec((p) => Math.min(110, p + 10))}
              aria-label="Zoom in timeline"
              className="p-1.5 rounded bg-[#1F242D] text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tracks + Labels */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Headers */}
        <div className="w-24 sm:w-28 bg-[#12151B] border-r border-white/[0.08] shrink-0 flex flex-col pt-7">
          <div className="h-10 px-3 flex items-center text-[11px] font-mono text-[#9CA3AF] border-b border-white/[0.06]">
            V2 · Overlay
          </div>
          <div className="h-12 px-3 flex items-center text-[11px] font-mono text-white font-medium border-b border-white/[0.06]">
            V1 · Main
          </div>
          <div className="h-10 px-3 flex items-center text-[11px] font-mono text-[#34D399] border-b border-white/[0.06]">
            A1 · Audio
          </div>
          <div className="h-10 px-3 flex items-center text-[11px] font-mono text-[#34D399]">
            A2 · Music
          </div>
        </div>

        {/* Scrollable Track Grid */}
        <div ref={trackContainerRef} className="flex-1 overflow-x-auto overflow-y-hidden relative bg-[#0D0F12]">
          <div style={{ width: `${timelineWidth}px` }} className="relative h-full">
            {/* Time Ruler */}
            <div
              onPointerDown={handleRulerPointer}
              onPointerMove={(e) => {
                if (e.buttons === 1) handleRulerPointer(e);
              }}
              className="h-7 border-b border-white/[0.08] bg-[#15181E] relative cursor-ew-resize"
            >
              {Array.from({ length: timelineSeconds + 1 }).map((_, sec) => (
                <div
                  key={sec}
                  style={{ left: `${sec * pxPerSec}px` }}
                  className="absolute top-0 bottom-0 border-l border-white/[0.1] pl-1 pt-1 font-mono text-[10px] text-[#6B7280] tabular-nums pointer-events-none"
                >
                  {sec}s
                </div>
              ))}
            </div>

            {/* Track V2 */}
            <div className="h-10 border-b border-white/[0.06] relative">
              {videoClips
                .filter((c) => c.track === 'V2')
                .map((clip) => {
                  const isSelected = clip.id === selectedVideoClipId;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => {
                        onSelectVideoClip(clip.id);
                        onSeek(clip.startTime);
                      }}
                      style={{
                        left: `${clip.startTime * pxPerSec}px`,
                        width: `${Math.max(24, clip.duration * pxPerSec)}px`,
                      }}
                      className={`absolute top-1 bottom-1 rounded px-2 text-left flex items-center justify-between overflow-hidden border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#2563EB]/45 border-[#60A5FA] text-white'
                          : 'bg-[#1D3557]/60 border-white/15 text-[#E6E8EC] hover:border-white/35'
                      }`}
                    >
                      <span className="text-[11px] font-medium truncate">{clip.name}</span>
                      {clip.adjustments.maskShape !== 'none' && (
                        <span className="font-mono text-[9px] text-[#93C5FD] ml-1 shrink-0">
                          MASK
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>

            {/* Track V1 */}
            <div className="h-12 border-b border-white/[0.06] relative">
              {videoClips
                .filter((c) => c.track === 'V1')
                .map((clip) => {
                  const isSelected = clip.id === selectedVideoClipId;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => {
                        onSelectVideoClip(clip.id);
                        onSeek(clip.startTime);
                      }}
                      style={{
                        left: `${clip.startTime * pxPerSec}px`,
                        width: `${Math.max(28, clip.duration * pxPerSec)}px`,
                      }}
                      className={`absolute top-1 bottom-1 rounded px-2.5 text-left flex items-center justify-between overflow-hidden border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#2563EB]/45 border-[#60A5FA] text-white'
                          : 'bg-[#1E293B] border-white/15 text-[#E6E8EC] hover:border-white/35'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium truncate">{clip.name}</p>
                        <p className="font-mono text-[9px] text-[#9CA3AF] truncate">
                          {clip.duration.toFixed(1)}s
                          {clip.transitionIn.type !== 'none'
                            ? ` · ${clip.transitionIn.type}`
                            : ''}
                        </p>
                      </div>
                      {clip.adjustments.maskShape !== 'none' && (
                        <span className="font-mono text-[9px] text-[#93C5FD] ml-1 shrink-0">
                          MASK
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>

            {/* Audio Tracks A1 & A2 */}
            {(['A1', 'A2'] as const).map((trackName) => (
              <div
                key={trackName}
                className="h-10 border-b border-white/[0.06] last:border-b-0 relative"
              >
                {audioClips
                  .filter((ac) => ac.track === trackName)
                  .map((ac) => {
                    const isSelected = ac.id === selectedAudioClipId;
                    return (
                      <button
                        key={ac.id}
                        type="button"
                        onClick={() => onSelectAudioClip(ac.id)}
                        style={{
                          left: `${ac.startTime * pxPerSec}px`,
                          width: `${Math.max(28, ac.duration * pxPerSec)}px`,
                        }}
                        className={`absolute top-1 bottom-1 rounded px-2 text-left flex items-center justify-between overflow-hidden border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#065F46]/65 border-[#34D399] text-white'
                            : 'bg-[#064E3B]/45 border-[#10B981]/30 text-[#D1FAE5] hover:border-[#34D399]/60'
                        } ${ac.muted ? 'opacity-45' : ''}`}
                      >
                        <span className="text-[11px] font-medium truncate z-10">{ac.name}</span>
                        {ac.muted && <VolumeX className="w-3 h-3 text-[#FCA5A5] shrink-0 z-10" />}
                      </button>
                    );
                  })}
              </div>
            ))}

            {/* Playhead Line */}
            <div
              style={{ left: `${currentTime * pxPerSec}px` }}
              className="absolute top-0 bottom-0 w-px bg-[#EF4444] pointer-events-none z-20"
            >
              <div className="w-2.5 h-2.5 -ml-[4.5px] bg-[#EF4444] rotate-45 -mt-1" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
