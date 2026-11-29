import React, { useLayoutEffect, useRef, useState } from 'react';
import { fitWords } from './fitText';
import { P1_CUTOUT, PORTRAITS, coverPosition } from './portraits';
import { useScrollFx } from './useScrollFx';

interface FounderTeaserProps {
  scrollHostRef: React.RefObject<HTMLDivElement | null>;
  isMobile: boolean;
  reducedMotion: boolean;
  viewportHeight: number;
  onOpen: () => void;
}

/**
 * SCENE 01 — THE COVER POSTER.
 * Full-bleed red silhouette portrait inside a hairline frame. "THE MAN / BEHIND" is set at the top, behind the
 * figure (via a matte cut from the same photograph), and "G. STUDIO" is set at the bottom in front of him.
 * Nothing else: the whole poster opens the 10-second portrait film. Every word is sized to the frame by
 * fitWords, so no letter can touch or cross the border. Scroll-driven and reversible.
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
  const frame = isMobile ? 'inset-x-[4.5%] top-[4%] bottom-[11%]' : 'inset-x-[6%] top-[10%] bottom-[13%]';

  return (
    <section
      ref={sectionRef}
      data-fx-scene
      className="group/poster relative z-10 w-full overflow-hidden"
      style={{ height: viewportHeight > 0 ? viewportHeight : '100dvh', backgroundColor: isMobile ? '#5E0102' : p.edge }}
    >
      {/* Photograph (camera settles as the section arrives) */}
      <div className={`absolute will-change-transform ${band}`} data-fx-scale="1.09,1" data-fx-range="0,0.5">
        <img src={p.src} alt={p.alt} className={imgCls} style={{ objectPosition: pos }} draggable={false} />
      </div>

      {/* Top display, behind the figure. Two lines, one heading. */}
      <div className={`pointer-events-none absolute ${frame}`}>
        <h2
          id="founder-teaser-title"
          data-fit
          data-fit-right={isMobile ? 16 : 40}
          data-fit-max-cqw={isMobile ? 24 : 12.4}
          data-fx-x="4,-4"
          className={`absolute left-4 select-none whitespace-nowrap font-display font-light leading-[0.8] tracking-[-0.055em] text-[#F2EFE9] md:left-5 ${
            isMobile ? 'top-6 text-[22cqw]' : 'top-8 text-[12cqw]'
          }`}
        >
          <span className="sr-only">The man behind G. STUDIO</span>
          <span aria-hidden="true" className="block">THE MAN</span>
          <span aria-hidden="true" className="mt-[0.06em] block">BEHIND</span>
        </h2>
      </div>

      {/* The figure itself, cut from the same photograph, so the type passes behind him */}
      <div className={`pointer-events-none absolute will-change-transform ${band}`} data-fx-scale="1.09,1" data-fx-range="0,0.5">
        <img src={P1_CUTOUT} alt="" aria-hidden="true" className={imgCls} style={{ objectPosition: pos }} draggable={false} />
      </div>

      {/* Architectural frame */}
      <div aria-hidden="true" className={`pointer-events-none absolute border border-[#F2EFE9]/45 ${frame}`} />

      {/* Bottom display, in front of the figure, fully inside the frame */}
      <div className={`pointer-events-none absolute ${frame}`}>
        <p
          aria-hidden="true"
          data-fit
          data-fit-right={isMobile ? 16 : 20}
          data-fit-max-cqw={isMobile ? 21 : 14.6}
          data-fx-x="-2,2"
          className={`absolute bottom-5 left-4 select-none whitespace-nowrap font-display font-light leading-[0.8] tracking-[-0.055em] text-[#F2EFE9] md:left-5 ${
            isMobile ? 'text-[19cqw]' : 'text-[13cqw]'
          }`}
        >
          G. STUDIO
        </p>
      </div>

      {/* The whole poster is the trigger: no button box, a quiet cursor and a focus ring only */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open the portrait film: the man behind G. STUDIO"
        className="absolute inset-0 z-20 cursor-pointer bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-[#F2EFE9]"
      />
    </section>
  );
};
