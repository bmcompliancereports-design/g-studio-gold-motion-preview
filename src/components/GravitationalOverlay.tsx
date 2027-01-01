import { GoldRecord, recordSize } from './GoldRecord';
import gsap from 'gsap';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EASE_OUT } from '../motion/editorial';
import {
  DiscPosition,
  PhotoFitMode,
  SingularityProfile,
} from '../types';
import { analogAudio } from '../utils/analogAudio';

interface GravitationalOverlayProps {
  photoSrc: string;
  photoFit: PhotoFitMode;
  photoPositionY: number;
  discPosition: DiscPosition;
  singularity: SingularityProfile;
  isMobile: boolean;
  sfxEnabled: boolean;
  reducedMotion: boolean;
  onCollapseUpdate: (collapse: number, crtY: number) => void;
  onAwakeningReady: () => void;
  onSkip: () => void;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * One unified fragment shader. The room, the gold record and the lit monitor are a
 * single baked texture of the resting frame, so every distortion bends all of them
 * together: monitor power-on, a colourless reality glitch, an outside-in implosion
 * into the monitor, then a full-viewport CRT power-off with a cross flare.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTexture;    // resting frame: photo + gold record, screen space
  uniform vec2 uResolution;
  uniform vec2 uCenter;          // monitor centre, screen UV (bottom-left origin)
  uniform vec2 uPanel;           // monitor half extents, screen UV
  uniform float uRMax;           // farthest corner from the monitor, aspect units
  uniform float uTime;

  uniform float uMonitorOn;      // 0.00 - 0.35s
  uniform float uGlitch;         // 0.35 - 0.75s, residual afterwards
  uniform float uSafe;           // 1.45 -> 0.0 calm-eye radius (corners = 1.4)
  uniform float uSuck;           // 0 -> 1 ferocity of the pull

