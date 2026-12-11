import React, { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Redo2,
  Repeat,
  Scissors,
  SkipBack,
  StepBack,
  StepForward,
  Undo2,
} from 'lucide-react';
import { AspectRatio, MediaAsset, TimelineClip } from '../types/editor';
import { getCanvasDimensions, renderTimelineFrame } from '../utils/canvasRenderer';

interface PreviewCanvasProps {
  clips: TimelineClip[];
  assets: MediaAsset[];
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  isLooping: boolean;
  aspectRatio: AspectRatio;
  selectedClip: TimelineClip | null;
  canUndo: boolean;
  canRedo: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onToggleLoop: () => void;
  onChangeAspectRatio: (ratio: AspectRatio) => void;
  onSplitAtPlayhead: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onUpdatePosition: (posX: number, posY: number) => void;
}

function formatTimecode(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const frames = Math.floor((seconds % 1) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(frames).padStart(2, '0')}`;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  clips,
  assets,
  currentTime,
  totalDuration,
  isPlaying,
  isLooping,
  aspectRatio,
  selectedClip,
  canUndo,
  canRedo,
  onTogglePlay,
  onSeek,
  onToggleLoop,
  onChangeAspectRatio,
  onSplitAtPlayhead,
  onUndo,
  onRedo,
  onUpdatePosition,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mediaVersion, setMediaVersion] = useState(0);
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origPosX: number;
    origPosY: number;
  }>({ dragging: false, startX: 0, startY: 0, origPosX: 0, origPosY: 0 });

  const dims = getCanvasDimensions(aspectRatio);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderTimelineFrame(
      ctx,
      dims.width,
      dims.height,
      clips,
      assets,
      currentTime,
      isPlaying,
      () => setMediaVersion((v) => v + 1),
    );
  }, [clips, assets, currentTime, isPlaying, dims.width, dims.height, mediaVersion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!selectedClip) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origPosX: selectedClip.adjustments.posX,
      origPosY: selectedClip.adjustments.posY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging || !selectedClip) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dxPct = ((e.clientX - dragRef.current.startX) / Math.max(1, rect.width)) * 200;
    const dyPct = ((e.clientY - dragRef.current.startY) / Math.max(1, rect.height)) * 200;
    const nextX = Math.max(-100, Math.min(100, Math.round(dragRef.current.origPosX + dxPct)));
    const nextY = Math.max(-100, Math.min(100, Math.round(dragRef.current.origPosY + dyPct)));
    onUpdatePosition(nextX, nextY);
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  return (
    <section className="flex-1 bg-[#0D0F12] flex flex-col min-w-0 overflow-hidden">
      {/* Canvas Top Bar */}
      <div className="px-4 py-2.5 border-b border-white/[0.08] bg-[#12151B] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="group" aria-label="Canvas aspect ratio">
          {(['16:9', '9:16', '1:1', '4:5'] as AspectRatio[]).map((ratio) => (
            <button
              key={ratio}
              type="button"
              onClick={() => onChangeAspectRatio(ratio)}
              className={`px-2.5 py-1 font-mono text-[11px] font-medium rounded transition-colors cursor-pointer ${
                aspectRatio === ratio
                  ? 'bg-[#3B82F6] text-white'
                  : 'bg-[#1B1F27] text-[#9CA3AF] hover:text-white'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-[#9CA3AF] tabular-nums">
          <span>
            {dims.width}×{dims.height}
          </span>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:inline">Drag canvas to pan selected clip</span>
        </div>
      </div>

      {/* Center Stage */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 min-h-[260px] overflow-hidden">
        <div
          className="relative max-w-full max-h-full flex items-center justify-center rounded-md overflow-hidden border border-white/[0.12] bg-black shadow-2xl"
          style={{
            aspectRatio: `${dims.width} / ${dims.height}`,
            height: aspectRatio === '9:16' || aspectRatio === '4:5' ? '100%' : 'auto',
            width: aspectRatio === '16:9' || aspectRatio === '1:1' ? 'min(100%, 760px)' : 'auto',
          }}
        >
          <canvas
            ref={canvasRef}
            width={dims.width}
            height={dims.height}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full h-full block cursor-grab active:cursor-grabbing"
          />
        </div>
      </div>

      {/* Transport & Quick Actions Bar */}
      <div className="px-4 py-2.5 border-t border-white/[0.08] bg-[#12151B] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo edit"
            className="p-2 rounded bg-[#1B1F27] text-[#E6E8EC] hover:bg-[#262C38] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo edit"
            className="p-2 rounded bg-[#1B1F27] text-[#E6E8EC] hover:bg-[#262C38] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onSplitAtPlayhead}
            className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1B1F27] text-[#E6E8EC] border border-white/[0.08] rounded hover:bg-[#3B82F6] hover:text-white transition-colors cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Split</span>
          </button>
        </div>

        {/* Center Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSeek(0)}
            aria-label="Jump to start"
            className="p-2 rounded text-[#9CA3AF] hover:text-white hover:bg-[#1B1F27] cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.max(0, currentTime - 0.5))}
            aria-label="Step back 0.5 seconds"
            className="p-2 rounded text-[#9CA3AF] hover:text-white hover:bg-[#1B1F27] cursor-pointer"
          >
            <StepBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause playback' : 'Play sequence'}
            className="w-9 h-9 rounded-full bg-[#3B82F6] text-white flex items-center justify-center hover:bg-[#2563EB] transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 translate-x-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.min(totalDuration, currentTime + 0.5))}
            aria-label="Step forward 0.5 seconds"
            className="p-2 rounded text-[#9CA3AF] hover:text-white hover:bg-[#1B1F27] cursor-pointer"
          >
            <StepForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleLoop}
            aria-label="Toggle loop playback"
            aria-pressed={isLooping}
            className={`p-2 rounded transition-colors cursor-pointer ${
              isLooping
                ? 'bg-[#3B82F6]/20 text-[#60A5FA]'
                : 'text-[#9CA3AF] hover:text-white hover:bg-[#1B1F27]'
            }`}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        {/* Timecode Readout */}
        <div className="font-mono text-xs tabular-nums text-[#E6E8EC]">
          <span>{formatTimecode(currentTime)}</span>
          <span className="text-[#6B7280] mx-1">/</span>
          <span className="text-[#9CA3AF]">{formatTimecode(totalDuration)}</span>
        </div>
      </div>
    </section>
  );
};
