import React, { useEffect, useState } from 'react';
import { CheckCircle2, Film, Image as ImageIcon, Loader2, X } from 'lucide-react';
import { AspectRatio, MediaAsset, TimelineClip } from '../types/editor';
import { getCanvasDimensions, renderTimelineFrame } from '../utils/canvasRenderer';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  clips: TimelineClip[];
  assets: MediaAsset[];
  currentTime: number;
  totalDuration: number;
  aspectRatio: AspectRatio;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  clips,
  assets,
  currentTime,
  totalDuration,
  aspectRatio,
}) => {
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'webm'>('png');
  const [isRendering, setIsRendering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsRendering(false);
      setProgress(0);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const dims = getCanvasDimensions(aspectRatio);

  const handleExportPhoto = () => {
    const offscreen = document.createElement('canvas');
    offscreen.width = dims.width;
    offscreen.height = dims.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    renderTimelineFrame(ctx, dims.width, dims.height, clips, assets, currentTime, false);

    const mime = exportFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
    const ext = exportFormat === 'jpeg' ? 'jpg' : 'png';
    const dataUrl = offscreen.toDataURL(mime, 0.94);

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `framecut_export_${Date.now()}.${ext}`;
    a.click();

    setStatusMessage(`Exported ${dims.width}×${dims.height} ${ext.toUpperCase()} frame successfully.`);
  };

  const handleExportVideo = () => {
    if (typeof MediaRecorder === 'undefined') {
      setStatusMessage('MediaRecorder is unavailable in this browser; try PNG photo export.');
      return;
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = dims.width;
    offscreen.height = dims.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    const stream = offscreen.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm',
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `framecut_sequence_${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setIsRendering(false);
      setProgress(100);
      setStatusMessage('Rendered and downloaded WebM video sequence.');
    };

    setIsRendering(true);
    setProgress(0);
    setStatusMessage(null);
    recorder.start();

    const duration = Math.max(1, totalDuration);
    const startTs = performance.now();

    const stepFrame = (now: number) => {
      const elapsedSec = (now - startTs) / 1000;
      if (elapsedSec >= duration) {
        recorder.stop();
        return;
      }
      renderTimelineFrame(ctx, dims.width, dims.height, clips, assets, elapsedSec, true);
      setProgress(Math.min(99, Math.round((elapsedSec / duration) * 100)));
      requestAnimationFrame(stepFrame);
    };

    requestAnimationFrame(stepFrame);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isRendering) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#15181E] border border-white/[0.12] rounded-lg shadow-2xl overflow-hidden text-[#E6E8EC]">
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 id="export-modal-title" className="font-display text-base font-semibold text-white">
            Export Photo or Video
          </h2>
          <button
            type="button"
            disabled={isRendering}
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded text-[#9CA3AF] hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'png', label: 'PNG Photo', icon: ImageIcon },
                { id: 'jpeg', label: 'JPEG Photo', icon: ImageIcon },
                { id: 'webm', label: 'WebM Video', icon: Film },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = exportFormat === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isRendering}
                  onClick={() => setExportFormat(opt.id)}
                  className={`p-3 rounded-md border text-center flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D2A3F] border-[#3B82F6] text-white'
                      : 'bg-[#1B1F27] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-medium">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <dl className="text-xs space-y-2 bg-[#111419] p-3.5 rounded-md border border-white/[0.06]">
            <div className="flex justify-between">
              <dt className="text-[#9CA3AF]">Resolution</dt>
              <dd className="font-mono tabular-nums text-white">
                {dims.width} × {dims.height} ({aspectRatio})
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9CA3AF]">Target</dt>
              <dd className="font-mono text-white">
                {exportFormat === 'webm'
                  ? `Full Timeline (${totalDuration.toFixed(1)}s @ 30fps)`
                  : `Playhead Frame (${currentTime.toFixed(2)}s)`}
              </dd>
            </div>
          </dl>

          {isRendering && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#60A5FA]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Rendering sequence frames...</span>
                </span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#3B82F6] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-start gap-2 p-3 rounded bg-[#16A34A]/15 border border-[#16A34A]/30 text-xs text-[#86EFAC]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isRendering || clips.length === 0}
            onClick={exportFormat === 'webm' ? handleExportVideo : handleExportPhoto}
            className="w-full h-10 text-sm font-semibold bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {isRendering
              ? 'Rendering Video...'
              : exportFormat === 'webm'
                ? 'Render & Download WebM Video'
                : `Download ${exportFormat.toUpperCase()} Frame`}
          </button>
        </div>
      </div>
    </div>
  );
};
