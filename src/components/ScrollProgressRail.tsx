import React, { useEffect, useRef } from 'react';

interface ScrollProgressRailProps {
  hostRef: React.RefObject<HTMLElement | null>;
  visible: boolean;
}

/**
 * Editorial scroll progress rail — Swiss-archive styling.
 *
 * A 1px hairline along the right edge fills with vermilion as the exhibition
 * scrolls, with a tabular mono percentage readout beneath. Purely decorative:
 * pointer-events disabled, hidden from assistive technology, desktop only
 * (touch devices already have native scroll indicators). Fades away during
 * cinematic scenes and full-screen overlays.
 */
export const ScrollProgressRail: React.FC<ScrollProgressRailProps> = ({ hostRef, visible }) => {
  const fillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let frame = 0;

    const update = () => {
      const max = host.scrollHeight - host.clientHeight;
      const progress = max > 0 ? Math.max(0, Math.min(1, host.scrollTop / max)) : 0;
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }
      if (labelRef.current) {
        labelRef.current.textContent = String(Math.round(progress * 100)).padStart(3, '0');
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    // Keep the readout honest when content reflows (covers expanding, etc.)
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    ro.observe(host);
    host.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      host.removeEventListener('scroll', onScroll);
    };
  }, [hostRef]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute right-[10px] top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 transition-opacity duration-700 md:right-[14px] md:gap-3 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Hairline track */}
      <div className="relative h-[22vh] w-px overflow-hidden bg-[#F2EFE9]/14 md:h-[30vh]">
        <div
          ref={fillRef}
          className="absolute inset-0 origin-top bg-[#D43522]"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>

      {/* Tabular percentage readout */}
      <span
        ref={labelRef}
        className="font-mono-index text-[9px] leading-none tracking-[0.14em] text-[#96918A]"
      >
        000
      </span>
    </div>
  );
};