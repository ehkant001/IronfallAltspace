/**
 * Synthesized WebAudio combat, overdrive, pickup, and breach alarm SFX for Ironfall Arena.
 * Safe in headless/Node environments (no-op when AudioContext is unavailable) and lazy-unlocked on user gesture.
 */

export type IronfallSfxId =
  | "plasma"
  | "chainsword"
  | "overdrive"
  | "drift"
  | "pickup"
  | "breach_alarm"
  | "hit"
  | "sanctuary_block";

interface AudioParamLike {
  value: number;
  setValueAtTime(val: number, startTime: number): void;
  exponentialRampToValueAtTime(val: number, endTime: number): void;
  linearRampToValueAtTime(val: number, endTime: number): void;
}

interface OscLike {
  type: OscillatorType;
  frequency: AudioParamLike;
  connect(dest: unknown): void;
  start(when?: number): void;
  stop(when?: number): void;
}

interface GainLike {
  gain: AudioParamLike;
  connect(dest: unknown): void;
}

interface FilterLike {
  type: BiquadFilterType;
  frequency: AudioParamLike;
  Q: AudioParamLike;
  connect(dest: unknown): void;
}

interface AudioContextLike {
  currentTime: number;
  state?: string;
  destination: unknown;
  resume?(): Promise<void> | void;
  createOscillator(): OscLike;
  createGain(): GainLike;
  createBiquadFilter?(): FilterLike;
}

export class IronfallAudioEngine {
  private ctx: AudioContextLike | null = null;
  private muted = false;
  private mixScale = 1.0;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): boolean {
    this.muted = Boolean(next);
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  setAudioMix(mix: "full" | "balanced" | "quiet"): void {
    this.mixScale = mix === "quiet" ? 0.0 : mix === "balanced" ? 0.55 : 1.0;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        void Promise.resolve(ctx.resume()).catch(() => undefined);
      }
    } catch {
      // Ignore autoplay lock errors until next gesture.
    }
  }

  private ensureContext(): AudioContextLike | null {
    if (this.ctx) return this.ctx;
    try {
      const g = globalThis as unknown as {
        AudioContext?: new () => AudioContextLike;
        webkitAudioContext?: new () => AudioContextLike;
      };
      const Ctor = g.AudioContext ?? g.webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      return this.ctx;
    } catch {
      return null;
    }
  }

  play(sfx: IronfallSfxId): boolean {
    if (this.muted || this.mixScale <= 0) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        void Promise.resolve(ctx.resume()).catch(() => undefined);
      }
      const now = ctx.currentTime || 0;
      const v = this.mixScale;
      if (sfx === "plasma") {
        this.tone(ctx, "sawtooth", 760, 145, 0.16, 0.12 * v, now);
        this.tone(ctx, "triangle", 1120, 260, 0.11, 0.06 * v, now);
      } else if (sfx === "chainsword") {
        this.tone(ctx, "sawtooth", 190, 92, 0.24, 0.14 * v, now);
        this.tone(ctx, "square", 380, 140, 0.18, 0.06 * v, now + 0.02);
      } else if (sfx === "overdrive") {
        this.tone(ctx, "sawtooth", 110, 440, 0.42, 0.12 * v, now);
        this.tone(ctx, "triangle", 220, 660, 0.45, 0.09 * v, now + 0.04);
        this.tone(ctx, "sine", 440, 880, 0.35, 0.08 * v, now + 0.12);
      } else if (sfx === "drift") {
        this.tone(ctx, "sine", 392, 523.25, 0.22, 0.09 * v, now);
        this.tone(ctx, "sine", 523.25, 659.25, 0.24, 0.09 * v, now + 0.09);
        this.tone(ctx, "sine", 783.99, 783.99, 0.32, 0.08 * v, now + 0.18);
      } else if (sfx === "pickup") {
        this.tone(ctx, "triangle", 587.33, 587.33, 0.10, 0.10 * v, now);
        this.tone(ctx, "triangle", 880, 880, 0.16, 0.10 * v, now + 0.07);
        this.tone(ctx, "sine", 1174.66, 1174.66, 0.22, 0.09 * v, now + 0.14);
      } else if (sfx === "breach_alarm") {
        this.tone(ctx, "sawtooth", 98, 73.42, 0.48, 0.13 * v, now);
        this.tone(ctx, "sawtooth", 92, 69.3, 0.52, 0.12 * v, now + 0.52);
      } else if (sfx === "sanctuary_block") {
        this.tone(ctx, "sine", 330, 293.66, 0.14, 0.06 * v, now);
      } else {
        this.tone(ctx, "square", 240, 80, 0.11, 0.08 * v, now);
      }
      return true;
    } catch {
      return false;
    }
  }

  private tone(
    ctx: AudioContextLike,
    type: OscillatorType,
    startHz: number,
    endHz: number,
    durationSec: number,
    peakGain: number,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startHz), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), startTime + durationSec);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    if (typeof ctx.createBiquadFilter === "function") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2800, startTime);
      filter.Q.setValueAtTime(1.2, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  }
}
