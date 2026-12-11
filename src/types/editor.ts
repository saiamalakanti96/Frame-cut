export type MediaKind = 'image' | 'video' | 'audio';

export type SynthPreset = 'ambient-pad' | 'warm-pulse' | 'vinyl-rain';

export interface MediaAsset {
  id: string;
  name: string;
  kind: MediaKind;
  src: string;
  duration: number;
  synthPreset?: SynthPreset;
  isBuiltIn?: boolean;
}

export type FilterPresetId =
  | 'none'
  | 'kodak-warm'
  | 'noir-bw'
  | 'teal-amber'
  | 'fuji-crisp'
  | 'muted-matte'
  | 'vintage-sepia'
  | 'vibrant-pop';

export type MaskShape =
  | 'none'
  | 'circle'
  | 'rectangle'
  | 'rounded'
  | 'linear-split'
  | 'letterbox';

export type TransitionType =
  | 'none'
  | 'cross-dissolve'
  | 'dip-black'
  | 'slide-left'
  | 'wipe-right'
  | 'zoom-push';

export interface ClipAdjustments {
  // Basic color & transform
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  temperature: number; // -100 to 100
  scale: number; // 0.5 to 2.0
  rotation: number; // -180 to 180
  opacity: number; // 0 to 100
  posX: number; // -100 to 100 (%)
  posY: number; // -100 to 100 (%)
  flipH: boolean;
  flipV: boolean;
  textOverlay: string;
  textColor: string;
  textSize: number;

  // Filters
  filterPreset: FilterPresetId;
  filterIntensity: number; // 0 to 100

  // Effects
  grain: number; // 0 to 100
  vignette: number; // 0 to 100
  chromaticShift: number; // 0 to 100
  glow: number; // 0 to 100
  blur: number; // 0 to 20
  kenBurnsMotion: boolean;

  // Mask
  maskShape: MaskShape;
  maskScale: number; // 20 to 100
  maskFeather: number; // 0 to 50
  maskCenterX: number; // 0 to 100
  maskCenterY: number; // 0 to 100
  maskInvert: boolean;
}

export interface TimelineClip {
  id: string;
  assetId: string;
  name: string;
  kind: 'image' | 'video';
  track: 'V1' | 'V2';
  startTime: number;
  duration: number;
  trimStart: number;
  speed: number;
  volume: number; // 0 to 150
  transitionIn: {
    type: TransitionType;
    duration: number; // 0.2 to 2.0
  };
  adjustments: ClipAdjustments;
}

export interface AudioClip {
  id: string;
  assetId: string;
  name: string;
  track: 'A1' | 'A2';
  startTime: number;
  duration: number;
  trimStart: number;
  volume: number; // 0 to 150
  pan: number; // -100 to 100
  fadeIn: number; // 0 to 3.0
  fadeOut: number; // 0 to 3.0
  eqBass: number; // -12 to 12 dB
  eqMid: number; // -12 to 12 dB
  eqTreble: number; // -12 to 12 dB
  muted: boolean;
  solo: boolean;
}

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export type InspectorTab =
  | 'basic'
  | 'filters'
  | 'effects'
  | 'mask'
  | 'transitions'
  | 'audio';

export const DEFAULT_ADJUSTMENTS: ClipAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  temperature: 0,
  scale: 1,
  rotation: 0,
  opacity: 100,
  posX: 0,
  posY: 0,
  flipH: false,
  flipV: false,
  textOverlay: '',
  textColor: '#FFFFFF',
  textSize: 42,

  filterPreset: 'none',
  filterIntensity: 85,

  grain: 0,
  vignette: 0,
  chromaticShift: 0,
  glow: 0,
  blur: 0,
  kenBurnsMotion: true,

  maskShape: 'none',
  maskScale: 75,
  maskFeather: 8,
  maskCenterX: 50,
  maskCenterY: 50,
  maskInvert: false,
};
