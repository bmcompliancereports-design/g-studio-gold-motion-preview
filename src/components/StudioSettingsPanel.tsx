import gsap from 'gsap';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EASE_OUT } from '../motion/editorial';
import {
  CompareMode,
  ExperiencePhase,
  VariationRecord,
  ViewportMode,
} from '../types';
import {
  formatTimecode,
  parseTimecode,
  SoundtrackSnapshot,
} from '../utils/soundtrackEngine';

interface StudioSettingsPanelProps {
  open: boolean;
  onClose: () => void;
  experiencePhase: ExperiencePhase;
  variations: VariationRecord[];
  activeVariation: VariationRecord;
  onVariationChange: (id: string) => void;
  onBranchFromActive: () => void;
  compareMode: CompareMode;
  onCompareModeChange: (next: CompareMode) => void;
  viewportMode: ViewportMode;
  onViewportModeChange: (next: ViewportMode) => void;
  isNarrowScreen: boolean;
  showGrid: boolean;
  onToggleGrid: () => void;
  hasCustomPhoto: boolean;
  onTriggerPhotoUpload: () => void;
  onResetStudio: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  soundtrack: SoundtrackSnapshot;
  audioInputId: string;
  onLoadAudioUrl: (url: string) => void;
  onCueSecondsChange: (seconds: number) => void;
  onClearAudioSource: () => void;
  onToggleSoundtrackPlay: () => void;
  onCueSoundtrack: () => void;
  onToggleSoundtrackMute: () => void;
  onReplay: () => void;
  onReturnToEntrance: () => void;
}

