import { Howl, Howler } from 'howler';

type SoundName =
  | 'shoot'
  | 'plant'
  | 'sun'
  | 'groan'
  | 'chomp'
  | 'explosion'
  | 'mower'
  | 'win'
  | 'lose'
  | 'click'
  | 'error'
  | 'wave';

const SAMPLE_RATE = 22050;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function encodeWav(samples: Float32Array): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeString = (offset: number, value: string): void => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function synth(duration: number, build: (t: number, rng: () => number) => number): string {
  const count = Math.floor(duration * SAMPLE_RATE);
  const samples = new Float32Array(count);
  const rng = mulberry32(1337);
  let lp = 0;
  for (let i = 0; i < count; i += 1) {
    const t = i / SAMPLE_RATE;
    const raw = build(t, rng);
    lp = lp * 0.55 + raw * 0.45;
    const fadeIn = Math.min(1, t / 0.006);
    const fadeOut = Math.min(1, (duration - t) / 0.03);
    samples[i] = lp * fadeIn * Math.max(0, fadeOut) * 0.7;
  }
  return encodeWav(samples);
}

function seq(
  t: number,
  notes: Array<[start: number, freq: number, len: number]>,
): number {
  let value = 0;
  for (const [start, freq, len] of notes) {
    if (t >= start && t < start + len) {
      const local = t - start;
      const env = Math.sin((Math.PI * local) / len) ** 0.7;
      value += Math.sin(2 * Math.PI * freq * local) * env;
    }
  }
  return value;
}

const model_tau = Math.PI * 2;

function buildSources(): Record<SoundName, string> {
  return {
    shoot: synth(0.12, (t) => {
      const freq = 720 - 2600 * t;
      return Math.sin(model_tau * freq * t) * Math.exp(-t / 0.04) * 0.5;
    }),
    plant: synth(0.24, (t) => {
      const thud = Math.sin(model_tau * (160 - 200 * t) * t) * Math.exp(-t / 0.06);
      const chime = Math.sin(model_tau * 660 * t) * Math.exp(-t / 0.09) * 0.35;
      return thud * 0.6 + chime;
    }),
    sun: synth(0.44, (t) =>
      seq(t, [
        [0, 740, 0.13],
        [0.1, 990, 0.14],
        [0.2, 1318, 0.2],
      ]) * 0.5,
    ),
    groan: synth(0.9, (t, rng) => {
      const wobble = 84 + Math.sin(model_tau * 5.5 * t) * 16 + Math.sin(model_tau * 1.7 * t) * 8;
      const saw = Math.sin(model_tau * wobble * t) + Math.sin(model_tau * wobble * 2.02 * t) * 0.4;
      return saw * Math.exp(-t / 0.5) * 0.32 + (rng() - 0.5) * 0.03;
    }),
    chomp: synth(0.22, (t, rng) => {
      const crunch = Math.sin(model_tau * 90 * t) * Math.exp(-t / 0.05);
      return (rng() - 0.5) * 1.1 * Math.exp(-t / 0.08) + crunch * 0.4;
    }),
    explosion: synth(0.9, (t, rng) => {
      const boom = Math.sin(model_tau * (70 - 40 * t) * t) * Math.exp(-t / 0.25);
      return boom * 0.9 + (rng() - 0.5) * 1.4 * Math.exp(-t / 0.13);
    }),
    mower: synth(0.9, (t) => {
      const rev = 110 + 120 * Math.min(1, t * 4);
      const buzz = Math.sin(model_tau * rev * t) > 0 ? 1 : -1;
      return buzz * Math.exp(-t / 0.7) * 0.22 + Math.sin(model_tau * rev * 0.5 * t) * 0.25;
    }),
    win: synth(1.6, (t) =>
      seq(t, [
        [0, 523, 0.16],
        [0.15, 659, 0.16],
        [0.3, 784, 0.18],
        [0.46, 1046, 0.42],
        [0.9, 784, 0.18],
        [1.05, 1046, 0.4],
      ]) * 0.55,
    ),
    lose: synth(1.5, (t) =>
      seq(t, [
        [0, 392, 0.28],
        [0.22, 330, 0.28],
        [0.44, 262, 0.3],
        [0.7, 196, 0.65],
      ]) * 0.5,
    ),
    click: synth(0.07, (t) => Math.sin(model_tau * 1400 * t) * Math.exp(-t / 0.02) * 0.4),
    error: synth(0.2, (t) => Math.sin(model_tau * 180 * t) * Math.exp(-t / 0.09) * 0.5),
    wave: synth(1.2, (t, rng) => {
      const horn = Math.sin(model_tau * (110 + Math.sin(model_tau * 3 * t) * 6) * t) * 0.4;
      const drone = Math.sin(model_tau * 55 * t) * 0.35;
      return (horn + drone) * Math.min(1, t * 3) * Math.exp(-t / 0.9) + (rng() - 0.5) * 0.02;
    }),
  };
}

export class AudioMan {
  private sounds = new Map<SoundName, Howl>();
  private started = false;
  private muted = false;
  private volume = 0.55;

  constructor() {
    try {
      this.muted = localStorage.getItem('bs-muted') === '1';
    } catch {
      this.muted = false;
    }
    Howler.mute(this.muted);
  }

  unlock(): void {
    if (this.started) return;
    this.started = true;
    Howler.volume(this.volume);
    const sources = buildSources();
    for (const [name, src] of Object.entries(sources) as Array<[SoundName, string]>) {
      this.sounds.set(name, new Howl({ src: [src], format: ['wav'], volume: 0.9 }));
    }
    if (Howler.ctx && Howler.ctx.state === 'suspended') void Howler.ctx.resume();
  }

  play(name: SoundName, volume = 1): void {
    if (this.muted) return;
    this.unlock();
    const sound = this.sounds.get(name);
    if (!sound) return;
    try {
      sound.volume(volume);
      sound.play();
    } catch {
      /* audio is decorative; a failed decode must not break play */
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    try {
      localStorage.setItem('bs-muted', muted ? '1' : '0');
    } catch {
      /* private mode without storage still plays sound */
    }
  }

  toggle(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) this.play('click');
    return this.muted;
  }
}

export const audio = new AudioMan();
