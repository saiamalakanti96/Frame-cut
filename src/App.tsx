import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { ExportModal } from './components/ExportModal';
import { InspectorPanel } from './components/InspectorPanel';
import { MediaBin } from './components/MediaBin';
import { PreviewCanvas } from './components/PreviewCanvas';
import { StudioHeader } from './components/StudioHeader';
import { TimelinePanel } from './components/TimelinePanel';
import {
  BUILTIN_ASSETS,
  INITIAL_AUDIO_CLIPS,
  INITIAL_VIDEO_CLIPS,
} from './data/sampleMedia';
import {
  AspectRatio,
  AudioClip,
  DEFAULT_ADJUSTMENTS,
  InspectorTab,
  MediaAsset,
  TimelineClip,
  TransitionType,
} from './types/editor';
import { audioEngine } from './utils/audioEngine';

interface TimelineSnapshot {
  videoClips: TimelineClip[];
  audioClips: AudioClip[];
}

export default function App() {
  const [assets, setAssets] = useState<MediaAsset[]>(BUILTIN_ASSETS);
  const [videoClips, setVideoClips] = useState<TimelineClip[]>(INITIAL_VIDEO_CLIPS);
  const [audioClips, setAudioClips] = useState<AudioClip[]>(INITIAL_AUDIO_CLIPS);

  const [pastHistory, setPastHistory] = useState<TimelineSnapshot[]>([]);
  const [futureHistory, setFutureHistory] = useState<TimelineSnapshot[]>([]);

  const [selectedVideoClipId, setSelectedVideoClipId] = useState<string | null>('vclip-1');
  const [selectedAudioClipId, setSelectedAudioClipId] = useState<string | null>('aclip-1');
  const [activeTab, setActiveTab] = useState<InspectorTab>('basic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [masterVolume, setMasterVolume] = useState<number>(100);
  const [livePeakLevel, setLivePeakLevel] = useState<number>(0);

  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const totalDuration = useMemo(() => {
    const maxV = videoClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
    const maxA = audioClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
    return Math.max(4, maxV, maxA);
  }, [videoClips, audioClips]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const commitSnapshot = useCallback(
    (nextVideo: TimelineClip[], nextAudio: AudioClip[]) => {
      setPastHistory((prev) => [...prev.slice(-24), { videoClips, audioClips }]);
      setFutureHistory([]);
      setVideoClips(nextVideo);
      setAudioClips(nextAudio);
    },
    [videoClips, audioClips],
  );

  const handleUndo = useCallback(() => {
    if (pastHistory.length === 0) return;
    const previous = pastHistory[pastHistory.length - 1];
    setFutureHistory((f) => [{ videoClips, audioClips }, ...f]);
    setPastHistory((p) => p.slice(0, -1));
    setVideoClips(previous.videoClips);
    setAudioClips(previous.audioClips);
    showToast('Undid last timeline edit');
  }, [pastHistory, videoClips, audioClips, showToast]);

  const handleRedo = useCallback(() => {
    if (futureHistory.length === 0) return;
    const next = futureHistory[0];
    setPastHistory((p) => [...p, { videoClips, audioClips }]);
    setFutureHistory((f) => f.slice(1));
    setVideoClips(next.videoClips);
    setAudioClips(next.audioClips);
    showToast('Redid timeline edit');
  }, [futureHistory, videoClips, audioClips, showToast]);

  // Real-time playback loop + Web Audio synchronization
  const lastRafRef = useRef<number | null>(null);
  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;

  useEffect(() => {
    audioEngine.setMasterVolume(masterVolume);
  }, [masterVolume]);

  useEffect(() => {
    audioEngine.syncPlayback(isPlaying, currentTime, audioClips, assets);
  }, [isPlaying, currentTime, audioClips, assets]);

  useEffect(() => {
    if (!isPlaying) {
      lastRafRef.current = null;
      setLivePeakLevel(0);
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastRafRef.current === null) {
        lastRafRef.current = now;
      }
      const dt = (now - lastRafRef.current) / 1000;
      lastRafRef.current = now;

      let nextTime = currentTimeRef.current + dt;
      if (nextTime >= totalDuration) {
        if (isLooping) {
          nextTime = 0;
        } else {
          setIsPlaying(false);
          setCurrentTime(totalDuration);
          return;
        }
      }
      setCurrentTime(nextTime);
      setLivePeakLevel(audioEngine.getLivePeakLevel());
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isLooping, totalDuration]);

  // Split at Playhead
  const handleSplitAtPlayhead = useCallback(() => {
    const target =
      videoClips.find(
        (c) =>
          c.id === selectedVideoClipId &&
          currentTime > c.startTime + 0.25 &&
          currentTime < c.startTime + c.duration - 0.25,
      ) ??
      videoClips.find(
        (c) =>
          c.track === 'V1' &&
          currentTime > c.startTime + 0.25 &&
          currentTime < c.startTime + c.duration - 0.25,
      );

    if (!target) {
      const targetAudio = audioClips.find(
        (a) =>
          a.id === selectedAudioClipId &&
          currentTime > a.startTime + 0.25 &&
          currentTime < a.startTime + a.duration - 0.25,
      );
      if (targetAudio) {
        const leftDur = Number((currentTime - targetAudio.startTime).toFixed(2));
        const rightDur = Number((targetAudio.duration - leftDur).toFixed(2));
        const rightAudio: AudioClip = {
          ...targetAudio,
          id: `aclip-${Date.now()}`,
          startTime: currentTime,
          duration: rightDur,
          trimStart: targetAudio.trimStart + leftDur,
        };
        const nextAudio = audioClips
          .map((a) => (a.id === targetAudio.id ? { ...a, duration: leftDur } : a))
          .concat(rightAudio);
        commitSnapshot(videoClips, nextAudio);
        setSelectedAudioClipId(rightAudio.id);
        showToast(`Split audio clip "${targetAudio.name}"`);
        return;
      }

      showToast('Move playhead inside a clip (away from edges) to split');
      return;
    }

    const leftDur = Number((currentTime - target.startTime).toFixed(2));
    const rightDur = Number((target.duration - leftDur).toFixed(2));

    const rightClip: TimelineClip = {
      ...target,
      id: `vclip-${Date.now()}`,
      startTime: currentTime,
      duration: rightDur,
      trimStart: target.trimStart + leftDur * target.speed,
      transitionIn: { type: 'none', duration: 0.6 },
      adjustments: { ...target.adjustments },
    };

    const nextVideo = videoClips
      .map((c) => (c.id === target.id ? { ...c, duration: leftDur } : c))
      .concat(rightClip)
      .sort((a, b) => a.startTime - b.startTime);

    commitSnapshot(nextVideo, audioClips);
    setSelectedVideoClipId(rightClip.id);
    showToast(`Split "${target.name}" at ${currentTime.toFixed(2)}s`);
  }, [
    videoClips,
    audioClips,
    selectedVideoClipId,
    selectedAudioClipId,
    currentTime,
    commitSnapshot,
    showToast,
  ]);

  // Keyboard shortcuts: Space to Play/Pause, S to Split
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        handleSplitAtPlayhead();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSplitAtPlayhead]);

  // Local Media File Import
  const handleImportFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const id = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const cleanName = file.name.replace(/\.[^/.]+$/, '');

      if (file.type.startsWith('image/')) {
        const asset: MediaAsset = {
          id,
          name: cleanName,
          kind: 'image',
          src: url,
          duration: 4.5,
        };
        setAssets((prev) => [asset, ...prev]);
        showToast(`Imported photo "${cleanName}"`);
      } else if (file.type.startsWith('video/')) {
        const vid = document.createElement('video');
        vid.preload = 'metadata';
        vid.onloadedmetadata = () => {
          const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 6;
          const asset: MediaAsset = {
            id,
            name: cleanName,
            kind: 'video',
            src: url,
            duration: Number(dur.toFixed(1)),
          };
          setAssets((prev) => [asset, ...prev]);
          showToast(`Imported video "${cleanName}"`);
        };
        vid.src = url;
      } else if (file.type.startsWith('audio/')) {
        const aud = new Audio();
        aud.onloadedmetadata = () => {
          const dur = Number.isFinite(aud.duration) && aud.duration > 0 ? aud.duration : 12;
          const asset: MediaAsset = {
            id,
            name: cleanName,
            kind: 'audio',
            src: url,
            duration: Number(dur.toFixed(1)),
          };
          audioEngine.preloadAudioAsset(asset);
          setAssets((prev) => [asset, ...prev]);
          showToast(`Imported audio "${cleanName}"`);
        };
        aud.src = url;
      }
    });
  };

  const handleAddVisualClip = (asset: MediaAsset, track: 'V1' | 'V2') => {
    const trackClips = videoClips.filter((c) => c.track === track);
    const startAt =
      track === 'V1'
        ? trackClips.reduce((max, c) => Math.max(max, c.startTime + c.duration), 0)
        : currentTime;

    const newClip: TimelineClip = {
      id: `vclip-${Date.now()}`,
      assetId: asset.id,
      name: asset.name,
      kind: asset.kind === 'video' ? 'video' : 'image',
      track,
      startTime: Number(startAt.toFixed(2)),
      duration: Math.min(12, asset.duration),
      trimStart: 0,
      speed: 1,
      volume: 100,
      transitionIn: {
        type: track === 'V1' && trackClips.length > 0 ? 'cross-dissolve' : 'none',
        duration: 0.7,
      },
      adjustments: {
        ...DEFAULT_ADJUSTMENTS,
        scale: track === 'V2' ? 0.65 : 1,
        maskShape: track === 'V2' ? 'rounded' : 'none',
      },
    };

    commitSnapshot([...videoClips, newClip], audioClips);
    setSelectedVideoClipId(newClip.id);
    setCurrentTime(newClip.startTime);
    showToast(`Added "${asset.name}" to ${track}`);
  };

  const handleAddAudioClip = (asset: MediaAsset, track: 'A1' | 'A2') => {
    audioEngine.preloadAudioAsset(asset);
    const trackClips = audioClips.filter((c) => c.track === track);
    const startAt = trackClips.reduce((max, c) => Math.max(max, c.startTime + c.duration), 0);

    const newClip: AudioClip = {
      id: `aclip-${Date.now()}`,
      assetId: asset.id,
      name: asset.name,
      track,
      startTime: Number(startAt.toFixed(2)),
      duration: Math.min(18, asset.duration),
      trimStart: 0,
      volume: 85,
      pan: 0,
      fadeIn: 0.8,
      fadeOut: 1.0,
      eqBass: 0,
      eqMid: 0,
      eqTreble: 0,
      muted: false,
      solo: false,
    };

    commitSnapshot(videoClips, [...audioClips, newClip]);
    setSelectedAudioClipId(newClip.id);
    setActiveTab('audio');
    showToast(`Added "${asset.name}" to ${track}`);
  };

  const handleUpdateClip = (clipId: string, updater: (clip: TimelineClip) => TimelineClip) => {
    setVideoClips((prev) => prev.map((c) => (c.id === clipId ? updater(c) : c)));
  };

  const handleApplyTransitionAll = (type: TransitionType, duration: number) => {
    const nextVideo = videoClips.map((clip, idx) =>
      idx === 0 && clip.track === 'V1'
        ? clip
        : { ...clip, transitionIn: { type, duration } },
    );
    commitSnapshot(nextVideo, audioClips);
    showToast(`Applied ${type} (${duration}s) to all cuts`);
  };

  const handleUpdateAudioClip = (clipId: string, updater: (clip: AudioClip) => AudioClip) => {
    setAudioClips((prev) => prev.map((c) => (c.id === clipId ? updater(c) : c)));
  };

  const handleAdjustDuration = (deltaSec: number) => {
    if (selectedVideoClipId) {
      const target = videoClips.find((c) => c.id === selectedVideoClipId);
      if (!target) return;
      const nextDur = Math.max(0.5, Number((target.duration + deltaSec).toFixed(2)));
      const diff = nextDur - target.duration;

      const nextVideo = videoClips.map((c) => {
        if (c.id === target.id) return { ...c, duration: nextDur };
        if (c.track === target.track && c.startTime > target.startTime) {
          return { ...c, startTime: Math.max(0, Number((c.startTime + diff).toFixed(2))) };
        }
        return c;
      });
      commitSnapshot(nextVideo, audioClips);
    } else if (selectedAudioClipId) {
      const nextAudio = audioClips.map((a) =>
        a.id === selectedAudioClipId
          ? { ...a, duration: Math.max(0.5, Number((a.duration + deltaSec).toFixed(2))) }
          : a,
      );
      commitSnapshot(videoClips, nextAudio);
    }
  };

  const handleDuplicateSelected = () => {
    if (selectedVideoClipId) {
      const target = videoClips.find((c) => c.id === selectedVideoClipId);
      if (!target) return;
      const trackEnd = videoClips
        .filter((c) => c.track === target.track)
        .reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
      const copy: TimelineClip = {
        ...target,
        id: `vclip-${Date.now()}`,
        startTime: trackEnd,
        adjustments: { ...target.adjustments },
      };
      commitSnapshot([...videoClips, copy], audioClips);
      setSelectedVideoClipId(copy.id);
      showToast(`Duplicated "${target.name}"`);
    } else if (selectedAudioClipId) {
      const target = audioClips.find((a) => a.id === selectedAudioClipId);
      if (!target) return;
      const trackEnd = audioClips
        .filter((a) => a.track === target.track)
        .reduce((m, a) => Math.max(m, a.startTime + a.duration), 0);
      const copy: AudioClip = {
        ...target,
        id: `aclip-${Date.now()}`,
        startTime: trackEnd,
      };
      commitSnapshot(videoClips, [...audioClips, copy]);
      setSelectedAudioClipId(copy.id);
      showToast(`Duplicated "${target.name}"`);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedVideoClipId) {
      const nextVideo = videoClips.filter((c) => c.id !== selectedVideoClipId);
      commitSnapshot(nextVideo, audioClips);
      setSelectedVideoClipId(nextVideo[0]?.id ?? null);
      showToast('Removed clip from timeline');
    } else if (selectedAudioClipId) {
      const nextAudio = audioClips.filter((a) => a.id !== selectedAudioClipId);
      commitSnapshot(videoClips, nextAudio);
      setSelectedAudioClipId(nextAudio[0]?.id ?? null);
      showToast('Removed audio clip');
    }
  };

  const selectedClip = useMemo(
    () => videoClips.find((c) => c.id === selectedVideoClipId) ?? null,
    [videoClips, selectedVideoClipId],
  );

  const selectedAudioClip = useMemo(
    () => audioClips.find((a) => a.id === selectedAudioClipId) ?? null,
    [audioClips, selectedAudioClipId],
  );

  return (
    <div className="h-screen flex flex-col bg-[#0D0F12] text-[#E6E8EC] overflow-hidden">
      <StudioHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onImportFiles={handleImportFiles}
        onOpenExport={() => {
          setIsPlaying(false);
          setIsExportOpen(true);
        }}
      />

      {/* Main 3-Pane Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden">
        <MediaBin
          assets={assets}
          onImportFiles={handleImportFiles}
          onAddVisualClip={handleAddVisualClip}
          onAddAudioClip={handleAddAudioClip}
        />

        <PreviewCanvas
          clips={videoClips}
          assets={assets}
          currentTime={currentTime}
          totalDuration={totalDuration}
          isPlaying={isPlaying}
          isLooping={isLooping}
          aspectRatio={aspectRatio}
          selectedClip={selectedClip}
          canUndo={pastHistory.length > 0}
          canRedo={futureHistory.length > 0}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onSeek={(t) => {
            setIsPlaying(false);
            setCurrentTime(t);
          }}
          onToggleLoop={() => setIsLooping((l) => !l)}
          onChangeAspectRatio={setAspectRatio}
          onSplitAtPlayhead={handleSplitAtPlayhead}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onUpdatePosition={(posX, posY) => {
            if (!selectedClip) return;
            handleUpdateClip(selectedClip.id, (c) => ({
              ...c,
              adjustments: { ...c.adjustments, posX, posY },
            }));
          }}
        />

        <InspectorPanel
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          selectedClip={selectedClip}
          selectedAudioClip={selectedAudioClip}
          audioClips={audioClips}
          masterVolume={masterVolume}
          livePeakLevel={livePeakLevel}
          onChangeMasterVolume={setMasterVolume}
          onUpdateClip={handleUpdateClip}
          onApplyTransitionAll={handleApplyTransitionAll}
          onUpdateAudioClip={handleUpdateAudioClip}
          onSelectAudioClip={(id) => {
            setSelectedAudioClipId(id);
            setSelectedVideoClipId(null);
          }}
        />
      </div>

      {/* Bottom Multi-Track Timeline */}
      <TimelinePanel
        videoClips={videoClips}
        audioClips={audioClips}
        currentTime={currentTime}
        totalDuration={totalDuration}
        selectedVideoClipId={selectedVideoClipId}
        selectedAudioClipId={selectedAudioClipId}
        onSeek={(t) => {
          setIsPlaying(false);
          setCurrentTime(t);
        }}
        onSelectVideoClip={(id) => {
          setSelectedVideoClipId(id);
          setSelectedAudioClipId(null);
        }}
        onSelectAudioClip={(id) => {
          setSelectedAudioClipId(id);
          setSelectedVideoClipId(null);
          setActiveTab('audio');
        }}
        onSplitAtPlayhead={handleSplitAtPlayhead}
        onAdjustDuration={handleAdjustDuration}
        onDuplicateSelected={handleDuplicateSelected}
        onDeleteSelected={handleDeleteSelected}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        clips={videoClips}
        assets={assets}
        currentTime={currentTime}
        totalDuration={totalDuration}
        aspectRatio={aspectRatio}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[276px] right-5 z-50 inline-flex items-center gap-2 px-3.5 py-2 bg-[#1F242D] border border-white/[0.14] text-white text-xs font-medium rounded-md shadow-xl"
        >
          <Check className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
