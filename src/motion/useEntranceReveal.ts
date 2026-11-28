import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { DUR, EASE_OUT, STAGGER, maskRise } from './editorial';

interface EntranceRevealOptions {
  stageRef: React.RefObject<HTMLElement | null>;
  typographyRef: React.RefObject<HTMLElement | null>;
  /** Re-run when the composition changes (variation layout, photo). */
  layoutKey: string;
  enabled: boolean;
  isTransitioning: boolean;
}

/**
 * Load-in choreography for the entrance stage. Works on all three approved variations
 * (and any branch) without touching their markup: the photo settles from a slight push-in,
 * every text line rises from an invisible mask in reading order, hairlines draw from their
 * origin, and the gold record arrives last as the call to action.
 */
export function useEntranceReveal({
  stageRef,
  typographyRef,
  layoutKey,
  enabled,
  isTransitioning,
}: EntranceRevealOptions) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const layer = typographyRef.current;
    if (!stage || !layer || !enabled) return;
    let alive = true;
    let cancelCap = () => {};

    const ctx = gsap.context(() => {
      const photo = stage.querySelector<HTMLElement>(':scope > img');
      const record = stage.querySelector<HTMLElement>('button[aria-label^="Enter G. STUDIO"] > svg');

      // h1 / p lines plus free-standing spans (e.g. Aperture's "STUDIO" and "001")
      const freeSpans = Array.from(layer.querySelectorAll<HTMLElement>('span')).filter(
        (el) => !el.closest('h1, p') && !el.querySelector('span') && el.textContent?.trim()
      );
      const textEls = [...Array.from(layer.querySelectorAll<HTMLElement>('h1, p')), ...freeSpans]
        .filter((el) => el.textContent?.trim())
        // stacked lockups (e.g. mobile Monolith "G." / "STUDIO") rise line by line
        .flatMap((el) => {
          const blocks = Array.from(el.querySelectorAll<HTMLElement>(':scope > span.block'));
          return blocks.length > 1 ? blocks : [el];
        });
      const vertical = textEls.filter((el) => el.classList.contains('writing-vertical-rl'));
      const lines = textEls
        .filter((el) => !vertical.includes(el))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        // reading order: rows top→bottom, then left→right within a row
        .sort((a, b) => (Math.abs(a.r.top - b.r.top) > 24 ? a.r.top - b.r.top : a.r.left - b.r.left))
        .map((x) => x.el);

      const hairlines = Array.from(layer.querySelectorAll<HTMLElement>('div.h-px'));
      const verticalRules = Array.from(layer.querySelectorAll<HTMLElement>('div.w-px'));

      // Hold the composition until the photograph is decoded, so the reveal never plays
      // over an empty frame on slow connections (safety cap keeps it from waiting forever).
      const tl = gsap.timeline({ paused: true });
      tlRef.current = tl;
      let started = false;
      const start = () => {
        if (started || !alive) return;
        started = true;
        gsap.delayedCall(0.12, () => {
          if (alive) tl.play(0);
        });
      };
      const cap = window.setTimeout(start, 1600);
      cancelCap = () => window.clearTimeout(cap);
      if (photo instanceof HTMLImageElement && !(photo.complete && photo.naturalWidth)) {
        photo.decode().then(start, start).finally(() => window.clearTimeout(cap));
      } else {
        window.clearTimeout(cap);
        start();
      }

      if (photo) {
        tl.fromTo(
          photo,
          { scale: 1.06, opacity: 0.0, transformOrigin: '58% 52%' },
          { scale: 1, opacity: 1, duration: 2.8, ease: EASE_OUT, clearProps: 'transform,opacity,transformOrigin' },
          0
        );
      }

      tl.add(maskRise(lines, { duration: DUR.rise, stagger: STAGGER.line * 1.4 }), 0.55);

      if (vertical.length) {
        tl.fromTo(vertical, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: EASE_OUT }, 0.9);
      }
      if (hairlines.length) {
        tl.fromTo(
          hairlines,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 1.5, ease: EASE_OUT, stagger: 0.06, clearProps: 'transform' },
          0.75
        );
      }
      if (verticalRules.length) {
        tl.fromTo(
          verticalRules,
          { scaleY: 0, transformOrigin: 'center top' },
          { scaleY: 1, duration: 1.3, ease: EASE_OUT, clearProps: 'transform' },
          0.85
        );
      }
      if (record) {
        tl.fromTo(
          record,
          { opacity: 0, scale: 0.86, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, duration: 1.6, ease: EASE_OUT, clearProps: 'transform,opacity' },
          1.05
        );
      }
    }, stage);

    return () => {
      alive = false;
      cancelCap();
      tlRef.current = null;
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey, enabled]);

  // If the visitor taps the record mid-reveal, finish instantly so the WebGL
  // texture and the DOM photo agree on the first frame of the transition.
  useLayoutEffect(() => {
    if (isTransitioning && tlRef.current) tlRef.current.progress(1);
  }, [isTransitioning]);
}

/**
 * Typography follows the room into the monitor. Restrained version: a pure zoom-through
 * toward the singularity with depth blur — no twist, no shear.
 */
export function applyCollapseToLayer(
  el: HTMLElement,
  pull: number,
  glitch: number,
  origin: { x: number; y: number }
) {
  const p = Math.min(1, Math.max(0, pull));
  if (p <= 0.001 && glitch <= 0.001) {
    el.style.transform = '';
    el.style.filter = '';
    el.style.opacity = '1';
    return;
  }
  // Same physics as the room: dragged toward the monitor and dissolved before the
  // calm eye reaches it. Colourless stutter rides on the reality glitch.
  const k = Math.pow(p, 1.3);
  const scale = Math.max(0.05, 1 - k * 0.85);
  const opacity = 1 - Math.min(1, Math.max(0, (p - 0.04) / 0.4));
  const jitter = glitch > 0.05 && Math.random() < 0.5 * glitch ? (Math.random() - 0.5) * 26 * glitch : 0;
  el.style.transformOrigin = `${origin.x * 100}% ${origin.y * 100}%`;
  el.style.transform = `translateX(${jitter.toFixed(1)}px) scale(${scale.toFixed(4)})`;
  el.style.filter = k > 0.01 ? `blur(${(k * 9).toFixed(2)}px)` : '';
  el.style.opacity = opacity.toFixed(3);
}