  uniform float uCrtOn;          // CRT stage takes over the whole viewport
  uniform float uBandH;          // half height of the white band (y units)
  uniform float uBandW;          // half width of the white band (aspect units)
  uniform float uBandI;          // band intensity
  uniform float uFlare;          // 4-point cross flare intensity

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // The room, with the monitor's picture drawn in the same coordinates so it bends with it.
  vec3 room(vec2 src) {
    vec3 col = texture2D(uTexture, clamp(src, 0.0, 1.0)).rgb;
    if (uMonitorOn > 0.001) {
      float aspect = uResolution.x / max(uResolution.y, 1.0);
      vec2 p = (src - uCenter) / uPanel;
      float inMon = 1.0 - smoothstep(0.96, 1.0, max(abs(p.x), abs(p.y)));
      float tq = floor(uTime * 24.0);
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float n = hash12(floor(src * uResolution * 0.5) + tq * 17.31);
      float scan = 0.78 + 0.22 * sin(src.y * uResolution.y * 1.7);
      float roll = exp(-pow((fract(p.y * 0.5 + 0.5 - uTime * 0.9)) * 7.0 - 3.5, 2.0)) * 0.18;
      float flick = 0.88 + 0.24 * hash12(vec2(tq, 1.0));
      float mono = (mix(0.07 + luma * 1.5, n * 0.92, 0.58) * scan * flick + roll);
      col = mix(col, vec3(clamp(mono, 0.0, 1.0)), inMon * uMonitorOn);
      // The lit tube throws a little neutral light onto the desk and wall
      float dl = length((src - uCenter) * vec2(aspect, 1.0));
      col += vec3(0.055) * uMonitorOn * exp(-dl * 7.0) * (1.0 - inMon);
    }
    return col;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vUv;

    // CRT power-off owns the full black viewport: no container, no edges.
    if (uCrtOn > 0.5) {
      vec2 q = (vUv - uCenter) * vec2(aspect, 1.0);
      float vy = 1.0 - smoothstep(uBandH, uBandH + 0.0015 + uBandH * 0.12, abs(q.y));
      float vx = 1.0 - smoothstep(uBandW, uBandW + 0.015 + uBandW * 0.08, abs(q.x));
      float band = vy * vx;
      float glow = exp(-abs(q.y) / (uBandH + 0.004) * 1.4) * vx * 0.4;
      float d = length(q);
      float core = exp(-d * 60.0) * 1.7;
      float hRay = exp(-abs(q.y) * 1100.0) * exp(-abs(q.x) * 2.6);
      float vRay = exp(-abs(q.x) * 1100.0) * exp(-abs(q.y) * 4.2) * 0.85;
      float halo = exp(-d * 16.0) * 0.3;
      float v = (band + glow) * uBandI + (core + hRay + vRay + halo) * uFlare;
      gl_FragColor = vec4(vec3(min(v, 1.0)), 1.0);
      #include <colorspace_fragment>
      return;
    }

    // 1. Colourless reality glitch: horizontal slice displacement + glass stutter.
    //    One displaced UV, one texture read: R, G and B can never separate.
    float g = uGlitch;
    if (g > 0.001) {
      float tq = floor(uTime * 20.0);
      float bands = mix(14.0, 58.0, hash12(vec2(tq, 1.3)));
      float b = floor(uv.y * bands);
      float on = step(1.0 - 0.5 * g, hash12(vec2(b, tq)));
      uv.x += on * (hash12(vec2(b * 3.1, tq + 7.0)) - 0.5) * 0.11 * g;
      vec2 grid = vec2(7.0, 5.0);
      vec2 cell = floor(uv * grid);
      float glass = step(1.0 - 0.22 * g, hash12(cell + tq * 0.37));
      vec2 cc = (cell + 0.5) / grid;
      uv += glass * ((cc - uv) * 0.07 + (vec2(hash12(cell.yx + tq), hash12(cell + tq * 1.7)) - 0.5) * 0.022) * g;
      uv.y += step(0.82, hash12(vec2(tq, 4.0))) * (hash12(vec2(tq, 5.0)) - 0.5) * 0.028 * g;
    }

    // 2. Outside-in implosion. Inside the calm eye nothing moves; outside it the room
    //    is dragged radially into the monitor, streaked, and devoured into black.
    vec2 d = (uv - uCenter) * vec2(aspect, 1.0);
    float r = length(d);
    vec2 dir = d / max(r, 0.0001);
    float rn = r / uRMax * 1.4;
    float e0 = max(0.0, rn - uSafe);
    vec3 col;
    if (e0 <= 0.0) {
      col = room(uv);
    } else {
      float e = e0 * e0 / (e0 + 0.06);                  // soft shoulder at the eye's edge
      float rs = rn + e * (1.3 + 2.6 * uSuck);           // pull from further out
      float streak = e * (0.55 + 0.9 * uSuck);           // radial smear toward the centre
      col = vec3(0.0);
      for (int i = 0; i < 6; i++) {
        float rr = (rs + streak * float(i) / 5.0) * uRMax / 1.4;
        col += room(uCenter + dir * rr / vec2(aspect, 1.0));
      }
      col /= 6.0;
      col *= exp(-pow(e * (2.6 + 3.6 * uSuck), 1.45));  // devoured, hungrier as the eye closes
    }

    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 19.3)) - 0.5) * 0.012 * g;
    gl_FragColor = vec4(max(col + grain, 0.0), 1.0);
    #include <colorspace_fragment>
  }
