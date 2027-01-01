import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EXHIBITION_WORKS, ExhibitionWork } from '../data/exhibitionWorks';
import { FlipOriginRect } from './ProjectDetailOverlay';
import { directionalBlur } from '../motion/editorial';
import { FounderTeaser } from '../founder/FounderTeaser';
import { DoTheMaths } from '../maths/DoTheMaths';
import { WritingSections } from './reading/WritingSections';
import { ProvenanceSection } from './ProvenanceSection';


export interface SelectedWorkPayload {
  work: ExhibitionWork;
  index: number;
  originRect: FlipOriginRect;
}

interface KineticExhibitionProps {
  scrollHostRef: React.RefObject<HTMLDivElement | null>;
  isMobile: boolean;
  reducedMotion: boolean;
  hiddenCoverId: string | null;
  onSelectWork: (payload: SelectedWorkPayload) => void;
  onRegisterCoverRectGetter: (getter: (workId: string) => FlipOriginRect | null) => void;
  onReplay: () => void;
  onReturnToEntrance: () => void;
  onOpenFounder: () => void;
  /** Open a WRITTEN WORD / JOURNAL entry in the reading overlay */
  onOpenReading: (id: string) => void;
  /** Refs passed down so AwakeningStage Scene 05 entrance can illuminate the stage as one unified system */
  lightRef: React.RefObject<HTMLDivElement | null>;
  headerRef: React.RefObject<HTMLElement | null>;
  stageContentRef: React.RefObject<HTMLDivElement | null>;
  chromeBottomRef: React.RefObject<HTMLDivElement | null>;
}

const TOTAL_WORKS = EXHIBITION_WORKS.length;
const FOCUS_START = 0.0;
const FOCUS_END = TOTAL_WORKS - 0.85; // 9.15 - Project 10 sits in upper-middle right as pinned stage releases

