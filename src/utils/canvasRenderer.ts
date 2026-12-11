import {
  AspectRatio,
  ClipAdjustments,
  FilterPresetId,
  MediaAsset,
  TimelineClip,
} from '../types/editor';

export function getCanvasDimensions(ratio: AspectRatio): { width: number; height: number } {
  switch (ratio) {
    case '9:16':
      return { width: 720, height: 1280 };
    case '1:1':
      return { width: 960, height: 960 };
    case '4:5':
      return { width: 864, height: 1080 };
    case '16:9':
    default:
      return { width: 1280, height: 720 };
  }
}

export const FILTER_PRESETS: Array<{
  id: FilterPresetId;
  label: string;
  cssFilter: string;
  tintColor?: string;
  tintAlpha?: number;
}> = [
  { id: 'none', label: 'Original', cssFilter: 'none' },
  {
    id: 'kodak-warm',
    label: 'Kodak Warm',
    cssFilter: 'contrast(1.08) saturate(1.18) sepia(0.18)',
    tintColor: 'rgba(255, 175, 85, 1)',
    tintAlpha: 0.12,
  },
  {
    id: 'noir-bw',
    label: 'Noir B&W',
    cssFilter: 'grayscale(1) contrast(1.28) brightness(0.96)',
  },
  {
    id: 'teal-amber',
    label: 'Teal & Amber',
    cssFilter: 'contrast(1.12) saturate(1.15) hue-rotate(-8deg)',
    tintColor: 'rgba(22, 118, 138, 1)',
    tintAlpha: 0.1,
  },
  {
    id: 'fuji-crisp',
    label: 'Fuji Crisp',
    cssFilter: 'contrast(1.06) saturate(1.22) brightness(1.04)',
    tintColor: 'rgba(92, 180, 145, 1)',
    tintAlpha: 0.06,
  },
  {
    id: 'muted-matte',
    label: 'Muted Matte',
    cssFilter: 'contrast(0.88) saturate(0.78) brightness(1.06)',
    tintColor: 'rgba(180, 175, 165, 1)',
    tintAlpha: 0.09,
  },
  {
    id: 'vintage-sepia',
    label: 'Vintage Film',
    cssFilter: 'sepia(0.55) contrast(1.05) brightness(0.98)',
    tintColor: 'rgba(195, 140, 82, 1)',
    tintAlpha: 0.1,
  },
  {
    id: 'vibrant-pop',
    label: 'Vibrant Pop',
    cssFilter: 'saturate(1.42) contrast(1.12) brightness(1.03)',
  },
];

// Cached media elements for smooth 60fps canvas rendering
const imageCache = new Map<string, HTMLImageElement>();
const videoCache = new Map<string, HTMLVideoElement>();
let offscreenLayer: HTMLCanvasElement | null = null;
let offscreenMask: HTMLCanvasElement | null = null;
let grainPatternCanvas: HTMLCanvasElement | null = null;

function getOffscreenLayer(w: number, h: number): HTMLCanvasElement {
  if (!offscreenLayer) {
    offscreenLayer = document.createElement('canvas');
  }
  if (offscreenLayer.width !== w || offscreenLayer.height !== h) {
    offscreenLayer.width = w;
    offscreenLayer.height = h;
  }
  return offscreenLayer;
}

function getOffscreenMask(w: number, h: number): HTMLCanvasElement {
  if (!offscreenMask) {
    offscreenMask = document.createElement('canvas');
  }
  if (offscreenMask.width !== w || offscreenMask.height !== h) {
    offscreenMask.width = w;
    offscreenMask.height = h;
  }
  return offscreenMask;
}

function getGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (!grainPatternCanvas) {
    grainPatternCanvas = document.createElement('canvas');
    grainPatternCanvas.width = 160;
    grainPatternCanvas.height = 160;
    const gctx = grainPatternCanvas.getContext('2d');
    if (gctx) {
      const imgData = gctx.createImageData(160, 160);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 28;
      }
      gctx.putImageData(imgData, 0, 0);
    }
  }
  return ctx.createPattern(grainPatternCanvas, 'repeat');
}

export function getOrLoadImage(src: string, onLoadCallback?: () => void): HTMLImageElement {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (onLoadCallback) onLoadCallback();
  };
  img.src = src;
  imageCache.set(src, img);
  return img;
}

