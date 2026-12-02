import gsap from 'gsap';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FilmGrainOverlay } from '../components/FilmGrainOverlay';
import { EASE_EXIT, EASE_OUT, maskExit, maskRise } from '../motion/editorial';
import { useMagnetic } from '../motion/useMagnetic';
import { fitWords } from './fitText';
import { useScrollFx } from './useScrollFx';
import { CARD_1, CARD_2, CARD_3, CARD_4, CLOSING, GOVERNANCE } from './copy';
import { DiagramA, DiagramB } from './GovernanceDiagrams';
import { ScrambleTitle } from './ScrambleTitle';
import {
  FOUNDER,
  PORTRAITS,
  PORTRAIT_SIZE,
  PROFILE,
  Portrait,
  SEQUENCE,
  coverPosition,
  preloadPortraits,
} from './portraits';

interface FounderExperienceProps {
  isMobile: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  /** Kept for API compatibility. */
  onContinue?: () => void;
  /** "Start a project" on the closing card: the overlay closes, then the studio scrolls to the inquiry section. */
  onStartProject?: () => void;
}

type Phase = 'loading' | 'sequence' | 'settled';

/* -------------------------------------------------------------------------- */
/* REF-V02 rectangular mask tiling                                            */
/* -------------------------------------------------------------------------- */

interface Tile {
  x: number;
  y: number;
  w: number;
  h: number;
  dir: 'l' | 'r' | 'u' | 'd';
  delay: number;
  dur: number;
  kind: 'plain' | 'black' | 'vermilion';
}

// deterministic PRNG so every visit plays the same choreography
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeTiles(seed: number, mobile: boolean, vermilion: boolean): Tile[] {
  const r = rng(seed);
  const cols = mobile ? 3 : 5;
  const xs = [0];
  for (let i = 1; i < cols; i++) xs.push(i / cols + (r() - 0.5) * (0.6 / cols));
  xs.push(1);
  const tiles: Tile[] = [];
  const dirs: Tile['dir'][] = ['l', 'r', 'u', 'd'];
  for (let c = 0; c < cols; c++) {
    const rows = mobile ? 4 + Math.round(r()) : 3 + Math.round(r());
    const ys = [0];
    for (let i = 1; i < rows; i++) ys.push(i / rows + (r() - 0.5) * (0.5 / rows));
    ys.push(1);
    for (let k = 0; k < rows; k++) {
      tiles.push({
        x: xs[c],
        y: ys[k],
        w: xs[c + 1] - xs[c],
        h: ys[k + 1] - ys[k],
        dir: dirs[Math.floor(r() * 4)],
        delay: r() * 0.3,
        dur: 0.42 + r() * 0.22,
        kind: r() < 0.28 ? 'black' : 'plain',
      });
    }
  }
  if (vermilion) {
    // one block flashes vermilion on this cut, as in REF-V02
    const pick = tiles[Math.floor(r() * tiles.length)];
    pick.kind = 'vermilion';
  }
  return tiles;
}

const hidden = (dir: Tile['dir']) =>
  dir === 'l'
    ? 'inset(0% 100% 0% 0%)'
    : dir === 'r'
      ? 'inset(0% 0% 0% 100%)'
      : dir === 'u'
        ? 'inset(100% 0% 0% 0%)'
        : 'inset(0% 0% 100% 0%)';

/* -------------------------------------------------------------------------- */

const STEP = 2; // seconds per portrait
const CUT = 0.64; // REF-V02 mosaic length

/** Mobile Introduction card: the portrait owns the upper zone and melts into the studio grey below it. */
const ZONE_RATIO = 0.42; // portrait zone height as a share of the viewport
const ZONE_POS = '76% 18%'; // keeps the face and upper torso clear of the type
const FADE = `linear-gradient(to bottom, rgba(54,49,48,0) 0%, rgba(54,49,48,0.38) 38%, rgba(54,49,48,0.8) 72%, ${PORTRAITS.p2.edge} 100%)`;

const labelText = (p: Portrait) => (p.index ? `(${p.index}) ${p.title.toUpperCase()}` : p.title.toUpperCase());

