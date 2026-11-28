export type BaseLayoutId = '01' | '02' | '03';

export type ViewportMode = 'desktop' | 'mobile';

export type CompareMode = 'single' | 'split' | 'curtain';

export type PhotoFitMode = 'cover' | 'contain';

export type ExperiencePhase = 'entrance' | 'transition' | 'awakening';

export interface DiscPosition {
  /** Horizontal percentage from left edge of stage (0–100) */
  x: number;
  /** Vertical percentage from top edge of stage (0–100) */
  y: number;
}

export interface SingularityProfile {
  /** Monitor screen gravitational center in normalized 0..1 stage coords (top-left origin) */
  screenCenter: { x: number; y: number };
  /** Golden plaque center & elliptical radii in normalized 0..1 stage coords */
  plaque: { x: number; y: number; rx: number; ry: number };
  /** Desk lamp center & radii */
  lamp: { x: number; y: number; rx: number; ry: number };
  /** Secondary desk object (espresso cup / notebook) center & radii */
  deskObject: { x: number; y: number; rx: number; ry: number };
}

export interface VariationRecord {
  id: string;
  name: string;
  principle: string;
  layout: BaseLayoutId;
  /** True strictly for Anchor Version 03 — preserved immutable baseline */
  isAnchor?: boolean;
  /** Source variation ID when created as a non-destructive branch */
  branchedFrom?: string;
  photoFit: PhotoFitMode;
  photoPositionY: number;
  desktopDisc: DiscPosition;
  mobileDisc: DiscPosition;
}

export const ANCHOR_VARIATION_ID = '03';

export const DEFAULT_DESKTOP_PHOTO =
  '/src/assets/images/workstation_desktop_1795773786179.jpg';

export const DEFAULT_MOBILE_PHOTO =
  '/src/assets/images/workstation_mobile_1795773784354.jpg';

/** Calibrated left-wall placement directly opposite the right-wall golden plaque */
export const DEFAULT_DESKTOP_DISC: DiscPosition = { x: 15.5, y: 31.5 };
export const DEFAULT_MOBILE_DISC: DiscPosition = { x: 20.5, y: 51.5 };

/** Calibrated gravitational centers & spatial object zones for Desktop (16:9) & Mobile (9:16) */
export const DESKTOP_SINGULARITY: SingularityProfile = {
  screenCenter: { x: 0.605, y: 0.495 },
  plaque: { x: 0.922, y: 0.312, rx: 0.048, ry: 0.095 },
  lamp: { x: 0.415, y: 0.54, rx: 0.078, ry: 0.16 },
  deskObject: { x: 0.752, y: 0.665, rx: 0.045, ry: 0.06 },
};

export const MOBILE_SINGULARITY: SingularityProfile = {
  screenCenter: { x: 0.502, y: 0.625 },
  plaque: { x: 0.885, y: 0.518, rx: 0.095, ry: 0.048 },
  lamp: { x: 0.732, y: 0.618, rx: 0.11, ry: 0.095 },
  deskObject: { x: 0.725, y: 0.715, rx: 0.11, ry: 0.042 },
};

export const BASELINE_VARIATIONS: readonly VariationRecord[] = Object.freeze([
  Object.freeze({
    id: '01',
    name: 'Monolith',
    principle:
      'Asymmetric Swiss grid with upper-left anchor and lower-left manifesto plinth',
    layout: '01' as BaseLayoutId,
    photoFit: 'cover' as PhotoFitMode,
    photoPositionY: 50,
    desktopDisc: DEFAULT_DESKTOP_DISC,
    mobileDisc: DEFAULT_MOBILE_DISC,
  }),
  Object.freeze({
    id: '02',
    name: 'Aperture',
    principle: 'Full-perimeter architectural tension framing the workstation void',
    layout: '02' as BaseLayoutId,
    photoFit: 'cover' as PhotoFitMode,
    photoPositionY: 50,
    desktopDisc: DEFAULT_DESKTOP_DISC,
    mobileDisc: DEFAULT_MOBILE_DISC,
  }),
  Object.freeze({
    id: '03',
    name: 'Monograph',
    principle:
      'Preserved Anchor Version 03 — sculptural serif counterpoint balanced against an oversized lower signature',
    layout: '03' as BaseLayoutId,
    isAnchor: true,
    photoFit: 'cover' as PhotoFitMode,
    photoPositionY: 50,
    desktopDisc: DEFAULT_DESKTOP_DISC,
    mobileDisc: DEFAULT_MOBILE_DISC,
  }),
]);