export function getOrLoadVideo(src: string, onReady?: () => void): HTMLVideoElement {
  const cached = videoCache.get(src);
  if (cached) return cached;
  const vid = document.createElement('video');
  vid.crossOrigin = 'anonymous';
  vid.muted = true;
  vid.playsInline = true;
  vid.preload = 'auto';
  vid.onloadeddata = () => {
    if (onReady) onReady();
  };
  vid.src = src;
  videoCache.set(src, vid);
  return vid;
}

function buildCssFilterString(adj: ClipAdjustments): string {
  const b = 1 + adj.brightness / 100;
  const c = 1 + adj.contrast / 100;
  const s = 1 + adj.saturation / 100;
  const base = `brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)}) saturate(${s.toFixed(2)})`;
  const blurStr = adj.blur > 0 ? ` blur(${adj.blur.toFixed(1)}px)` : '';

  const preset = FILTER_PRESETS.find((f) => f.id === adj.filterPreset);
  const presetFilter =
    preset && preset.id !== 'none' && adj.filterIntensity > 0 ? ` ${preset.cssFilter}` : '';

  return `${base}${blurStr}${presetFilter}`;
}

function drawMaskedLayer(
  sourceCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  adj: ClipAdjustments,
) {
  if (adj.maskShape === 'none') return;

  const maskCanvas = getOffscreenMask(w, h);
  const mctx = maskCanvas.getContext('2d');
  const sctx = sourceCanvas.getContext('2d');
  if (!mctx || !sctx) return;

  mctx.clearRect(0, 0, w, h);
  mctx.save();

  const cx = (adj.maskCenterX / 100) * w;
  const cy = (adj.maskCenterY / 100) * h;
  const scaleFactor = adj.maskScale / 100;
  const featherPx = adj.maskFeather * 1.4;

  if (featherPx > 0) {
    mctx.filter = `blur(${featherPx}px)`;
  }
  mctx.fillStyle = '#FFFFFF';

  if (adj.maskShape === 'circle') {
    const r = (Math.min(w, h) * 0.5) * scaleFactor;
    mctx.beginPath();
    mctx.arc(cx, cy, r, 0, Math.PI * 2);
    mctx.fill();
  } else if (adj.maskShape === 'rectangle') {
    const rw = w * scaleFactor;
    const rh = h * scaleFactor;
    mctx.fillRect(cx - rw / 2, cy - rh / 2, rw, rh);
  } else if (adj.maskShape === 'rounded') {
    const rw = w * scaleFactor;
    const rh = h * scaleFactor;
    const rad = Math.min(rw, rh) * 0.18;
    mctx.beginPath();
    mctx.roundRect(cx - rw / 2, cy - rh / 2, rw, rh, rad);
    mctx.fill();
  } else if (adj.maskShape === 'linear-split') {
    const splitW = w * scaleFactor;
    mctx.fillRect(0, 0, splitW, h);
  } else if (adj.maskShape === 'letterbox') {
    const barHeight = ((100 - adj.maskScale) / 200) * h;
    mctx.fillRect(0, barHeight, w, h - barHeight * 2);
  }
  mctx.restore();

  sctx.save();
  sctx.globalCompositeOperation = adj.maskInvert ? 'destination-out' : 'destination-in';
  sctx.drawImage(maskCanvas, 0, 0);
  sctx.restore();
}

