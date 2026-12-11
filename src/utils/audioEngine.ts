import { AudioClip, MediaAsset, SynthPreset } from '../types/editor';

interface ActiveAudioNodeChain {
  clipId: string;
  gainNode: GainNode;
  panNode: StereoPannerNode;
  bassNode: BiquadFilterNode;
  midNode: BiquadFilterNode;
  trebleNode: BiquadFilterNode;
  stop: () => void;
}

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private activeChains: Map<string, ActiveAudioNodeChain> = new Map();
  private decodedBuffers: Map<string, AudioBuffer> = new Map();
  private masterVolume = 1.0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMasterVolume(pct: number) {
    this.masterVolume = Math.max(0, Math.min(1.5, pct / 100));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.03);
    }
  }

  public async preloadAudioAsset(asset: MediaAsset): Promise<void> {
    if (!asset.src || this.decodedBuffers.has(asset.id)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const res = await fetch(asset.src);
      const arr = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      this.decodedBuffers.set(asset.id, decoded);
    } catch {
      // Ignore unsupported audio file decode
    }
  }

  private createSynthSource(
    ctx: AudioContext,
    preset: SynthPreset,
    destination: AudioNode,
  ): () => void {
    const stops: Array<() => void> = [];

    if (preset === 'ambient-pad') {
      const freqs = [130.81, 196.0, 246.94, 293.66]; // Cmaj9 atmospheric voicing
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;
      filter.connect(destination);

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        g.gain.value = 0.055;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        stops.push(() => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // already stopped
          }
        });
      });
    } else if (preset === 'warm-pulse') {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const pulseGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.value = 110;
      sub.type = 'sine';
      sub.frequency.value = 55;

      filter.type = 'lowpass';
      filter.frequency.value = 340;

      lfo.frequency.value = 2.0;
      lfoGain.gain.value = 0.06;
      pulseGain.gain.value = 0.09;

      lfo.connect(lfoGain);
      lfoGain.connect(pulseGain.gain);
      osc.connect(filter);
      sub.connect(filter);
      filter.connect(pulseGain);
      pulseGain.connect(destination);

      osc.start();
      sub.start();
      lfo.start();
      stops.push(() => {
        [osc, sub, lfo].forEach((node) => {
          try {
            node.stop();
            node.disconnect();
          } catch {
            // ignore
          }
        });
      });
    } else {
      // vinyl-rain gentle filtered pink/brown noise bed
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = output[i];
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.5;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.18;

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(destination);
      whiteNoise.start();
      stops.push(() => {
        try {
          whiteNoise.stop();
          whiteNoise.disconnect();
        } catch {
          // ignore
        }
      });
    }

    return () => {
      stops.forEach((fn) => fn());
    };
  }

  private computeClipGain(clip: AudioClip, localTime: number, anySolo: boolean): number {
    if (clip.muted) return 0;
    if (anySolo && !clip.solo) return 0;

    let env = 1;
    if (clip.fadeIn > 0 && localTime < clip.fadeIn) {
      env *= Math.max(0, localTime / clip.fadeIn);
    }
    const timeRemaining = clip.duration - localTime;
    if (clip.fadeOut > 0 && timeRemaining < clip.fadeOut) {
      env *= Math.max(0, timeRemaining / clip.fadeOut);
    }
    return (clip.volume / 100) * env;
  }

  public syncPlayback(
    isPlaying: boolean,
    currentTime: number,
    audioClips: AudioClip[],
    assets: MediaAsset[],
  ) {
    if (!isPlaying) {
      this.stopAll();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const anySolo = audioClips.some((c) => c.solo);

    // Stop clips no longer under playhead
    this.activeChains.forEach((chain, clipId) => {
      const clip = audioClips.find((c) => c.id === clipId);
      const active =
        clip && currentTime >= clip.startTime && currentTime < clip.startTime + clip.duration;
      if (!active) {
        chain.stop();
        this.activeChains.delete(clipId);
      }
    });

    // Start or update active clips
    audioClips.forEach((clip) => {
      if (currentTime < clip.startTime || currentTime >= clip.startTime + clip.duration) {
        return;
      }
      const localTime = currentTime - clip.startTime;
      const targetGain = this.computeClipGain(clip, localTime, anySolo);

      const existing = this.activeChains.get(clip.id);
      if (existing) {
        existing.gainNode.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.04);
        existing.panNode.pan.setTargetAtTime(clip.pan / 100, ctx.currentTime, 0.04);
        existing.bassNode.gain.setTargetAtTime(clip.eqBass, ctx.currentTime, 0.04);
        existing.midNode.gain.setTargetAtTime(clip.eqMid, ctx.currentTime, 0.04);
        existing.trebleNode.gain.setTargetAtTime(clip.eqTreble, ctx.currentTime, 0.04);
        return;
      }

      const asset = assets.find((a) => a.id === clip.assetId);
      if (!asset) return;

      const bassNode = ctx.createBiquadFilter();
      bassNode.type = 'lowshelf';
      bassNode.frequency.value = 140;
      bassNode.gain.value = clip.eqBass;

      const midNode = ctx.createBiquadFilter();
      midNode.type = 'peaking';
      midNode.frequency.value = 1000;
      midNode.Q.value = 1.0;
      midNode.gain.value = clip.eqMid;

      const trebleNode = ctx.createBiquadFilter();
      trebleNode.type = 'highshelf';
      trebleNode.frequency.value = 5200;
      trebleNode.gain.value = clip.eqTreble;

      const panNode = ctx.createStereoPanner();
      panNode.pan.value = clip.pan / 100;

      const gainNode = ctx.createGain();
      gainNode.gain.value = targetGain;

      bassNode.connect(midNode);
      midNode.connect(trebleNode);
      trebleNode.connect(panNode);
      panNode.connect(gainNode);
      gainNode.connect(this.masterGain!);

      let stopSource = () => {};

      const decoded = this.decodedBuffers.get(asset.id);
      if (decoded) {
        const srcNode = ctx.createBufferSource();
        srcNode.buffer = decoded;
        srcNode.loop = true;
        srcNode.connect(bassNode);
        const offset = (clip.trimStart + localTime) % Math.max(0.1, decoded.duration);
        srcNode.start(0, offset);
        stopSource = () => {
          try {
            srcNode.stop();
            srcNode.disconnect();
          } catch {
            // ignore
          }
        };
      } else if (asset.synthPreset) {
        stopSource = this.createSynthSource(ctx, asset.synthPreset, bassNode);
      }

      this.activeChains.set(clip.id, {
        clipId: clip.id,
        gainNode,
        panNode,
        bassNode,
        midNode,
        trebleNode,
        stop: () => {
          stopSource();
          [bassNode, midNode, trebleNode, panNode, gainNode].forEach((n) => {
            try {
              n.disconnect();
            } catch {
              // ignore
            }
          });
        },
      });
    });
  }

  public stopAll() {
    this.activeChains.forEach((chain) => chain.stop());
    this.activeChains.clear();
  }

  public getLivePeakLevel(): number {
    if (!this.analyser || this.activeChains.size === 0) return 0;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(data);
    let maxDev = 0;
    for (let i = 0; i < data.length; i++) {
      const dev = Math.abs(data[i] - 128) / 128;
      if (dev > maxDev) maxDev = dev;
    }
    return Math.min(1, maxDev * 2.4);
  }
}

export const audioEngine = new StudioAudioEngine();
