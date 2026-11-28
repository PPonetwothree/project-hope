import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

export type Ambience = 'village' | 'library' | 'garden' | 'fire' | 'ocean';
export type Soundscape = 'rain' | 'ocean' | 'forest';
export type Sfx = 'blip' | 'collect' | 'complete' | 'save' | 'open';

/** What each sound is, in words — shown as a caption so nothing depends on hearing it. */
export const AMBIENCE_CAPTIONS: Record<Ambience | Soundscape, string> = {
  village: 'Birdsong and a light breeze',
  library: 'A quiet room',
  garden: 'Leaves rustling, birds calling',
  fire: 'A campfire crackling softly',
  ocean: 'Slow waves on the shore',
  rain: 'Steady, gentle rain',
  forest: 'Wind in the trees, distant birds',
};
const SFX_CAPTIONS: Partial<Record<Sfx, string>> = {
  collect: 'A soft chime',
  complete: 'A rising chime',
  save: 'A low, warm tone',
};

type Stop = () => void;

/**
 * All sound is synthesised in the browser — there are no audio files to download.
 * Sound never starts by itself: it is off by default, and only begins after the player turns it on
 * and has touched the page. Nothing essential is ever communicated by sound alone.
 */
class AudioSystem {
  private ctx: AudioContext | null = null;
  private music!: GainNode;
  private amb!: GainNode;
  private fx!: GainNode;
  private noiseBuffer: AudioBuffer | null = null;
  private ambience: Ambience | Soundscape | null = null;
  private stopAmbience: Stop | null = null;
  private stopMusic: Stop | null = null;
  private captionTimer: ReturnType<typeof setTimeout> | null = null;