function renderSingleClipToCanvas(
  targetCtx: CanvasRenderingContext2D,
  w: number,
  h: number,
  clip: TimelineClip,
  asset: MediaAsset,
  localTime: number,
  isPlaying: boolean,
  onMediaReady?: () => void,
) {
  const layer = getOffscreenLayer(w, h);
  const lctx = layer.getContext('2d');
  if (!lctx) return;

  lctx.clearRect(0, 0, w, h);

  let drawable: HTMLImageElement | HTMLVideoElement | null = null;
  let naturalW = 1280;
  let naturalH = 720;

  if (asset.kind === 'image') {
    const img = getOrLoadImage(asset.src, onMediaReady);
    if (img.complete && img.naturalWidth > 0) {
      drawable = img;
      naturalW = img.naturalWidth;
      naturalH = img.naturalHeight;
    }
  } else if (asset.kind === 'video') {
    const vid = getOrLoadVideo(asset.src, onMediaReady);
    const targetVidTime = Math.max(0, clip.trimStart + localTime * clip.speed);
    if (vid.readyState >= 2) {
      if (isPlaying) {
        if (vid.paused) {
          vid.playbackRate = clip.speed;
          vid.play().catch(() => {});
        }
        if (Math.abs(vid.currentTime - targetVidTime) > 0.35) {
          vid.currentTime = targetVidTime;
        }
      } else {
        if (!vid.paused) vid.pause();
        if (Math.abs(vid.currentTime - targetVidTime) > 0.04) {
          vid.currentTime = targetVidTime;
        }
      }
      drawable = vid;
      naturalW = vid.videoWidth || 1280;
      naturalH = vid.videoHeight || 720;
    }
  }

  if (!drawable) {
    lctx.fillStyle = '#181C24';
    lctx.fillRect(0, 0, w, h);
    targetCtx.drawImage(layer, 0, 0);
    return;
  }

  const adj = clip.adjustments;
  const coverScale = Math.max(w / naturalW, h / naturalH);
  const progress = Math.min(1, Math.max(0, localTime / Math.max(0.1, clip.duration)));
  const kenBurnsBoost =
    asset.kind === 'image' && adj.kenBurnsMotion ? 1 + progress * 0.07 : 1;

  const drawW = naturalW * coverScale;
  const drawH = naturalH * coverScale;

  lctx.save();
  lctx.filter = buildCssFilterString(adj);

  const tx = w / 2 + (adj.posX / 100) * (w * 0.5);
  const ty = h / 2 + (adj.posY / 100) * (h * 0.5);
  lctx.translate(tx, ty);
  lctx.rotate((adj.rotation * Math.PI) / 180);
  lctx.scale(
    adj.scale * kenBurnsBoost * (adj.flipH ? -1 : 1),
    adj.scale * kenBurnsBoost * (adj.flipV ? -1 : 1),
  );

  // Chromatic aberration subtle split
  if (adj.chromaticShift > 0) {
    const offset = (adj.chromaticShift / 100) * 14;
    lctx.globalAlpha = 0.45;
    lctx.drawImage(drawable, -drawW / 2 - offset, -drawH / 2, drawW, drawH);
    lctx.drawImage(drawable, -drawW / 2 + offset, -drawH / 2, drawW, drawH);
    lctx.globalAlpha = 1;
  }

  lctx.drawImage(drawable, -drawW / 2, -drawH / 2, drawW, drawH);
  lctx.restore();

  // Soft Glow / Halation
  if (adj.glow > 0) {
    lctx.save();
    lctx.globalCompositeOperation = 'screen';
    lctx.globalAlpha = (adj.glow / 100) * 0.45;
    lctx.filter = 'blur(18px) brightness(1.3)';
    lctx.drawImage(layer, 0, 0);
    lctx.restore();
  }

  // Temperature warm/cool wash
  if (adj.temperature !== 0) {
    lctx.save();
    lctx.globalCompositeOperation = 'soft-light';
    lctx.fillStyle =
      adj.temperature > 0
        ? `rgba(255, 160, 60, ${Math.abs(adj.temperature) / 180})`
        : `rgba(60, 145, 255, ${Math.abs(adj.temperature) / 180})`;
    lctx.fillRect(0, 0, w, h);
    lctx.restore();
  }

  // Filter Preset Tint
  const preset = FILTER_PRESETS.find((f) => f.id === adj.filterPreset);
  if (preset?.tintColor && preset.tintAlpha && adj.filterIntensity > 0) {
    lctx.save();
    lctx.globalCompositeOperation = 'color';
    lctx.globalAlpha = preset.tintAlpha * (adj.filterIntensity / 100);
    lctx.fillStyle = preset.tintColor;
    lctx.fillRect(0, 0, w, h);
    lctx.restore();
  }

  // Film Grain
  if (adj.grain > 0) {
    const pattern = getGrainPattern(lctx);
    if (pattern) {
      lctx.save();
      lctx.globalAlpha = (adj.grain / 100) * 0.65;
      lctx.fillStyle = pattern;
      lctx.fillRect(0, 0, w, h);
      lctx.restore();
    }
  }

  // Vignette
  if (adj.vignette > 0) {
    lctx.save();
    const grad = lctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.25,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.72,
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${(adj.vignette / 100) * 0.82})`);
    lctx.fillStyle = grad;
    lctx.fillRect(0, 0, w, h);
    lctx.restore();
  }

  // Apply Geometric / Feathered Mask
  drawMaskedLayer(layer, w, h, adj);

  // Text Title Overlay
  if (adj.textOverlay.trim()) {
    lctx.save();
    lctx.font = `600 ${adj.textSize}px "Plus Jakarta Sans", sans-serif`;
    lctx.textAlign = 'center';
    lctx.textBaseline = 'middle';
    lctx.shadowColor = 'rgba(0,0,0,0.65)';
    lctx.shadowBlur = 14;
    lctx.fillStyle = adj.textColor || '#FFFFFF';
    lctx.fillText(adj.textOverlay, w / 2, h * 0.82);
    lctx.restore();
  }

  targetCtx.save();
  targetCtx.globalAlpha = adj.opacity / 100;
  targetCtx.drawImage(layer, 0, 0);
  targetCtx.restore();
}

export function renderTimelineFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  clips: TimelineClip[],
  assets: MediaAsset[],
  currentTime: number,
  isPlaying: boolean,
  onMediaReady?: () => void,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#090B0E';
  ctx.fillRect(0, 0, width, height);

  // Pause inactive videos
  if (!isPlaying) {
    videoCache.forEach((vid) => {
      if (!vid.paused) vid.pause();
    });
  }

  const tracks: Array<'V1' | 'V2'> = ['V1', 'V2'];

  tracks.forEach((trackName) => {
    const trackClips = clips
      .filter((c) => c.track === trackName)
      .sort((a, b) => a.startTime - b.startTime);

    const activeIndex = trackClips.findIndex(
      (c) => currentTime >= c.startTime && currentTime < c.startTime + c.duration,
    );

    if (activeIndex === -1) return;

    const currentClip = trackClips[activeIndex];
    const currentAsset = assets.find((a) => a.id === currentClip.assetId);
    if (!currentAsset) return;

    const localTime = currentTime - currentClip.startTime;
    const trans = currentClip.transitionIn;
    const inTransitionWindow =
      trans.type !== 'none' && localTime < trans.duration && activeIndex > 0;

    if (!inTransitionWindow) {
      renderSingleClipToCanvas(
        ctx,
        width,
        height,
        currentClip,
        currentAsset,
        localTime,
        isPlaying,
        onMediaReady,
      );
      return;
    }

    const prevClip = trackClips[activeIndex - 1];
    const prevAsset = assets.find((a) => a.id === prevClip.assetId);
    const tProgress = Math.min(1, Math.max(0, localTime / trans.duration));

    // Temp buffer for incoming / outgoing transition compositing
    const bufA = document.createElement('canvas');
    bufA.width = width;
    bufA.height = height;
    const ctxA = bufA.getContext('2d');

    const bufB = document.createElement('canvas');
    bufB.width = width;
    bufB.height = height;
    const ctxB = bufB.getContext('2d');

    if (!ctxA || !ctxB || !prevAsset) {
      renderSingleClipToCanvas(
        ctx,
        width,
        height,
        currentClip,
        currentAsset,
        localTime,
        isPlaying,
        onMediaReady,
      );
      return;
    }

    renderSingleClipToCanvas(
      ctxA,
      width,
      height,
      prevClip,
      prevAsset,
      Math.max(0, prevClip.duration - 0.05),
      false,
      onMediaReady,
    );
    renderSingleClipToCanvas(
      ctxB,
      width,
      height,
      currentClip,
      currentAsset,
      localTime,
      isPlaying,
      onMediaReady,
    );

    ctx.save();
    if (trans.type === 'cross-dissolve') {
      ctx.globalAlpha = 1 - tProgress;
      ctx.drawImage(bufA, 0, 0);
      ctx.globalAlpha = tProgress;
      ctx.drawImage(bufB, 0, 0);
    } else if (trans.type === 'dip-black') {
      if (tProgress < 0.5) {
        ctx.globalAlpha = 1 - tProgress * 2;
        ctx.drawImage(bufA, 0, 0);
      } else {
        ctx.globalAlpha = (tProgress - 0.5) * 2;
        ctx.drawImage(bufB, 0, 0);
      }
    } else if (trans.type === 'slide-left') {
      const offset = width * tProgress;
      ctx.drawImage(bufA, -offset, 0);
      ctx.drawImage(bufB, width - offset, 0);
    } else if (trans.type === 'wipe-right') {
      ctx.drawImage(bufA, 0, 0);
      ctx.beginPath();
      ctx.rect(0, 0, width * tProgress, height);
      ctx.clip();
      ctx.drawImage(bufB, 0, 0);
    } else if (trans.type === 'zoom-push') {
      ctx.globalAlpha = 1 - tProgress;
      ctx.drawImage(bufA, 0, 0);
      const zScale = 1.25 - 0.25 * tProgress;
      ctx.globalAlpha = tProgress;
      ctx.translate(width / 2, height / 2);
      ctx.scale(zScale, zScale);
      ctx.drawImage(bufB, -width / 2, -height / 2);
    }
    ctx.restore();
  });
}
