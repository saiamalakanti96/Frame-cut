import React from 'react';
import {
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AudioClip,
  ClipAdjustments,
  DEFAULT_ADJUSTMENTS,
  InspectorTab,
  MaskShape,
  TimelineClip,
  TransitionType,
} from '../types/editor';
import { FILTER_PRESETS } from '../utils/canvasRenderer';

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onSelectTab: (tab: InspectorTab) => void;
  selectedClip: TimelineClip | null;
  selectedAudioClip: AudioClip | null;
  audioClips: AudioClip[];
  masterVolume: number;
  livePeakLevel: number;
  onChangeMasterVolume: (vol: number) => void;
  onUpdateClip: (clipId: string, updater: (clip: TimelineClip) => TimelineClip) => void;
  onApplyTransitionAll: (type: TransitionType, duration: number) => void;
  onUpdateAudioClip: (clipId: string, updater: (clip: AudioClip) => AudioClip) => void;
  onSelectAudioClip: (clipId: string) => void;
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="text-[#D1D5DB]">{label}</span>
      <span className="font-mono text-[11px] tabular-nums text-[#9CA3AF]">
        {value > 0 && min < 0 ? `+${value}` : value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
      className="w-full"
    />
  </div>
);

const TABS: Array<{ id: InspectorTab; label: string }> = [
  { id: 'basic', label: 'Basic' },
  { id: 'filters', label: 'Filters' },
  { id: 'effects', label: 'Effects' },
  { id: 'mask', label: 'Mask' },
  { id: 'transitions', label: 'Trans' },
  { id: 'audio', label: 'Audio' },
];

const MASK_SHAPES: Array<{ id: MaskShape; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'circle', label: 'Circle' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'linear-split', label: 'Split' },
  { id: 'letterbox', label: 'Cinema' },
];