export const StudioSettingsPanel: React.FC<StudioSettingsPanelProps> = ({
  open,
  onClose,
  experiencePhase,
  variations,
  activeVariation,
  onVariationChange,
  onBranchFromActive,
  compareMode,
  onCompareModeChange,
  viewportMode,
  onViewportModeChange,
  isNarrowScreen,
  showGrid,
  onToggleGrid,
  hasCustomPhoto,
  onTriggerPhotoUpload,
  onResetStudio,
  sfxEnabled,
  onToggleSfx,
  soundtrack,
  audioInputId,
  onLoadAudioUrl,
  onCueSecondsChange,
  onClearAudioSource,
  onToggleSoundtrackPlay,
  onCueSoundtrack,
  onToggleSoundtrackMute,
  onReplay,
  onReturnToEntrance,
}) => {
  const [urlDraft, setUrlDraft] = useState<string>('');
  const [startTimeDraft, setStartTimeDraft] = useState<string>(() =>
    formatTimecode(soundtrack.cueSeconds)
  );

  useEffect(() => {
    setStartTimeDraft(formatTimecode(soundtrack.cueSeconds));
  }, [soundtrack.cueSeconds]);

  // Panel glides in from the right edge with the shared exponential ease-out
  const scrimRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!open || !scrimRef.current || !asideRef.current) return;
    const tl = gsap.timeline();
    tl.fromTo(scrimRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: EASE_OUT, clearProps: 'opacity' }, 0).fromTo(
      asideRef.current,
      { xPercent: 9, opacity: 0 },
      { xPercent: 0, opacity: 1, duration: 0.85, ease: EASE_OUT, clearProps: 'transform,opacity' },
      0
    );
    return () => {
      tl.kill();
    };
  }, [open]);

  if (!open) return null;

  const cueLabel = formatTimecode(soundtrack.cueSeconds);

  const commitStartTime = (raw: string) => {
    const parsed = parseTimecode(raw);
    if (parsed === null) {
      setStartTimeDraft(formatTimecode(soundtrack.cueSeconds));
      return;
    }
    const clamped =
      soundtrack.duration !== null && soundtrack.duration > 0.5
        ? Math.min(parsed, Math.max(0, Math.floor(soundtrack.duration - 0.5)))
        : parsed;
    onCueSecondsChange(clamped);
    setStartTimeDraft(formatTimecode(clamped));
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlDraft.trim()) return;
    onLoadAudioUrl(urlDraft);
    setUrlDraft('');
  };

  return (
    <div
      ref={scrimRef}
      role="dialog"
      aria-modal="true"
      aria-label="Studio settings and development controls"
      className="fixed inset-0 z-[70] flex justify-end bg-black/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside ref={asideRef} className="flex h-full w-full max-w-[360px] flex-col border-l border-[#F2EFE9]/14 bg-[#080808] text-[#F2EFE9] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F2EFE9]/12 px-6 py-4">
          <span className="font-mono-index text-[11px] tracking-[0.14em] text-[#C8C3BC]">
            STUDIO SETTINGS
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-mono-index text-[10.5px] tracking-[0.1em] text-[#8E8981] hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="flex flex-1 flex-col divide-y divide-[#F2EFE9]/10 px-6">
          {/* Sequence Navigation */}
          <section className="py-5">
            <p className="font-mono-index text-[10px] tracking-[0.14em] text-[#757068] mb-3.5">
              SEQUENCE
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReplay();
                }}
                className="text-[#F2EFE9] hover:text-[#D43522] transition-colors cursor-pointer"
              >
                Replay awakening
              </button>
              {experiencePhase !== 'entrance' && (
                <>
                  <span aria-hidden="true" className="text-[#3E3A35]">
                    /
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReturnToEntrance();
                    }}
                    className="text-[#9E9991] hover:text-[#F2EFE9] transition-colors cursor-pointer"
                  >
                    Return to entrance
                  </button>
                </>
              )}
            </div>
          </section>

          {/* Native Soundtrack Engine (Editable Start Time, default 00:00) */}
          <section className="py-5">
            <div className="flex items-baseline justify-between mb-3.5">
              <p className="font-mono-index text-[10px] tracking-[0.14em] text-[#757068]">
                SOUNDTRACK · START {cueLabel}
              </p>
              <button
                type="button"
                aria-pressed={sfxEnabled}
                onClick={onToggleSfx}
                className="font-mono-index text-[10px] tracking-[0.08em] text-[#9E9991] hover:text-[#F2EFE9] cursor-pointer"
              >
                CRT SFX: {sfxEnabled ? 'On' : 'Off'}
              </button>
            </div>

            <p className="text-[11.5px] leading-[1.5] text-[#8E8981] mb-4">
              Load an MP3, M4A, WAV, AAC, MP4, or MOV file, or a direct URL. Unlocks on the G. disc tap and starts automatically at your configured time after the blackout.
            </p>

            {/* Native label-bound file selector (opens full iOS Safari Files picker for MP3 & audio/video) */}
            <div className="flex items-center gap-4 mb-4">
              <label
                htmlFor={audioInputId}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    document.getElementById(audioInputId)?.click();
                  }
                }}
                className="inline-block border border-[#F2EFE9]/22 px-3 py-1.5 text-[11px] tracking-[0.04em] text-[#F2EFE9] hover:border-[#D43522] transition-colors cursor-pointer select-none"
              >
                {soundtrack.hasSource ? 'Replace audio file' : 'Load audio file'}
              </label>
              {soundtrack.hasSource && (
                <button
                  type="button"
                  onClick={onClearAudioSource}
                  className="text-[11px] text-[#7A756E] hover:text-[#D43522] transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Editable playback start time (defaults to 00:00 for trimmed audio) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                commitStartTime(startTimeDraft);
              }}
              className="flex items-center justify-between gap-3 mb-4 border-t border-[#F2EFE9]/10 pt-3.5"
            >
              <label
                htmlFor="studio-soundtrack-start-time"
                className="font-mono-index text-[10px] tracking-[0.1em] text-[#8E8981] shrink-0"
              >
                Start time
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="studio-soundtrack-start-time"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={startTimeDraft}
                  onChange={(e) => setStartTimeDraft(e.target.value)}
                  onBlur={() => commitStartTime(startTimeDraft)}
                  placeholder="00:00"
                  aria-label="Playback start time in mm:ss or seconds"
                  className="w-[74px] border border-[#F2EFE9]/16 bg-[#0D0D0D] px-2 py-1 text-center font-mono-index text-[11px] tracking-[0.08em] text-[#F2EFE9] placeholder:text-[#5F5B55] focus:border-[#D43522] focus:outline-none"
                />
                {soundtrack.cueSeconds > 0 && (
                  <button
                    type="button"
                    onClick={() => onCueSecondsChange(0)}
                    className="font-mono-index text-[10px] text-[#7A756E] hover:text-[#F2EFE9] transition-colors cursor-pointer"
                  >
                    00:00
                  </button>
                )}
              </div>
            </form>

            {/* Direct audio URL input */}
            <form onSubmit={handleUrlSubmit} className="flex items-stretch gap-2 mb-4">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="Direct audio URL (.mp3, .m4a, .wav, .mp4)"
                aria-label="Direct authorized audio URL"
                className="flex-1 min-w-0 border border-[#F2EFE9]/14 bg-[#0D0D0D] px-2.5 py-1.5 text-[11px] text-[#F2EFE9] placeholder:text-[#5F5B55] focus:border-[#D43522] focus:outline-none"
              />
              <button
                type="submit"
                className="border border-[#F2EFE9]/18 px-3 py-1.5 font-mono-index text-[10px] tracking-[0.08em] text-[#C8C3BC] hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9] transition-colors cursor-pointer shrink-0"
              >
                Set
              </button>
            </form>

            {/* Active soundtrack status & playback */}
            {soundtrack.hasSource ? (
              <div className="border-t border-[#F2EFE9]/10 pt-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate text-[#C8C3BC]">
                    {soundtrack.sourceLabel}
                  </span>
                  <span className="font-mono-index text-[10px] text-[#8E8981] shrink-0">
                    {formatTimecode(soundtrack.currentTime)}
                    {soundtrack.duration !== null
                      ? ` / ${formatTimecode(soundtrack.duration)}`
                      : ''}
                  </span>
                </div>

                {soundtrack.status === 'decoding' && (
                  <p className="font-mono-index text-[10px] text-[#8E8981]">
                    {soundtrack.extractedFromVideo
                      ? 'Extracting audio track…'
                      : 'Decoding audio…'}
                  </p>
                )}

                <div className="flex items-center gap-4 font-mono-index text-[10.5px]">
                  <button
                    type="button"
                    onClick={onToggleSoundtrackPlay}
                    className={`cursor-pointer transition-colors ${
                      soundtrack.status === 'autoplay-blocked'
                        ? 'text-[#D43522] hover:text-[#F2EFE9]'
                        : 'text-[#F2EFE9] hover:text-[#D43522]'
                    }`}
                  >
                    {soundtrack.status === 'playing' ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={onCueSoundtrack}
                    className="text-[#8E8981] hover:text-[#F2EFE9] cursor-pointer transition-colors"
                  >
                    Cue {cueLabel}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleSoundtrackMute}
                    className="text-[#8E8981] hover:text-[#F2EFE9] cursor-pointer transition-colors"
                  >
                    {soundtrack.muted ? 'Unmute' : 'Mute'}
                  </button>
                </div>

                {soundtrack.status === 'error' && (
                  <p className="text-[10.5px] text-[#D43522]">
                    Audio source could not be decoded. Visual sequence continues unaffected.
                  </p>
                )}
              </div>
            ) : (
              <p className="font-mono-index text-[10px] tracking-[0.06em] text-[#66625C]">
                No soundtrack loaded · visual sequence runs silently
              </p>
            )}
          </section>

          {/* Preserved Entrance Variations & Comparison Tools */}
          <section className="py-5">
            <div className="flex items-baseline justify-between mb-3.5">
              <p className="font-mono-index text-[10px] tracking-[0.14em] text-[#757068]">
                ENTRANCE VARIATIONS
              </p>
              <button
                type="button"
                onClick={onBranchFromActive}
                className="font-mono-index text-[10px] tracking-[0.08em] text-[#9E9991] hover:text-[#F2EFE9] cursor-pointer"
              >
                + Branch
              </button>
            </div>

            <div className="flex flex-col gap-2 mb-4">
              {variations.map((item) => {
                const isSelected = item.id === activeVariation.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onVariationChange(item.id);
                      if (experiencePhase !== 'entrance') {
                        onReturnToEntrance();
                      }
                    }}
                    className={`flex items-baseline justify-between py-1 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[#F2EFE9]'
                        : 'text-[#848079] hover:text-[#D2CDC6]'
                    }`}
                  >
                    <span className="flex items-baseline gap-2.5 text-[12px]">
                      <span
                        className={`font-mono-index text-[10.5px] ${
                          item.isAnchor ? 'text-[#D43522]' : ''
                        }`}
                      >
                        {item.id}
                      </span>
                      <span>{item.isAnchor ? `${item.name} · Anchor` : item.name}</span>
                    </span>
                    {isSelected && (
                      <span className="font-mono-index text-[9.5px] tracking-[0.12em] text-[#D43522]">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compare & Viewport modes */}
            <div className="space-y-3 border-t border-[#F2EFE9]/10 pt-3.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#757068]">Comparison</span>
                <div className="flex items-center gap-2.5">
                  {(
                    [
                      { id: 'single', label: 'Single' },
                      { id: 'split', label: 'Side by side' },
                      { id: 'curtain', label: 'Curtain' },
                    ] as Array<{ id: CompareMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onCompareModeChange(opt.id);
                        if (experiencePhase !== 'entrance') {
                          onReturnToEntrance();
                        }
                      }}
                      className={`cursor-pointer transition-colors ${
                        compareMode === opt.id
                          ? 'text-[#F2EFE9] underline decoration-[#D43522] underline-offset-4'
                          : 'text-[#7A756E] hover:text-[#C8C3BC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {!isNarrowScreen && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#757068]">Viewport</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onViewportModeChange('desktop')}
                      className={`cursor-pointer ${
                        viewportMode === 'desktop'
                          ? 'text-[#F2EFE9] underline decoration-[#D43522] underline-offset-4'
                          : 'text-[#7A756E] hover:text-[#C8C3BC]'
                      }`}
                    >
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewportModeChange('mobile')}
                      className={`cursor-pointer ${
                        viewportMode === 'mobile'
                          ? 'text-[#F2EFE9] underline decoration-[#D43522] underline-offset-4'
                          : 'text-[#7A756E] hover:text-[#C8C3BC]'
                      }`}
                    >
                      Mobile
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#757068]">Swiss grid</span>
                <button
                  type="button"
                  onClick={onToggleGrid}
                  className={`font-mono-index text-[10.5px] cursor-pointer ${
                    showGrid ? 'text-[#D43522]' : 'text-[#9E9991] hover:text-[#F2EFE9]'
                  }`}
                >
                  {showGrid ? 'Visible' : 'Hidden'}
                </button>
              </div>
            </div>
          </section>

          {/* Workstation Photograph */}
          <section className="py-5">
            <p className="font-mono-index text-[10px] tracking-[0.14em] text-[#757068] mb-3.5">
              WORKSTATION PHOTOGRAPH
            </p>
            <div className="flex items-center gap-4 text-[11.5px]">
              <button
                type="button"
                onClick={onTriggerPhotoUpload}
                className="border border-[#F2EFE9]/20 px-3 py-1.5 text-[#F2EFE9] hover:border-[#D43522] transition-colors cursor-pointer"
              >
                {hasCustomPhoto ? 'Change photograph' : 'Upload photograph'}
              </button>
              {hasCustomPhoto && (
                <button
                  type="button"
                  onClick={onResetStudio}
                  className="text-[#848079] hover:text-[#D43522] transition-colors cursor-pointer"
                >
                  Reset default
                </button>
              )}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
};