  /** Call from a user gesture. Creates the audio engine only if sound is switched on. */
  unlock(): void {
    const s = useSettingsStore.getState();
    if (s.muted) return;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        this.ctx = new Ctor();
      } catch {
        return;
      }
      this.music = this.ctx.createGain();
      this.amb = this.ctx.createGain();
      this.fx = this.ctx.createGain();
      [this.music, this.amb, this.fx].forEach((g) => g.connect(this.ctx!.destination));
    }
    void this.ctx.resume();
    this.sync();
  }

  /** Applies the current volume settings. Call whenever settings change. */
  sync(): void {
    const s = useSettingsStore.getState();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.music.gain.setTargetAtTime(s.muted ? 0 : s.musicVolume * 0.5, t, 0.2);
    this.amb.gain.setTargetAtTime(s.muted ? 0 : s.ambienceVolume, t, 0.2);
    this.fx.gain.setTargetAtTime(s.muted ? 0 : s.sfxVolume, t, 0.05);
    if (s.muted) {
      this.stopAmbience?.();
      this.stopAmbience = null;
      this.stopMusic?.();
      this.stopMusic = null;
    } else {
      if (this.ambience && !this.stopAmbience) this.stopAmbience = this.buildAmbience(this.ambience);
      if (!this.stopMusic) this.stopMusic = this.buildMusic();
    }
  }

  private caption(text: string): void {
    if (!useSettingsStore.getState().captions) return;
    useUiStore.getState().setCaption(`[${text}]`);
    if (this.captionTimer) clearTimeout(this.captionTimer);
    this.captionTimer = setTimeout(() => useUiStore.getState().setCaption(null), 4500);
  }

  setAmbience(kind: Ambience | Soundscape | null): void {
    if (kind === this.ambience) return;
    this.ambience = kind;
    this.stopAmbience?.();
    this.stopAmbience = null;
    if (!kind) return;
    const audible = this.ctx && !useSettingsStore.getState().muted;
    if (audible) {
      this.stopAmbience = this.buildAmbience(kind);
      this.caption(AMBIENCE_CAPTIONS[kind]);
    }
  }

  currentAmbience(): Ambience | Soundscape | null {
    return this.ambience;
  }

  sfx(name: Sfx): void {
    const s = useSettingsStore.getState();
    if (!this.ctx || s.muted || s.sfxVolume === 0) return;
    const notes: Record<Sfx, number[]> = {
      blip: [660],
      open: [520, 660],
      collect: [660, 880],
      complete: [523, 659, 784],
      save: [330, 392],
    };
    notes[name].forEach((f, i) => this.tone(f, this.ctx!.currentTime + i * 0.11, 0.28, 0.12, this.fx, 'sine'));
    const cap = SFX_CAPTIONS[name];
    if (cap) this.caption(cap);
  }

  /* ---------- building blocks ---------- */

  private tone(freq: number, at: number, dur: number, vol: number, out: AudioNode, type: OscillatorType): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(0.08, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g).connect(out);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  private noise(filter: BiquadFilterType, freq: number, vol: number, swell = 0): Stop {
    const ctx = this.ctx!;
    if (!this.noiseBuffer) {
      this.noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.amb);
    src.start();
    let lfo: OscillatorNode | null = null;
    if (swell > 0) {
      lfo = ctx.createOscillator();
      lfo.frequency.value = swell;
      const depth = ctx.createGain();
      depth.gain.value = vol * 0.7;
      lfo.connect(depth).connect(g.gain);
      lfo.start();
    }
    return () => {
      try {
        src.stop();
        lfo?.stop();
      } catch {
        /* already stopped */
      }
      g.disconnect();
    };
  }

  private every(minMs: number, maxMs: number, fn: () => void): Stop {
    let alive = true;
    let id: ReturnType<typeof setTimeout>;
    const loop = () => {
      if (!alive) return;
      if (this.ctx && this.ctx.state === 'running' && !document.hidden) fn();
      id = setTimeout(loop, minMs + Math.random() * (maxMs - minMs));
    };
    id = setTimeout(loop, minMs * Math.random());
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }

  private birds(minMs: number, maxMs: number): Stop {
    return this.every(minMs, maxMs, () => {
      const ctx = this.ctx!;
      const base = 1800 + Math.random() * 1400;
      const count = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const at = ctx.currentTime + i * 0.13;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.setValueAtTime(base, at);
        osc.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.2), at + 0.09);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.035, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
        osc.connect(g).connect(this.amb);
        osc.start(at);
        osc.stop(at + 0.14);
      }
    });
  }

  private buildAmbience(kind: Ambience | Soundscape): Stop {
    const stops: Stop[] = [];
    switch (kind) {
      case 'village':
        stops.push(this.noise('bandpass', 500, 0.03, 0.07), this.birds(2500, 7000));
        break;
      case 'library':
        stops.push(this.noise('lowpass', 180, 0.05));
        break;
      case 'garden':
      case 'forest':
        stops.push(this.noise('bandpass', 700, 0.06, 0.09), this.birds(1500, 5000));
        break;
      case 'fire':
        stops.push(this.noise('lowpass', 700, 0.07, 0.3));
        stops.push(this.every(120, 700, () => this.tone(900 + Math.random() * 2200, this.ctx!.currentTime, 0.04, 0.03, this.amb, 'square')));
        break;
      case 'ocean':
        stops.push(this.noise('lowpass', 500, 0.16, 0.11), this.noise('highpass', 3000, 0.012, 0.11));
        break;
      case 'rain':
        stops.push(this.noise('highpass', 1400, 0.07), this.noise('lowpass', 900, 0.05));
        break;
    }
    return () => stops.forEach((s) => s());
  }

  /** A very sparse, slow pentatonic melody over a soft drone. */
  private buildMusic(): Stop {
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    let last = 3;
    return this.every(1800, 4200, () => {
      const ctx = this.ctx!;
      last = Math.max(0, Math.min(scale.length - 1, last + Math.floor(Math.random() * 5) - 2));
      this.tone(scale[last], ctx.currentTime, 3.2, 0.09, this.music, 'triangle');
      if (Math.random() < 0.35) this.tone(scale[last] / 2, ctx.currentTime, 5, 0.06, this.music, 'sine');
    });
  }
}

export const audio = new AudioSystem();
