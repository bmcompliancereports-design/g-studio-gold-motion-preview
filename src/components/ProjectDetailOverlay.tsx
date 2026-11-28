import gsap from 'gsap';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ExhibitionWork } from '../data/exhibitionWorks';
import { EASE_EXIT, EASE_OUT, maskRise } from '../motion/editorial';

export interface FlipOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ProjectDetailOverlayProps {
  work: ExhibitionWork;
  originRect: FlipOriginRect;
  getLiveOriginRect: () => FlipOriginRect | null;
  isMobile: boolean;
  reducedMotion: boolean;
  onCloseComplete: () => void;
}

export const ProjectDetailOverlay: React.FC<ProjectDetailOverlayProps> = ({
  work,
  originRect,
  getLiveOriginRect,
  isMobile,
  reducedMotion,
  onCloseComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const flipMediaRef = useRef<HTMLDivElement>(null);
  const chromeTopRef = useRef<HTMLDivElement>(null);
  const editorialBodyRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef<boolean>(false);

  const [settled, setSettled] = useState<boolean>(reducedMotion);

  // Measure target hero slot relative to overlay container & run shared-element FLIP enter
  useLayoutEffect(() => {
    const overlayEl = overlayRef.current;
    const backdropEl = backdropRef.current;
    const slotEl = heroSlotRef.current;
    const flipEl = flipMediaRef.current;
    const topEl = chromeTopRef.current;
    const bodyEl = editorialBodyRef.current;

    if (!overlayEl || !backdropEl || !slotEl || !flipEl || !topEl || !bodyEl) return;

    if (reducedMotion) {
      gsap.set(backdropEl, { opacity: 1 });
      gsap.set([topEl, bodyEl], { opacity: 1, y: 0 });
      setSettled(true);
      return;
    }

    const overlayBox = overlayEl.getBoundingClientRect();
    const targetBox = slotEl.getBoundingClientRect();

    const startLeft = originRect.left - overlayBox.left;
    const startTop = originRect.top - overlayBox.top;
    const endLeft = targetBox.left - overlayBox.left;
    const endTop = targetBox.top - overlayBox.top;

    const topLines = Array.from(topEl.querySelectorAll<HTMLElement>('span, h1, button'));
    const bodyLines = Array.from(bodyEl.querySelectorAll<HTMLElement>('p, li, button'));
    const flipImg = flipEl.querySelector('img');

    gsap.set(backdropEl, { opacity: 0 });
    gsap.set([topEl, bodyEl], { opacity: 1, y: 0 });
    gsap.set([...topLines, ...bodyLines], { opacity: 0 });
    gsap.set(flipEl, {
      left: startLeft,
      top: startTop,
      width: originRect.width,
      height: originRect.height,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        // Hand off to the in-flow hero and hide the floating copy for real
        // (inline opacity would otherwise beat the opacity-0 class and freeze it on screen).
        gsap.set(flipEl, { opacity: 0 });
        setSettled(true);
      },
    });

    tl.to(backdropEl, { opacity: 1, duration: 0.7, ease: EASE_OUT }, 0)
      .to(
        flipEl,
        {
          left: endLeft,
          top: endTop,
          width: targetBox.width,
          height: targetBox.height,
          duration: 1.05,
          ease: EASE_OUT,
        },
        0
      );
    if (flipImg) {
      tl.fromTo(flipImg, { scale: 1.06 }, { scale: 1, duration: 1.3, ease: EASE_OUT, clearProps: 'transform' }, 0);
    }
    tl.add(maskRise(topLines, { duration: 0.95, stagger: 0.06 }), 0.38).add(
      maskRise(bodyLines, { duration: 1.05, stagger: 0.035 }),
      0.5
    );

    return () => {
      tl.kill();
    };
  }, [originRect, reducedMotion]);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    if (reducedMotion) {
      onCloseComplete();
      return;
    }

    const overlayEl = overlayRef.current;
    const backdropEl = backdropRef.current;
    const slotEl = heroSlotRef.current;
    const flipEl = flipMediaRef.current;
    const topEl = chromeTopRef.current;
    const bodyEl = editorialBodyRef.current;

    if (!overlayEl || !backdropEl || !slotEl || !flipEl || !topEl || !bodyEl) {
      onCloseComplete();
      return;
    }

    // Re-capture current slot position (even if user scrolled inside detail view)
    const overlayBox = overlayEl.getBoundingClientRect();
    const currentSlotBox = slotEl.getBoundingClientRect();
    const liveDest = getLiveOriginRect() ?? originRect;

    const startLeft = currentSlotBox.left - overlayBox.left;
    const startTop = currentSlotBox.top - overlayBox.top;
    const destLeft = liveDest.left - overlayBox.left;
    const destTop = liveDest.top - overlayBox.top;

    // Switch back to floating FLIP layer anchored over the current hero rect
    setSettled(false);
    gsap.set(flipEl, {
      left: startLeft,
      top: startTop,
      width: currentSlotBox.width,
      height: currentSlotBox.height,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        onCloseComplete();
      },
    });

    tl.to([topEl, bodyEl], { opacity: 0, y: -10, duration: 0.32, ease: EASE_EXIT }, 0)
      .to(
        flipEl,
        {
          left: destLeft,
          top: destTop,
          width: liveDest.width,
          height: liveDest.height,
          duration: 0.85,
          ease: EASE_OUT,
        },
        0.12
      )
      .to(backdropEl, { opacity: 0, duration: 0.6, ease: EASE_OUT }, 0.3);
  }, [getLiveOriginRect, onCloseComplete, originRect, reducedMotion]);

  // Escape closes project detail and restores exact exhibition scroll position
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleClose]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${work.index} — ${work.title}`}
      className="absolute inset-0 z-[65] overflow-hidden"
    >
      {/* Solid dark architectural backdrop */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#050505]"
      />

      {/* Scrollable full-screen project monograph */}
      <div className="relative z-10 h-full w-full overflow-y-auto overflow-x-hidden">
        <div
          className={`mx-auto w-full max-w-[1360px] ${
            isMobile ? 'px-5 pt-5 pb-16' : 'px-[5.5%] pt-6 pb-24'
          }`}
        >
          {/* Restrained editorial header bar */}
          <div
            ref={chromeTopRef}
            className="flex items-baseline justify-between gap-4 pb-6 md:pb-8 border-b border-[#F2EFE9]/10"
          >
            <div className="flex items-baseline gap-4 min-w-0">
              <span className="font-mono-index text-[11px] tracking-[0.14em] text-[#D43522] shrink-0">
                {work.index} / 10
              </span>
              <h1 className="font-display text-[clamp(1.3rem,2.6cqw,2.2rem)] font-light tracking-[-0.03em] text-[#F2EFE9] truncate">
                {work.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="font-mono-index text-[10.5px] tracking-[0.14em] text-[#C8C3BC] hover:text-[#D43522] transition-colors shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>

          {/* Target 16:9 Hero Frame (exact FLIP destination) */}
          <div className="mt-6 md:mt-10 w-full">
            <div
              ref={heroSlotRef}
              className="relative w-full aspect-video overflow-hidden bg-[#0A0A0A]"
            >
              <img
                src={work.image}
                alt={work.title}
                className={`h-full w-full object-cover transition-opacity duration-75 ${
                  settled ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          </div>

          {/* Minimal Editorial Monograph Specification */}
          <div
            ref={editorialBodyRef}
            className={`mt-10 md:mt-14 grid gap-10 ${
              isMobile ? 'grid-cols-1' : 'grid-cols-12'
            }`}
          >
            <div className={isMobile ? '' : 'col-span-7'}>
              <p className="font-serif-editorial italic text-[clamp(1.5rem,2.7cqw,2.45rem)] leading-[1.18] tracking-[-0.015em] text-[#F2EFE9]">
                {work.statement}
              </p>
              <p className="mt-6 text-[14px] md:text-[15px] leading-[1.7] text-[#9A958D] max-w-[56ch]">
                {work.summary}
              </p>
            </div>

            <div
              className={`${
                isMobile ? 'pt-6 border-t border-[#F2EFE9]/10' : 'col-span-4 col-start-9'
              } space-y-6`}
            >
              <div className="grid grid-cols-2 gap-4 border-t border-[#F2EFE9]/10 pt-4">
                <div>
                  <p className="font-mono-index text-[9.5px] tracking-[0.14em] text-[#6D6962]">
                    DISCIPLINE
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-[#DEDAD2]">
                    {work.discipline}
                  </p>
                </div>
                <div>
                  <p className="font-mono-index text-[9.5px] tracking-[0.14em] text-[#6D6962]">
                    YEAR / ORIGIN
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-[#DEDAD2]">
                    {work.year} · {work.location}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#F2EFE9]/10 pt-4">
                <p className="font-mono-index text-[9.5px] tracking-[0.14em] text-[#6D6962]">
                  SCOPE
                </p>
                <ul className="mt-2 space-y-1">
                  {work.deliverables.map((item) => (
                    <li key={item} className="text-[12.5px] text-[#B8B3AB]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="font-mono-index text-[10.5px] tracking-[0.14em] text-[#F2EFE9] hover:text-[#D43522] transition-colors cursor-pointer"
                >
                  ← Return to Works
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shared-Element FLIP Transition Layer (renders sharp 16:9 image gliding between stack and hero) */}
      <div
        ref={flipMediaRef}
        aria-hidden="true"
        className={`pointer-events-none absolute z-30 overflow-hidden bg-[#0A0A0A] will-change-[left,top,width,height] ${
          settled ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src={work.image}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
};
