import p1 from '../assets/founder/p1-vermilion-identity.jpg';
import p1Cutout from '../assets/founder/p1-cutout.webp';
import p2 from '../assets/founder/p2-introduction.jpg';
import profileSrc from '../assets/founder/p3-perspective.jpg';
import p4 from '../assets/founder/p4-vision.jpg';
import p5 from '../assets/founder/p5-reflection.jpg';

export interface Portrait {
  id: 'p1' | 'p2' | 'p3' | 'p4' | 'p5';
  index: string;
  title: string;
  /** Monumental word shown in the anchored type layer while this portrait is on screen */
  word: string;
  src: string;
  /** Face centre in the original 1448×1086 frame (0..1) — used to compose crops, never to edit */
  focus: { x: number; y: number };
  /** Backdrop tone at the frame edge, so crops can extend seamlessly */
  edge: string;
  /** Optional tighter framing (scale around the face) — used when one real photograph plays two shots */
  zoom?: number;
  alt: string;
}

export const PORTRAIT_SIZE = { w: 1448, h: 1086 };

export const PORTRAITS: Record<Portrait['id'], Portrait> = {
  p1: {
    id: 'p1',
    index: '01',
    title: 'The Vermilion Identity',
    word: 'THE MAN',
    src: p1,
    focus: { x: 0.775, y: 0.3 },
    edge: '#6A0103',
    alt: 'Bons in dark silhouette against a deep vermilion backdrop, turned away with his face in right-facing profile',
  },
  p2: {
    id: 'p2',
    index: '',
    title: 'Jack of all trades',
    word: 'BONS',
    src: p2,
    // wide studio portrait (4:3): subject on the right, clean dark-grey negative space on the left
    focus: { x: 0.72, y: 0.22 },
    // measured from the photograph's own backdrop at its left edge, so the portrait can melt into this tone
    edge: '#363130',
    alt: 'Bons in a black t-shirt, framed on the right against a dark grey studio backdrop, smiling slightly and looking up and to the left',
  },
  // The original side-view Portrait 03 was withdrawn from the film: its hair shows a woven upscaling
  // pattern at large sizes. It is restored for the story only (see PROFILE), shown at moderate size.
  // In the film, "The Perspective" stays a tight match-cut close-up of the real Portrait 01 profile.
  p3: {
    id: 'p3',
    index: '02',
    title: 'The Perspective',
    word: 'PERSPECTIVE',
    src: p1,
    focus: { x: 0.775, y: 0.3 },
    edge: '#6A0103',
    zoom: 1.55,
    alt: 'Close profile of Bons facing right against the deep vermilion backdrop',
  },
  p4: {
    id: 'p4',
    index: '03',
    title: 'The Vision',
    word: 'VISION',
    src: p4,
    focus: { x: 0.66, y: 0.26 },
    edge: '#363233',
    alt: 'Bons in a three-quarter portrait looking upward, grey studio backdrop',
  },
  p5: {
    id: 'p5',
    // unnumbered: the chapter numbers (03) Vision and (04) Introduction stay unique across the narrative
    index: '',
    title: 'The Reflection',
    word: 'REFLECTION',
    src: p5,
    focus: { x: 0.62, y: 0.23 },
    edge: '#2D292A',
    alt: 'Bons as a dark near-silhouette with his head tilted upward and eyes closed',
  },
};

/** Sequence order from the brief: 0–2 Vermilion · 2–4 Perspective · 4–6 Vision · 6–8 Reflection · 8–10 Introduction */
export const SEQUENCE: Portrait['id'][] = ['p1', 'p3', 'p4', 'p5', 'p2'];

export const P1_CUTOUT = p1Cutout;

export const FOUNDER = {
  name: 'BONS',
  title: 'Founder & Product Builder',
  location: 'Los Baños, Philippines',
} as const;

/**
 * The restored side-view studio portrait (the withdrawn "Portrait 03", recovered from git history).
 * Used only in the story, never in the film. Same 1448x1086 frame as every other portrait: Bons stands in
 * profile facing left, with wide dark-grey negative space on the left of the frame.
 */
export const PROFILE = {
  src: profileSrc,
  /** Head centre in the original frame (0..1) */
  focus: { x: 0.69, y: 0.2 },
  /** Backdrop tones measured from the photograph: left edge mid, and the lower-left corner */
  edge: '#393536',
  alt: 'Bons standing in profile facing left, in a black t-shirt with his hands clasped behind his back, against a dark grey studio backdrop',
} as const;

/**
 * object-position (px) for an object-fit: cover image so the subject's face lands on a chosen
 * point of the container. Pure framing — the photograph itself is never altered.
 */
export function coverPosition(
  cw: number,
  ch: number,
  focus: { x: number; y: number },
  target: { x: number; y: number }
) {
  const scale = Math.max(cw / PORTRAIT_SIZE.w, ch / PORTRAIT_SIZE.h);
  const iw = PORTRAIT_SIZE.w * scale;
  const ih = PORTRAIT_SIZE.h * scale;
  const ox = Math.min(0, Math.max(cw - iw, target.x * cw - focus.x * iw));
  const oy = Math.min(0, Math.max(ch - ih, target.y * ch - focus.y * ih));
  return `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
}

/** Load and decode every portrait; resolves with how many failed (never rejects). */
export function preloadPortraits(onProgress?: (done: number, total: number) => void) {
  const srcs = [...SEQUENCE.map((id) => PORTRAITS[id].src), P1_CUTOUT];
  let done = 0;
  let failed = 0;
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          img.src = src;
          const finish = (ok: boolean) => {
            if (!ok) failed += 1;
            done += 1;
            onProgress?.(done, srcs.length);
            resolve();
          };
          img
            .decode()
            .then(() => finish(true))
            .catch(() => finish(img.complete && img.naturalWidth > 0));
        })
    )
  ).then(() => failed);
}