const TRANSITIONS: Array<{ id: TransitionType; label: string }> = [
  { id: 'none', label: 'Cut (None)' },
  { id: 'cross-dissolve', label: 'Cross Dissolve' },
  { id: 'dip-black', label: 'Dip to Black' },
  { id: 'slide-left', label: 'Slide Left' },
  { id: 'wipe-right', label: 'Wipe Reveal' },
  { id: 'zoom-push', label: 'Zoom Push' },
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  activeTab,
  onSelectTab,
  selectedClip,
  selectedAudioClip,
  audioClips,
  masterVolume,
  livePeakLevel,
  onChangeMasterVolume,
  onUpdateClip,
  onApplyTransitionAll,
  onUpdateAudioClip,
  onSelectAudioClip,
}) => {
  const updateAdj = <K extends keyof ClipAdjustments>(key: K, val: ClipAdjustments[K]) => {
    if (!selectedClip) return;
    onUpdateClip(selectedClip.id, (clip) => ({
      ...clip,
      adjustments: {
        ...clip.adjustments,
        [key]: val,
      },
    }));
  };

  const resetVisualAdjustments = () => {
    if (!selectedClip) return;
    onUpdateClip(selectedClip.id, (clip) => ({
      ...clip,
      speed: 1,
      adjustments: { ...DEFAULT_ADJUSTMENTS },
    }));
  };

  const activeAudio = selectedAudioClip ?? audioClips[0] ?? null;
  const peakPct = Math.round(livePeakLevel * 100);

  return (
    <aside className="w-full lg:w-[336px] bg-[#15181E] border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col shrink-0 overflow-hidden">
      {/* 6-Tab Inspector Switcher */}
      <div
        role="tablist"
        aria-label="Editing tools"
        className="px-2 pt-2 border-b border-white/[0.08] grid grid-cols-6 gap-1 bg-[#111419]"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              className={`pb-2.5 pt-1.5 text-[11px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-[#9CA3AF] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Inspector Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 max-h-[380px] lg:max-h-none">
        {activeTab !== 'audio' && !selectedClip ? (
          <div className="py-12 text-center text-xs text-[#9CA3AF]">
            Select a photo or video clip on the timeline to edit {activeTab} settings.
          </div>
        ) : (
          <>
            {/* 1. BASIC TAB */}
            {activeTab === 'basic' && selectedClip && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-white truncate max-w-[190px]">
                    {selectedClip.name}
                  </p>
                  <button
                    type="button"
                    onClick={resetVisualAdjustments}
                    className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="space-y-3.5 pb-4 border-b border-white/[0.08]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Color &amp; Tone
                  </p>
                  <SliderRow
                    label="Brightness"
                    value={selectedClip.adjustments.brightness}
                    min={-100}
                    max={100}
                    onChange={(v) => updateAdj('brightness', v)}
                  />
                  <SliderRow
                    label="Contrast"
                    value={selectedClip.adjustments.contrast}
                    min={-100}
                    max={100}
                    onChange={(v) => updateAdj('contrast', v)}
                  />
                  <SliderRow
                    label="Saturation"
                    value={selectedClip.adjustments.saturation}
                    min={-100}
                    max={100}
                    onChange={(v) => updateAdj('saturation', v)}
                  />
                  <SliderRow
                    label="Temperature"
                    value={selectedClip.adjustments.temperature}
                    min={-100}
                    max={100}
                    onChange={(v) => updateAdj('temperature', v)}
                  />
                </div>

                <div className="space-y-3.5 pb-4 border-b border-white/[0.08]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Transform &amp; Crop
                  </p>
                  <SliderRow
                    label="Scale"
                    value={Math.round(selectedClip.adjustments.scale * 100)}
                    min={50}
                    max={200}
                    unit="%"
                    onChange={(v) => updateAdj('scale', v / 100)}
                  />
                  <SliderRow
                    label="Rotation"
                    value={selectedClip.adjustments.rotation}
                    min={-180}
                    max={180}
                    unit="°"
                    onChange={(v) => updateAdj('rotation', v)}
                  />
                  <SliderRow
                    label="Opacity"
                    value={selectedClip.adjustments.opacity}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => updateAdj('opacity', v)}
                  />

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateAdj('flipH', !selectedClip.adjustments.flipH)}
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                        selectedClip.adjustments.flipH
                          ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                          : 'bg-[#1B1F27] border-white/[0.08] text-[#D1D5DB]'
                      }`}
                    >
                      <FlipHorizontal className="w-3.5 h-3.5" />
                      <span>Flip H</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAdj('flipV', !selectedClip.adjustments.flipV)}
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                        selectedClip.adjustments.flipV
                          ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                          : 'bg-[#1B1F27] border-white/[0.08] text-[#D1D5DB]'
                      }`}
                    >
                      <FlipVertical className="w-3.5 h-3.5" />
                      <span>Flip V</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Title Overlay
                  </p>
                  <input
                    type="text"
                    value={selectedClip.adjustments.textOverlay}
                    onChange={(e) => updateAdj('textOverlay', e.target.value)}
                    placeholder="Add subtitle or title..."
                    aria-label="Clip title overlay text"
                    className="w-full h-9 px-3 text-xs bg-[#111419] border border-white/[0.1] rounded text-white placeholder:text-[#6B7280]"
                  />
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <SliderRow
                        label="Font Size"
                        value={selectedClip.adjustments.textSize}
                        min={20}
                        max={96}
                        unit="px"
                        onChange={(v) => updateAdj('textSize', v)}
                      />
                    </div>
                    <input
                      type="color"
                      value={selectedClip.adjustments.textColor}
                      onChange={(e) => updateAdj('textColor', e.target.value)}
                      aria-label="Text overlay color"
                      className="w-8 h-8 rounded bg-transparent border border-white/15 cursor-pointer shrink-0 mt-4"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. FILTERS TAB */}
            {activeTab === 'filters' && selectedClip && (
              <div className="space-y-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF] mb-3">
                    Color Look Presets
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {FILTER_PRESETS.map((preset) => {
                      const active = selectedClip.adjustments.filterPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => updateAdj('filterPreset', preset.id)}
                          className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1D2A3F] border-[#3B82F6] text-white'
                              : 'bg-[#1B1F27] border-white/[0.08] text-[#D1D5DB] hover:border-white/20'
                          }`}
                        >
                          <div
                            className="w-full h-7 rounded-sm mb-2 border border-white/10"
                            style={{
                              background:
                                preset.id === 'noir-bw'
                                  ? 'linear-gradient(90deg, #111, #777, #eee)'
                                  : preset.id === 'kodak-warm'
                                    ? 'linear-gradient(90deg, #432818, #bb9457, #ffe6a7)'
                                    : preset.id === 'teal-amber'
                                      ? 'linear-gradient(90deg, #0f4c5c, #2a9d8f, #e9c46a)'
                                      : preset.id === 'fuji-crisp'
                                        ? 'linear-gradient(90deg, #1b4332, #52b788, #d8f3dc)'
                                        : preset.id === 'vintage-sepia'
                                          ? 'linear-gradient(90deg, #3e2723, #8d6e63, #d7ccc8)'
                                          : 'linear-gradient(90deg, #1e293b, #3b82f6, #f8fafc)',
                            }}
                          />
                          <span className="text-xs font-medium block truncate">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SliderRow
                  label="Filter Intensity"
                  value={selectedClip.adjustments.filterIntensity}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateAdj('filterIntensity', v)}
                />
              </div>
            )}

            {/* 3. EFFECTS TAB */}
            {activeTab === 'effects' && selectedClip && (
              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Optical &amp; Motion Effects
                </p>

                <SliderRow
                  label="Film Grain"
                  value={selectedClip.adjustments.grain}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateAdj('grain', v)}
                />
                <SliderRow
                  label="Vignette"
                  value={selectedClip.adjustments.vignette}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateAdj('vignette', v)}
                />
                <SliderRow
                  label="Chromatic Split"
                  value={selectedClip.adjustments.chromaticShift}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateAdj('chromaticShift', v)}
                />
                <SliderRow
                  label="Soft Halation Glow"
                  value={selectedClip.adjustments.glow}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateAdj('glow', v)}
                />
                <SliderRow
                  label="Gaussian Blur"
                  value={selectedClip.adjustments.blur}
                  min={0}
                  max={20}
                  unit="px"
                  onChange={(v) => updateAdj('blur', v)}
                />

                <div className="pt-3 border-t border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#D1D5DB]">Still Photo Motion Drift</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateAdj('kenBurnsMotion', !selectedClip.adjustments.kenBurnsMotion)
                      }
                      className={`px-3 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                        selectedClip.adjustments.kenBurnsMotion
                          ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                          : 'bg-[#1B1F27] border-white/[0.08] text-[#9CA3AF]'
                      }`}
                    >
                      {selectedClip.adjustments.kenBurnsMotion ? 'Active' : 'Off'}
                    </button>
                  </div>

                  <div>
                    <p className="text-xs text-[#D1D5DB] mb-2">Playback Speed</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[0.5, 1, 1.5, 2].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() =>
                            onUpdateClip(selectedClip.id, (clip) => ({ ...clip, speed: spd }))
                          }
                          className={`py-1.5 font-mono text-xs rounded border transition-colors cursor-pointer ${
                            selectedClip.speed === spd
                              ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                              : 'bg-[#1B1F27] border-white/[0.08] text-[#D1D5DB]'
                          }`}
                        >
                          {spd}×
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. MASK TAB */}
            {activeTab === 'mask' && selectedClip && (
              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Geometric &amp; Feathered Masks
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {MASK_SHAPES.map((shape) => {
                    const active = selectedClip.adjustments.maskShape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => updateAdj('maskShape', shape.id)}
                        className={`py-2 px-2 text-xs font-medium rounded border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1D2A3F] border-[#3B82F6] text-white'
                            : 'bg-[#1B1F27] border-white/[0.08] text-[#D1D5DB] hover:border-white/20'
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>

                {selectedClip.adjustments.maskShape !== 'none' && (
                  <div className="space-y-3.5 pt-2">
                    <SliderRow
                      label="Mask Size / Aperture"
                      value={selectedClip.adjustments.maskScale}
                      min={20}
                      max={100}
                      unit="%"
                      onChange={(v) => updateAdj('maskScale', v)}
                    />
                    <SliderRow
                      label="Edge Feather"
                      value={selectedClip.adjustments.maskFeather}
                      min={0}
                      max={50}
                      unit="px"
                      onChange={(v) => updateAdj('maskFeather', v)}
                    />
                    <SliderRow
                      label="Center X"
                      value={selectedClip.adjustments.maskCenterX}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateAdj('maskCenterX', v)}
                    />
                    <SliderRow
                      label="Center Y"
                      value={selectedClip.adjustments.maskCenterY}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateAdj('maskCenterY', v)}
                    />

                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
                      <span className="text-xs text-[#D1D5DB]">Invert Alpha Mask</span>
                      <button
                        type="button"
                        onClick={() => updateAdj('maskInvert', !selectedClip.adjustments.maskInvert)}
                        className={`px-3 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                          selectedClip.adjustments.maskInvert
                            ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                            : 'bg-[#1B1F27] border-white/[0.08] text-[#9CA3AF]'
                        }`}
                      >
                        {selectedClip.adjustments.maskInvert ? 'Inverted' : 'Normal'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 5. TRANSITIONS TAB */}
            {activeTab === 'transitions' && selectedClip && (
              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Clip Cut-In Transition
                </p>
                <p className="text-xs text-[#9CA3AF]">
                  Applies smoothly when transitioning from the previous clip into{' '}
                  <span className="text-white font-medium">{selectedClip.name}</span>.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {TRANSITIONS.map((trans) => {
                    const active = selectedClip.transitionIn.type === trans.id;
                    return (
                      <button
                        key={trans.id}
                        type="button"
                        onClick={() =>
                          onUpdateClip(selectedClip.id, (clip) => ({
                            ...clip,
                            transitionIn: { ...clip.transitionIn, type: trans.id },
                          }))
                        }
                        className={`py-2.5 px-3 text-xs font-medium rounded border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1D2A3F] border-[#3B82F6] text-white'
                            : 'bg-[#1B1F27] border-white/[0.08] text-[#D1D5DB] hover:border-white/20'
                        }`}
                      >
                        {trans.label}
                      </button>
                    );
                  })}
                </div>

                <SliderRow
                  label="Transition Duration"
                  value={selectedClip.transitionIn.duration}
                  min={0.2}
                  max={2.0}
                  step={0.1}
                  unit="s"
                  onChange={(v) =>
                    onUpdateClip(selectedClip.id, (clip) => ({
                      ...clip,
                      transitionIn: { ...clip.transitionIn, duration: v },
                    }))
                  }
                />

                <button
                  type="button"
                  onClick={() =>
                    onApplyTransitionAll(
                      selectedClip.transitionIn.type,
                      selectedClip.transitionIn.duration,
                    )
                  }
                  className="w-full py-2 text-xs font-medium bg-[#1F242D] text-white border border-white/[0.1] rounded hover:bg-[#3B82F6] transition-colors cursor-pointer"
                >
                  Apply Transition to All Cuts
                </button>
              </div>
            )}

            {/* 6. AUDIO MIXER TAB */}
            {activeTab === 'audio' && (
              <div className="space-y-5">
                {/* Master Output Bus & Live VU Meter */}
                <div className="p-3.5 rounded-md bg-[#111419] border border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white inline-flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-[#3B82F6]" />
                      <span>Master Stereo Bus</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#9CA3AF]">
                      {masterVolume}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={150}
                    value={masterVolume}
                    onChange={(e) => onChangeMasterVolume(Number(e.target.value))}
                    aria-label="Master bus volume"
                    className="w-full"
                  />

                  {/* Live Peak Meter */}
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px] text-[#9CA3AF]">
                      <span>L/R Peak Output</span>
                      <span className="tabular-nums">{peakPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden flex">
                      <div
                        className="h-full transition-all duration-75"
                        style={{
                          width: `${peakPct}%`,
                          background:
                            peakPct > 85
                              ? '#DC2626'
                              : peakPct > 65
                                ? '#D97706'
                                : '#16A34A',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Audio Channel Selector */}
                {audioClips.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] text-center py-6">
                    Add an audio stem from the Media Bin to mix channels.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                        Active Audio Channels
                      </p>
                      <div className="space-y-1.5">
                        {audioClips.map((ac) => {
                          const selected = activeAudio?.id === ac.id;
                          return (
                            <div
                              key={ac.id}
                              onClick={() => onSelectAudioClip(ac.id)}
                              className={`p-2 rounded border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                selected
                                  ? 'bg-[#1D2A3F] border-[#3B82F6]'
                                  : 'bg-[#1B1F27] border-white/[0.06] hover:border-white/20'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-white truncate">
                                  {ac.track} · {ac.name}
                                </p>
                                <p className="font-mono text-[10px] text-[#9CA3AF] tabular-nums">
                                  Vol {ac.volume}% · Pan {ac.pan === 0 ? 'C' : ac.pan}
                                </p>
                              </div>

                              <div
                                className="flex items-center gap-1 shrink-0"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAudioClip(ac.id, (c) => ({ ...c, muted: !c.muted }))
                                  }
                                  aria-label={`Mute ${ac.name}`}
                                  className={`w-6 h-6 rounded text-[10px] font-bold cursor-pointer ${
                                    ac.muted
                                      ? 'bg-[#DC2626] text-white'
                                      : 'bg-[#111419] text-[#9CA3AF] hover:text-white'
                                  }`}
                                >
                                  M
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAudioClip(ac.id, (c) => ({ ...c, solo: !c.solo }))
                                  }
                                  aria-label={`Solo ${ac.name}`}
                                  className={`w-6 h-6 rounded text-[10px] font-bold cursor-pointer ${
                                    ac.solo
                                      ? 'bg-[#D97706] text-white'
                                      : 'bg-[#111419] text-[#9CA3AF] hover:text-white'
                                  }`}
                                >
                                  S
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Selected Channel Strip Controls */}
                    {activeAudio && (
                      <div className="pt-3 border-t border-white/[0.08] space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white truncate">
                            Channel Strip: {activeAudio.name}
                          </span>
                          {activeAudio.muted && (
                            <VolumeX className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                          )}
                        </div>

                        <SliderRow
                          label="Channel Gain"
                          value={activeAudio.volume}
                          min={0}
                          max={150}
                          unit="%"
                          onChange={(v) =>
                            onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, volume: v }))
                          }
                        />
                        <SliderRow
                          label="Stereo Pan (L / R)"
                          value={activeAudio.pan}
                          min={-100}
                          max={100}
                          onChange={(v) =>
                            onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, pan: v }))
                          }
                        />
                        <SliderRow
                          label="Fade In"
                          value={activeAudio.fadeIn}
                          min={0}
                          max={3}
                          step={0.1}
                          unit="s"
                          onChange={(v) =>
                            onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, fadeIn: v }))
                          }
                        />
                        <SliderRow
                          label="Fade Out"
                          value={activeAudio.fadeOut}
                          min={0}
                          max={3}
                          step={0.1}
                          unit="s"
                          onChange={(v) =>
                            onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, fadeOut: v }))
                          }
                        />

                        <div className="pt-2 border-t border-white/[0.08] space-y-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                            3-Band Parametric EQ
                          </p>
                          <SliderRow
                            label="Low (140 Hz)"
                            value={activeAudio.eqBass}
                            min={-12}
                            max={12}
                            unit=" dB"
                            onChange={(v) =>
                              onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, eqBass: v }))
                            }
                          />
                          <SliderRow
                            label="Mid (1.0 kHz)"
                            value={activeAudio.eqMid}
                            min={-12}
                            max={12}
                            unit=" dB"
                            onChange={(v) =>
                              onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, eqMid: v }))
                            }
                          />
                          <SliderRow
                            label="High (5.2 kHz)"
                            value={activeAudio.eqTreble}
                            min={-12}
                            max={12}
                            unit=" dB"
                            onChange={(v) =>
                              onUpdateAudioClip(activeAudio.id, (c) => ({ ...c, eqTreble: v }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
