/**
 * Original procedural Web Audio API synthesizer for Act 02:
 * - Subtle gravitational low-frequency tension build (0.00s–2.35s)
 * - Authentic 1990s analog CRT television electrical shutdown (2.35s–2.65s):
 *   flyback transformer chirp, high-voltage static decay, and mechanical relay click.
 */

class AnalogAudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public stopAll(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];

    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped/disconnected
      }
    });
    this.activeNodes = [];
  }

  /**
   * Subtle dark architectural gravitational pressure swell (0.00s -> 2.35s)
   * Cuts dead silent right as the CRT shutdown hits.
   */
  public playGravitationalTension(durationSec = 2.35): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.06, now + 0.35);
    masterGain.gain.exponentialRampToValueAtTime(0.14, now + durationSec - 0.08);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    masterGain.connect(ctx.destination);

    // Deep sub-bass gravity drone (44Hz -> 29Hz downward pitch pull)
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(48, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + durationSec);

    // Second warm analog harmonic with gentle lowpass sweep
    const harmonicOsc = ctx.createOscillator();
    harmonicOsc.type = 'triangle';
    harmonicOsc.frequency.setValueAtTime(96, now);
    harmonicOsc.frequency.exponentialRampToValueAtTime(54, now + durationSec);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(140, now);
    lowpass.frequency.exponentialRampToValueAtTime(340, now + durationSec - 0.1);
    lowpass.Q.setValueAtTime(3.2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.28, now);

    subOsc.connect(masterGain);
    harmonicOsc.connect(lowpass);
    lowpass.connect(harmonicGain);
    harmonicGain.connect(masterGain);

    subOsc.start(now);
    harmonicOsc.start(now);
    subOsc.stop(now + durationSec + 0.02);
    harmonicOsc.stop(now + durationSec + 0.02);

    this.activeNodes.push(
      subOsc,
      harmonicOsc,
      lowpass,
      harmonicGain,
      masterGain
    );
  }


  /**
   * Broken-signal static for the monochrome glitch: a hard hit on touch, then
   * gated bursts of hiss and mains buzz that grow denser until the room is gone.
   */
  public playSignalGlitch(durationSec = 4.5): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * durationSec);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    let i = 0;
    while (i < len) {
      const t = i / len;
      const segLen = Math.floor(sr * (0.018 + Math.random() * (0.11 - 0.07 * t)));
      const roll = Math.random();
      const density = 0.35 + 0.6 * t;
      const kind = i < sr * 0.09 ? 3 : roll < density ? (Math.random() < 0.7 ? 1 : 2) : 0;
      const amp = kind === 3 ? 0.95 : kind === 0 ? 0.04 + 0.08 * t : 0.35 + 0.55 * t * Math.random();
      for (let j = 0; j < segLen && i < len; j++, i++) {
        const n = Math.random() * 2 - 1;
        let v = n;
        if (kind === 2) {
          // mains buzz: hard-clipped 60 Hz with harmonics, a little hiss on top
          const ph = (i / sr) * 60;
          v = Math.sign(Math.sin(ph * Math.PI * 2)) * 0.6 + n * 0.25;
        }
        const edge = Math.min(1, j / 40, (segLen - j) / 40);
        d[i] = v * amp * edge;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(180, now);
    const bp = ctx.createBiquadFilter();
    bp.type = 'peaking';
    bp.frequency.setValueAtTime(2600, now);
    bp.gain.setValueAtTime(4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.5);
    gain.gain.linearRampToValueAtTime(0.13, now + durationSec - 0.05);
    gain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + durationSec + 0.02);
    this.activeNodes.push(src, hp, bp, gain);
  }

  /**
   * 1990s Analog CRT Television Shutdown (300ms total):
   * 1. Flyback transformer descending electrical chirp (0ms - 155ms)
   * 2. High-voltage CRT static discharge decay (0ms - 210ms)
   * 3. Tactile mechanical relay / power switch click (225ms)
   */
  public playCrtShutdown(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 0. Power-cut pop: the tube's high voltage dumps at once (felt more than heard)
    const popOsc = ctx.createOscillator();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(120, now);
    popOsc.frequency.exponentialRampToValueAtTime(38, now + 0.12);
    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.42, now + 0.006);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.18);
    this.activeNodes.push(popOsc, popGain);

    // 1. Flyback electrical chirp (13.6 kHz -> 1.8 kHz -> 310 Hz)
    const chirpOsc = ctx.createOscillator();
    chirpOsc.type = 'sine';
    chirpOsc.frequency.setValueAtTime(13200, now);
    chirpOsc.frequency.exponentialRampToValueAtTime(2200, now + 0.075);
    chirpOsc.frequency.exponentialRampToValueAtTime(290, now + 0.165);

    const chirpGain = ctx.createGain();
    chirpGain.gain.setValueAtTime(0.0001, now);
    chirpGain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    chirpGain.gain.exponentialRampToValueAtTime(0.045, now + 0.09);
    chirpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.175);

    const chirpFilter = ctx.createBiquadFilter();
    chirpFilter.type = 'bandpass';
    chirpFilter.frequency.setValueAtTime(4200, now);
    chirpFilter.frequency.exponentialRampToValueAtTime(600, now + 0.16);
    chirpFilter.Q.setValueAtTime(1.4, now);

    chirpOsc.connect(chirpFilter);
    chirpFilter.connect(chirpGain);
    chirpGain.connect(ctx.destination);

    chirpOsc.start(now);
    chirpOsc.stop(now + 0.19);

    // 2. High-voltage CRT glass static decay
    const sampleRate = ctx.sampleRate;
    const noiseDuration = 0.62;
    const bufferSize = Math.floor(sampleRate * noiseDuration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      // Exponential discharge envelope with subtle micro-crackle impulses
      const envelope = Math.pow(1 - t, 3.2);
      const crackle = Math.random() > 0.988 ? 2.1 : 1.0;
      data[i] = (Math.random() * 2 - 1) * envelope * crackle;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;

    const staticFilter = ctx.createBiquadFilter();
    staticFilter.type = 'bandpass';
    staticFilter.frequency.setValueAtTime(4600, now);
    staticFilter.frequency.exponentialRampToValueAtTime(1250, now + noiseDuration);
    staticFilter.Q.setValueAtTime(0.9, now);

    const staticGain = ctx.createGain();
    staticGain.gain.setValueAtTime(0.16, now);
    staticGain.gain.exponentialRampToValueAtTime(0.0001, now + noiseDuration);

    noiseSrc.connect(staticFilter);
    staticFilter.connect(staticGain);
    staticGain.connect(ctx.destination);

    noiseSrc.start(now);
    noiseSrc.stop(now + noiseDuration + 0.01);

    // 3. Mechanical relay click & chassis thud at phosphor extinction (~225ms)
    const clickTime = now + 0.225;

    // Sharp transient relay snap
    const snapLength = Math.floor(sampleRate * 0.016);
    const snapBuffer = ctx.createBuffer(1, snapLength, sampleRate);
    const snapData = snapBuffer.getChannelData(0);
    for (let i = 0; i < snapLength; i++) {
      const env = Math.exp((-i / snapLength) * 9.5);
      snapData[i] = (Math.random() * 2 - 1) * env;
    }

    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = snapBuffer;

    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'highpass';
    snapFilter.frequency.setValueAtTime(1100, clickTime);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.28, clickTime);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, clickTime + 0.018);

    snapSrc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(ctx.destination);

    snapSrc.start(clickTime);
    snapSrc.stop(clickTime + 0.02);

    // Damped physical chassis thud (175Hz -> 62Hz)
    const thudOsc = ctx.createOscillator();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(175, clickTime);
    thudOsc.frequency.exponentialRampToValueAtTime(58, clickTime + 0.036);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.24, clickTime);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, clickTime + 0.042);

    thudOsc.connect(thudGain);
    thudGain.connect(ctx.destination);

    thudOsc.start(clickTime);
    thudOsc.stop(clickTime + 0.05);

    this.activeNodes.push(
      chirpOsc,
      chirpFilter,
      chirpGain,
      noiseSrc,
      staticFilter,
      staticGain,
      snapSrc,
      snapFilter,
      snapGain,
      thudOsc,
      thudGain
    );
  }
}

export const analogAudio = new AnalogAudioEngine();