export const KineticExhibition: React.FC<KineticExhibitionProps> = ({
  scrollHostRef,
  isMobile,
  reducedMotion,
  hiddenCoverId,
  onSelectWork,
  onRegisterCoverRectGetter,
  onReplay,
  onReturnToEntrance,
  onOpenFounder,
  onOpenReading,
  lightRef,
  headerRef,
  stageContentRef,
  chromeBottomRef,
}) => {
  const pinStageRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const imgBoxRefs = useRef<Array<HTMLDivElement | null>>([]);
  const runwayRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);

  const stageMetricsRef = useRef<{
    stageW: number;
    stageH: number;
    baseW: number[];
    baseH: number[];
  }>({
    stageW: 1440,
    stageH: 900,
    baseW: new Array(TOTAL_WORKS).fill(480),
    baseH: new Array(TOTAL_WORKS).fill(270),
  });

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [stageViewportHeight, setStageViewportHeight] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);




  // Register live post-transform bounding-rect lookup for exact reverse-FLIP back into the stack
  useEffect(() => {
    onRegisterCoverRectGetter((workId: string) => {
      const idx = EXHIBITION_WORKS.findIndex((w) => w.id === workId);
      if (idx < 0) return null;
      const box = imgBoxRefs.current[idx];
      if (!box) return null;
      const r = box.getBoundingClientRect();
      return {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      };
    });
  }, [onRegisterCoverRectGetter]);

  // Measure base 16:9 pixel dimensions for all 10 covers relative to the stage container width
  const syncBaseDimensions = useCallback(() => {
    const scrollerEl = scrollHostRef.current;
    const pinStageEl = pinStageRef.current;
    const stageW = pinStageEl?.clientWidth || scrollerEl?.clientWidth || window.innerWidth;
    const stageH = scrollerEl?.clientHeight || pinStageEl?.clientHeight || window.innerHeight;

    const baseW = new Array<number>(TOTAL_WORKS);
    const baseH = new Array<number>(TOTAL_WORKS);

    for (let i = 0; i < TOTAL_WORKS; i++) {
      const work = EXHIBITION_WORKS[i];
      const wCqw = isMobile ? work.mobileWidthCqw : work.desktopWidthCqw;
      const w = stageW * (wCqw / 100);
      const h = w * (9 / 16);
      baseW[i] = w;
      baseH[i] = h;

      const el = itemRefs.current[i];
      if (el) {
        el.style.width = `${w.toFixed(2)}px`;
        el.style.height = `${h.toFixed(2)}px`;
      }
    }

    stageMetricsRef.current = { stageW, stageH, baseW, baseH };
  }, [isMobile, scrollHostRef]);

  /**
   * Exact REF-V01 (Joffrey Spitzer) Zero-Gap Variable-Scale Vertical Choreography:
   * - All 10 covers share one razor-straight vertical left-edge anchor (`transform-origin: left top`).
   * - As scroll progress advances (or reverses), each cover dynamically expands to 100% of its
   *   assigned proportion in the focal zone and contracts smoothly (~54% desktop / ~62% mobile)
   *   as it enters from below or exits above.
   * - Cumulative vertical stacking uses each cover's live scaled height + exact narrow gap (5px / 4px)
   *   so consecutive images NEVER pull apart into empty gaps and remain GPU-composited at 60/120fps.
   */
  const applyProgress = useCallback(
    (progress: number) => {
      const clampedP = Math.max(0, Math.min(1, progress));

      const { stageH, baseH } = stageMetricsRef.current;
      const focusFloat = FOCUS_START + clampedP * (FOCUS_END - FOCUS_START);

      // Anchor matches Frame 1 (generous open space above Cover 01) -> mid-stream -> Frame 6 release
      const anchorRatio =
        clampedP < 0.14
          ? 0.56 - (clampedP / 0.14) * 0.11
          : 0.45 - ((clampedP - 0.14) / 0.86) * 0.06;
      const anchorY = stageH * anchorRatio;

      const minScale = reducedMotion ? 1 : isMobile ? 0.62 : 0.54;
      const spread = isMobile ? 1.5 : 1.42;
      const gap = isMobile ? 4 : 5;

      const scales = new Array<number>(TOTAL_WORKS);
      const scaledH = new Array<number>(TOTAL_WORKS);
      const cumY = new Array<number>(TOTAL_WORKS);

      let runningY = 0;
      for (let i = 0; i < TOTAL_WORKS; i++) {
        const dist = i - focusFloat;
        const bell = Math.exp(-(dist * dist) / spread);
        const s = reducedMotion ? 1 : minScale + (1 - minScale) * bell;
        scales[i] = s;
        scaledH[i] = baseH[i] * s;
        cumY[i] = runningY;
        runningY += scaledH[i] + gap;
      }

      // Compute exact stack coordinate for focusFloat via smooth piecewise interpolation
      const clampedFocus = Math.max(0, Math.min(TOTAL_WORKS - 1, focusFloat));
      const idxLow = Math.floor(clampedFocus);
      const idxHigh = Math.min(TOTAL_WORKS - 1, idxLow + 1);
      const frac = clampedFocus - idxLow;

      const centerLow = cumY[idxLow] + scaledH[idxLow] * 0.5;
      const centerHigh = cumY[idxHigh] + scaledH[idxHigh] * 0.5;
      let focusStackY = centerLow + (centerHigh - centerLow) * frac;

      if (focusFloat > TOTAL_WORKS - 1) {
        focusStackY += (focusFloat - (TOTAL_WORKS - 1)) * (scaledH[TOTAL_WORKS - 1] + gap);
      }

      // Apply exact GPU-composited transforms (zero layout reflow, exact 5px physical spacing)
      for (let i = 0; i < TOTAL_WORKS; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const y = anchorY + (cumY[i] - focusStackY);
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scales[i].toFixed(4)})`;

        // Gentle parallax layering: the photograph drifts inside its frame
        // against the direction of travel (±3%), so each cover reads with depth.
        const img = imgRefs.current[i];
        if (img && !reducedMotion) {
          const centre = y + scaledH[i] * 0.5;
          const rel = Math.max(-1.4, Math.min(1.4, (centre - anchorY) / stageH));
          img.style.translate = `0 ${(-rel * 2.6).toFixed(3)}%`;
        }
      }

      // Update active-project index strictly when nearest cover integer changes
      const nearestIdx = Math.max(0, Math.min(TOTAL_WORKS - 1, Math.round(focusFloat)));
      if (nearestIdx !== activeIndexRef.current) {
        activeIndexRef.current = nearestIdx;
        setActiveIndex(nearestIdx);
      }
    },
    [isMobile, reducedMotion]
  );

  // The parent supplies the scroll host. After commit both refs are attached.
  // Scroll drives a *target*; the stack follows with an exponential ease-out
  // (frame-rate independent), so fast flicks decelerate silkily to a soft settle.
  useEffect(() => {
    const host = scrollHostRef.current;
    const runway = runwayRef.current;
    if (!host || !runway) return;
    let frame = 0;
    let running = false;
    let target = 0;
    let current = 0;
    let last = performance.now();
    const stream = streamRef.current;
    const blur = stream && !isMobile && !reducedMotion ? directionalBlur(stream, 'y') : null;

    const readTarget = () => {
      const distance = runway.offsetHeight - host.clientHeight;
      target = distance > 0 ? host.scrollTop / distance : 0;
    };
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const diff = target - current;
      if (reducedMotion || Math.abs(diff) < 0.00004) {
        current = target;
        applyProgress(current);
        blur?.set(0);
        running = false;
        return;
      }
      const k = 1 - Math.pow(1 - 0.1, dt / 16.667);
      current += diff * k;
      applyProgress(current);
      // motion blur only while the stack is genuinely moving fast
      blur?.set(Math.min(3.2, Math.max(0, Math.abs(diff * k) * 2600 - 0.4)));
      frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const height = host.clientHeight;
      if (!height) return;
      setStageViewportHeight(height);
      runway.style.height = Math.round(height * (isMobile ? 5.2 : 5.6)) + 'px';
      syncBaseDimensions();
      readTarget();
      current = target;
      applyProgress(current);
    };
    const onScroll = () => {
      readTarget();
      kick();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    host.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('scroll', onScroll);
      blur?.dispose();
    };
  }, [applyProgress, isMobile, reducedMotion, scrollHostRef, syncBaseDimensions]);

  // Header collision guard: when the pinned stage releases, the lower chrome ("Works.", "10 / 10", the
  // project index) rides up the screen. It dissolves well before it can reach the fixed top-right strip
  // (Mute / Replay / Settings), so the two can never overlap. Scroll-linked, smoothstep-shaped, never linear.
  useEffect(() => {
    const host = scrollHostRef.current;
    const chrome = chromeBottomRef.current;
    if (!host || !chrome) return;
    let frame = 0;
    const apply = () => {
      const vh = host.clientHeight || 1;
      const top = chrome.getBoundingClientRect().top - host.getBoundingClientRect().top;
      // fully visible while it is in its resting place, gone by the time it is a third of the way up the screen
      const raw = Math.max(0, Math.min(1, (top - vh * 0.3) / (vh * 0.22)));
      const t = raw * raw * (3 - 2 * raw);
      chrome.style.setProperty('--chrome-fade', t.toFixed(3));
      Array.from(chrome.children).forEach((child) => {
        (child as HTMLElement).style.visibility = t < 0.02 ? 'hidden' : '';
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    apply();
    host.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(host);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener('scroll', onScroll);
      ro.disconnect();
      chrome.style.removeProperty('--chrome-fade');
    };
  }, [scrollHostRef, chromeBottomRef]);

  const handleJumpToProject = (index: number) => {
    const host = scrollHostRef.current;
    const runway = runwayRef.current;
    if (!host || !runway) return;
    host.scrollTo({
      top: ((index - FOCUS_START) / (FOCUS_END - FOCUS_START)) *
        (runway.offsetHeight - host.clientHeight),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleCoverClick = (work: ExhibitionWork, index: number) => {
    const box = imgBoxRefs.current[index];
    if (!box) return;
    const rect = box.getBoundingClientRect();
    onSelectWork({
      work,
      index,
      originRect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
    });
  };

  const activeWork = EXHIBITION_WORKS[activeIndex] ?? EXHIBITION_WORKS[0];

  // Compact 5-item sliding window for the right-side active index (matching REF-V01's airy restraint)
  const windowSize = 5;
  const maxWindowStart = Math.max(0, TOTAL_WORKS - windowSize);
  const windowStart = Math.max(
    0,
    Math.min(maxWindowStart, activeIndex - Math.floor(windowSize / 2))
  );
  const visibleIndexItems = EXHIBITION_WORKS.slice(windowStart, windowStart + windowSize);

  return (
    <div className="relative w-full bg-[#050505]">
      {/* =================================================================== */}
      {/* PINNED KINETIC EXHIBITION STAGE (REF-V01 Joffrey Spitzer Reference) */}
      {/* =================================================================== */}
      <div ref={runwayRef}>
      <section
        ref={pinStageRef}
        aria-label="G. STUDIO Selected Works Exhibition"
        className="sticky top-0 w-full overflow-hidden bg-[#050505]"
        style={{ height: stageViewportHeight > 0 ? `${stageViewportHeight}px` : '100svh' }}
      >
        {/* Subtle overhead gallery illumination */}
        <div
          ref={lightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 48% at 54% 40%, rgba(242, 239, 233, 0.045) 0%, rgba(242, 239, 233, 0.01) 52%, rgba(5, 5, 5, 0) 82%)',
          }}
        />

        {/* Restrained Editorial Top Bar */}
        <header
          ref={headerRef}
          className="gs-exhibition-chrome-safe pointer-events-none absolute inset-x-0 top-0 z-30 flex items-baseline justify-between px-[5%] md:px-[4%] pt-4 md:pt-5"
        >
          <h1 className="studio-wordmark studio-gallery-mark text-[#F2EFE9]">
            G<span className="text-[#D43522]">.</span> STUDIO
          </h1>
          <span className="hidden md:inline-block font-mono-index text-[10px] tracking-[0.14em] text-[#6E6A63] pr-40">
            EXHIBITION · 01 TO 10
          </span>
        </header>

        {/* Continuous Vertical 10-Image Stream (Razor-Sharp Shared Left-Edge Anchor) */}
        <div
          ref={stageContentRef}
          className="relative z-10 h-full w-full will-change-[transform,opacity]"
        >
          <div
            ref={streamRef}
            className="absolute inset-y-0"
            style={{
              left: isMobile ? '15cqw' : '39.5cqw',
            }}
          >
            {EXHIBITION_WORKS.map((work, idx) => {
              const isHiddenForFlip = hiddenCoverId === work.id;

              return (
                <button
                  key={work.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleCoverClick(work, idx)}
                  aria-label={`${work.index} ${work.title}`}
                  className="group absolute left-0 top-0 block p-0 m-0 border-0 rounded-none bg-transparent text-left cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#D43522] focus-visible:outline-offset-2 will-change-transform"
                  style={{
                    transformOrigin: 'left top',
                    opacity: isHiddenForFlip ? 0 : 1,
                  }}
                >
                  {/* Sharp 16:9 unobstructed photographic cover — zero borders, zero overlays, zero shadows */}
                  <div
                    ref={(el) => {
                      imgBoxRefs.current[idx] = el;
                    }}
                    className="relative h-full w-full overflow-hidden bg-[#0D0D0D]"
                  >
                    <img
                      ref={(el) => {
                        imgRefs.current[idx] = el;
                      }}
                      src={work.image}
                      alt={`${work.index} ${work.title}`}
                      decoding="async"
                      className="absolute inset-x-0 top-[-3%] block h-[106%] w-full object-cover [transition:scale_900ms_var(--ease-editorial)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lower-Left "Works." Label & Lower-Right Compact Active-Project Index */}
        <div
          ref={chromeBottomRef}
          className="gs-exhibition-chrome-safe pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-[5%] md:px-[4%] pb-5 md:pb-7 [&>*]:opacity-[var(--chrome-fade,1)]"
        >
          {/* Lower-left restrained "Works." label (scrolls up naturally when pinned stage releases) */}
          <div className="select-none">
            <p className="font-display font-light text-[clamp(2.1rem,4.4cqw,4rem)] leading-[0.9] tracking-[-0.04em] text-[#F2EFE9]">
              Works<span className="text-[#D43522]">.</span>
            </p>
          </div>

          {/* Lower-right compact sliding active-project index (REF-V01 airy micro-editorial rhythm) */}
          {!isMobile ? (
            <nav
              aria-label="Exhibition project index"
              className="pointer-events-auto flex flex-col items-end text-right select-none"
            >
              <span className="font-mono-index text-[9.5px] tracking-[0.16em] text-[#6E6A63] mb-2">
                {activeWork.index} / 10
              </span>
              <ul className="space-y-[3px]">
                {visibleIndexItems.map((work, localIdx) => {
                  const realIdx = windowStart + localIdx;
                  const isActive = realIdx === activeIndex;
                  const distance = Math.abs(realIdx - activeIndex);
                  return (
                    <li key={work.id}>
                      <button
                        type="button"
                        onClick={() => handleJumpToProject(realIdx)}
                        className={`font-display text-[11px] leading-[1.3] tracking-[0.01em] transition-colors duration-500 cursor-pointer ${
                          isActive
                            ? 'text-[#F2EFE9] font-normal'
                            : distance === 1
                              ? 'text-[#F2EFE9]/34 hover:text-[#F2EFE9]/80 font-light'
                              : 'text-[#F2EFE9]/18 hover:text-[#F2EFE9]/65 font-light'
                        }`}
                      >
                        <span
                          className={`font-mono-index text-[9.5px] mr-2 ${
                            isActive ? 'text-[#D43522]' : 'text-inherit'
                          }`}
                        >
                          {work.index}
                        </span>
                        {work.title}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : (
            /* Mobile compact active-project index preserving open negative space */
            <div className="pointer-events-auto text-right select-none max-w-[54%]">
              <p className="font-mono-index text-[9px] tracking-[0.16em] text-[#7D7870]">
                <span className="text-[#D43522]">{activeWork.index}</span> / 10
              </p>
              <p className="mt-0.5 font-display text-[12px] font-light tracking-[-0.01em] text-[#F2EFE9] truncate">
                {activeWork.title}
              </p>
              {EXHIBITION_WORKS[activeIndex + 1] && (
                <button
                  type="button"
                  onClick={() => handleJumpToProject(activeIndex + 1)}
                  className="mt-0.5 font-display text-[10.5px] font-light text-[#F2EFE9]/30 truncate block ml-auto cursor-pointer"
                >
                  {EXHIBITION_WORKS[activeIndex + 1].title}
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      </div>

      {/* =================================================================== */}
      {/* SCENE 01 — THE MAN BEHIND (founder teaser)                          */}
      {/* =================================================================== */}
      <FounderTeaser
        scrollHostRef={scrollHostRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        viewportHeight={stageViewportHeight}
        onOpen={onOpenFounder}
      />
      <ProvenanceSection isMobile={isMobile} />
      
      {/* =================================================================== */}
      {/* DO THE MATHS — illustrative value calculator                        */}
      {/* =================================================================== */}
      <DoTheMaths
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onLaunchProject={() => {
          const host = scrollHostRef.current;
          const next = document.getElementById('launch-a-project');
          if (host && next) host.scrollTo({ top: next.offsetTop, behavior: reducedMotion ? 'auto' : 'smooth' });
        }}
      />

      {/* =================================================================== */}
      {/* WRITTEN WORD & JOURNAL — curated essays + dated field notes         */}
      {/* (auto-templated reading overlays via onOpenReading)                 */}
      {/* =================================================================== */}
      <WritingSections isMobile={isMobile} onOpenReading={onOpenReading} />

      {/* =================================================================== */}
      {/* NATURAL RELEASE — EDITORIAL STATEMENT & ARCHITECTURAL COLOPHON      */}
      {/* (Rises seamlessly beneath the releasing pinned stage as in REF-V01) */}
      {/* =================================================================== */}
      <section
        id="launch-a-project"
        aria-label="Studio Statement and Colophon"
        className="relative z-10 w-full bg-[#050505] px-[6%] md:px-[4%] pt-24 md:pt-36 pb-16 md:pb-24"
      >
        <div className="mx-auto w-full max-w-[1360px]">
          <div className={`grid gap-12 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={isMobile ? '' : 'col-span-5 col-start-2'}>
              <p className="font-display text-[clamp(1.15rem,1.85cqw,1.65rem)] font-light leading-[1.45] tracking-[-0.02em] text-[#D8D4CC]">
                Fine-tuned aesthetics and restrained interactive craft, built with
                architectural rigor, deliberate negative space, and enduring
                typographic clarity.
              </p>
            </div>
            <div className={isMobile ? '' : 'col-span-4 col-start-8 flex flex-col justify-end'}>
              <p className="font-serif-editorial italic text-[clamp(2rem,3.4cqw,3.2rem)] leading-[0.95] text-[#F2EFE9]">
                Taste isn’t<span className="text-[#D43522]">.</span>
              </p>
              <p className="mt-3 font-mono-index text-[10px] tracking-[0.14em] text-[#6E6A63]">
                G. STUDIO · INDEPENDENT VISUAL PRACTICE
              </p>
            </div>
          </div>

          <footer className="mt-24 md:mt-36 pt-8 border-t border-[#F2EFE9]/10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
            <div>
              <p className="font-display text-[clamp(1.75rem,3.4cqw,3rem)] font-bold leading-[0.88] tracking-[-0.045em] text-[#F2EFE9]">
                G<span className="text-[#D43522]">.</span> STUDIO
              </p>
              <p className="mt-2.5 text-[11.5px] text-[#78736B]">
                Templates are everywhere. Taste isn’t.
              </p>
            </div>

            <div className="flex items-center gap-6 font-mono-index text-[10px] tracking-[0.14em]">
              <button
                type="button"
                onClick={onReplay}
                className="text-[#F2EFE9] hover:text-[#D43522] transition-colors cursor-pointer"
              >
                Replay sequence
              </button>
              <button
                type="button"
                onClick={onOpenFounder}
                className="text-[#F2EFE9] hover:text-[#D43522] transition-colors cursor-pointer"
              >
                The man behind
              </button>
              <button
                type="button"
                onClick={onReturnToEntrance}
                className="text-[#8E8981] hover:text-[#F2EFE9] transition-colors cursor-pointer"
              >
                Return to entrance
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};
