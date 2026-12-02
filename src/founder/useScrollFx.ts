import { useEffect } from 'react';

/**
 * Reversible scroll-driven motion. Every value is a pure function of scroll position,
 * so scrolling back plays everything in reverse with no state to unwind.
 *
 * Markup API (all optional, combine freely), on any element inside a [data-fx-scene]:
 *   data-fx-x="8,-4"        translateX in vw from progress 0 → 1
 *   data-fx-y="12,-12"      translateY in % of the element
 *   data-fx-scale="1.15,1"  scale
 *   data-fx-rotate="-6,4"   rotation in degrees
 *   data-fx-opacity="0,1"   opacity from → to
 *   data-fx-blur="8,0"      blur in px (auto-clears at rest)
 *   data-fx-slit="44"       rectangular mask: opens from a centred vertical slit (inset % each side) to full frame
 *   data-fx-wipe="up|left|right|down"  rectangular mask travels in from one edge
 *   data-fx-range="0.1,0.6" sub-range of the scene's progress this element responds to
 *
 * Scene progress: 0 when the scene's top meets the viewport bottom, 1 when its bottom meets the viewport top.
 */
export function useScrollFx(
  hostRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  deps: unknown[] = []
) {
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let frame = 0;

    const nodes = () =>
      Array.from(host.querySelectorAll<HTMLElement>('[data-fx-scene]')).map((scene) => ({
        scene,
        els: Array.from(
          scene.querySelectorAll<HTMLElement>(
            '[data-fx-x],[data-fx-y],[data-fx-scale],[data-fx-rotate],[data-fx-opacity],[data-fx-blur],[data-fx-slit],[data-fx-wipe]'
          )
        ),
      }));
    let cache = nodes();

    const pair = (v: string | undefined, d: [number, number]): [number, number] => {
      if (!v) return d;
      const [a, b] = v.split(',').map(Number);
      return [a, b];
    };
    // soft, never linear: smoothstep on the local progress
    const shape = (t: number) => t * t * (3 - 2 * t);

    const apply = () => {
      const vh = host.clientHeight;
      const hostTop = host.getBoundingClientRect().top;
      for (const { scene, els } of cache) {
        const r = scene.getBoundingClientRect();
        const top = r.top - hostTop;
        const raw = (vh - top) / (vh + r.height);
        const sp = Math.max(0, Math.min(1, raw));
        for (const el of els) {
          if (!enabled) {
            el.style.transform = '';
            el.style.clipPath = '';
            el.style.opacity = '';
            el.style.filter = '';
            continue;
          }
          const [r0, r1] = pair(el.dataset.fxRange, [0, 1]);
          const local = shape(Math.max(0, Math.min(1, (sp - r0) / Math.max(0.0001, r1 - r0))));
          const parts: string[] = [];
          if (el.dataset.fxX) {
            const [a, b] = pair(el.dataset.fxX, [0, 0]);
            parts.push(`translate3d(${(a + (b - a) * local).toFixed(3)}vw,0,0)`);
          }
          if (el.dataset.fxY) {
            const [a, b] = pair(el.dataset.fxY, [0, 0]);
            parts.push(`translate3d(0,${(a + (b - a) * local).toFixed(3)}%,0)`);
          }
          if (el.dataset.fxScale) {
            const [a, b] = pair(el.dataset.fxScale, [1, 1]);
            parts.push(`scale(${(a + (b - a) * local).toFixed(4)})`);
          }
          if (el.dataset.fxRotate) {
            const [a, b] = pair(el.dataset.fxRotate, [0, 0]);
            parts.push(`rotate(${(a + (b - a) * local).toFixed(3)}deg)`);
          }
          el.style.transform = parts.join(' ');
          if (el.dataset.fxOpacity) {
            const [a, b] = pair(el.dataset.fxOpacity, [0, 1]);
            el.style.opacity = (a + (b - a) * local).toFixed(3);
          }
          if (el.dataset.fxBlur) {
            const [a, b] = pair(el.dataset.fxBlur, [0, 0]);
            const v = a + (b - a) * local;
            el.style.filter = v > 0.05 ? `blur(${v.toFixed(2)}px)` : '';
          }
          if (el.dataset.fxSlit) {
            const s = Number(el.dataset.fxSlit) * (1 - local);
            el.style.clipPath = `inset(${(s * 0.35).toFixed(2)}% ${s.toFixed(2)}% ${(s * 0.35).toFixed(2)}% ${s.toFixed(2)}%)`;
          } else if (el.dataset.fxWipe) {
            const h = (100 * (1 - local)).toFixed(2);
            const dir = el.dataset.fxWipe;
            el.style.clipPath =
              dir === 'up'
                ? `inset(${h}% 0 0 0)`
                : dir === 'down'
                  ? `inset(0 0 ${h}% 0)`
                  : dir === 'right'
                    ? `inset(0 0 0 ${h}%)`
                    : `inset(0 ${h}% 0 0)`;
          }
        }
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    const ro = new ResizeObserver(() => {
      cache = nodes();
      onScroll();
    });
    ro.observe(host);
    host.addEventListener('scroll', onScroll, { passive: true });
    apply();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      host.removeEventListener('scroll', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostRef, enabled, ...deps]);
}
