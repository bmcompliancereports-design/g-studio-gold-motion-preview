import React, { useLayoutEffect, useRef, useState } from 'react';
import { fitWords } from './fitText';
import { FOUNDER, P1_CUTOUT, PORTRAITS, coverPosition } from './portraits';
import { useScrollFx } from './useScrollFx';

interface FounderTeaserProps {
  scrollHostRef: React.RefObject<HTMLDivElement | null>;
  isMobile: boolean;
  reducedMotion: boolean;
  viewportHeight: number;
  onOpen: () => void;
}

/**
 * SCENE 01 — THE TEASER.
 * Full-bleed Portrait 01 with "THE MAN" set behind the figure (via a matte cut from the
 * same photograph) and "BEHIND." set in front, both cropped by the frame. Everything here is
 * scroll-driven and reversible.
 */
export const FounderTeaser: React.FC<FounderTeaserProps> = ({
  scrollHostRef,
  isMobile,
  reducedMotion,
  viewportHeight,
  onOpen,
}) => {
  const p = PORTRAITS.p1;
  const sectionRef = useRef<HTMLElement>(null);
  const [pos, setPos] = useState<string>('70% 30%');

  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () =>
      setPos(
        coverPosition(
          el.clientWidth,
          // mobile: the photograph sits on the lower 72% band, so frame against that box
          isMobile ? el.clientHeight * 0.72 : el.clientHeight,
          p.focus,
          isMobile ? { x: 0.62, y: 0.3 } : { x: 0.76, y: 0.33 }
        )
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile, p.focus]);

  // Display words are sized to the frame, so no headline is ever sliced by a border or the viewport edge
  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const run = () => fitWords(el);
    run();
    const ro = new ResizeObserver(run);
    ro.observe(el);
    void document.fonts?.ready.then(run);
    return () => ro.disconnect();
  }, [isMobile]);

  useScrollFx(scrollHostRef, !reducedMotion, [isMobile]);

  const imgCls = 'absolute inset-0 h-full w-full object-cover select-none pointer-events-none';
  const band = isMobile ? 'inset-x-0 bottom-0 h-[72%] band-fade' : 'inset-0';

  return (
    <section
      ref={sectionRef}
      data-fx-scene
      aria-labelledby="founder-teaser-title"
      className="relative z-10 w-full overflow-hidden"
      style={{ height: viewportHeight > 0 ? viewportHeight : '100dvh', backgroundColor: isMobile ? '#5E0102' : p.edge }}
    >
      {/* Photograph (camera settles as the section arrives) */}
      <div className={`absolute will-change-transform ${band}`} data-fx-scale="1.09,1" data-fx-range="0,0.5">
        <img src={p.src} alt={p.alt} className={imgCls} style={{ objectPosition: pos }} draggable={false} />
      </div>

      {/* "THE MAN" — behind the figure */}
      <p
        aria-hidden="true"
        data-fit
        data-fit-max-cqw={isMobile ? 29 : 16.5}
        data-fx-x={isMobile ? '4,-4' : '4,-4'}
        className={`pointer-events-none absolute font-display font-light leading-[0.78] tracking-[-0.055em] text-[#F2EFE9] select-none whitespace-nowrap ${
          isMobile
            ? 'left-[6%] top-[8.5%] text-[29cqw]'
            : 'left-[4.2%] top-[24%] text-[16.5cqw]'
        }`}
      >
        {isMobile ? (
          <>
            THE
            <br />
            MAN
          </>
        ) : (
          'THE MAN'
        )}
      </p>

      {/* The figure itself, cut from the same photograph, so the type passes behind him */}
      <div className={`absolute will-change-transform ${band}`} data-fx-scale="1.09,1" data-fx-range="0,0.5">
        <img src={P1_CUTOUT} alt="" aria-hidden="true" className={imgCls} style={{ objectPosition: pos }} draggable={false} />
      </div>

      {/* Architectural frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute border border-[#F2EFE9]/45 ${
          isMobile ? 'inset-x-[4.5%] top-[4%] bottom-[11%]' : 'inset-x-[6%] top-[10%] bottom-[13%]'
        }`}
      />

      {/* "BEHIND." — in front of the figure, cropped by the frame's lower edge */}
      <div
        className={`pointer-events-none absolute overflow-hidden ${
          isMobile ? 'inset-x-[4.5%] top-[4%] bottom-[11%]' : 'inset-x-[6%] top-[10%] bottom-[13%]'
        }`}
      >
        <h2
          id="founder-teaser-title"
          data-fit
          data-fit-max-cqw={isMobile ? 27.5 : 16.5}
          data-fx-x="-2,2"
          className={`absolute font-display font-light leading-[0.8] tracking-[-0.055em] text-[#F2EFE9] select-none whitespace-nowrap ${
            isMobile ? 'left-4 bottom-4 text-[22cqw]' : 'left-5 bottom-5 text-[14cqw]'
          }`}
        >
          <span className="sr-only">The man </span>BEHIND<span className="text-[#070707]">.</span>
        </h2>
      </div>

      {/* Editorial annotations, anchored to the frame */}
      <div
        className={`absolute ${
          isMobile ? 'inset-x-[4.5%] top-[4%] bottom-[11%]' : 'inset-x-[6%] top-[10%] bottom-[13%]'
        }`}
      >
        <div className="absolute inset-x-0 top-0 flex items-start justify-between px-4 pt-3 md:px-5 md:pt-4">
          <p className="font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9]">
            (04) <span className="text-[#F2EFE9]/80">THE MAN BEHIND</span>
          </p>
          {!isMobile && (
            <p className="text-right text-[12.5px] leading-[1.45] text-[#F2EFE9]">
              {FOUNDER.name}
              <br />
              {FOUNDER.title}
              <br />
              <span className="text-[#F2EFE9]/80">{FOUNDER.location}</span>
            </p>
          )}
        </div>

        <div
          className={`absolute ${
            isMobile ? 'left-4 right-4 bottom-[26%]' : 'left-5 top-[47%] max-w-[30%]'
          }`}
          data-fx-y={isMobile ? '0,0' : '14,-14'}
        >
          <p
            className={`font-display font-light leading-[1.12] tracking-[-0.02em] text-[#F2EFE9] ${
              isMobile ? 'text-[19px] max-w-[62%]' : 'text-[clamp(18px,1.9cqw,30px)]'
            }`}
          >
            I started with words.
            <br />
            Now I build worlds around them.
          </p>
          <button
            type="button"
            onClick={onOpen}
            className="group mt-5 inline-flex min-h-[48px] items-center gap-3 border border-[#F2EFE9]/35 bg-[#070707]/35 py-2 pl-3 pr-4 text-left backdrop-blur-[2px] transition-colors duration-500 hover:bg-[#070707]/70 hover:border-[#F2EFE9]/70 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F2EFE9] cursor-pointer"
          >
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center border border-[#F2EFE9]/40">
              <svg viewBox="0 0 12 12" className="h-3 w-3 fill-[#F2EFE9]"><path d="M3 1.5v9l7-4.5z" /></svg>
            </span>
            <span>
              <span className="block text-[13px] text-[#F2EFE9]">Meet the founder</span>
              <span className="block font-mono-index text-[10.5px] tracking-[0.1em] text-[#F2EFE9]/75">
                10 s portrait film
              </span>
            </span>
          </button>
        </div>
      </div>

      {isMobile && (
        <p className="absolute inset-x-[4.5%] bottom-[4%] flex justify-between font-mono-index text-[10.5px] tracking-[0.12em] text-[#F2EFE9]/85">
          <span>{FOUNDER.name}</span>
          <span>{FOUNDER.location}</span>
        </p>
      )}
    </section>
  );
};