`;

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const GravitationalOverlay: React.FC<GravitationalOverlayProps> = ({
  photoSrc,
  photoFit,
  photoPositionY,
  discPosition,
  singularity,
  isMobile,
  sfxEnabled,
  reducedMotion,
  onCollapseUpdate,
  onAwakeningReady,
  onSkip,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const reducedBlackRef = useRef<HTMLDivElement>(null);

  const [inBlackout, setInBlackout] = useState(false);

  const onCollapseUpdateRef = useRef(onCollapseUpdate);
  const onAwakeningReadyRef = useRef(onAwakeningReady);
  onCollapseUpdateRef.current = onCollapseUpdate;
  onAwakeningReadyRef.current = onAwakeningReady;

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;
    const stage = host.parentElement;

    // Entrance captions clear out first, so "Skip intro" never lands on top of them.
    const captions = stage
      ? Array.from(stage.querySelectorAll<HTMLElement>('p, span')).filter(
          (el) => !host.contains(el) && /Experiment 001|Touch the gold record/.test(el.textContent || '')
            && !Array.from(el.children).some((c) => /Experiment 001|Touch the gold record/.test(c.textContent || ''))
        )
      : [];
    // autoAlpha also sets visibility, so a still-running entrance reveal can't bring them back.
    const captionTween = gsap.to(captions, { autoAlpha: 0, duration: 0.22, ease: 'power2.out' });
    const skipTween = gsap.fromTo(skipRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay: 0.42, ease: EASE_OUT });
    const restoreCaptions = () => {
      captionTween.kill();
      skipTween.kill();
      gsap.set(captions, { clearProps: 'opacity,visibility' });
    };

    if (reducedMotion) {
      if (sfxEnabled) analogAudio.playCrtShutdown();
      const tl = gsap.timeline({ onComplete: () => onAwakeningReadyRef.current() });
      tl.to(reducedBlackRef.current, { opacity: 1, duration: 0.55, ease: 'power2.inOut' })
        .call(() => setInBlackout(true))
        .to({}, { duration: 1.2 });
      return () => {
        tl.kill();
        analogAudio.stopAll();
        restoreCaptions();
      };
    }

    const canvasHost = canvasHostRef.current;
    if (!canvasHost) return;

    let disposed = false;
    let rafId = 0;
    let timerId = 0;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    } catch {
      // No WebGL: a plain zoom-through into the monitor, then black.
      const px = singularity.screenCenter.x * host.clientWidth;
      const py = singularity.screenCenter.y * host.clientHeight;
      const photo = stage?.querySelector('img');
      const basic = gsap.timeline({ onComplete: () => onAwakeningReadyRef.current() });
      if (photo) basic.to(photo, { transformOrigin: px + 'px ' + py + 'px', scale: 3.4, filter: 'blur(6px) grayscale(1)', opacity: 0, duration: 2.4, ease: 'power3.in' }, 0.3);
      basic.to(discRef.current, { opacity: 0, duration: 0.6 }, 0.3)
        .call(() => { if (sfxEnabled) analogAudio.playCrtShutdown(); })
        .call(() => setInBlackout(true)).to({}, { duration: 0.5 });
      return () => {
        basic.kill();
        restoreCaptions();
        if (photo) gsap.set(photo, { clearProps: 'transform,transformOrigin,filter,opacity' });
      };
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(dpr);
    const rect = host.getBoundingClientRect();
    let W = Math.max(1, Math.round(rect.width));
    let H = Math.max(1, Math.round(rect.height));
    renderer.setSize(W, H, false);
    Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block', visibility: 'hidden' });
    canvasHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // The resting frame (photo + gold record) baked into one screen-space texture.
    const bake = document.createElement('canvas');
    const texture = new THREE.CanvasTexture(bake);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;

    const uniforms = {
      uTexture: { value: texture },
      uResolution: { value: new THREE.Vector2(W, H) },
      uCenter: { value: new THREE.Vector2(singularity.screenCenter.x, 1 - singularity.screenCenter.y) },
      uPanel: { value: new THREE.Vector2(0.1, 0.1) },
      uRMax: { value: 1 },
      uTime: { value: 0 },
      uMonitorOn: { value: 0 },
      uGlitch: { value: 0 },
      uSafe: { value: 1.45 },
      uSuck: { value: 0 },
      uCrtOn: { value: 0 },
      uBandH: { value: 1 },
      uBandW: { value: 2 },
      uBandI: { value: 0 },
      uFlare: { value: 0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geometry, material));
    if (!isSoftwareGl) renderer.compile(scene, camera);

    const photo = new Image();
    photo.crossOrigin = 'anonymous';
    const disc = new Image();
    let photoReady = false;
    let discReady = false;

    const discSvg = discRef.current?.querySelector('svg');
    if (discSvg) {
      const clone = discSvg.cloneNode(true) as SVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', '240');
      clone.setAttribute('height', '240');
      clone.querySelectorAll('[style]').forEach((n) => n.removeAttribute('style'));
      disc.onload = () => { discReady = true; rebake(); };
      disc.onerror = () => { discReady = true; rebake(); };
      disc.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    } else {
      discReady = true;
    }

    function syncTargets() {
      if (!photoReady) return;
      const iw = photo.naturalWidth, ih = photo.naturalHeight;
      const scale = photoFit === 'contain' ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih);
      const sx = (iw * scale) / W, sy = (ih * scale) / H;
      const cx = (1 - sx) / 2 + sx * singularity.screenCenter.x;
      const cy = (1 - sy) * photoPositionY / 100 + sy * singularity.screenCenter.y;
      uniforms.uCenter.value.set(cx, 1 - cy);
      // Monitor half extents (slightly generous so the static fills the glass)
      uniforms.uPanel.value.set((isMobile ? 0.13 : 0.098) * sx * 1.05, (isMobile ? 0.043 : 0.095) * sy * 1.12);
      const aspect = W / H;
      const corners = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => Math.hypot((x - cx) * aspect, y - (1 - cy)));
      uniforms.uRMax.value = Math.max(...corners);
    }

    function rebake() {
      if (disposed || !photoReady || !discReady) return;
      const bw = Math.round(W * dpr), bh = Math.round(H * dpr);
      bake.width = bw;
      bake.height = bh;
      const ctx2d = bake.getContext('2d');
      if (!ctx2d) return;
      ctx2d.fillStyle = '#070707';
      ctx2d.fillRect(0, 0, bw, bh);
      const iw = photo.naturalWidth, ih = photo.naturalHeight;
      const scale = (photoFit === 'contain' ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih)) * dpr;
      const dw = iw * scale, dh = ih * scale;
      ctx2d.drawImage(photo, (bw - dw) / 2, (bh - dh) * photoPositionY / 100, dw, dh);
      const dEl = discRef.current;
      if (dEl && disc.naturalWidth) {
        const hr = host!.getBoundingClientRect();
        const r = dEl.getBoundingClientRect();
        ctx2d.drawImage(disc, (r.left - hr.left) * dpr, (r.top - hr.top) * dpr, r.width * dpr, r.height * dpr);
      }
      texture.needsUpdate = true;
      syncTargets();
      renderer.render(scene, camera);
      renderer.domElement.style.visibility = 'visible';
      if (dEl) dEl.style.opacity = '0';
      if (tl.paused() && !disposed && !scrub) tl.play(0);
    }

    photo.onload = () => { photoReady = true; rebake(); };
    photo.onerror = () => { if (!disposed && !scrub) tl.play(0); };
    photo.src = photoSrc;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      W = Math.max(1, Math.round(entry.contentRect.width));
      H = Math.max(1, Math.round(entry.contentRect.height));
      renderer.setSize(W, H, false);
      uniforms.uResolution.value.set(W, H);
      rebake();
    });
    ro.observe(host);

    const state = {
      monitorOn: 0, glitch: 0, safe: 1.45, suck: 0,
      crtOn: 0, bandH: 0.8, bandW: 2.4, bandI: 0, flare: 0,
    };

    const scrub = typeof location !== 'undefined' && /[?&]scrub\b/.test(location.search);
    // ~3.5s, continuous. Every phase hands straight to the next.
    const DEVOUR = 2.95;
    const tl = gsap.timeline({
      paused: true,
      onComplete: () => { if (!disposed) onAwakeningReadyRef.current(); },
    });

    tl.call(() => {
      if (!sfxEnabled || disposed) return;
      analogAudio.playGravitationalTension(DEVOUR);
      analogAudio.playSignalGlitch(DEVOUR);
    }, [], 0);

    // Step 1: the monitor snaps on (0.00 - 0.35s), with a tube's uneven first flickers.
    tl.set(state, { monitorOn: 1 }, 0.02)
      .set(state, { monitorOn: 0.25 }, 0.07)
      .set(state, { monitorOn: 1 }, 0.11)
      .set(state, { monitorOn: 0.55 }, 0.19)
      .set(state, { monitorOn: 1 }, 0.24);

    // Step 2: reality itself glitches, colourless (0.35 - 0.75s), then lingers.
    tl.to(state, { glitch: 1, duration: 0.05, ease: 'power2.out' }, 0.35)
      .to(state, { glitch: 0.22, duration: 0.55, ease: EASE_OUT }, 0.75)
      .to(state, { glitch: 0.4, duration: DEVOUR - 1.3, ease: 'power2.in' }, 1.3);

    // Step 3: outside-in implosion into the monitor (0.75 - 2.75s).
    tl.to(state, { safe: 0, duration: DEVOUR - 0.75, ease: 'power1.in' }, 0.75)
      .to(state, { suck: 1, duration: DEVOUR - 0.75, ease: 'power2.in' }, 0.75);

    // Step 4: Old-TV CRT power-off across the whole black viewport (unmistakable on mobile & desktop).
    tl.call(() => { if (!disposed && sfxEnabled) analogAudio.playCrtShutdown(); }, [], DEVOUR)
      .set(state, { crtOn: 1, bandH: 0.85, bandW: 2.4, bandI: 1.15, glitch: 0 }, DEVOUR)
      .to(state, { bandH: 0.0055, duration: 0.22, ease: 'power3.in' }, DEVOUR + 0.04)
      .to(state, { bandW: 0.0, duration: 0.2, ease: 'power3.in' }, DEVOUR + 0.36)
      .to(state, { flare: 1.35, duration: 0.08, ease: 'power2.out' }, DEVOUR + 0.5)
      .to(state, { bandI: 0, duration: 0.08 }, DEVOUR + 0.52)
      .to(state, { flare: 0, duration: 0.55, ease: 'power2.out' }, DEVOUR + 0.58)
      .call(() => { if (!disposed) setInBlackout(true); }, [], DEVOUR + 1.15)
      .to({}, { duration: 0.4 }, DEVOUR + 1.15);   // a breath of silence before the statement

    // QA only: ?scrub exposes the timeline so frames can be inspected at exact times.
    if (scrub) {
      (window as unknown as { __introTl?: gsap.core.Timeline }).__introTl = tl;
    }

    // If the photo stalls, never leave the visitor waiting on a frozen room.
    timerId = window.setTimeout(() => { if (!disposed && tl.paused() && !scrub) tl.play(0); }, 900);

    const startTime = performance.now();
    let syncTimer = 0;
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        syncTimer = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) { if (sync) gl.deleteSync(sync); return; }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) syncTimer = window.setTimeout(poll, 5);
        else { if (sync) gl.deleteSync(sync); syncTimer = window.setTimeout(cb, 80); }
      };
      syncTimer = window.setTimeout(poll, 5);
    };

    const renderFrame = () => {
      if (disposed) return;
      uniforms.uTime.value = (performance.now() - startTime) * 0.001;
      uniforms.uMonitorOn.value = state.monitorOn;
      uniforms.uGlitch.value = state.glitch;
      uniforms.uSafe.value = state.safe;
      uniforms.uSuck.value = state.suck;
      uniforms.uCrtOn.value = state.crtOn;
      uniforms.uBandH.value = state.bandH;
      uniforms.uBandW.value = state.bandW;
      uniforms.uBandI.value = state.bandI;
      uniforms.uFlare.value = state.flare;

      // Captions and wordmark are pulled with the room: they sit far from the
      // monitor, so they go early. Glitch value lets them stutter with reality.
      const pull = Math.min(1, Math.max(0, (1.45 - state.safe) / 1.45));
      onCollapseUpdateRef.current(state.crtOn > 0.5 ? 1 : pull, state.glitch);

      if (photoReady) renderer.render(scene, camera);
      if (isSoftwareGl && photoReady) afterDraw(renderFrame);
      else rafId = window.requestAnimationFrame(renderFrame);
    };
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.clearTimeout(syncTimer);
      tl.kill();
      ro.disconnect();
      analogAudio.stopAll();
      restoreCaptions();
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === canvasHost) canvasHost.removeChild(renderer.domElement);
    };
  }, [photoSrc, photoFit, photoPositionY, discPosition.x, discPosition.y, singularity, isMobile, sfxEnabled, reducedMotion]);

  const discSizeClass = recordSize(isMobile);
  return (
    <div
      ref={containerRef}
      aria-live="polite"
      aria-label="Entrance transition"
      className="pointer-events-none absolute inset-0 overflow-hidden [container-type:inline-size]"
    >
      {!reducedMotion && <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-20" />}

      {reducedMotion && (
        <div ref={reducedBlackRef} className="pointer-events-none absolute inset-0 z-40 bg-black opacity-0" />
      )}

      {/* Resting copy of the gold record: measured and baked into the shader texture, then hidden. */}
      <div
        ref={discRef}
        aria-hidden="true"
        className={`pointer-events-none absolute z-30 ${discSizeClass}`}
        style={{ left: `${discPosition.x}%`, top: `${discPosition.y}%`, transform: 'translate(-50%, -50%)' }}
      >
        <GoldRecord />
      </div>

      {inBlackout && <div className="fixed inset-0 z-50 bg-black" aria-hidden="true" />}
      <button
        ref={skipRef}
        type="button"
        onClick={onSkip}
        style={{ opacity: 0, visibility: 'hidden' }}
        className={`pointer-events-auto fixed bottom-4 right-5 z-50 min-h-[44px] px-2 py-2 font-mono-index text-[10px] tracking-[0.14em] whitespace-nowrap shrink-0 cursor-pointer ${
          inBlackout ? 'invisible' : 'text-[#F2EFE9]/55 hover:text-[#F2EFE9]'
        }`}
      >
        Skip intro
      </button>
    </div>
  );
};
