/**
 * Native HTML5 + Web Audio API Soundtrack Engine for G. STUDIO.
 * Supports local audio files (.mp3, .m4a, .wav, .aac), audio extraction from video containers
 * (.mp4, .mov) where supported, and direct audio URLs — with native iOS Safari decoding,
 * editable playback start time (defaulting to 00:00 for trimmed audio), and reliable unlock
 * during the initial G. disc tap.
 */

export const DEFAULT_SOUNDTRACK_CUE_SECONDS = 0; // 00:00 default for trimmed audio

export const ACCEPTED_AUDIO_INPUT =
  'audio/*,.mp3,.m4a,.wav,.aac,.mp4,.mov';

const ACCEPTED_EXT_REGEX = /\.(mp3|m4a|wav|aac|ogg|flac|mp4|mov)$/i;
const VIDEO_CONTAINER_REGEX = /\.(mp4|mov)$/i;

export function isSupportedSoundtrackFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  if (mime.startsWith('audio/')) return true;
  if (mime === 'video/mp4' || mime === 'video/quicktime' || mime === 'video/x-m4v') {
    return true;
  }
  // iOS Safari Files picker frequently returns empty or generic MIME types for MP3/M4A/AAC
  return ACCEPTED_EXT_REGEX.test(file.name);
}

export function isVideoContainerFile(nameOrUrl: string, mimeType = ''): boolean {
  const mime = mimeType.toLowerCase();
  if (mime.startsWith('video/')) return true;
  const clean = nameOrUrl.split('?')[0].split('#')[0];
  return VIDEO_CONTAINER_REGEX.test(clean);
}

export type SoundtrackStatus =
  | 'idle'
  | 'decoding'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'autoplay-blocked'
  | 'error';

export interface SoundtrackSnapshot {
  status: SoundtrackStatus;
  sourceLabel: string | null;
  hasSource: boolean;
  muted: boolean;
  currentTime: number;
  duration: number | null;
  cueSeconds: number;
  extractedFromVideo: boolean;
}

type Listener = (snapshot: SoundtrackSnapshot) => void;

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

class NativeSoundtrackEngine {
  private mediaEl: HTMLMediaElement | null = null;
  private mediaKind: 'audio' | 'video' | null = null;
  private objectUrl: string | null = null;
  private fadeTimer: number | null = null;
  private progressRaf: number | null = null;
  private listeners = new Set<Listener>();

  // Web Audio buffer playback (gives rock-solid iOS Safari decoding, MP4/MOV extraction, and true GainNode fade-in)
  private audioCtx: AudioContext | null = null;
  private decodedBuffer: AudioBuffer | null = null;
  private bufferSource: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private bufferStartedAtCtxTime = 0;
  private bufferStartOffset = 0;
  private loadToken = 0;

  private state: SoundtrackSnapshot = {
    status: 'idle',
    sourceLabel: null,
    hasSource: false,
    muted: false,
    currentTime: DEFAULT_SOUNDTRACK_CUE_SECONDS,
    duration: null,
    cueSeconds: DEFAULT_SOUNDTRACK_CUE_SECONDS,
    extractedFromVideo: false,
  };

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (!Ctx) return null;
      try {
        this.audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
    return this.audioCtx;
  }