export const FounderExperience: React.FC<FounderExperienceProps> = ({
  isMobile,
  reducedMotion,
  onClose,
  onStartProject,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const tilesHostRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);

  const [phase, setPhase] = useState<Phase>('loading');
  const [loaded, setLoaded] = useState(0);
  const [loadFailed, setLoadFailed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stageH, setStageH] = useState(0);
  const [clock, setClock] = useState('00:00');

  /* ---------------------------- open / close ----------------------------- */

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const tw = gsap.fromTo(
      root,
      { clipPath: 'inset(50% 0% 50% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: EASE_OUT, clearProps: 'clipPath' }
    );
    return () => {
      tw.kill();
    };
  }, [reducedMotion]);

  const handleClose = useCallback(
    (then?: () => void) => {
      if (closingRef.current) return;
      closingRef.current = true;
      tlRef.current?.pause();
      const root = rootRef.current;
      const done = () => {
        onClose();
        then?.();
      };
      if (!root || reducedMotion) {
        done();
        return;
      }
      gsap.to(root, {
        clipPath: 'inset(50% 0% 50% 0%)',
        duration: 0.7,
        ease: EASE_EXIT,
        onComplete: done,
      });
    },
    [onClose, reducedMotion]
  );

  /* ------------------------------ preload -------------------------------- */

  useEffect(() => {
    let alive = true;
    preloadPortraits((done) => alive && setLoaded(done)).then((failed) => {
      if (!alive) return;
      setLoadFailed(failed);
      setPhase(reducedMotion ? 'settled' : 'sequence');
    });
    closeBtnRef.current?.focus({ preventScroll: true });
    return () => {
      alive = false;
    };
  }, [reducedMotion]);

  /* ------------------------- framing (no edits) -------------------------- */

  const target = isMobile ? { x: 0.6, y: 0.36 } : { x: 0.7, y: 0.33 };

  const reframe = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // mobile Introduction: the portrait lives in its own upper zone, sized to the viewport (not the grown stage)
    const hostH = scrollRef.current?.clientHeight ?? h;
    const zone = Math.round(Math.min(hostH * ZONE_RATIO, w * 1.05));
    stage.style.setProperty('--zone', `${zone}px`);
    stage.querySelectorAll<HTMLImageElement>('img[data-portrait]').forEach((img) => {
      const p = PORTRAITS[img.dataset.portrait as Portrait['id']];
      if (isMobile && p.id === 'p2') {
        const sc2 = Math.max(w / PORTRAIT_SIZE.w, zone / PORTRAIT_SIZE.h);
        const iw = PORTRAIT_SIZE.w * sc2;
        const ih = PORTRAIT_SIZE.h * sc2;
        const ox2 = (w - iw) * 0.76;
        const oy2 = (zone - ih) * 0.18;
        img.style.objectPosition = ZONE_POS;
        img.style.transformOrigin = `${(ox2 + p.focus.x * iw).toFixed(1)}px ${(oy2 + p.focus.y * ih).toFixed(1)}px`;
        return;
      }
      // desktop Introduction: subject stays on the right, and the crop never cuts the top of his head
      const tgt = !isMobile && p.id === 'p2' ? { x: 0.78, y: 0.3 } : target;
      const pos = coverPosition(w, h, p.focus, tgt);
      img.style.objectPosition = pos;
      // every camera move pivots on the face, so zooms never drift the eyes off their mark
      const [ox, oy] = pos.split(' ').map((v) => parseFloat(v));
      const sc = Math.max(w / PORTRAIT_SIZE.w, h / PORTRAIT_SIZE.h);
      img.style.transformOrigin = `${(ox + p.focus.x * PORTRAIT_SIZE.w * sc).toFixed(1)}px ${(oy + p.focus.y * PORTRAIT_SIZE.h * sc).toFixed(1)}px`;
    });
    // REF-V02 tiles snap to whole pixels so neighbouring rectangles never leave hairline seams
    stage.querySelectorAll<HTMLElement>('[data-tile]').forEach((cell) => {
      const [x, y, tw, th] = cell.dataset.tile!.split(',').map(Number);
      const l = Math.floor(x * w);
      const t = Math.floor(y * h);
      const r = Math.ceil((x + tw) * w);
      const b = Math.ceil((y + th) * h);
      Object.assign(cell.style, { left: `${l}px`, top: `${t}px`, width: `${r - l}px`, height: `${b - t}px` });
      const zoneBox = cell.querySelector<HTMLElement>('[data-zone-box]');
      if (zoneBox) {
        Object.assign(zoneBox.style, { left: `${-l}px`, top: `${-t}px`, width: `${w}px`, height: `${zone}px` });
        const fade = cell.querySelector<HTMLElement>('[data-p2-fade]');
        if (fade) Object.assign(fade.style, { left: `${-l}px`, width: `${w}px`, top: `${-t + zone * 0.5}px`, height: `${zone * 0.5 + 1}px` });
        return;
      }
      const img = cell.querySelector<HTMLElement>('img');
      if (img) Object.assign(img.style, { left: `${-l}px`, top: `${-t}px`, width: `${w}px`, height: `${h}px` });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  useLayoutEffect(() => {
    const host = scrollRef.current;
    if (!host) return;
    const measure = () => {
      setStageH(host.clientHeight);
      reframe();
      fitWords(host);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    // display words are sized to their frames, so re-fit once the web fonts have really loaded
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [reframe]);

  /* ----------------------- the 10-second sequence ------------------------ */

  useLayoutEffect(() => {
    if (phase !== 'sequence') return;
    const stage = stageRef.current;
    const tilesHost = tilesHostRef.current;
    if (!stage || !tilesHost) return;

    const ctx = gsap.context(() => {
      const layer = (id: string) => stage.querySelector<HTMLElement>(`[data-layer="${id}"]`)!;
      const word = (id: string) => stage.querySelector<HTMLElement>(`[data-word="${id}"]`)!;
      const label = (id: string) => stage.querySelector<HTMLElement>(`[data-label="${id}"]`)!;
      const intro = Array.from(stage.querySelectorAll<HTMLElement>('[data-intro]'));

      // Build all tiles up front (hidden) so the timeline is fully reversible and replayable.
      tilesHost.innerHTML = '';
      const cuts = SEQUENCE.map((id, i) => {
        const tiles = makeTiles(97 + i * 31, isMobile, i === 2 || i === 4);
        const els = tiles.map((t) => {
          const cell = document.createElement('div');
          cell.dataset.tile = `${t.x},${t.y},${t.w},${t.h}`;
          cell.style.cssText = `position:absolute;overflow:hidden;visibility:hidden;`;
          const shade = document.createElement('div');
          shade.style.cssText = `position:absolute;inset:0;background:${t.kind === 'vermilion' ? '#D43522' : '#000'};visibility:hidden;`;
          const pane = document.createElement('div');
          pane.style.cssText = `position:absolute;inset:0;overflow:hidden;clip-path:${hidden(t.dir)};background:${PORTRAITS[id].edge};`;
          const img = document.createElement('img');
          img.src = PORTRAITS[id].src;
          img.alt = '';
          img.dataset.portrait = id;
          img.dataset.cam = id;
          img.draggable = false;
          if (isMobile && id === 'p2') {
            // portrait zone (clipped, so the camera push never spills into the type zone) + melt into the studio grey
            const zoneBox = document.createElement('div');
            zoneBox.dataset.zoneBox = '';
            zoneBox.style.cssText = 'position:absolute;overflow:hidden;';
            img.style.cssText = `position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:${ZONE_POS};transform-origin:50% 50%;`;
            zoneBox.appendChild(img);
            pane.appendChild(zoneBox);
            const fade = document.createElement('div');
            fade.dataset.p2Fade = '';
            fade.style.cssText = `position:absolute;pointer-events:none;background:${FADE};`;
            pane.appendChild(fade);
          } else {
            img.style.cssText = `position:absolute;max-width:none;object-fit:cover;transform-origin:50% 50%;`;
            pane.appendChild(img);
          }
          cell.appendChild(shade);
          cell.appendChild(pane);
          tilesHost.appendChild(cell);
          return { t, cell, shade, pane };
        });
        return { id, els };
      });
      reframe();

      const cams = (id: string) => Array.from(stage.querySelectorAll<HTMLElement>(`img[data-cam="${id}"]`));

      const tl = gsap.timeline({
        paused: false,
        onUpdate: () => {
          const t = Math.min(10, tl.time());
          setClock(`00:${String(Math.floor(t)).padStart(2, '0')}`);
        },
      });
      tlRef.current = tl;

      // initial state (inside the timeline so restart() resets it)
      tl.set(SEQUENCE.map(layer), { autoAlpha: 0 }, 0)
        .set(SEQUENCE.map(word), { opacity: 0 }, 0)
        .set(SEQUENCE.map(label), { opacity: 0 }, 0)
        .set(intro, { opacity: 0 }, 0)
        .set(cuts.flatMap((c) => c.els.map((e) => e.cell)), { visibility: 'hidden' }, 0);

      const camera: Record<string, gsap.TweenVars & { from: gsap.TweenVars }> = {
        p1: { from: { scale: 1.08, xPercent: 1.6 }, scale: 1.0, xPercent: 0 },
        p3: { from: { scale: 1.0, xPercent: -1.2 }, scale: 1.0, xPercent: 0.9 }, // drifts the way he faces
        p4: { from: { scale: 1.06, yPercent: 1.2 }, scale: 1.0, yPercent: -1.0 }, // rises with his look
        p5: { from: { scale: 1.0 }, scale: 1.065 }, // the climax pushes in
        p2: { from: { scale: 1.07, xPercent: -1.2 }, scale: 1.0, xPercent: 0 },
      };

      cuts.forEach(({ id, els }, i) => {
        const at = i === 0 ? 0.15 : i * STEP - CUT * 0.5;
        const prev = i > 0 ? SEQUENCE[i - 1] : null;

        // camera on the incoming portrait (base layer + every tile share one move)
        const { from, ...to } = camera[id];
        const z = PORTRAITS[id].zoom ?? 1;
        tl.fromTo(
          cams(id),
          { ...from, scale: ((from.scale as number) ?? 1) * z },
          { ...to, scale: ((to.scale as number) ?? 1) * z, duration: STEP + CUT + 0.6, ease: EASE_OUT },
          at
        );

        // hard-edged rectangles travel in independently
        els.forEach(({ t, cell, shade, pane }) => {
          tl.set(cell, { visibility: 'visible' }, at);
          let reveal = at + t.delay;
          if (t.kind !== 'plain') {
            tl.set(shade, { visibility: 'visible' }, at + t.delay * 0.5).set(
              shade,
              { visibility: 'hidden' },
              at + t.delay * 0.5 + (t.kind === 'vermilion' ? 0.12 : 0.2)
            );
            reveal += 0.14;
          }
          tl.fromTo(
            pane,
            { clipPath: hidden(t.dir) },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: t.dur, ease: EASE_OUT },
            reveal
          );
        });

        // hand-off: the full layer takes over once every tile has landed
        const settle = at + CUT + 0.32;
        tl.set(layer(id), { autoAlpha: 1 }, settle);
        if (prev) tl.set(layer(prev), { autoAlpha: 0 }, settle);
        tl.set(els.map((e) => e.cell), { visibility: 'hidden' }, settle + 0.01);

        // anchored type: only the words change, the architecture never moves
        const swap = at + 0.18;
        if (prev) {
          tl.add(maskExit([word(prev)], { duration: 0.42, distance: 108 }), swap - 0.08);
          tl.to(label(prev), { opacity: 0, duration: 0.2, ease: EASE_EXIT }, swap - 0.08);
        }
        tl.add(maskRise([word(id)], { duration: 1.0, distance: 108 }), swap + 0.12);
        tl.add(maskRise([label(id)], { duration: 0.8 }), swap + 0.2);
      });

      // the readable introduction settles in over the last portrait
      tl.add(maskRise(intro, { duration: 1.0, stagger: 0.07 }), 8.55);
      tl.call(() => setPhase('settled'), undefined, 10.0);
    }, stage);

    return () => {
      tlRef.current = null;
      ctx.revert();
      if (tilesHostRef.current) tilesHostRef.current.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === 'sequence', isMobile]);

  // Settled without the film (reduced motion or skip): show the final composition plainly
  useLayoutEffect(() => {
    if (phase !== 'settled' || tlRef.current) return;
    const stage = stageRef.current;
    if (!stage) return;
    stage.querySelectorAll<HTMLElement>('[data-layer]').forEach((el) => {
      el.style.visibility = el.dataset.layer === 'p2' ? 'visible' : 'hidden';
      el.style.opacity = el.dataset.layer === 'p2' ? '1' : '0';
    });
    stage.querySelectorAll<HTMLElement>('[data-word],[data-label]').forEach((el) => {
      const on = el.dataset.word === 'p2' || el.dataset.label === 'p2';
      el.style.opacity = on ? '1' : '0';
    });
    stage.querySelectorAll<HTMLElement>('[data-intro]').forEach((el) => (el.style.opacity = '1'));
    setClock('00:10');
  }, [phase]);

  /* ------------------------------ controls ------------------------------- */

  const togglePause = useCallback(() => {
    const tl = tlRef.current;
    if (!tl || phase !== 'sequence') return;
    if (tl.paused()) {
      tl.play();
      setPaused(false);
    } else {
      tl.pause();
      setPaused(true);
    }
  }, [phase]);

  const skip = useCallback(() => {
    const tl = tlRef.current;
    setPaused(false);
    if (tl) {
      tl.progress(1, false);
      tl.pause();
    }
    setPhase('settled');
  }, []);

  const replay = useCallback(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    setPaused(false);
    if (reducedMotion) return;
    const tl = tlRef.current;
    if (tl) {
      setPhase('sequence');
      tl.restart();
    } else {
      setPhase('sequence');
    }
  }, [reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (k === ' ' && phase === 'sequence') {
        e.preventDefault();
        e.stopPropagation();
        togglePause();
      } else if (k === 'r' || k === 'c' || k === 'h' || k === 'g' || k === 'b' || k === 'm') {
        // keep the studio's global shortcuts from firing underneath the dialog
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleClose, phase, togglePause]);

  useScrollFx(scrollRef, !reducedMotion, [phase, isMobile]);

  /* -------------------------------- view --------------------------------- */

  const settled = phase === 'settled';
  const frameInset = isMobile ? 'inset-x-[4.5%] top-[4.5%] bottom-[13%]' : 'inset-x-[5.5%] top-[9%] bottom-[12%]';
  const portraitImg =
    'absolute inset-0 h-full w-full max-w-none object-cover select-none pointer-events-none';

  // the story mounts when the film settles: size its display words to their containers
  useLayoutEffect(() => {
    if (settled && scrollRef.current) fitWords(scrollRef.current);
  }, [settled, isMobile]);

  /* STORY CARD 1: one heading, one subheading, one paragraph. The portrait keeps the whole head clear. */
  const introContent = (
    <>
      <h2
        data-word="p2"
        data-fit
        data-fit-max-cqw={isMobile ? 14.5 : 7.4}
        data-fit-right={0}
        className={`w-fit whitespace-nowrap font-display font-light leading-[0.9] tracking-[-0.055em] text-[#F2EFE9] opacity-0 ${
          isMobile ? 'text-[13cqw]' : 'text-[7cqw]'
        }`}
      >
        <span className="block">JACK OF</span>
        <span className="block">
          ALL TRADES<span className="text-[#D43522]">.</span>
        </span>
      </h2>
      <p
        data-intro
        className={`font-mono-index text-[10.5px] leading-[1.5] tracking-[0.1em] text-[#F2EFE9]/85 opacity-0 md:text-[11px] ${
          isMobile ? 'mt-4' : 'mt-5'
        }`}
      >
        <span className="whitespace-nowrap">{CARD_1.sub.split(' · ')[0]} ·</span>{' '}
        <span className="whitespace-nowrap">{CARD_1.sub.split(' · ')[1]}</span>
      </p>
      <p
        data-intro
        className={`font-display leading-[1.62] text-[#D6D1C8] opacity-0 ${
          isMobile ? 'mt-4 max-w-[34ch] text-[14px]' : 'mt-6 max-w-[48ch] text-[clamp(14.5px,1.12cqw,17px)]'
        }`}
      >
        {CARD_1.body}
      </p>
    </>
  );

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`The man behind G. STUDIO, ${FOUNDER.name}`}
      className="absolute inset-0 z-[70] bg-[#070707] text-[#F2EFE9] [container-type:inline-size]"
    >
      <div
        ref={scrollRef}
        className={`relative h-full w-full overflow-x-hidden ${settled ? 'overflow-y-auto' : 'overflow-hidden'}`}
      >
        {/* ================================================================ */}
        {/* PORTRAIT SEQUENCE (settles into the introduction)                */}
        {/* ================================================================ */}
        <section
          ref={stageRef}
          aria-label="Portrait sequence"
          className="relative w-full overflow-hidden bg-[#070707]"
          style={settled && isMobile ? { minHeight: stageH || '100%' } : { height: stageH || '100%' }}
        >
          {SEQUENCE.map((id) => (
            <div
              key={id}
              data-layer={id}
              className="invisible absolute inset-0 opacity-0"
              style={{ backgroundColor: PORTRAITS[id].edge }}
            >
              {isMobile && id === 'p2' ? (
                <>
                  <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: 'var(--zone)' }}>
                    <img
                      src={PORTRAITS[id].src}
                      alt={PORTRAITS[id].alt}
                      data-portrait={id}
                      data-cam={id}
                      draggable={false}
                      className={portraitImg}
                      style={{ objectPosition: ZONE_POS }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0"
                    style={{ top: 'calc(var(--zone) * 0.5)', height: 'calc(var(--zone) * 0.5 + 1px)', background: FADE }}
                  />
                </>
              ) : (
                <img
                  src={PORTRAITS[id].src}
                  alt={id === 'p2' ? PORTRAITS[id].alt : ''}
                  aria-hidden={id === 'p2' ? undefined : true}
                  data-portrait={id}
                  data-cam={id}
                  draggable={false}
                  className={portraitImg}
                />
              )}
            </div>
          ))}
          <div ref={tilesHostRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />

          {/* Anchored architecture: frame + annotations never move while portraits change */}
          <div aria-hidden="true" className={`pointer-events-none absolute border border-[#F2EFE9]/40 ${frameInset}`} />
          {/* Monumental words sit fully inside the frame: each is sized to the frame width, never sliced by it */}
          <div className={`pointer-events-none absolute overflow-hidden ${frameInset}`}>
            {SEQUENCE.filter((id) => id !== 'p2').map((id) => (
              <p
                key={id}
                data-word={id}
                data-fit
                data-fit-max-cqw={isMobile ? 25 : 13.2}
                aria-hidden="true"
                className={`absolute whitespace-nowrap font-display font-light leading-[0.8] tracking-[-0.055em] text-[#F2EFE9] opacity-0 ${
                  isMobile ? 'bottom-4 left-4 text-[22cqw]' : 'bottom-5 left-5 text-[12cqw]'
                }`}
              >
                {PORTRAITS[id].word}
              </p>
            ))}
          </div>

          <div className={`absolute ${frameInset}`}>
            <div
              className={`absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-4 pt-3 transition-opacity duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] md:px-5 md:pt-4 ${
                settled ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <p className="font-mono-index text-[10.5px] tracking-[0.1em] text-[#F2EFE9] md:text-[11px] md:tracking-[0.14em]">
                G<span className="text-[#D43522]">.</span> STUDIO · THE MAN BEHIND
              </p>
              {!isMobile && (
                <p className="text-right font-mono-index text-[11px] tracking-[0.12em] text-[#F2EFE9]/85">
                  <span className="text-[#F2EFE9]">{clock}</span> / 00:10
                </p>
              )}
            </div>

            {/* portrait index + title (shifting typography). The settled card carries its own heading instead. */}
            <div
              className={`absolute ${isMobile ? 'left-4 top-[7.5%]' : 'left-5 top-[11%]'} h-[20px] w-[70%]`}
            >
              {SEQUENCE.map((id) =>
                id === 'p2' ? (
                  <p key={id} data-label={id} aria-hidden="true" className="sr-only">
                    {PORTRAITS[id].title}
                  </p>
                ) : (
                  <p
                    key={id}
                    data-label={id}
                    className="absolute left-0 top-0 whitespace-nowrap font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9] opacity-0"
                  >
                    <span className="text-[#F2EFE9]/70">({PORTRAITS[id].index})</span> {PORTRAITS[id].title.toUpperCase()}
                  </p>
                )
              )}
            </div>
          </div>

          {/* THE INTRODUCTION: desktop keeps every word inside the left 48% negative space of the portrait */}
          {!isMobile && (
            <div className="absolute z-[5] flex w-[calc(48%-5.5%-2.75rem)] flex-col items-start left-[calc(5.5%+1.25rem)] top-[23%]">
              {introContent}
            </div>
          )}
          {/* mobile: portrait above, type below his shoulder line, no copy over the face */}
          {isMobile && (
            <div
              className="relative z-[5] flex flex-col items-start pb-[112px] pl-[calc(4.5%+1rem)] pr-[3.25rem]"
              style={{ paddingTop: 'calc(var(--zone, 42%) - 0.25rem)' }}
            >
              {introContent}
            </div>
          )}

          {phase === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#070707]" role="status">
              <p className="font-mono-index text-[11px] tracking-[0.16em] text-[#F2EFE9]/85">
                LOADING PORTRAITS {loaded} / 6
              </p>
              <div className="h-px w-40 bg-[#F2EFE9]/15">
                <div className="h-px bg-[#F2EFE9] transition-[width] duration-500" style={{ width: `${(loaded / 6) * 100}%` }} />
              </div>
            </div>
          )}
          {loadFailed > 0 && settled && (
            <p role="status" className="absolute left-1/2 top-3 -translate-x-1/2 bg-[#070707]/80 px-3 py-1 font-mono-index text-[11px] text-[#F2EFE9]">
              {loadFailed} portrait{loadFailed > 1 ? 's' : ''} could not load. Check your connection and replay.
            </p>
          )}
        </section>

        {/* ================================================================ */}
        {/* THE STORY (scroll-driven, fully reversible)                      */}
        {/* ================================================================ */}
        {settled && (
          <FounderStory
            isMobile={isMobile}
            vh={stageH}
            hostRef={scrollRef}
            reducedMotion={reducedMotion}
            onClose={() => handleClose()}
            onStart={() => handleClose(onStartProject)}
          />
        )}
      </div>

      {/* Persistent controls */}
      <div
        className={`absolute z-[80] flex items-center gap-1 border border-[#F2EFE9]/20 bg-[#070707]/70 p-1 backdrop-blur-[6px] ${
          isMobile ? 'bottom-3 left-1/2 -translate-x-1/2' : 'bottom-5 left-1/2 -translate-x-1/2'
        }`}
      >
        {phase === 'sequence' && (
          <>
            <button type="button" onClick={togglePause} aria-pressed={paused} className={ctrl}>
              {paused ? 'Play' : 'Pause'}
            </button>
            <button type="button" onClick={skip} className={ctrl}>
              Skip
            </button>
          </>
        )}
        {/* the dock owns the only Replay: the closing card carries no second one */}
        {settled && !reducedMotion && (
          <button type="button" onClick={replay} className={ctrl}>
            Replay
          </button>
        )}
        <button ref={closeBtnRef} type="button" onClick={() => handleClose()} className={`${ctrl} text-[#F2EFE9]`} aria-label="Close the founder experience">
          Close
          <span aria-hidden="true" className="ml-2 text-[#D43522]">✕</span>
        </button>
      </div>

      <FilmGrainOverlay />
    </div>
  );
};

const ctrl =
  'min-h-[44px] min-w-[64px] px-4 font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9]/85 uppercase transition-colors duration-500 hover:bg-[#F2EFE9]/10 hover:text-[#F2EFE9] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F2EFE9] cursor-pointer';


/* -------------------------------------------------------------------------- */
/* The story. Copy lives in ./copy and is set verbatim.                       */
/* Every card carries exactly one heading and one subheading, and each card    */
/* is composed differently: nothing here is a template.                       */
/* -------------------------------------------------------------------------- */

const mono = 'font-mono-index text-[11px] tracking-[0.14em]';
const EASE = '[transition-timing-function:cubic-bezier(0.22,1,0.36,1)]';
const SHADE = '#151313'; // the dark the side-view portrait melts into on phones

const FounderStory: React.FC<{
  isMobile: boolean;
  vh: number;
  hostRef: React.RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
  onClose: () => void;
  onStart: () => void;
}> = ({ isMobile, vh, hostRef, reducedMotion: reduced, onClose, onStart }) => {
  const H = vh || 800;
  const m = isMobile;
  const [W, setW] = useState(0);
  // Magnetic attraction on the primary closing CTA (desktop fine pointers only)
  const closingCtaRef = useMagnetic<HTMLButtonElement>();

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const read = () => setW(host.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(host);
    return () => ro.disconnect();
  }, [hostRef]);

  // The side-view card needs the photograph and the copy side by side. On a tall, narrow viewport it stacks instead.
  const stack = m || (W > 0 && H > 0.86 * W);

  return (
    <>
      {/* ============ CARD 2: WORDS AND PAINT. Restored side-view portrait ============ */}
      <section
        data-fx-scene
        aria-labelledby="story-words-paint"
        className="relative w-full overflow-hidden"
        style={{ backgroundColor: stack ? SHADE : PROFILE.edge, minHeight: stack ? undefined : H }}
      >
        {stack ? (
          <div
            className="relative w-full overflow-hidden"
            style={{ height: Math.round(Math.min(H * 0.54, (W || 390) * 1.16)), backgroundColor: PROFILE.edge }}
          >
            <img
              src={PROFILE.src}
              alt={PROFILE.alt}
              draggable={false}
              data-fx-scale="1.07,1"
              data-fx-range="0,0.6"
              className="absolute inset-0 h-full w-full max-w-none select-none object-cover [transform-origin:72%_0%]"
              style={{ objectPosition: '88% 0%' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
              style={{ background: 'linear-gradient(to bottom, rgba(21,19,19,0) 0%, rgba(21,19,19,0.58) 58%, #151313 100%)' }}
            />
          </div>
        ) : (
          <>
            <img
              src={PROFILE.src}
              alt={PROFILE.alt}
              draggable={false}
              data-fx-scale="1.06,1"
              data-fx-range="0,0.6"
              className="absolute inset-0 h-full w-full max-w-none select-none object-cover [transform-origin:80%_0%]"
              style={{ objectPosition: 'right top' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[54%]"
              style={{ background: 'linear-gradient(to right, rgba(12,11,11,0.62) 0%, rgba(12,11,11,0.3) 62%, rgba(12,11,11,0) 100%)' }}
            />
          </>
        )}

        <div
          className={`relative z-[2] ${stack ? 'pb-24 pl-5 pr-12 pt-3' : 'flex flex-col justify-center'}`}
          style={
            stack
              ? undefined
              : { width: '50%', minHeight: H, paddingLeft: '5.5cqw', paddingRight: '3.2cqw', paddingTop: Math.round(H * 0.12), paddingBottom: Math.round(H * 0.14) }
          }
        >
          <p className={`${mono} text-[#F2EFE9]/85`}>{CARD_2.sub}</p>
          <h2
            id="story-words-paint"
            data-fit={stack ? undefined : ''}
            data-fit-max-cqw={5.6}
            data-fit-right={6}
            className={`mt-6 font-display font-light leading-[0.96] tracking-[-0.05em] text-[#F2EFE9] ${
              stack ? 'text-[11.6cqw]' : 'w-fit whitespace-nowrap text-[5cqw]'
            }`}
          >
            <span className="block">{CARD_2.lines[0]}</span>
            <span className="block">{CARD_2.lines[1]}</span>
            <span
              className={`studio-signature mt-[0.12em] block italic leading-[1.02] tracking-[-0.01em] ${
                stack ? 'text-[0.76em]' : 'text-[0.74em]'
              }`}
            >
              {CARD_2.italic}
              <span className="text-[#D43522]">.</span>
            </span>
          </h2>
          <div
            className={`mt-8 space-y-5 font-display leading-[1.62] text-[#D6D1C8] ${
              stack ? 'max-w-[36ch] text-[14px]' : 'max-w-[47ch] text-[clamp(14.5px,1.1cqw,17px)]'
            }`}
          >
            {CARD_2.body.map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CARD 3: METHOD. High contrast, set to the right ============ */}
      <section
        data-fx-scene
        aria-labelledby="story-method"
        className="relative w-full overflow-hidden bg-[#050505] text-[#F2EFE9]"
        style={{ minHeight: Math.round(H * (m ? 1 : 0.96)) }}
      >
        <div
          className={m ? 'pb-28 pl-5 pr-6 pt-16' : 'pb-32'}
          style={m ? undefined : { paddingLeft: '5.5cqw', paddingRight: '5.5cqw', paddingTop: Math.round(H * 0.15) }}
        >
          <p className={`${mono} flex justify-end border-t border-[#F2EFE9]/30 pt-3 text-[#F2EFE9]/85`}>{CARD_3.sub}</p>
          <h2
            id="story-method"
            className={`text-right font-display font-light leading-[0.92] tracking-[-0.055em] ${
              m ? 'mt-8 text-[12.4cqw]' : 'mt-10 text-[8cqw]'
            }`}
          >
            <span data-fx-x={m ? '-2,2' : '-3,3'} className="block">
              {CARD_3.heading[0].slice(0, -1)}
              <span className="text-[#D43522]">.</span>
            </span>
            <span data-fx-x={m ? '2,-2' : '3,-3'} className="block">
              {CARD_3.heading[1].slice(0, -1)}
              <span className="text-[#D43522]">.</span>
            </span>
          </h2>

          <div className={m ? 'mt-12 pl-[15%] pr-6' : 'mt-14 grid grid-cols-12 gap-x-10'}>
            <div className={m ? '' : 'col-span-5 col-start-7'}>
              <p
                className={`font-display font-light tracking-[-0.025em] ${
                  m ? 'text-[20px] leading-[1.26]' : 'text-[clamp(22px,2.05cqw,34px)] leading-[1.2]'
                }`}
              >
                {CARD_3.lead.before}
                <span className="studio-signature text-[1.12em] italic tracking-[-0.01em]">{CARD_3.lead.italic}</span>
                {CARD_3.lead.after}
              </p>
              <p className={`mt-7 font-display leading-[1.62] text-[#BDB8B0] ${m ? 'text-[14px]' : 'max-w-[50ch] text-[clamp(14.5px,1.1cqw,17px)]'}`}>
                {CARD_3.body}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CARD 4: PRACTICE. Cream ledger, headline decodes ============ */}
      <section data-fx-scene aria-labelledby="story-practice" className="relative w-full overflow-hidden bg-[#F2EFE9] text-[#0B0B0B]">
        <div
          className={m ? 'pb-20 pl-5 pr-12 pt-16' : 'pb-[15vh]'}
          style={m ? undefined : { paddingLeft: '5.5cqw', paddingRight: '5.5cqw', paddingTop: Math.round(H * 0.14) }}
        >
          <div className={m ? '' : 'grid grid-cols-12 gap-x-10'}>
            <div className={m ? '' : 'col-span-5'}>
              <p className={`${mono} border-t border-[#0B0B0B] pt-3 text-[#0B0B0B]/80`}>{CARD_4.sub}</p>
              <ScrambleTitle
                id="story-practice"
                text={CARD_4.heading}
                reducedMotion={reduced}
                className={`font-display font-bold leading-[0.93] tracking-[-0.04em] ${
                  m ? 'mt-7 text-[10.1cqw]' : 'mt-9 text-[4.7cqw]'
                }`}
              />
            </div>

            <div className={m ? 'mt-12' : 'col-span-7'}>
              <dl className="border-t border-[#0B0B0B]">
                {CARD_4.rows.map(([label, detail]) => (
                  <div
                    key={label}
                    className="border-b border-[#0B0B0B]/20 py-6 md:grid md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] md:gap-x-8 md:py-7"
                  >
                    <dt className="font-display text-[17px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#0B0B0B]">{label}</dt>
                    <dd className="mt-2 max-w-[52ch] text-[14.5px] leading-[1.62] text-[#0B0B0B]/65 md:mt-0">{detail}</dd>
                  </div>
                ))}
              </dl>
              <div className={`border-t border-[#0B0B0B] pt-8 ${m ? 'mt-10' : 'mt-12'}`}>
                <p
                  className={`font-display font-light tracking-[-0.015em] text-[#0B0B0B] ${
                    m ? 'text-[19px] leading-[1.36]' : 'max-w-[46ch] text-[clamp(18px,1.6cqw,26px)] leading-[1.36]'
                  }`}
                >
                  {CARD_4.closing}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SECTION 05: PROVEN IN GOVERNANCE ============ */}
      <section aria-labelledby="story-governance" className="relative w-full bg-[#070707] text-[#F2EFE9]">
        <div
          className={`relative ${m ? 'pb-20 pl-5 pr-12 pt-20' : 'pb-[12vh]'}`}
          style={m ? undefined : { paddingLeft: '5.5cqw', paddingRight: '5.5cqw', paddingTop: Math.round(H * 0.16) }}
        >
          <h2
            id="story-governance"
            data-fit
            data-fit-max-cqw={m ? 13.4 : 8}
            data-fit-right={0}
            className={`w-fit whitespace-nowrap font-display font-light leading-[0.92] tracking-[-0.055em] ${m ? 'text-[12cqw]' : 'text-[7.6cqw]'}`}
          >
            <span className={m ? 'block' : ''}>PROVEN IN</span>
            {m ? null : ' '}
            <span className={m ? 'block' : ''}>GOVERNANCE</span>
          </h2>
          <p
            className={`font-display text-[#D6D1C8] ${
              m ? 'mt-7 max-w-[34ch] text-[16px] leading-[1.5]' : 'ml-[41.7%] mt-10 max-w-[44ch] text-[clamp(17px,1.5cqw,23px)] leading-[1.45]'
            }`}
          >
            {GOVERNANCE.sub}
          </p>

          <figure className="mt-14 border-t border-[#F2EFE9]/25 pt-8 md:mt-20 md:pt-10">
            <DiagramA isMobile={m} reducedMotion={reduced} />
          </figure>

          <ul className="mt-14 md:mt-20">
            {GOVERNANCE.platforms.map((item, i) => {
              const layout = [
                ['md:col-span-5', 'md:col-span-6 md:col-start-7'],
                ['md:col-span-4 md:col-start-3', 'md:col-span-5 md:col-start-8'],
                ['md:col-span-5', 'md:col-span-4 md:col-start-9'],
              ][i];
              return (
                <li key={item.title} className="border-t border-[#F2EFE9]/25 py-8 md:grid md:grid-cols-12 md:gap-x-8 md:py-11">
                  <div className={layout[0]}>
                    <p className="font-display text-[26px] font-light leading-[1.1] tracking-[-0.03em] md:text-[clamp(28px,2.5cqw,42px)]">{item.title}</p>
                    <p className="mt-3 flex items-start gap-2 font-mono-index text-[10.5px] leading-[1.5] tracking-[0.1em] text-[#F2EFE9]/80">
                      <span aria-hidden="true" className="mt-[5px] inline-block h-[5px] w-[5px] shrink-0 bg-[#D43522]" />
                      {item.tag}
                    </p>
                  </div>
                  <p className={`mt-5 text-[14.5px] leading-[1.62] text-[#D6D1C8] md:mt-1 ${layout[1]}`}>{item.copy}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ PUBLIC RECORD ============ */}
      <section aria-labelledby="story-record" className="relative w-full bg-[#070707] text-[#F2EFE9]">
        <div
          className={m ? 'border-t border-[#F2EFE9]/25 pb-24 pl-5 pr-12 pt-16' : 'pb-[12vh]'}
          style={m ? undefined : { paddingLeft: '5.5cqw', paddingRight: '5.5cqw' }}
        >
          <div className={m ? '' : 'grid grid-cols-12 gap-x-10 border-t border-[#F2EFE9]/25 pt-[9vh]'}>
            <div className={m ? '' : 'col-span-7'}>
              <h2
                id="story-record"
                className={`font-display font-light leading-[0.94] tracking-[-0.05em] ${m ? 'text-[13cqw]' : 'text-[5.6cqw]'}`}
              >
                {GOVERNANCE.record.heading}
              </h2>
            </div>
            <p
              className={`font-display text-[#D6D1C8] ${
                m ? 'mt-6 max-w-[32ch] text-[16px] leading-[1.5]' : 'col-span-4 col-start-9 self-end text-[clamp(16px,1.35cqw,21px)] leading-[1.45]'
              }`}
            >
              {GOVERNANCE.record.sub}
            </p>
          </div>

          <figure className="mt-12 md:mt-16">
            <DiagramB isMobile={m} reducedMotion={reduced} />
          </figure>

          <dl className="mt-14 border-t border-[#F2EFE9]/25 md:mt-20">
            {GOVERNANCE.record.rows.map(([label, detail]) => (
              <div
                key={label}
                className="border-b border-[#F2EFE9]/20 py-6 md:grid md:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] md:gap-x-10 md:py-8"
              >
                <dt className="font-display text-[17px] leading-[1.3] text-[#F2EFE9] md:text-[19px]">{label}</dt>
                <dd className="mt-2 max-w-[56ch] text-[14.5px] leading-[1.62] text-[#BDB8B0] md:mt-0">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============ CLOSING CARD: LET'S BUILD ============ */}
      <section
        aria-labelledby="story-closing"
        data-fx-scene
        className="relative w-full overflow-hidden bg-[#F2EFE9] text-[#0B0B0B]"
        style={{ minHeight: H }}
      >
        <div
          className="relative flex flex-col"
          style={{
            minHeight: H,
            paddingLeft: m ? '1.25rem' : '5.5cqw',
            paddingRight: m ? '3rem' : '5.5cqw',
            paddingTop: m ? 64 : Math.round(H * 0.13),
            paddingBottom: 148,
          }}
        >
          <p
            className={`${mono} border-t border-[#0B0B0B] pt-3 text-[#0B0B0B]/80`}
            data-fx-opacity="0,1"
            data-fx-range="0.15,0.55"
          >
            {CLOSING.sub}
          </p>
          <h2
            id="story-closing"
            data-fit={m ? undefined : ''}
            data-fit-max-cqw={9.2}
            data-fit-right={0}
            data-fx-y="12,0"
            data-fx-opacity="0,1"
            data-fx-range="0.2,0.65"
            className={`font-display font-light leading-[0.94] tracking-[-0.055em] ${
              m ? 'mt-8 text-[14cqw]' : 'mt-[6vh] w-fit whitespace-nowrap text-[8.6cqw]'
            }`}
          >
            <span className="block">{CLOSING.lines[0]}</span>
            <span className={`studio-signature block italic leading-[1] tracking-[-0.01em] ${m ? 'text-[1.12em]' : 'text-[1.2em]'}`}>
              {CLOSING.lines[1]}
              <span className="text-[#D43522]">.</span>
            </span>
          </h2>

          <div className="min-h-[40px] flex-1" />

          <div className={m ? '' : 'grid grid-cols-12 gap-x-10'}>
            <div className={m ? '' : 'col-span-5 col-start-8'}>
              <p className={`font-display leading-[1.5] text-[#0B0B0B]/80 ${m ? 'max-w-[34ch] text-[16px]' : 'max-w-[44ch] text-[clamp(16px,1.3cqw,20px)]'}`}>
                {CLOSING.body}
              </p>
              <div
                className="mt-9 flex flex-col items-start gap-5"
                data-fx-y="8,0"
                data-fx-opacity="0,1"
                data-fx-range="0.3,0.75"
              >
                <button
                  ref={closingCtaRef}
                  type="button"
                  onClick={onStart}
                  className={`inline-flex min-h-[56px] cursor-pointer items-center bg-[#D43522] px-8 text-[15px] font-medium text-[#FBF8F2] transition-colors duration-500 ${EASE} hover:bg-[#0B0B0B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]`}
                >
                  {CLOSING.primary}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={`min-h-[44px] cursor-pointer border-b border-[#0B0B0B]/40 text-[14px] text-[#0B0B0B] transition-colors duration-500 ${EASE} hover:border-[#D43522] hover:text-[#D43522] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]`}
                >
                  {CLOSING.secondary}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
