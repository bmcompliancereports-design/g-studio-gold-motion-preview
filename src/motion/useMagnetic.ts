import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { EASE_OUT } from './editorial';

/**
 * Magnetic hover attraction for primary CTAs.
 *
 * While the pointer travels inside an invisible field around the element, the
 * element leans toward the cursor (capped), then settles back on the same
 * exponential ease-out the rest of the site uses. Desktop/fine pointers only:
 * touch devices and reduced-motion users get zero transform, ever.
 *
 * Usage: const ref = useMagnetic<HTMLButtonElement>(); <button ref={ref} ...>
 */
export function useMagnetic<T extends HTMLElement>(
  strength = 0.28,
  maxOffset = 12,
  field = 32
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let inside = false;

    const settle = () => {
      if (!inside) return;
      inside = false;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 1.1,
        ease: EASE_OUT,
        overwrite: 'auto',
      });
    };

    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return; // hidden (overlay closed)
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const inField =
          Math.abs(dx) <= r.width / 2 + field && Math.abs(dy) <= r.height / 2 + field;

        if (inField) {
          inside = true;
          gsap.to(el, {
            x: Math.max(-maxOffset, Math.min(maxOffset, dx * strength)),
            y: Math.max(-maxOffset, Math.min(maxOffset, dy * strength)),
            duration: 0.7,
            ease: EASE_OUT,
            overwrite: 'auto',
          });
        } else {
          settle();
        }
      });
    };

    const onLeaveWindow = () => settle();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerout', onLeaveWindow, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerout', onLeaveWindow);
      cancelAnimationFrame(frame);
      gsap.killTweensOf(el);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [strength, maxOffset, field]);

  return ref;
}