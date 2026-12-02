import { soundtrackEngine } from '../utils/soundtrackEngine';
import {
  DirectionalBlur,
  DUR,
  EASE_DRIFT,
  EASE_EXIT,
  EASE_OUT,
  STAGGER,
  blurPulse,
  directionalBlur,
  maskRise,
} from '../motion/editorial';
import gsap from 'gsap';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SoundtrackSnapshot } from '../utils/soundtrackEngine';
import { FilmGrainOverlay } from './FilmGrainOverlay';
import { KineticExhibition, SelectedWorkPayload } from './KineticExhibition';
import { ScrollProgressRail } from './ScrollProgressRail';
import { ReadingOverlay } from './reading/ReadingOverlay';
import { ALL_ENTRIES, findEntry } from '../content/engine';
import { FlipOriginRect, ProjectDetailOverlay } from './ProjectDetailOverlay';
import { FounderExperience } from '../founder/FounderExperience';

interface AwakeningStageProps {
  isMobile: boolean;
  reducedMotion: boolean;
  soundtrack: SoundtrackSnapshot;
  onToggleSoundtrackPlay: () => void;
  onToggleSoundtrackMute: () => void;
  onReplay: () => void;
  onReturnToEntrance: () => void;
  onOpenSettings: () => void;
}

const IDENTITY_LETTERS: ReadonlyArray<{
  char: string;
  isPeriod?: boolean;
  isSpace?: boolean;
  initX: number;
  initY: number;
}> = [
  { char: 'G', initX: -24, initY: -28 },
  { char: '.', isPeriod: true, initX: -14, initY: 32 },
  { char: ' ', isSpace: true, initX: 0, initY: 0 },
  { char: 'S', initX: -6, initY: -34 },
  { char: 'T', initX: 4, initY: 26 },
  { char: 'U', initX: 11, initY: -24 },
  { char: 'D', initX: 18, initY: 34 },
  { char: 'I', initX: 24, initY: -29 },
  { char: 'O', initX: 30, initY: 24 },
];

