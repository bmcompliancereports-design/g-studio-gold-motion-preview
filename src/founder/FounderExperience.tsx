import gsap from 'gsap';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FilmGrainOverlay } from '../components/FilmGrainOverlay';
import { EASE_EXIT, EASE_OUT, maskExit, maskRise } from '../motion/editorial';
import { fitWords } from './fitText';
import { useScrollFx } from './useScrollFx';
import {
  FOUNDER,
  INTRO,
  P1_CUTOUT,
  PORTRAITS,
  PORTRAIT_SIZE,
  Portrait,
  SEQUENCE,
  coverPosition,
  preloadPortraits,
} from './portraits';

interface FounderExperienceProps {
  isMobile: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  /** Kept for API compatibility; the closing frame now offers only "Back to works" and "Replay film". */
  onContinue?: () => void;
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
  const [atEnd, setAtEnd] = useState(false); // closing frame is on screen: its own Replay film control takes over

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

  const introContent = (
    <>
      {isMobile && (
        <p data-label="p2" className="font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9] opacity-0">
          <span className="text-[#F2EFE9]/70">({PORTRAITS.p2.index})</span> {PORTRAITS.p2.title.toUpperCase()}
        </p>
      )}
      <p
        data-intro
        className={`font-mono-index text-[10.5px] leading-[1.5] tracking-[0.1em] text-[#F2EFE9]/80 opacity-0 md:text-[11px] ${
          isMobile ? 'mt-3' : ''
        }`}
      >
        <span className="whitespace-nowrap">{INTRO.place.split(' · ')[0]} ·</span>{' '}
        <span className="whitespace-nowrap">{INTRO.place.split(' · ')[1]}</span>
      </p>
      <h2
        data-word="p2"
        data-fit
        data-fit-max-cqw={isMobile ? 15 : 8.4}
        data-fit-right={isMobile ? 52 : 0}
        className={`w-fit whitespace-nowrap font-display font-light leading-[0.92] tracking-[-0.055em] text-[#F2EFE9] opacity-0 ${
          isMobile ? 'mt-3 text-[14cqw]' : 'mt-4 text-[8cqw]'
        }`}
      >
        {INTRO.name}
      </h2>
      <p
        data-intro
        className={`max-w-[30ch] font-display font-light leading-[1.28] tracking-[-0.012em] text-[#F2EFE9] opacity-0 ${
          isMobile ? 'mt-4 text-[17.5px]' : 'mt-6 text-[clamp(20px,1.8cqw,28px)]'
        }`}
      >
        {INTRO.lead}
      </p>
      <p
        data-intro
        className={`max-w-[46ch] font-display leading-[1.62] text-[#D6D1C8] opacity-0 ${
          isMobile ? 'mt-4 text-[14px]' : 'mt-5 text-[clamp(14.5px,1.1cqw,17px)]'
        }`}
      >
        {INTRO.body}
      </p>
      {!isMobile && (
        <p
          data-intro
          className="mt-8 inline-flex items-center gap-3 font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9] opacity-0"
        >
          <span aria-hidden="true" className="inline-block h-px w-8 bg-[#D43522]" />
          SCROLL THE STORY
        </p>
      )}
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
            <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-4 pt-3 md:px-5 md:pt-4">
              <p className="font-mono-index text-[10.5px] tracking-[0.1em] text-[#F2EFE9] md:text-[11px] md:tracking-[0.14em]">
                G<span className="text-[#D43522]">.</span> STUDIO · THE MAN BEHIND
              </p>
              {!isMobile && (
                <p className="text-right font-mono-index text-[11px] tracking-[0.12em] text-[#F2EFE9]/85">
                  <span className="text-[#F2EFE9]">{clock}</span> / 00:10
                </p>
              )}
            </div>

            {/* portrait index + title (shifting typography). On mobile the Introduction label lives in its type zone. */}
            <div
              className={`absolute ${isMobile ? 'left-4 top-[7.5%]' : 'left-5 top-[11%]'} h-[20px] w-[70%]`}
            >
              {SEQUENCE.filter((id) => !(isMobile && id === 'p2')).map((id) => (
                <p
                  key={id}
                  data-label={id}
                  className="absolute left-0 top-0 whitespace-nowrap font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9] opacity-0"
                >
                  {PORTRAITS[id].index ? (
                    <>
                      <span className="text-[#F2EFE9]/70">({PORTRAITS[id].index})</span> {PORTRAITS[id].title.toUpperCase()}
                    </>
                  ) : (
                    PORTRAITS[id].title.toUpperCase()
                  )}
                </p>
              ))}
            </div>
          </div>

          {/* THE INTRODUCTION: desktop keeps every word inside the left 48% negative space of the portrait */}
          {!isMobile && (
            <div className="absolute z-[5] flex w-[calc(48%-5.5%-2.75rem)] flex-col items-start left-[calc(5.5%+1.25rem)] top-[25%]">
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
            onReplay={replay}
            onClose={() => handleClose()}
            onAtEnd={setAtEnd}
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
        {/* one Replay at a time: on the closing frame the in-page "Replay film" control takes over */}
        {settled && !reducedMotion && !atEnd && (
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
/* The story: copy is set verbatim                                            */
/* -------------------------------------------------------------------------- */

const PLATFORMS = [
  {
    title: 'Project Bantay',
    tag: 'PUBLIC LEGISLATIVE ARCHIVE',
    copy: 'Stores barangay ordinances, resolutions, session minutes, and official records in one searchable public repository. Residents pull documents online instead of making repeat trips to the hall and spending on fare. Contributed to Barangay Batong Malake ranking 1st in this year’s inaugural Legislative Awards.',
  },
  {
    title: 'Project Gabay',
    tag: 'DIGITAL CITIZEN’S CHARTER',
    copy: 'Publishes all 23 barangay services online with exact fees and documentary requirements upfront. Residents and visitors know what to bring and what to pay before stepping into line.',
  },
  {
    title: 'KP Quest',
    tag: 'PLAY-TO-LEARN BARANGAY JUSTICE APP',
    copy: 'Turns Katarungang Pambarangay procedure into interactive stages. Completing each stage unlocks practical field tools, including KP Gabay, the KP Timeline Simulator, and [INSERT 3RD UNLOCKABLE TOOL].',
  },
] as const;

const RECORD = [
  ['SGLGB Recipient', 'Key contributor in bringing Barangay Batong Malake to national recognition under the Seal of Good Local Governance for Barangay.'],
  ['LTIA Track Record', 'Part of the team behind 7 Municipal wins in the Lupong Tagapamayapa Incentives Awards, advancing 4 times to Provincial, 2 times to Regional, and earning a National Nominee spot.'],
  ['2024 · Provincial Government of Laguna', 'Recognized for excellence as Lupon Secretary, sustaining Batong Malake’s unbroken winning streak since taking the post.'],
  ['2025 · DILG Special Recognition', 'Awarded Dedicated and Most Innovative Local Government Leader by the Department of the Interior and Local Government.'],
  ['Year-End Governance Audit · Rank 1', 'Closed the year helping lead Barangay Batong Malake to first place in the most technical and demanding local governance audit.'],
] as const;

const eyebrow = 'font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9]/80';

const FounderStory: React.FC<{
  isMobile: boolean;
  vh: number;
  hostRef: React.RefObject<HTMLDivElement | null>;
  onReplay: () => void;
  onClose: () => void;
  onAtEnd: (atEnd: boolean) => void;
}> = ({ isMobile, vh, hostRef, onReplay, onClose, onAtEnd }) => {
  const H = vh || 800;
  const m = isMobile;
  const p5 = PORTRAITS.p5;
  const p4 = PORTRAITS.p4;
  const p1 = PORTRAITS.p1;
  const pos = (p: Portrait) => `${(p.focus.x * 100).toFixed(1)}% ${(p.focus.y * 100).toFixed(1)}%`;
  const ctaRef = useRef<HTMLDivElement>(null);

  // while the closing controls are fully on screen the dock drops its own Replay, so there is never a duplicate
  useEffect(() => {
    const el = ctaRef.current;
    const root = hostRef.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(([e]) => onAtEnd(e.isIntersecting), { root, threshold: 0.95 });
    io.observe(el);
    return () => {
      io.disconnect();
      onAtEnd(false);
    };
  }, [hostRef, onAtEnd]);

  return (
    <>
      {/* ORIGIN */}
      <section data-fx-scene className="relative w-full overflow-hidden bg-[#070707]" style={{ height: m ? H * 1.25 : H * 1.3 }}>
        <div
          className={`absolute overflow-hidden ${m ? 'left-0 right-0 top-[6%] h-[56%]' : 'right-0 top-[12%] h-[76%] w-[54%]'}`}
          data-fx-slit="44"
          data-fx-range="0.05,0.5"
          style={{ backgroundColor: p5.edge }}
        >
          <img
            src={p5.src}
            alt={p5.alt}
            data-fx-scale="1.2,1"
            data-fx-range="0,0.8"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: m ? `${p5.focus.x * 100}% 26%` : pos(p5) }}
          />
        </div>
        <p className={`absolute ${eyebrow} ${m ? 'left-5 top-[2.4%]' : 'left-[5.5%] top-[8%]'}`}>ORIGIN</p>
        <div className={`absolute ${m ? 'left-5 right-3 top-[64%]' : 'left-[5.5%] top-[34%]'}`}>
          <p data-fx-x={m ? '2,-2' : '7,-5'} className={`whitespace-nowrap font-display font-light leading-[0.9] tracking-[-0.05em] ${m ? 'text-[10.4cqw]' : 'text-[7.6cqw]'}`}>
            I started with words.
          </p>
          <p data-fx-x={m ? '-1,1' : '-3,6'} className={`mt-[0.2em] whitespace-nowrap font-display font-light leading-[0.9] tracking-[-0.05em] ${m ? 'text-[9.4cqw]' : 'text-[7.6cqw]'}`}>
            Now I build worlds{m ? <br /> : ' '}
            <span className="studio-signature italic">around them</span>
            <span className="text-[#D43522]">.</span>
          </p>
        </div>
      </section>

      {/* PRACTICE (editorial white) */}
      <section data-fx-scene className="relative w-full overflow-hidden bg-[#F2EFE9] text-[#0B0B0B]">
        <div className={`${m ? 'pl-5 pr-12 pt-16 pb-20' : 'px-[5.5%] pt-[14vh] pb-[14vh]'}`}>
          <div className="flex items-baseline justify-between border-b border-[#0B0B0B]/20 pb-3">
            <p className="font-mono-index text-[11px] tracking-[0.14em] text-[#0B0B0B]/75">PRACTICE</p>
            <p className="font-display text-[15px] text-[#0B0B0B]">My work brings together</p>
          </div>
          {['editorial design,', 'visual storytelling,', 'civic communication', 'and digital development.'].map((line) => (
            <div key={line} className="relative overflow-hidden border-b border-[#0B0B0B]/20">
              <p
                className={`py-[0.12em] font-display font-light leading-[0.98] tracking-[-0.05em] ${m ? 'text-[10.2cqw]' : 'whitespace-nowrap text-[8.4cqw]'}`}
              >
                {line.endsWith('.') ? (
                  <>
                    {line.slice(0, -1)}
                    <span className="text-[#D43522]">.</span>
                  </>
                ) : (
                  line
                )}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* METHOD */}
      <section data-fx-scene className="relative w-full overflow-hidden bg-[#070707]" style={{ height: m ? H * 1.35 : H * 1.2 }}>
        <div
          className={`absolute overflow-hidden ${m ? 'inset-x-0 top-0 h-[58%]' : 'right-0 top-0 h-full w-[58%]'}`}
          data-fx-wipe={m ? 'down' : 'right'}
          data-fx-range="0.02,0.42"
          style={{ backgroundColor: p4.edge }}
        >
          <img
            src={p4.src}
            alt={p4.alt}
            data-fx-y="6,-6"
            className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover"
            style={{ objectPosition: m ? `${p4.focus.x * 100}% 20%` : pos(p4) }}
          />
        </div>
        <div className={`absolute ${m ? 'left-5 right-12 top-[62%]' : 'left-[5.5%] top-[26%] w-[40%]'}`}>
          <p className={eyebrow}>METHOD</p>
          <p
            data-fx-y="18,-10"
            className={`mt-5 font-display font-light leading-[1.18] tracking-[-0.025em] text-[#F2EFE9] ${m ? 'text-[22px]' : 'text-[clamp(22px,2.35cqw,38px)]'}`}
          >
            I approach websites{' '}
            <span className="studio-signature italic text-[1.12em]">the way an editor approaches a story</span>: deciding what
            matters, removing what doesn’t, and giving every element a reason to exist.
          </p>
        </div>
      </section>

      {/* BUILT FOR USE (vermilion) */}
      <section data-fx-scene className="relative flex w-full items-center overflow-hidden bg-[#B3241A]" style={{ minHeight: H * (m ? 0.92 : 0.9) }}>
        <div aria-hidden="true" className={`pointer-events-none absolute border border-[#F2EFE9]/40 ${m ? 'inset-[4.5%]' : 'inset-x-[5.5%] inset-y-[9%]'}`} />
        <div className={`${m ? 'pl-[9%] pr-[13%] py-[18%]' : 'px-[9%] py-[14vh]'}`}>
          <p className="font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9]">BUILT FOR USE</p>
          <p
            className={`mt-6 font-display font-light leading-[1.04] tracking-[-0.04em] text-[#F2EFE9] ${m ? 'text-[8.8cqw]' : 'text-[5.1cqw]'}`}
          >
            From civic transparency platforms to interactive business applications, I build digital experiences that balance{' '}
            <span className="studio-signature italic">artistic intention</span> with{' '}
            <span className="studio-signature italic">practical functionality</span>.
          </p>
        </div>
      </section>

      {/* (05) PROVEN IN GOVERNANCE */}
      <section id="proven-in-governance" className="relative w-full bg-[#070707] text-[#F2EFE9]">
        <div className={m ? 'pl-5 pr-12 pt-20 pb-24' : 'px-[5.5%] pt-[16vh] pb-[16vh]'}>
          <p className={`${eyebrow} border-b border-[#F2EFE9]/20 pb-3`}>(05) PROVEN IN GOVERNANCE</p>

          {/* Live government platforms */}
          <div className={m ? 'mt-12' : 'mt-20 grid grid-cols-12 gap-x-10'}>
            <div className={m ? '' : 'col-span-5'}>
              <p className={eyebrow}>SHIPPED IN PUBLIC SERVICE</p>
              <h2 className={`mt-5 font-display font-light leading-[1.04] tracking-[-0.035em] ${m ? 'text-[clamp(30px,9.4cqw,40px)]' : 'text-[clamp(38px,3.7cqw,64px)]'}`}>
                Three systems in active government use.
              </h2>
              <p className={`mt-5 max-w-[36ch] leading-[1.55] text-[#BDB8B0] ${m ? 'text-[15px]' : 'text-[16px]'}`}>
                Built in Barangay Batong Malake, Los Baños. One platform is now set for rollout to 13 other barangays this year.
              </p>
            </div>
            <ul className={`border-t border-[#F2EFE9]/20 ${m ? 'mt-10' : 'col-span-7'}`}>
              {PLATFORMS.map((item) => (
                <li
                  key={item.title}
                  className="border-b border-[#F2EFE9]/20 py-7 md:grid md:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)] md:gap-x-8 md:py-9"
                >
                  <div>
                    <h3 className="font-display text-[26px] font-light leading-[1.1] tracking-[-0.03em] md:text-[30px]">{item.title}</h3>
                    <p className="mt-3 flex items-start gap-2 font-mono-index text-[10.5px] leading-[1.5] tracking-[0.1em] text-[#F2EFE9]/75">
                      <span aria-hidden="true" className="mt-[5px] inline-block h-[5px] w-[5px] shrink-0 bg-[#D43522]" />
                      {item.tag}
                    </p>
                  </div>
                  <p className="mt-4 max-w-[52ch] text-[14.5px] leading-[1.62] text-[#D6D1C8] md:mt-0">{item.copy}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Public record */}
          <div className={m ? 'mt-24' : 'mt-32 grid grid-cols-12 gap-x-10'}>
            <div className={m ? '' : 'col-span-5'}>
              <p className={eyebrow}>PUBLIC RECORD</p>
              <p className={`mt-5 max-w-[26ch] font-display font-light leading-[1.22] tracking-[-0.02em] ${m ? 'text-[22px]' : 'text-[clamp(24px,2.1cqw,34px)]'}`}>
                Multi-awarded local government official recognized in Los Baños, Laguna, and at the national level.
              </p>
            </div>
            <dl className={`border-t border-[#F2EFE9]/20 ${m ? 'mt-10' : 'col-span-7'}`}>
              {RECORD.map(([label, copy]) => (
                <div
                  key={label}
                  className="border-b border-[#F2EFE9]/20 py-6 md:grid md:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)] md:gap-x-8 md:py-7"
                >
                  <dt className="font-display text-[17px] leading-[1.3] text-[#F2EFE9]">{label}</dt>
                  <dd className="mt-2 max-w-[52ch] text-[14.5px] leading-[1.62] text-[#D6D1C8] md:mt-0">{copy}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* (06) CONVERGENCE: closing campaign frame. Flow layout, so nothing can collide. */}
      <section
        data-fx-scene
        className="relative isolate flex w-full flex-col overflow-hidden"
        style={{ minHeight: H, backgroundColor: '#5E0102' }}
      >
        <div className={`absolute z-0 ${m ? 'inset-x-0 bottom-0 h-[62%] band-fade' : 'inset-0'}`} data-fx-scale="1.1,1" data-fx-range="0,0.55">
          <img src={p1.src} alt={p1.alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: m ? '74% 0%' : '70% 34%' }} />
        </div>
        {/* the figure, cut from the same photograph, sits above "Templates are everywhere." so the type passes behind him */}
        <div className={`pointer-events-none absolute z-[2] ${m ? 'inset-x-0 bottom-0 h-[62%] band-fade' : 'inset-0'}`} data-fx-scale="1.1,1" data-fx-range="0,0.55">
          <img src={P1_CUTOUT} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: m ? '74% 0%' : '70% 34%' }} />
        </div>

        <div
          className={`relative flex flex-1 flex-col ${
            m ? 'gap-6 pb-[112px] pl-5 pr-12 pt-[7%]' : 'gap-10 pb-[112px] pl-[5.5%] pr-[5.5%] pt-[9vh]'
          }`}
        >
          <div className="relative z-[3] flex max-w-[36rem] flex-col gap-4">
            <p className="font-mono-index text-[11px] tracking-[0.14em] text-[#F2EFE9]">(06) CONVERGENCE</p>
            <p className={`font-display font-light leading-[1.2] text-[#F2EFE9] ${m ? 'text-[20px]' : 'text-[clamp(18px,1.8cqw,28px)]'}`}>
              G. STUDIO is where editorial clarity and working software meet.
            </p>
          </div>

          <p
            aria-hidden="true"
            data-fit
            data-fit-max-cqw={m ? 15 : 8.6}
            data-fit-right={m ? 52 : 40}
            className={`pointer-events-none relative z-[1] w-fit whitespace-nowrap font-display font-light leading-[0.9] tracking-[-0.05em] text-[#F2EFE9] ${m ? 'text-[14cqw]' : 'text-[8.6cqw]'}`}
          >
            Templates are
            <br />
            everywhere.
          </p>

          <div className="min-h-0 flex-1" />

          <p
            aria-hidden="true"
            data-fit
            data-fit-max-cqw={m ? 24 : 15}
            data-fit-right={m ? 52 : 40}
            className={`pointer-events-none relative z-[3] w-fit whitespace-nowrap studio-signature italic leading-[0.82] tracking-[-0.03em] text-[#F2EFE9] ${m ? 'text-[22cqw]' : 'text-[15cqw]'}`}
          >
            Taste isn’t.
          </p>
          <span className="sr-only">Templates are everywhere. Taste isn’t.</span>

          <div ref={ctaRef} className="relative z-[3] flex flex-wrap items-center gap-3">
            <button type="button" onClick={onClose} className={storyBtn}>
              ← Back to works
            </button>
            <button type="button" onClick={onReplay} className={storyBtn}>
              Replay film
            </button>
          </div>
        </div>
      </section>
      <div className={`bg-[#070707] pb-24 pt-6 font-mono-index text-[10.5px] uppercase leading-[1.6] tracking-[0.1em] text-[#F2EFE9]/70 ${m ? 'pl-5 pr-12' : 'px-[5.5%]'}`}>
        <span className="whitespace-nowrap">{FOUNDER.name}</span> · <span className="whitespace-nowrap">{FOUNDER.title}</span> ·{' '}
        <span className="whitespace-nowrap">{FOUNDER.location}</span>
      </div>
    </>
  );
};

const storyBtn =
  'min-h-[48px] border border-[#F2EFE9]/45 bg-[#070707]/35 px-4 text-[13px] text-[#F2EFE9] transition-colors duration-500 hover:bg-[#070707]/75 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F2EFE9] cursor-pointer';
