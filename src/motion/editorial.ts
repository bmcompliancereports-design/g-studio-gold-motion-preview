import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

/**
 * G. STUDIO editorial motion system.
 *
 * One curve family for the whole site:
 *  - EASE_OUT  — exponential ease-out: fast start, long silky deceleration, soft settle.
 *  - EASE_EXIT — the matching acceleration used only when an element leaves, so its
 *                momentum hands straight into the next scene's EASE_OUT entrance.
 *  - EASE_GLIDE — symmetric version for shared-element moves between two resting states.
 * No elastic, back, bounce or linear curves anywhere.
 */
gsap.registerPlugin(CustomEase);

export const EASE_OUT = CustomEase.create('gEditorialOut', 'M0,0 C0.16,1 0.3,1 1,1');
export const EASE_EXIT = CustomEase.create('gEditorialExit', 'M0,0 C0.7,0 0.84,0 1,1');
export const EASE_GLIDE = CustomEase.create('gEditorialGlide', 'M0,0 C0.76,0 0.24,1 1,1');
/** Very long, barely-perceptible camera drift for holds (never linear). */
export const EASE_DRIFT = 'sine.inOut';

export const DUR = {
  rise: 1.15,
  riseFast: 0.9,
  exit: 0.62,
  settle: 1.6,
} as const;

export const STAGGER = {
  line: 0.085,
  letter: 0.032,
} as const;

/* ------------------------------------------------------------------------ */
/* Masked rise without changing the DOM                                      */
/* ------------------------------------------------------------------------ */

// The visible window stays fixed in the parent's space while the element travels,
// so text rises out of an invisible clip exactly like a wrapper mask — but no wrapper
// is added, which keeps every approved layout pixel-identical at rest.
const BLEED_X = 8; // % horizontal slack for italics / overhangs
const windowAt = (offsetPct: number) => {
  const top = -offsetPct;
  const bottom = 100 - offsetPct;
  return `polygon(${-BLEED_X}% ${top}%, ${100 + BLEED_X}% ${top}%, ${100 + BLEED_X}% ${bottom}%, ${-BLEED_X}% ${bottom}%)`;
};

type Targets = gsap.TweenTarget;

/** Text rises from below an invisible mask. Returns a timeline you can place anywhere. */
export function maskRise(
  targets: Targets,
  opts: { duration?: number; stagger?: number; distance?: number; blur?: number; fade?: boolean } = {}
) {
  const { duration = DUR.rise, stagger = STAGGER.line, distance = 105, blur = 0, fade = true } = opts;
  const els = gsap.utils.toArray<HTMLElement>(targets);
  const tl = gsap.timeline();
  els.forEach((el, i) => {
    const t = i * stagger;
    tl.fromTo(
      el,
      blur
        ? { yPercent: distance, clipPath: windowAt(distance), filter: `blur(${blur}px)` }
        : { yPercent: distance, clipPath: windowAt(distance) },
      {
        yPercent: 0,
        clipPath: windowAt(0),
        ...(blur ? { filter: 'blur(0px)' } : {}),
        duration,
        ease: EASE_OUT,
        clearProps: blur ? 'clipPath,filter' : 'clipPath',
      },
      t
    );
    // the fade is quicker than the travel so letters are solid well before they settle
    if (fade) tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: duration * 0.45, ease: EASE_OUT }, t);
  });
  return tl;
}

/** Text leaves upward through the same mask, accelerating so the momentum carries forward. */
export function maskExit(
  targets: Targets,
  opts: { duration?: number; stagger?: number; distance?: number; blur?: number } = {}
) {
  const { duration = DUR.exit, stagger = STAGGER.line * 0.6, distance = 105, blur = 0 } = opts;
  const els = gsap.utils.toArray<HTMLElement>(targets);
  const tl = gsap.timeline();
  els.forEach((el, i) => {
    tl.fromTo(
      el,
      { clipPath: windowAt(0) },
      {
        yPercent: -distance,
        clipPath: windowAt(-distance),
        ...(blur ? { filter: `blur(${blur}px)` } : {}),
        duration,
        ease: EASE_EXIT,
      },
      i * stagger
    );
  });
  return tl;
}

/* ------------------------------------------------------------------------ */
/* Directional motion blur                                                    */
/* ------------------------------------------------------------------------ */

let defsHost: SVGSVGElement | null = null;
let blurSeq = 0;

function ensureDefs() {
  if (defsHost && document.body.contains(defsHost)) return defsHost;
  defsHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defsHost.setAttribute('aria-hidden', 'true');
  defsHost.setAttribute('width', '0');
  defsHost.setAttribute('height', '0');
  defsHost.style.position = 'absolute';
  defsHost.style.pointerEvents = 'none';
  defsHost.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'defs'));
  document.body.appendChild(defsHost);
  return defsHost;
}

export interface DirectionalBlur {
  /** Set blur in px along the axis (0 removes the filter entirely so text stays razor sharp). */
  set: (px: number) => void;
  /** Proxy object GSAP can tween: gsap.to(blur.proxy, { amount: 0 }) */
  proxy: { amount: number };
  dispose: () => void;
}

/** Real one-axis motion blur via an SVG filter attached to a single element. */
export function directionalBlur(el: HTMLElement, axis: 'x' | 'y'): DirectionalBlur {
  const svg = ensureDefs();
  const id = `g-mblur-${++blurSeq}`;
  const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  filter.setAttribute('id', id);
  filter.setAttribute('x', '-20%');
  filter.setAttribute('y', '-40%');
  filter.setAttribute('width', '140%');
  filter.setAttribute('height', '180%');
  filter.setAttribute('color-interpolation-filters', 'sRGB');
  const fe = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  fe.setAttribute('in', 'SourceGraphic');
  fe.setAttribute('stdDeviation', '0 0');
  filter.appendChild(fe);
  svg.firstChild!.appendChild(filter);

  const proxy = { amount: 0 };
  let attached = false;
  const set = (px: number) => {
    proxy.amount = px;
    const v = Math.max(0, px);
    if (v < 0.05) {
      if (attached) {
        el.style.filter = '';
        attached = false;
      }
      return;
    }
    fe.setAttribute('stdDeviation', axis === 'x' ? `${v.toFixed(2)} 0` : `0 ${v.toFixed(2)}`);
    if (!attached) {
      el.style.filter = `url(#${id})`;
      attached = true;
    }
  };
  return {
    set,
    proxy: new Proxy(proxy, {
      set(target, key, value) {
        if (key === 'amount') set(Number(value));
        else (target as Record<string, unknown>)[key as string] = value;
        return true;
      },
    }),
    dispose: () => {
      el.style.filter = '';
      filter.remove();
    },
  };
}

/** Blur that peaks mid-movement and resolves to perfectly sharp at rest. */
export function blurPulse(
  tl: gsap.core.Timeline,
  blur: DirectionalBlur,
  at: number,
  peak: number,
  rise: number,
  fall: number
) {
  tl.fromTo(blur.proxy, { amount: 0 }, { amount: peak, duration: rise, ease: 'power2.out' }, at).to(
    blur.proxy,
    { amount: 0, duration: fall, ease: EASE_OUT },
    at + rise
  );
}