export const AwakeningStage: React.FC<AwakeningStageProps> = ({
  isMobile,
  reducedMotion,
  soundtrack,
  onToggleSoundtrackPlay,
  onToggleSoundtrackMute,
  onReplay,
  onReturnToEntrance,
  onOpenSettings,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollHostRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const blursRef = useRef<DirectionalBlur[]>([]);
  const savedScrollTopRef = useRef<number>(0);
  const coverRectGetterRef = useRef<(workId: string) => FlipOriginRect | null>(() => null);

  // Scene 02 refs ("Templates are everywhere.")
  const s2ContainerRef = useRef<HTMLDivElement>(null);
  const s2Word1MaskRef = useRef<HTMLDivElement>(null);
  const s2Word1Ref = useRef<HTMLSpanElement>(null);
  const s2Word2MaskRef = useRef<HTMLDivElement>(null);
  const s2Word2Ref = useRef<HTMLSpanElement>(null);
  const s2Word3MaskRef = useRef<HTMLDivElement>(null);
  const s2Word3Ref = useRef<HTMLSpanElement>(null);

  // Scene 03 refs ("Taste isn’t.")
  const s3ContainerRef = useRef<HTMLDivElement>(null);
  const s3PrefixMaskRef = useRef<HTMLDivElement>(null);
  const s3PrefixRef = useRef<HTMLSpanElement>(null);
  const s3RuleRef = useRef<HTMLDivElement>(null);
  const s3TasteMaskRef = useRef<HTMLDivElement>(null);
  const s3TasteRef = useRef<HTMLSpanElement>(null);

  // Scene 04 refs (Monumental independent-letter "G. STUDIO" extending beyond viewport)
  const s4ContainerRef = useRef<HTMLDivElement>(null);
  const s4WordmarkRef = useRef<HTMLDivElement>(null);
  const s4LetterRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Scene 05 refs (Unified illumination into REF-V01 Kinetic Vertical Exhibition)
  const s5LightRef = useRef<HTMLDivElement>(null);
  const s5HeaderRef = useRef<HTMLElement>(null);
  const s5StageContentRef = useRef<HTMLDivElement>(null);
  const s5ChromeBottomRef = useRef<HTMLDivElement>(null);

  const [exhibitionActive, setExhibitionActive] = useState<boolean>(false);
  const [selectedPayload, setSelectedPayload] = useState<SelectedWorkPayload | null>(null);
  const [founderOpen, setFounderOpen] = useState<boolean>(false);
  const founderReturnFocusRef = useRef<HTMLElement | null>(null);

  // WRITTEN WORD / JOURNAL reading overlay (+ shareable ?reading=<id> deep link)
  const [readingId, setReadingId] = useState<string | null>(null);

  const openReading = useCallback((id: string) => {
    setReadingId(id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('reading', id);
      window.history.replaceState(null, '', url.toString());
    } catch {
      /* ignore URL sync errors */
    }
  }, []);

  const closeReading = useCallback(() => {
    setReadingId(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('reading');
      window.history.replaceState(null, '', url.toString());
    } catch {
      /* ignore URL sync errors */
    }
  }, []);

  // Deep link: a shared ?reading=<id> URL opens the entry directly
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('reading');
    if (param && findEntry(param)) setReadingId(param);
  }, []);

  const readingEntry = useMemo(
    () => (readingId ? findEntry(readingId) ?? null : null),
    [readingId]
  );

  const handleOpenFounder = useCallback(() => {
    founderReturnFocusRef.current = document.activeElement as HTMLElement | null;
    setFounderOpen(true);
  }, []);
  const handleCloseFounder = useCallback(() => {
    setFounderOpen(false);
    window.requestAnimationFrame(() => founderReturnFocusRef.current?.focus?.({ preventScroll: true }));
  }, []);

  const handleRegisterCoverRectGetter = useCallback(
    (getter: (workId: string) => FlipOriginRect | null) => {
      coverRectGetterRef.current = getter;
    },
    []
  );

  // Capture exact scroll position & cover rect on project selection for shared-element FLIP
  const handleSelectWork = useCallback((payload: SelectedWorkPayload) => {
    savedScrollTopRef.current = scrollHostRef.current?.scrollTop ?? 0;
    setSelectedPayload(payload);
  }, []);

  // Restore exact scroll position when returning from project detail
  const handleCloseDetailComplete = useCallback(() => {
    setSelectedPayload(null);
  }, []);

  useLayoutEffect(() => {
    if (selectedPayload !== null) return;
    const host = scrollHostRef.current;
    if (!host) return;
    if (savedScrollTopRef.current > 0) {
      host.scrollTop = savedScrollTopRef.current;
      window.requestAnimationFrame(() => {
        if (scrollHostRef.current) {
          scrollHostRef.current.scrollTop = savedScrollTopRef.current;
        }
      });
    }
  }, [selectedPayload]);

  // Automatic 5-Scene Experimental Fashion Title Sequence & Exhibition Timeline
  // Scene 01 (2.00s Absolute Darkness) already completed inside GravitationalOverlay right before mount;
  // this mounts seamlessly on pure #000000 and advances automatically through Scenes 02 -> 03 -> 04 -> 05.
  useLayoutEffect(() => {
    const host = scrollHostRef.current;
    if (!host) return;
    host.scrollTop = 0;
    savedScrollTopRef.current = 0;

    const ctx = gsap.context(() => {
      const letterEls = s4LetterRefs.current.filter(
        (el): el is HTMLSpanElement => Boolean(el)
      );

      if (reducedMotion) {
        gsap.set(
          [s2ContainerRef.current, s3ContainerRef.current, s4ContainerRef.current],
          { autoAlpha: 0 }
        );
        gsap.set(
          [
            s5LightRef.current,
            s5HeaderRef.current,
            s5StageContentRef.current,
            s5ChromeBottomRef.current,
          ],
          { opacity: 1, y: 0, clearProps: 'transform' }
        );
        const calm = gsap.timeline();
        timelineRef.current = calm;
        calm.set(s2ContainerRef.current, {autoAlpha: 1})
          .call(() => { void soundtrackEngine.startAtCue(); }, [], 0.05)
          .set(s2ContainerRef.current, {autoAlpha: 0}, 1.6)
          .set(s3ContainerRef.current, {autoAlpha: 1}, 1.6)
          .set(s3ContainerRef.current, {autoAlpha: 0}, 3.2)
          .set(s4ContainerRef.current, {autoAlpha: 1}, 3.2)
          .set(s4ContainerRef.current, {autoAlpha: 0}, 4.8)
          .call(() => setExhibitionActive(true), [], 4.8);
        return;
      }

      setExhibitionActive(false);

      const blurs: DirectionalBlur[] = [];
      const yBlur = (el: HTMLElement | null) => {
        if (!el) return null;
        const b = directionalBlur(el, 'y');
        blurs.push(b);
        return b;
      };
      blursRef.current = blurs;

      const s2Words = [s2Word1Ref.current, s2Word2Ref.current, s2Word3Ref.current];
      const s2Blurs = s2Words.map(yBlur);
      const tasteBlur = yBlur(s3TasteRef.current);

      // ---------------------------------------------------------------------
      // Initial states — everything waits below its mask on pure black.
      // Mask wrappers stay static; only the type travels.
      // ---------------------------------------------------------------------
      // Scenes share the root's black, so they can overlap at every hand-off
      // (the solid backings are only needed by the reduced-motion cut sequence).
      gsap.set([s2ContainerRef.current, s3ContainerRef.current, s4ContainerRef.current], {
        backgroundColor: 'transparent',
      });
      gsap.set(s2ContainerRef.current, { autoAlpha: 1, scale: 0.965, transformOrigin: '50% 50%' });
      gsap.set(s2Words, { yPercent: 108 });

      gsap.set(s3ContainerRef.current, { autoAlpha: 0, scale: 0.97, transformOrigin: '50% 55%' });
      gsap.set(s3PrefixRef.current, { yPercent: 108 });
      gsap.set(s3RuleRef.current, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(s3TasteRef.current, { yPercent: 104, scale: 1.04, transformOrigin: '0% 100%' });

      gsap.set(s4ContainerRef.current, { autoAlpha: 0 });
      gsap.set(s4WordmarkRef.current, { scale: 0.9, transformOrigin: '50% 50%' });

      gsap.set(s5LightRef.current, { opacity: 0 });
      gsap.set(s5HeaderRef.current, { opacity: 1 });
      gsap.set(s5ChromeBottomRef.current, { opacity: 1, y: 0 });
      gsap.set(s5StageContentRef.current, { opacity: 0, scale: 0.94, y: 0, transformOrigin: '62% 46%' });

      const headerLines = s5HeaderRef.current
        ? Array.from(s5HeaderRef.current.querySelectorAll<HTMLElement>('h1, span.font-mono-index'))
        : [];
      const chromeLines = s5ChromeBottomRef.current
        ? Array.from(
            s5ChromeBottomRef.current.querySelectorAll<HTMLElement>('p, nav > span, li, :scope > div > button')
          )
        : [];
      gsap.set([...headerLines, ...chromeLines], { opacity: 0 });

      const tl = gsap.timeline({ defaults: { ease: EASE_OUT } });
      timelineRef.current = tl;

      // =====================================================================
      // SCENE 02 — "Templates / are / everywhere."  (0.00 – 2.55s)
      // Camera arrives (slight push), three lines rise out of their masks with
      // a tight stagger and vertical motion blur that resolves to razor-sharp.
      // =====================================================================
      tl.to(s2ContainerRef.current, { scale: 1, duration: 2.6, ease: EASE_OUT }, 0);
      // Feel Good Inc. enters with the statement itself.
      tl.call(() => { void soundtrackEngine.startAtCue(); }, [], 0.05);
      s2Words.forEach((el, i) => {
        const at = 0.1 + i * 0.11;
        tl.to(el, { yPercent: 0, duration: DUR.rise, ease: EASE_OUT }, at);
        const b = s2Blurs[i];
        if (b) blurPulse(tl, b, at, 7, 0.08, 0.7);
      });
      // Layered parallax during the hold: each line drifts at its own depth
      tl.to(s2Word1Ref.current, { yPercent: -3, duration: 1.5, ease: EASE_DRIFT }, 0.95)
        .to(s2Word2Ref.current, { yPercent: -5, duration: 1.5, ease: EASE_DRIFT }, 0.95)
        .to(s2Word3Ref.current, { yPercent: -8, duration: 1.5, ease: EASE_DRIFT }, 0.95);
      // Exit: lines accelerate upward out of their masks; momentum carries into Scene 03
      s2Words.forEach((el, i) => {
        const at = 2.0 + i * 0.05;
        tl.to(el, { yPercent: -112, duration: 0.55, ease: EASE_EXIT }, at);
        const b = s2Blurs[i];
        if (b) tl.to(b.proxy, { amount: 9, duration: 0.55, ease: 'power3.in' }, at);
      });
      tl.to(s2ContainerRef.current, { scale: 1.035, duration: 0.6, ease: EASE_EXIT }, 2.0)
        .set(s2ContainerRef.current, { autoAlpha: 0 }, 2.62)
        .call(() => s2Blurs.forEach((b) => b?.set(0)), [], 2.62);

      // =====================================================================
      // SCENE 03 — "Taste —— isn’t."  (2.45 – 4.95s)
      // Enters from below on the same vector the last scene left on.
      // =====================================================================
      tl.set(s3ContainerRef.current, { autoAlpha: 1 }, 2.24)
        .to(s3ContainerRef.current, { scale: 1, duration: 2.4, ease: EASE_OUT }, 2.24)
        .to(s3PrefixRef.current, { yPercent: 0, duration: DUR.riseFast, ease: EASE_OUT }, 2.3)
        .to(s3RuleRef.current, { scaleX: 1, duration: 1.3, ease: EASE_OUT }, 2.46)
        .to(s3TasteRef.current, { yPercent: 0, scale: 1, duration: 1.35, ease: EASE_OUT }, 2.4);
      if (tasteBlur) blurPulse(tl, tasteBlur, 2.4, 10, 0.1, 0.85);
      tl.to(s3TasteRef.current, { yPercent: -3, duration: 1.5, ease: EASE_DRIFT }, 3.3);

      // Exit: zoom-through — the camera pushes forward past the line toward the identity
      tl.to(
        s3ContainerRef.current,
        { scale: 1.14, opacity: 0, filter: 'blur(8px)', duration: 0.7, ease: EASE_EXIT },
        4.55
      ).set(s3ContainerRef.current, { autoAlpha: 0, filter: 'none' }, 5.3);

      // =====================================================================
      // SCENE 04 — "G. STUDIO"  (4.95 – 7.75s)
      // Letters rise out of an invisible mask with a tight stagger while the
      // whole lockup settles forward from depth (same zoom vector).
      // =====================================================================
      tl.set(s4ContainerRef.current, { autoAlpha: 1 }, 4.92);
      tl.to(s4WordmarkRef.current, { scale: 1, duration: 2.2, ease: EASE_OUT }, 4.92);
      tl.add(maskRise(letterEls, { duration: 1.1, stagger: STAGGER.letter, blur: 4 }), 4.96);
      tl.to(s4WordmarkRef.current, { scale: 1.025, duration: 1.2, ease: EASE_DRIFT }, 6.45);

      // Exit: zoom-through the wordmark into the exhibition
      tl.to(
        s4WordmarkRef.current,
        { scale: 1.55, opacity: 0, filter: 'blur(10px)', duration: 0.85, ease: EASE_EXIT },
        7.3
      ).set(s4ContainerRef.current, { autoAlpha: 0 }, 8.15);

      // =====================================================================
      // SCENE 05 — Exhibition arrives from depth on the same forward vector
      // =====================================================================
      tl.to(s5LightRef.current, { opacity: 1, duration: 1.6, ease: EASE_OUT }, 7.5)
        .to(
          s5StageContentRef.current,
          { opacity: 1, scale: 1, duration: 1.5, ease: EASE_OUT, clearProps: 'transform' },
          7.55
        );
      if (headerLines.length) tl.add(maskRise(headerLines, { duration: DUR.riseFast }), 7.85);
      if (chromeLines.length) tl.add(maskRise(chromeLines, { duration: DUR.riseFast, stagger: 0.05 }), 7.92);
      tl.call(() => setExhibitionActive(true), undefined, 8.5);
    }, rootRef);

    return () => {
      ctx.revert();
      blursRef.current.forEach((b) => b.dispose());
      blursRef.current = [];
      timelineRef.current = null;
    };
  }, [reducedMotion]);

  const handleSkipToExhibition = () => {
    const tl = timelineRef.current;
    if (tl) {
      tl.progress(1);
    }
    blursRef.current.forEach((b) => b.set(0));
    setExhibitionActive(true);
  };

  return (
    <div
      ref={rootRef}
      aria-label="G. STUDIO Creative Exhibition"
      className="relative h-full w-full overflow-hidden bg-[#000000] text-[#F2EFE9] [container-type:inline-size]"
    >
      {/* Whisper-quiet floating top-right utility strip — hidden while project detail overlay is open */}
      {!selectedPayload && !founderOpen && (
        <div className="absolute top-4 right-5 z-50 flex items-center gap-4 select-none">
          {/* Discreet sound activation control strictly when relevant */}
          {soundtrack.hasSource && ['autoplay-blocked', 'paused'].includes(soundtrack.status) && (
            <button
              type="button"
              onClick={onToggleSoundtrackPlay}
              className="font-mono-index text-[10px] tracking-[0.14em] text-[#D43522] hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Enable sound
            </button>
          )}
          {soundtrack.hasSource &&
            soundtrack.status === 'playing' && (
              <button
                type="button"
                onClick={onToggleSoundtrackMute}
                className="font-mono-index text-[10px] tracking-[0.12em] text-[#F2EFE9]/45 hover:text-[#F2EFE9] transition-colors cursor-pointer"
              >
                {soundtrack.muted ? 'Unmute' : 'Mute'}
              </button>
            )}

          {!exhibitionActive ? (
            <button
              type="button"
              onClick={handleSkipToExhibition}
              className="font-mono-index text-[10px] tracking-[0.12em] text-[#F2EFE9]/40 hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplay}
              className="font-mono-index text-[10px] tracking-[0.12em] text-[#F2EFE9]/45 hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              Replay
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Studio Settings"
            className="font-mono-index text-[10px] tracking-[0.12em] text-[#F2EFE9]/45 hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            Settings
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* FULL-SCREEN CINEMATIC OVERLAY STAGES (SCENES 02, 03, 04)          */}
      {/* ================================================================= */}

      {/* SCENE 02 — Monumental Floating "Templates are everywhere." */}
      <div
        ref={s2ContainerRef}
        aria-hidden={exhibitionActive}
        className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-center bg-[#000000] pl-[7%] pr-[12%] md:px-[8%]"
      >
        {/* One editorial axis: both lines share a single left edge. Line 1 is the quiet set-up,
            line 2 is the statement, set larger, heavier and tighter directly beneath it. */}
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="flex flex-wrap items-baseline gap-x-[0.26em] font-display text-[clamp(2.1rem,9.6cqw,7rem)] font-light leading-[1.04] tracking-[-0.03em] text-[#A29D94]">
            <div ref={s2Word1MaskRef} className="overflow-hidden pb-[0.06em]">
              <span ref={s2Word1Ref} className="block">
                Templates
              </span>
            </div>
            <div ref={s2Word2MaskRef} className="overflow-hidden pb-[0.06em]">
              <span ref={s2Word2Ref} className="block">
                are
              </span>
            </div>
          </div>

          <div ref={s2Word3MaskRef} className="-ml-[0.04em] mt-[0.1em] overflow-hidden pb-[0.08em] md:mt-[0.16em]">
            <span
              ref={s2Word3Ref}
              className="block font-display text-[clamp(2.8rem,14.2cqw,12rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-[#F4F0E8]"
            >
              everywhere.
            </span>
          </div>
        </div>
      </div>

      {/* SCENE 03 — The Counterstatement: "Taste isn’t." */}
      <div
        ref={s3ContainerRef}
        aria-hidden={exhibitionActive}
        className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-center bg-[#000000] pl-[7%] pr-[12%] md:px-[8%]"
      >
        {/* One punchline, one axis: Taste sits above a thin red rule that runs exactly as wide as
            the italic word beneath it, so the three parts lock together as a single lockup. */}
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="flex w-fit flex-col">
            <div ref={s3PrefixMaskRef} className="overflow-hidden pb-[0.06em]">
              <span
                ref={s3PrefixRef}
                className="block font-display text-[clamp(3.2rem,20cqw,10rem)] font-light leading-[1] tracking-[-0.03em] text-[#B5B0A7]"
              >
                Taste
              </span>
            </div>
            <div
              ref={s3RuleRef}
              aria-hidden="true"
              className="my-[clamp(0.9rem,3.2cqw,1.9rem)] h-px w-full bg-[#D43522]"
            />
            <div ref={s3TasteMaskRef} className="overflow-hidden pr-[0.08em]">
              <span
                ref={s3TasteRef}
                className="block studio-signature italic text-[clamp(7rem,50cqw,34rem)] font-normal leading-[0.86] tracking-[-0.025em] text-[#F7F4ED]"
              >
                isn’t<span className="text-[#D43522]">.</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SCENE 04 — Monumental Independent-Letter "G. STUDIO" Bleeding Past Viewport */}
      <div
        ref={s4ContainerRef}
        data-scene="studio-identity"
        aria-hidden={exhibitionActive}
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden bg-[#000000]"
      >
        <div
          ref={s4WordmarkRef}
          className="flex items-baseline justify-center whitespace-nowrap will-change-transform"
        >
          {IDENTITY_LETTERS.map((item, idx) =>
            item.isSpace ? (
              <span
                key={`sp-${idx}`}
                className="inline-block w-[3.8cqw] md:w-[4.5cqw]"
              />
            ) : (
              <span
                key={`${item.char}-${idx}`}
                ref={(el) => {
                  s4LetterRefs.current[idx] = el;
                }}
                className={`inline-block font-display text-[clamp(3.6rem,15.2cqw,16.5rem)] font-bold leading-[0.82] tracking-[-0.055em] will-change-transform ${
                  item.isPeriod ? 'text-[#D43522]' : 'text-[#F4F0E8]'
                }`}
              >
                {item.char}
              </span>
            )
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* SCENE 05 — REF-V01 SCROLL-DRIVEN KINETIC VERTICAL IMAGE STACK     */}
      {/* ================================================================= */}
      <div
        ref={scrollHostRef}
        className={`relative h-full w-full ${
          exhibitionActive
            ? 'overflow-y-auto overflow-x-hidden'
            : 'overflow-hidden'
        } ${selectedPayload || founderOpen ? 'pointer-events-none' : ''}`}
        inert={founderOpen}
      >
        <KineticExhibition
          scrollHostRef={scrollHostRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          hiddenCoverId={selectedPayload?.work.id ?? null}
          onSelectWork={handleSelectWork}
          onRegisterCoverRectGetter={handleRegisterCoverRectGetter}
          onReplay={onReplay}
          onReturnToEntrance={onReturnToEntrance}
          onOpenFounder={handleOpenFounder}
          onOpenReading={openReading}
          lightRef={s5LightRef}
          headerRef={s5HeaderRef}
          stageContentRef={s5StageContentRef}
          chromeBottomRef={s5ChromeBottomRef}
        />
      </div>

      {/* Editorial scroll progress rail — fades in once the exhibition takes over */}
      <ScrollProgressRail
        hostRef={scrollHostRef}
        visible={exhibitionActive && !selectedPayload && !founderOpen}
      />

      {/* Shared-Element FLIP Full-Screen Project Detail Experience */}
      {selectedPayload && (
        <ProjectDetailOverlay
          work={selectedPayload.work}
          originRect={selectedPayload.originRect}
          getLiveOriginRect={() =>
            coverRectGetterRef.current(selectedPayload.work.id)
          }
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onCloseComplete={handleCloseDetailComplete}
        />
      )}

      {/* THE MAN BEHIND — founder film + story */}
      {founderOpen && (
        <FounderExperience
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onClose={handleCloseFounder}
          onStartProject={() => {
            // the overlay has closed: take the visitor to the studio's inquiry section
            window.requestAnimationFrame(() => {
              const host = scrollHostRef.current;
              const el = document.getElementById('launch-a-project');
              if (host && el) host.scrollTo({ top: el.offsetTop, behavior: reducedMotion ? 'auto' : 'smooth' });
            });
          }}
        />
      )}

      {/* Full-screen reading experience (WRITTEN WORD / JOURNAL) */}
      {readingEntry && (
        <ReadingOverlay
          entry={readingEntry}
          pool={ALL_ENTRIES}
          onClose={closeReading}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Authentic 35mm monochrome analog grain over the entire Awakening & Exhibition */}
      <FilmGrainOverlay />
    </div>
  );
};