  private createMediaElement(
    kind: 'audio' | 'video',
    isRemoteUrl: boolean
  ): HTMLMediaElement | null {
    if (typeof window === 'undefined') return null;

    this.disposeMediaElement();

    const el: HTMLMediaElement =
      kind === 'video'
        ? document.createElement('video')
        : document.createElement('audio');

    el.preload = isRemoteUrl ? 'metadata' : 'auto';
    if (isRemoteUrl) {
      el.crossOrigin = 'anonymous';
    }
    if (kind === 'video') {
      const videoEl = el as HTMLVideoElement;
      videoEl.playsInline = true;
      videoEl.setAttribute('playsinline', '');
      videoEl.setAttribute('webkit-playsinline', '');
    } else {
      el.setAttribute('playsinline', '');
    }

    el.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null;
      if (this.state.hasSource && !this.decodedBuffer) {
        this.updateState({
          duration: dur ?? this.state.duration,
          ...(this.state.status === 'idle' || this.state.status === 'decoding'
            ? { status: 'ready' }
            : {}),
        });
      }
    });

    el.addEventListener('timeupdate', () => {
      if (this.decodedBuffer) return;
      if (Math.floor(el.currentTime) !== Math.floor(this.state.currentTime)) {
        this.updateState({ currentTime: el.currentTime });
      }
    });

    el.addEventListener('ended', () => {
      if (this.decodedBuffer) return;
      this.updateState({ status: 'paused' });
    });

    el.addEventListener('error', () => {
      // Only surface error if Web Audio buffer decoding is not available / also failed
      if (this.state.hasSource && !this.decodedBuffer && this.state.status !== 'decoding') {
        this.updateState({ status: 'error' });
      }
    });

    this.mediaEl = el;
    this.mediaKind = kind;
    return el;
  }

  private disposeMediaElement(): void {
    if (this.mediaEl) {
      try {
        this.mediaEl.pause();
        this.mediaEl.removeAttribute('src');
        this.mediaEl.load();
      } catch {
        // Ignore teardown errors
      }
      this.mediaEl = null;
      this.mediaKind = null;
    }
  }

  private emit(): void {
    const snap = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  private updateState(patch: Partial<SoundtrackSnapshot>): void {
    this.state = { ...this.state, ...patch };
    this.emit();
  }

  public getSnapshot(): SoundtrackSnapshot {
    return { ...this.state };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private stopProgressLoop(): void {
    if (this.progressRaf !== null) {
      window.cancelAnimationFrame(this.progressRaf);
      this.progressRaf = null;
    }
  }

  private stopBufferNode(): void {
    this.stopProgressLoop();
    if (this.bufferSource) {
      try {
        this.bufferSource.onended = null;
        this.bufferSource.stop();
        this.bufferSource.disconnect();
      } catch {
        // Node may already be stopped
      }
      this.bufferSource = null;
    }
    if (this.gainNode) {
      try {
        this.gainNode.disconnect();
      } catch {
        // Ignore disconnect error
      }
      this.gainNode = null;
    }
  }

  private startBufferProgressLoop(): void {
    this.stopProgressLoop();
    const tick = () => {
      if (!this.bufferSource || !this.audioCtx || !this.decodedBuffer) {
        this.progressRaf = null;
        return;
      }
      const elapsed =
        this.bufferStartOffset +
        Math.max(0, this.audioCtx.currentTime - this.bufferStartedAtCtxTime);
      const clamped = Math.min(elapsed, this.decodedBuffer.duration);
      if (Math.floor(clamped) !== Math.floor(this.state.currentTime)) {
        this.updateState({ currentTime: clamped });
      }
      this.progressRaf = window.requestAnimationFrame(tick);
    };
    this.progressRaf = window.requestAnimationFrame(tick);
  }

  public setCueSeconds(seconds: number): void {
    const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    this.updateState({
      cueSeconds: safe,
      ...(this.state.status !== 'playing' ? { currentTime: safe } : {}),
    });
  }

  private resolveTargetCue(duration: number | null): number {
    const desired = Math.max(0, this.state.cueSeconds);
    if (duration !== null && Number.isFinite(duration) && duration > 0.5) {
      return Math.min(desired, Math.max(0, duration - 0.5));
    }
    return desired;
  }

  /**
   * Loads a local audio file (.mp3, .m4a, .wav, .aac) or video container (.mp4, .mov).
   * Attempts native Web Audio decoding (including audio track extraction from MP4/MOV)
   * while simultaneously keeping a native HTMLMediaElement (<audio> or <video playsInline>)
   * ready as a seamless fallback on iOS Safari and desktop browsers.
   */
  public loadLocalFile(file: File): void {
    const token = ++this.loadToken;
    const isVideo = isVideoContainerFile(file.name, file.type);

    this.stop();
    this.decodedBuffer = null;

    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }

    const url = URL.createObjectURL(file);
    this.objectUrl = url;

    // Prepare fallback native media element (<video playsinline> extracts/plays MP4/MOV audio on iOS)
    const el = this.createMediaElement(isVideo ? 'video' : 'audio', false);
    if (el) {
      el.src = url;
      el.load();
    }

    this.updateState({
      hasSource: true,
      sourceLabel: file.name,
      status: 'decoding',
      currentTime: this.state.cueSeconds,
      duration: null,
      extractedFromVideo: isVideo,
    });

    // Decode via Web Audio API (handles native iOS Safari MP3/M4A/WAV/AAC + MP4/MOV audio extraction)
    void this.decodeLocalBuffer(file, token, isVideo);
  }

  private decodeLocalBuffer(file: File, token: number, isVideo: boolean): Promise<void> {
    return this.decodeArrayBuffer(file.arrayBuffer(), token, isVideo);
  }

  private async decodeArrayBuffer(
    source: Promise<ArrayBuffer>,
    token: number,
    isVideo: boolean
  ): Promise<void> {
    const ctx = this.getAudioContext();
    if (!ctx) {
      if (token === this.loadToken && this.state.hasSource) {
        this.updateState({ status: 'ready' });
      }
      return;
    }

    try {
      const arrayBuf = await source;
      if (token !== this.loadToken) return;

      // Clone ArrayBuffer copy because decodeAudioData detaches it; callback wrapper supports older Safari
      const copy = arrayBuf.slice(0);
      const decoded = await new Promise<AudioBuffer>((resolve, reject) => {
        const result = ctx.decodeAudioData(
          copy,
          (buf) => resolve(buf),
          (err) => reject(err ?? new Error('Audio decode failed'))
        );
        if (result && typeof result.then === 'function') {
          result.then(resolve, reject);
        }
      });

      if (token !== this.loadToken) return;
      this.decodedBuffer = decoded;

      // Keep currentTime aligned to cue if not actively playing
      const isPlaying = this.state.status === 'playing';
      const targetCue = this.resolveTargetCue(decoded.duration);
      this.updateState({
        duration: decoded.duration,
        extractedFromVideo: isVideo,
        status: isPlaying ? 'playing' : 'ready',
        ...(!isPlaying ? { currentTime: targetCue } : {}),
      });
    } catch {
      if (token !== this.loadToken) return;
      // Seamless fallback to native <audio>/<video playsinline> element
      if (this.mediaEl && this.mediaEl.error) {
        this.updateState({ status: 'error' });
      } else {
        this.updateState({ status: 'ready' });
      }
    }
  }

  public loadDirectUrl(rawUrl: string): void {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;

    ++this.loadToken;
    this.stop();
    this.decodedBuffer = null;

    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }

    const isVideo = isVideoContainerFile(trimmed);
    const el = this.createMediaElement(isVideo ? 'video' : 'audio', true);
    if (!el) return;

    el.src = trimmed;
    el.load();

    let label = trimmed;
    try {
      const parsed = new URL(trimmed);
      const last = parsed.pathname.split('/').filter(Boolean).pop();
      label = last || parsed.hostname;
    } catch {
      // Keep raw string
    }

    void this.decodeArrayBuffer(
      fetch(trimmed).then((r) => {
        if (!r.ok) throw new Error('fetch failed');
        return r.arrayBuffer();
      }),
      this.loadToken,
      isVideo
    );

    this.updateState({
      hasSource: true,
      sourceLabel: label,
      status: 'ready',
      currentTime: this.state.cueSeconds,
      duration: null,
      extractedFromVideo: isVideo,
    });
  }

  public clearSource(): void {
    ++this.loadToken;
    this.stop();
    this.decodedBuffer = null;

    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    this.disposeMediaElement();

    this.updateState({
      hasSource: false,
      sourceLabel: null,
      status: 'idle',
      currentTime: this.state.cueSeconds,
      duration: null,
      extractedFromVideo: false,
    });
  }

  /**
   * Called synchronously inside the original G. disc tap/click gesture to unlock both
   * Web Audio AudioContext (crucial for iOS Safari) and fallback HTMLMediaElement playback.
   */
  public unlockAndPrimeAtCue(): void {
    this.clearFade();

    // 1. Unlock Web Audio AudioContext synchronously inside user gesture (works reliably on iOS Safari)
    const ctx = this.getAudioContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        // Play a 1-sample silent buffer to guarantee iOS Safari hardware audio session unlock
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore unlock error
      }
    }

    // 2. Also prime fallback media element if no decoded buffer is active
    const el = this.mediaEl;
    if (!el || !this.state.hasSource || this.decodedBuffer) return;

    try {
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null;
      const target = this.resolveTargetCue(dur);
      el.muted = true;
      el.volume = 0;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            el.pause();
            if (el.readyState >= 1) {
              el.currentTime = target;
            }
            el.muted = this.state.muted;
          })
          .catch(() => {
            el.muted = this.state.muted;
          });
      }
    } catch {
      // Never block visual transition
    }
  }

  private async playDecodedBufferAt(offsetSeconds: number, fadeIn: boolean): Promise<boolean> {
    const ctx = this.getAudioContext();
    const buffer = this.decodedBuffer;
    if (!ctx || !buffer) return false;

    this.stopBufferNode();
    if (this.mediaEl && !this.mediaEl.paused) {
      this.mediaEl.pause();
    }

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state !== 'running') {
        return false;
      }

      const safeOffset = Math.max(0, Math.min(offsetSeconds, Math.max(0, buffer.duration - 0.1)));
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;

      const targetGain = this.state.muted ? 0 : 0.88;
      const now = ctx.currentTime;
      if (fadeIn && targetGain > 0) {
        gain.gain.setValueAtTime(0.015, now);
        gain.gain.linearRampToValueAtTime(targetGain, now + 1.35);
      } else {
        gain.gain.setValueAtTime(targetGain, now);
      }

      source.connect(gain);
      gain.connect(ctx.destination);

      source.onended = () => {
        if (this.bufferSource === source) {
          this.stopProgressLoop();
          this.bufferSource = null;
          this.gainNode = null;
          this.bufferStartOffset = this.resolveTargetCue(buffer.duration);
          this.updateState({
            status: 'paused',
            currentTime: buffer.duration,
          });
        }
      };

      this.bufferSource = source;
      this.gainNode = gain;
      this.bufferStartedAtCtxTime = now;
      this.bufferStartOffset = safeOffset;

      source.start(0, safeOffset);
      this.updateState({
        status: 'playing',
        currentTime: safeOffset,
      });
      this.startBufferProgressLoop();
      return true;
    } catch {
      return false;
    }
  }

  private async playMediaElementAt(offsetSeconds: number, fadeIn: boolean): Promise<void> {
    const el = this.mediaEl;
    if (!el || !this.state.hasSource) return;

    this.clearFade();
    try {
      const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null;
      const target =
        dur !== null ? Math.min(offsetSeconds, Math.max(0, dur - 0.5)) : offsetSeconds;

      // On iOS Safari, setting currentTime before HAVE_METADATA throws or gets ignored
      if (el.readyState >= 1) {
        try {
          el.currentTime = target;
        } catch {
          // Will seek after loadedmetadata
        }
      } else {
        const seekOnce = () => {
          el.removeEventListener('loadedmetadata', seekOnce);
          try {
            const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null;
            el.currentTime =
              d !== null ? Math.min(offsetSeconds, Math.max(0, d - 0.5)) : offsetSeconds;
          } catch {
            // Ignore seek failure
          }
        };
        el.addEventListener('loadedmetadata', seekOnce);
      }

      el.muted = this.state.muted;
      el.volume = fadeIn ? 0.02 : 0.88;

      await el.play();
      this.updateState({
        status: 'playing',
        currentTime: target,
      });

      if (fadeIn) {
        let vol = 0.02;
        this.fadeTimer = window.setInterval(() => {
          vol = Math.min(0.88, vol + 0.06);
          if (this.mediaEl) {
            try {
              this.mediaEl.volume = vol;
            } catch {
              // iOS Safari volume property is read-only
            }
          }
          if (vol >= 0.88) {
            this.clearFade();
          }
        }, 85);
      }
    } catch {
      this.updateState({ status: 'autoplay-blocked' });
    }
  }

  /**
   * Attempts automatic playback at the configured start time (default 00:00) right after the 2s blackout.
   * Never blocks or interrupts the visual sequence if audio is absent or blocked.
   */
  public async startAtCue(): Promise<void> {
    if (!this.state.hasSource) return;

    this.clearFade();

    if (this.decodedBuffer) {
      const target = this.resolveTargetCue(this.decodedBuffer.duration);
      const started = await this.playDecodedBufferAt(target, true);
      if (started) return;
    }

    if (this.mediaEl) {
      const dur =
        Number.isFinite(this.mediaEl.duration) && this.mediaEl.duration > 0
          ? this.mediaEl.duration
          : this.state.duration;
      const target = this.resolveTargetCue(dur);
      await this.playMediaElementAt(target, true);
      return;
    }

    this.updateState({ status: 'autoplay-blocked' });
  }

  public async togglePlayPause(): Promise<void> {
    if (!this.state.hasSource) return;

    // Pause if currently playing
    if (this.state.status === 'playing') {
      if (this.bufferSource && this.audioCtx && this.decodedBuffer) {
        const pausedAt = Math.min(
          this.decodedBuffer.duration,
          this.bufferStartOffset +
            Math.max(0, this.audioCtx.currentTime - this.bufferStartedAtCtxTime)
        );
        this.stopBufferNode();
        this.bufferStartOffset = pausedAt;
        this.updateState({ status: 'paused', currentTime: pausedAt });
        return;
      }

      this.clearFade();
      if (this.mediaEl) {
        this.mediaEl.pause();
      }
      this.updateState({ status: 'paused' });
      return;
    }

    // Resume or start at configured cue
    if (this.decodedBuffer) {
      const resumeOffset =
        this.state.status === 'ready' ||
        this.state.status === 'autoplay-blocked' ||
        this.state.status === 'decoding'
          ? this.resolveTargetCue(this.decodedBuffer.duration)
          : this.bufferStartOffset;

      const started = await this.playDecodedBufferAt(resumeOffset, false);
      if (!started) {
        this.updateState({ status: 'autoplay-blocked' });
      }
      return;
    }

    if (this.mediaEl) {
      const isFresh =
        this.state.status === 'ready' ||
        this.state.status === 'autoplay-blocked' ||
        this.state.status === 'decoding';
      if (isFresh) {
        await this.startAtCue();
      } else {
        await this.playMediaElementAt(this.mediaEl.currentTime, false);
      }
    }
  }

  public toggleMute(): void {
    const nextMuted = !this.state.muted;
    if (this.mediaEl) {
      this.mediaEl.muted = nextMuted;
    }
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(
        nextMuted ? 0 : 0.88,
        this.audioCtx.currentTime
      );
    }
    this.updateState({ muted: nextMuted });
  }

  public stop(): void {
    this.clearFade();
    this.stopBufferNode();
    if (this.mediaEl) {
      try {
        this.mediaEl.pause();
      } catch {
        // Ignore
      }
    }
    if (this.state.hasSource) {
      this.bufferStartOffset = this.resolveTargetCue(this.state.duration);
      this.updateState({
        status: 'paused',
        currentTime: this.bufferStartOffset,
      });
    }
  }
}

export const soundtrackEngine = new NativeSoundtrackEngine();

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Parses editable start time strings such as "00:00", "01:21", "1:21", or plain seconds ("81", "45.5").
 */
export function parseTimecode(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return 0;

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':').map((p) => p.trim());
    if (parts.length === 2) {
      const mins = Number(parts[0]);
      const secs = Number(parts[1]);
      if (Number.isFinite(mins) && Number.isFinite(secs) && mins >= 0 && secs >= 0) {
        return mins * 60 + secs;
      }
    } else if (parts.length === 3) {
      const hrs = Number(parts[0]);
      const mins = Number(parts[1]);
      const secs = Number(parts[2]);
      if (
        Number.isFinite(hrs) &&
        Number.isFinite(mins) &&
        Number.isFinite(secs) &&
        hrs >= 0 &&
        mins >= 0 &&
        secs >= 0
      ) {
        return hrs * 3600 + mins * 60 + secs;
      }
    }
    return null;
  }

  const numeric = Number(trimmed);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return numeric;
  }
  return null;
}
