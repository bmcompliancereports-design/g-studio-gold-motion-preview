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
 * Custom WebGL Gravitational Lensing, Staggered Spatial Object Absorption & 1990s CRT Shutdown Shader.
 * Preserves 100% exact photographic fidelity at t = 0, then physically bends space,
 * detaches the golden plaque & workstation objects along curved trajectories,
 * collapses the room into the monitor screen, and executes an authentic analog CRT power-off.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  uniform vec2 uPanel;
  uniform float uPhotoFit;       // 0.0 = cover, 1.0 = contain
  uniform float uPhotoPosY;      // 0.0..1.0 (0.5 center)

  uniform vec2 uCenter;          // Monitor singularity UV (bottom-left origin)
  uniform float uTime;
  uniform float uTension;        // 0.00 - 0.25s environmental micro-tension
  uniform float uImpactPulse;    // 0.84 - 1.22s dark refractive wave on disc entry

  // Staggered object zones (center xy, radii zw) — bottom-left UV origin
  uniform vec4 uPlaqueZone;
  uniform vec4 uLampZone;
  uniform vec4 uDeskObjZone;

  uniform float uPlaquePull;     // 0.65 - 1.48s golden plaque absorption
  uniform float uLampPull;       // 0.82 - 1.60s desk lamp absorption
  uniform float uDeskObjPull;    // 0.96 - 1.65s secondary object absorption

  uniform float uCollapse;       // 1.20 - 2.35s full room gravitational lensing
  uniform float uCrtY;           // 2.35 - 2.47s vertical beam collapse (1.0 -> 0.004)
  uniform float uCrtX;           // 2.47 - 2.58s horizontal contraction (1.0 -> 0.005)
  uniform float uCrtLuminance;   // Phosphor intensity boost during compression
  uniform float uBlackout;       // 2.58 - 2.65s extinction into absolute black
  uniform float uGlitch;         // monochrome signal breakup on the laptop display (tap -> absorption)
  uniform float uFlash;          // tube overexposure flash at power-off

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Exact CSS object-cover / object-contain UV mapping so t = 0 matches DOM <img> subpixel-for-subpixel
  vec2 mapPhotoUv(vec2 screenUv) {
    float stageAspect = uResolution.x / max(uResolution.y, 1.0);
    float imgAspect = uImageSize.x / max(uImageSize.y, 1.0);
    vec2 uv = screenUv;

    if (uPhotoFit < 0.5) {
      // object-cover
      if (stageAspect > imgAspect) {
        float scale = imgAspect / stageAspect;
        float offset = (1.0 - scale) * (1.0 - uPhotoPosY);
        uv.y = uv.y * scale + offset;
      } else {
        float scale = stageAspect / imgAspect;
        uv.x = (uv.x - 0.5) * scale + 0.5;
      }
    } else {
      // object-contain
      if (stageAspect > imgAspect) {
        float scale = stageAspect / imgAspect;
        uv.x = (uv.x - 0.5) * scale + 0.5;
      } else {
        float scale = imgAspect / stageAspect;
        float offset = (1.0 - scale) * (1.0 - uPhotoPosY);
        uv.y = uv.y * scale + offset;
      }
    }
    return uv;
  }

  vec3 samplePhoto(vec2 screenUv) {
    vec2 pUv = mapPhotoUv(screenUv);
    if (pUv.x < 0.0 || pUv.x > 1.0 || pUv.y < 0.0 || pUv.y > 1.0) {
      return vec3(0.0004);
    }
    return texture2D(uTexture, pUv).rgb;
  }

  // Quadratic Bezier point for curved spatial object trajectory into the monitor singularity
  vec2 bezierPoint(vec2 p0, vec2 p1, vec2 p2, float t) {
    float inv = 1.0 - t;
    return inv * inv * p0 + 2.0 * inv * t * p1 + t * t * p2;
  }

  vec2 bezierTangent(vec2 p0, vec2 p1, vec2 p2, float t) {
    return 2.0 * (1.0 - t) * (p1 - p0) + 2.0 * t * (p2 - p1);
  }

  // Evaluates a detaching photographed object flying along a curved gravitational geodesic
  // Returns vec4(rgb, maskAlpha)
  vec4 sampleAbsorbedObject(
    vec2 fragUv,
    vec4 zone,
    float pull,
    vec2 arcBend,
    float aspect
  ) {
    if (pull <= 0.001 || pull >= 0.999) {
      return vec4(0.0);
    }

    vec2 p0 = zone.xy;
    vec2 p2 = uCenter;
    vec2 mid = mix(p0, p2, 0.5) + arcBend;

    float eased = pull * pull * (1.55 - 0.55 * pull);
    vec2 curPos = bezierPoint(p0, mid, p2, eased);
    vec2 tang = normalize(bezierTangent(p0, mid, p2, eased) + vec2(0.0001));
    vec2 perp = vec2(-tang.y, tang.x);

    // Local offset relative to the moving object in aspect-normalized space
    vec2 delta = fragUv - curPos;
    vec2 deltaA = vec2(delta.x * aspect, delta.y);
    vec2 tangA = normalize(vec2(tang.x * aspect, tang.y));
    vec2 perpA = vec2(-tangA.y, tangA.x);

    // Tidal spaghettification: elongates along trajectory tangent, compresses perpendicular
    float shrink = mix(1.0, 0.14, pow(pull, 1.35));
    float stretchAlong = shrink * (1.0 + pull * 1.45);
    float squeezeAcross = shrink * mix(1.0, 0.34, pull);

    float along = dot(deltaA, tangA) / max(stretchAlong, 0.02);
    float across = dot(deltaA, perpA) / max(squeezeAcross, 0.02);

    vec2 unwarpedDeltaA = tangA * along + perpA * across;
    vec2 srcUv = p0 + vec2(unwarpedDeltaA.x / aspect, unwarpedDeltaA.y);

    // Soft elliptical feather matching the object footprint
    vec2 rel = (srcUv - p0) / zone.zw;
    float d2 = dot(rel, rel);
    float mask = 1.0 - smoothstep(0.42, 1.05, d2);
    mask *= (1.0 - smoothstep(0.78, 1.0, pull));

    if (mask <= 0.001) {
      return vec4(0.0);
    }

    vec3 col = samplePhoto(srcUv);
    // Subtle rim darkening as object enters monitor horizon
    col *= mix(1.0, 0.55, smoothstep(0.55, 1.0, pull));
    return vec4(col, mask);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vUv;

    // 0. Monochrome signal breakup on the laptop display. Starts the instant the
    //    record is touched and keeps escalating until the room is swallowed.
    vec2 gPanel = (vUv - uCenter) / uPanel;              // -1..1 across the display
    float inDisplay = 1.0 - smoothstep(1.0, 1.04, max(abs(gPanel.x) * 0.97, abs(gPanel.y) * 0.9));
    float g = uGlitch;
    float tq = floor(uTime * 17.0);                      // the signal re-rolls 17x a second
    float burst = step(0.62 - 0.45 * g, hash12(vec2(tq, 3.7)));
    float gl = g * (0.4 + 0.6 * burst);
    if (g > 0.001) {
      float spill = smoothstep(0.6, 1.0, g) * 0.3;       // late interference bleeds into the room
      float reach = mix(spill, 1.0, inDisplay);
      float rows = mix(26.0, 74.0, hash12(vec2(tq, 9.1)));
      float row = floor(gPanel.y * rows);
      float tear = step(0.84 - 0.36 * gl, hash12(vec2(row, tq)))
                 * (hash12(vec2(row * 1.7, tq + 1.0)) - 0.5);
      vec2 blk = floor(gPanel * vec2(5.0, 9.0));
      float blockShift = step(1.0 - 0.14 * gl, hash12(blk + tq * 1.3)) * (hash12(blk.yx + tq) - 0.5);
      float jit = (hash12(vec2(floor(gPanel.y * 220.0), floor(uTime * 60.0))) - 0.5) * 0.06 * g;
      float dx = (tear * 0.5 * gl + blockShift * 0.6 * gl + jit) * uPanel.x;
      float dy = blockShift * 0.16 * gl * uPanel.y;
      uv += vec2(dx, dy) * reach;
    }

    // 1. 1990s Analog CRT Television Deflection Collapse (2.35s - 2.65s)
    float crtActive = step(0.0001, 1.0 - uCrtY) + step(0.0001, 1.0 - uCrtX);
    vec2 crtUv = uv;
    float scanMask = 1.0;
    float phosphorLine = 0.0;

    if (crtActive > 0.5) {
      // Subtle high-voltage horizontal jitter right as vertical deflection snaps
      float jitter = (hash12(vec2(floor(uv.y * 160.0), floor(uTime * 60.0))) - 0.5) * 0.012 * (1.0 - uCrtY) * uCrtX;
      vec2 relCrt = uv - uCenter;

      float halfH = max(uCrtY * uPanel.y, 0.0012);
      float halfW = max(uCrtX * uPanel.x, 0.0015);

      // Remap coordinates inside the shrinking deflection raster
      crtUv = vec2(
        uCenter.x + (relCrt.x + jitter) / max(uCrtX, 0.004),
        uCenter.y + relCrt.y / max(uCrtY, 0.004)
      );

      float edgeY = 1.0 - smoothstep(halfH * 0.72, halfH, abs(relCrt.y));
      float edgeX = 1.0 - smoothstep(halfW * 0.80, halfW, abs(relCrt.x));
      scanMask = edgeX * edgeY;

      // Authentic luminous CRT phosphor beam concentration as vertical scan collapses
      float lineGlowY = exp(-abs(relCrt.y) / max(halfH * 0.55, 0.0014));
      float lineGlowX = 1.0 - smoothstep(halfW * 0.85, halfW * 1.08, abs(relCrt.x));
      phosphorLine = lineGlowY * lineGlowX * uCrtLuminance * pow(1.0-uCrtY, 2.0);

      // Intense central phosphor pinpoint during horizontal contraction (2.47 - 2.58s)
      vec2 dotD = vec2(relCrt.x * aspect, relCrt.y);
      float dotDist = length(dotD);
      float pinpoint = exp(-dotDist * 68.0) * (1.0 - uCrtX) * uCrtLuminance * 1.85;
      phosphorLine += pinpoint;
    }

    // 2. Gravitational Lensing Geodesic Field around Monitor Singularity (1.20 - 2.35s)
    vec2 centered = crtUv - uCenter;
    vec2 centeredA = vec2(centered.x * aspect, centered.y);
    float r = length(centeredA);
    vec2 dirA = centeredA / max(r, 0.0001);

    // Subtle initial environmental tension ripple (0.00 - 0.25s)
    float tensionPull = uTension * 0.014 * exp(-r * 2.2);

    // Dark physical refractive shockwave when the vermilion G. disc enters the screen
    float pulseRadius = uImpactPulse * 0.92;
    float pulseRing = exp(-pow((r - pulseRadius) * 14.0, 2.0)) * sin(uImpactPulse * 3.14159);
    float impactDisp = pulseRing * 0.024 * (1.0 - uCollapse);

    // Deep Schwarzschild-inspired gravitational collapse (1.20 - 2.35s)
    float c = uCollapse;
    float c2 = c * c;
    // Non-linear inward spatial bending — walls, lamp light & shadows fold into monitor
    float pullFactor = c * 0.36 / (r + 0.22) + c2 * 1.48 * pow(clamp(r, 0.0, 1.5), 0.72);
    // Leave the receiving display legible while nearby surfaces bend toward its bezel.
    float screenEdge = max(abs(centered.x) / uPanel.x, abs(centered.y) / uPanel.y);
    float outsideDisplay = smoothstep(0.95, 1.55, screenEdge);
    // Bend the whole photographic surface late in the shot. Fix the four
    // screen edges in place while the source coordinates outside them expand.
    float consume = smoothstep(0.12, 1.0, c);
    float roomScale = mix(1.0, 0.065, consume);
    float beyondBezel = max(0.0, 1.0 - 1.0 / max(screenEdge, 1.0));
    float inward = r * beyondBezel * (1.0 / roomScale - 1.0);
    float warpedR = r + inward + outsideDisplay * (0.14 * pullFactor - tensionPull + impactDisp)
                        * exp(-r * 4.0);

    // Restrained asymmetric spacetime shear (subtle curvature, never a cheesy pinwheel)
    float bendAngle = outsideDisplay * c2 * 0.42 * exp(-r * 1.45) + pulseRing * 0.04;
    float ca = cos(bendAngle);
    float sa = sin(bendAngle);
    vec2 bentDirA = vec2(dirA.x * ca - dirA.y * sa, dirA.x * sa + dirA.y * ca);

    vec2 sampleUv = uCenter + vec2((bentDirA.x * warpedR) / aspect, bentDirA.y * warpedR);

    vec3 envColor = samplePhoto(sampleUv);

    // 3. Vacate original wall/desk footprints as individual objects detach (0.65 - 1.65s)
    if (uPlaquePull > 0.01) {
      vec2 relP = (sampleUv - uPlaqueZone.xy) / uPlaqueZone.zw;
      float pMask = (1.0 - smoothstep(0.35, 1.0, dot(relP, relP))) * smoothstep(0.0, 0.28, uPlaquePull);
      // Replace vacated plaque area with neighboring dark matte plaster
      vec3 plasterFill = samplePhoto(sampleUv + vec2(-0.075, -0.02)) * 0.88;
      envColor = mix(envColor, plasterFill, pMask);
    }

    if (uLampPull > 0.01) {
      vec2 relL = (sampleUv - uLampZone.xy) / uLampZone.zw;
      float lMask = (1.0 - smoothstep(0.32, 1.05, dot(relL, relL))) * smoothstep(0.0, 0.32, uLampPull);
      vec3 shadowFill = samplePhoto(sampleUv + vec2(-0.11, -0.04)) * 0.72;
      envColor = mix(envColor, shadowFill, lMask * 0.82);
    }

    if (uDeskObjPull > 0.01) {
      vec2 relD = (sampleUv - uDeskObjZone.xy) / uDeskObjZone.zw;
      float dMask = (1.0 - smoothstep(0.35, 1.0, dot(relD, relD))) * smoothstep(0.0, 0.35, uDeskObjPull);
      vec3 deskFill = samplePhoto(sampleUv + vec2(0.06, 0.0)) * 0.82;
      envColor = mix(envColor, deskFill, dMask * 0.85);
    }

    // 4. Composite Staggered Absorbed Objects curving toward monitor singularity
    vec4 deskObj = sampleAbsorbedObject(crtUv, uDeskObjZone, uDeskObjPull, vec2(0.03, -0.07), aspect);
    envColor = mix(envColor, deskObj.rgb, deskObj.a);

    vec4 lampObj = sampleAbsorbedObject(crtUv, uLampZone, uLampPull, vec2(-0.04, 0.09), aspect);
    envColor = mix(envColor, lampObj.rgb, lampObj.a);

    vec4 plaqueObj = sampleAbsorbedObject(crtUv, uPlaqueZone, uPlaquePull, vec2(-0.06, 0.14), aspect);
    envColor = mix(envColor, plaqueObj.rgb, plaqueObj.a);

    // 5. The display carries no colour: crushed luma, scanlines, rolling bar,
    //    static and inverted slices. The room loses colour as it is pulled in.
    float luma = dot(envColor, vec3(0.299, 0.587, 0.114));
    envColor = mix(envColor, vec3(luma), 0.65 * uCollapse * (1.0 - inDisplay));
    if (g > 0.001) {
      vec3 mono = vec3(0.07 + pow(luma, 0.75) * (1.5 + 0.6 * gl));       // a lit tube, not a dead one
      float scan = 0.8 + 0.2 * sin(vUv.y * uResolution.y * 1.7);
      float roll = fract(uTime * 0.85);
      float bar = exp(-pow((gPanel.y * 0.5 + 0.5 - roll) * 8.0, 2.0)) * 0.2 * g;
      float n = hash12(floor(gl_FragCoord.xy * 0.5) + fract(uTime * 37.0) * 91.0);
      mono = mix(mono, vec3(n * 0.85), 0.2 + 0.42 * gl * burst);    // grey snow, always on
      float sliceRow = floor(gPanel.y * 22.0);
      float inv = step(0.975 - 0.07 * gl, hash12(vec2(sliceRow, tq + 5.0))) * burst;
      mono = mix(mono, 1.0 - mono, inv);
      mono = mono * scan * (0.86 + 0.24 * hash12(vec2(tq, 1.0))) + bar;
      envColor = mix(envColor, clamp(mono, 0.0, 1.0), inDisplay * smoothstep(0.0, 0.06, g));
    }

    // 6. Apply Analog CRT Shutdown beam mask + luminous phosphor trace
    vec3 finalColor = envColor * scanMask;
    vec3 phosphorTint = vec3(0.96, 0.945, 0.91); // Authentic warm-white 1990s CRT P4 phosphor
    finalColor += phosphorTint * phosphorLine;
    if (crtActive > 0.5) {
      vec2 panel = abs(uv - uCenter) / uPanel;
      float displayMask = 1.0 - smoothstep(0.92, 1.0, max(panel.x, panel.y));
      finalColor *= displayMask;
    }

    // Power-off flash: the tube overexposes to white, then blooms past the bezel.
    if (uFlash > 0.001) {
      vec2 fp = vec2((vUv.x - uCenter.x) * aspect, vUv.y - uCenter.y);
      float bloom = exp(-length(fp) * 6.0);
      finalColor = mix(finalColor, vec3(1.0), uFlash * inDisplay);
      finalColor += vec3(0.98, 0.97, 0.95) * uFlash * (bloom * 0.7 + 0.04);
    }

    // Authentic subtle monochrome grain during active collapse
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 19.3)) - 0.5) * 0.0015 * uCollapse * (1.0 - uBlackout);
    finalColor += grain;

    // 7. Instantaneous extinction into absolute #000000 blackness (2.58 - 4.65s)
    finalColor *= (1.0 - uBlackout);

    gl_FragColor = vec4(max(finalColor, 0.0), 1.0);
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

  const reducedBlackRef = useRef<HTMLDivElement>(null);

  const [inBlackout, setInBlackout] = useState(false);

  // Store latest callbacks in refs so GSAP/WebGL lifecycle never restarts
  const onCollapseUpdateRef = useRef(onCollapseUpdate);
  const onAwakeningReadyRef = useRef(onAwakeningReady);
  onCollapseUpdateRef.current = onCollapseUpdate;
  onAwakeningReadyRef.current = onAwakeningReady;

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    // Reduced-motion dignified alternative: smooth matte fade to absolute black, quiet pause, reveal
    if (reducedMotion) {
      if (sfxEnabled) {
        analogAudio.playCrtShutdown();
      }
      const tl = gsap.timeline({
        onComplete: () => {
          onAwakeningReadyRef.current();
        },
      });
      tl.to(reducedBlackRef.current, {
        opacity: 1,
        duration: 0.55,
        ease: 'power2.inOut',
      })
        .call(() => setInBlackout(true))
        .to({}, { duration: 2.0 });

      return () => {
        tl.kill();
        analogAudio.stopAll();
      };
    }

    const canvasHost = canvasHostRef.current;
    if (!canvasHost) return;

    let disposed = false;
    let rafId = 0;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    } catch {
      const basic = gsap.timeline({onComplete: () => onAwakeningReadyRef.current()});
      const px = singularity.screenCenter.x * host.clientWidth;
      const py = singularity.screenCenter.y * host.clientHeight;
      const photo = host.parentElement?.querySelector('img');
      // Zoom-through: the record lifts, is drawn into the monitor, and the camera follows it in.
      basic.to(discRef.current, { scale: 1.08, duration: 0.9, ease: EASE_OUT })
        .to(discRef.current, { left: px, top: py, scale: 0, opacity: 0, filter: 'blur(3px)', duration: 1.9, ease: 'power3.in' }, 0.7);
      if (photo) basic.to(photo, { transformOrigin: px+'px '+py+'px', scale: 3.4, filter: 'blur(6px)', opacity: 0, duration: 2.0, ease: 'power3.in' }, 0.9);
      basic.call(() => { if (sfxEnabled) analogAudio.playCrtShutdown(); })
        .call(() => setInBlackout(true)).to({}, {duration: 0.85});
      return () => { basic.kill(); if (photo) gsap.set(photo, { clearProps: 'transform,transformOrigin,filter,opacity' }); };
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );

    const rect = host.getBoundingClientRect();
    const initW = Math.max(1, Math.round(rect.width));
    const initH = Math.max(1, Math.round(rect.height));
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    canvasHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Prepare texture from exact active workstation photograph
    const texture = new THREE.Texture<HTMLImageElement>();
    texture.colorSpace = THREE.SRGBColorSpace;
    let photoReady = false;
    renderer.domElement.style.visibility = 'hidden';
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    
    // Convert top-left normalized coords to WebGL bottom-left UV coords
    const toUvY = (topY: number) => 1.0 - topY;

    const uniforms = {
      uTexture: { value: texture },
      uPanel: { value: new THREE.Vector2(.14, .05) },
      uResolution: { value: new THREE.Vector2(initW, initH) },
      uImageSize: { value: new THREE.Vector2(isMobile ? 9 : 16, isMobile ? 16 : 9) },
      uPhotoFit: { value: photoFit === 'contain' ? 1.0 : 0.0 },
      uPhotoPosY: { value: photoPositionY / 100 },
      uCenter: {
        value: new THREE.Vector2(
          singularity.screenCenter.x,
          toUvY(singularity.screenCenter.y)
        ),
      },
      uTime: { value: 0 },
      uTension: { value: 0 },
      uImpactPulse: { value: 0 },
      uPlaqueZone: {
        value: new THREE.Vector4(
          singularity.plaque.x,
          toUvY(singularity.plaque.y),
          singularity.plaque.rx,
          singularity.plaque.ry
        ),
      },
      uLampZone: {
        value: new THREE.Vector4(
          singularity.lamp.x,
          toUvY(singularity.lamp.y),
          singularity.lamp.rx,
          singularity.lamp.ry
        ),
      },
      uDeskObjZone: {
        value: new THREE.Vector4(
          singularity.deskObject.x,
          toUvY(singularity.deskObject.y),
          singularity.deskObject.rx,
          singularity.deskObject.ry
        ),
      },
      uPlaquePull: { value: 0 },
      uLampPull: { value: 0 },
      uDeskObjPull: { value: 0 },
      uCollapse: { value: 0 },
      uCrtY: { value: 1.0 },
      uCrtX: { value: 1.0 },
      uCrtLuminance: { value: 0.0 },
      uBlackout: { value: 0.0 },
      uGlitch: { value: 0.0 },
      uFlash: { value: 0.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Load exact workstation photograph cleanly into WebGL texture
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      photoReady = true;
      texture.image = img;
      texture.needsUpdate = true;
      uniforms.uImageSize.value.set(img.naturalWidth || 16, img.naturalHeight || 9);
      syncTargets();
      renderer.render(scene, camera);
      renderer.domElement.style.visibility = 'visible';
    };
    img.src = photoSrc;

    function syncTargets() {
      if (!photoReady) return;
      const w = host!.clientWidth, h = host!.clientHeight;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const scale = photoFit === 'contain' ? Math.min(w/iw, h/ih) : Math.max(w/iw, h/ih);
      const sx = iw*scale/w, sy = ih*scale/h;
      const x = (v: number) => (1-sx)/2 + sx*v;
      const y = (v: number) => (1-sy)*photoPositionY/100 + sy*v;
      endX = x(singularity.screenCenter.x)*100;
      endY = y(singularity.screenCenter.y)*100;
      uniforms.uCenter.value.set(endX/100, 1-endY/100);
      for (const [zone, target] of [[singularity.plaque, uniforms.uPlaqueZone.value],
        [singularity.lamp, uniforms.uLampZone.value], [singularity.deskObject, uniforms.uDeskObjZone.value]] as const) {
        target.set(x(zone.x), 1-y(zone.y), sx*zone.rx, sy*zone.ry);
      }
      uniforms.uPanel.value.set((isMobile ? .13 : .098)*sx, (isMobile ? .043 : .095)*sy);
    }

    // Resize observer for responsive gravitational coordinates
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(1, Math.round(entry.contentRect.width));
      const h = Math.max(1, Math.round(entry.contentRect.height));
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
      syncTargets();
    });
    ro.observe(host);

    // Master animation state driven cleanly by GSAP timeline (0.00s -> 4.65s)
    const state = {

      discFlight: 0,
      discDetachShadow: 0,
      tension: 0,
      impactPulse: 0,
      plaquePull: 0,
      lampPull: 0,
      deskObjPull: 0,
      collapse: 0,
      crtY: 1.0,
      crtX: 1.0,
      crtLuminance: 0,
      blackout: 0,
      glitch: 0,
      flash: 0,
    };

    // Cubic Bezier control points for the vermilion G. disc curving into the monitor
    const startX = discPosition.x;
    const startY = discPosition.y;
    let endX = singularity.screenCenter.x * 100;
    let endY = singularity.screenCenter.y * 100;

    // Graceful elevated parabolic arc pulling inward toward the screen
    const cp1X = startX + (endX - startX) * 0.32;
    const cp1Y = startY + (endY - startY) * 0.22;
    const cp2X = startX + (endX - startX) * 0.84;
    const cp2Y = endY - (isMobile ? 4 : 7);

    const evalCubic = (a: number, b: number, c: number, d: number, t: number) => {
      const m = 1 - t;
      return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
    };

    const evalCubicDeriv = (
      a: number,
      b: number,
      c: number,
      d: number,
      t: number
    ) => {
      const m = 1 - t;
      return (
        3 * m * m * (b - a) +
        6 * m * t * (c - b) +
        3 * t * t * (d - c)
      );
    };

    let prevFlight = 0;
    let prevStamp = performance.now();
    const updateDiscDom = () => {
      const el = discRef.current;

      if (!el) return;

      const t = state.discFlight;
      if (t >= 0.995) {
        el.style.opacity = '0';
        el.style.filter = '';
        return;
      }

      const xPct = evalCubic(startX, cp1X, cp2X, endX, t);
      const yPct = evalCubic(startY, cp1Y, cp2Y, endY, t);
      const dx = evalCubicDeriv(startX, cp1X, cp2X, endX, Math.max(0.01, t));
      const dy = evalCubicDeriv(startY, cp1Y, cp2Y, endY, Math.max(0.01, t));
      const travelAngleDeg = (Math.atan2(dy * host.clientHeight, dx * host.clientWidth) * 180) / Math.PI;

      // Speed of travel (flight units per second) drives a restrained stretch + real blur,
      // so the record only smears when it is genuinely moving fast.
      const now = performance.now();
      const dt = Math.max(8, now - prevStamp);
      const speed = Math.min(1, (Math.abs(t - prevFlight) / dt) * 1000 / 0.9);
      prevFlight = t;
      prevStamp = now;

      const stretchFactor = 1 + 0.38 * speed;
      const compressFactor = 1 / Math.sqrt(stretchFactor);
      // Depth: the record recedes into the screen instead of being squashed flat
      const depth = t > 0.55 ? Math.max(0, 1 - Math.pow((t - 0.55) / 0.45, 1.6)) : 1;
      const lift = 1 + 0.07 * Math.sin(Math.min(1, t / 0.18) * Math.PI * 0.5) * (1 - Math.min(1, t / 0.6));

      const scaleX = stretchFactor * depth * lift;
      const scaleY = compressFactor * depth * lift;

      el.style.left = `${xPct}%`;
      el.style.top = `${yPct}%`;
      el.style.opacity = t > 0.82 ? String(Math.max(0, 1 - (t - 0.82) / 0.16)) : '1';
      el.style.filter = speed > 0.06 ? `blur(${(speed * 2.4).toFixed(2)}px)` : '';
      el.style.transform = `translate(-50%, -50%) rotate(${
        travelAngleDeg
      }deg) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}) rotate(${-travelAngleDeg}deg)`;
    };

    // The pull is timed so the whole transition reads in ~5.4s instead of ~9s.
    const converge = 4.4;
    const shutdown = converge + 0.1;

    // Start subtle gravitational low-frequency tension audio if sound enabled
    if (sfxEnabled) {
      analogAudio.playGravitationalTension(converge + 0.6);
      analogAudio.playSignalGlitch(converge + 0.12);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (!disposed) {
          onAwakeningReadyRef.current();
        }
      },
    });

    // 0. Touch = the signal breaks: a hard hit, a brief settle, then it never lets go.
    tl.to(state, { glitch: 0.85, duration: 0.07, ease: 'power2.out' }, 0);
    tl.to(state, { glitch: 0.38, duration: 0.5, ease: EASE_OUT }, 0.09);
    tl.to(state, { glitch: 1, duration: converge - 0.6, ease: 'power2.in' }, 0.6);

    // 1. The record lifts off the wall and hangs (exponential ease-out: quick, then a soft settle).
    tl.to(state, { tension: 1, duration: 1.2, ease: EASE_OUT }, 0);
    tl.to(state, { discFlight: 0.16, duration: 1.15, ease: EASE_OUT }, 0.12);
    // 2. Gravity takes it: one continuous acceleration into the monitor.
    tl.to(state, { discFlight: 1, duration: converge - 1.2, ease: 'power3.in' }, 1.2);

    // 3. The room follows the record, nearest objects first, all landing together.
    tl.to(state, { plaquePull: 1, duration: converge - 1.0, ease: 'power3.in' }, 1.0);
    tl.to(state, { lampPull: 1, duration: converge - 1.25, ease: 'power3.in' }, 1.25);
    tl.to(state, { deskObjPull: 1, duration: converge - 1.5, ease: 'power3.in' }, 1.5);
    tl.to(state, { collapse: 1, duration: converge - 1.6, ease: 'power3.in' }, 1.6);
    tl.to(state, { impactPulse: 1, duration: 0.45, ease: EASE_OUT }, converge - 0.45);

    // 4. Approved CRT power-off signature, then a short breath of black.
    // Old-TV power-off: white flash, picture collapses to a line, the line to a dot,
    // the dot's phosphor afterglow fades, then black.
    tl.call(() => { if (!disposed && sfxEnabled) analogAudio.playCrtShutdown(); }, [], shutdown);
    tl.to(state, { flash: 1, duration: 0.05, ease: 'power2.out' }, shutdown);
    tl.to(state, { flash: 0, duration: 0.16, ease: 'power2.out' }, shutdown + 0.06);
    tl.to(state, { glitch: 0, duration: 0.24, ease: 'power2.in' }, shutdown + 0.04);
    tl.to(state, { crtY: 0.0045, crtLuminance: 1.35, duration: 0.2, ease: 'power3.in' }, shutdown + 0.05);
    tl.to(state, { crtX: 0.006, crtLuminance: 1.9, duration: 0.15, ease: 'power2.in' });
    tl.to(state, { crtLuminance: 0, duration: 0.5, ease: 'power2.out' }, '+=0.06');
    tl.to(state, { blackout: 1, duration: 0.1, ease: 'power2.out' }, '-=0.08');
    tl.call(() => { if (!disposed) setInBlackout(true); });
    tl.to({}, { duration: 0.6 });

    const startTime = performance.now();
    let timerId = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const renderFrame = () => {
      if (disposed) return;

      const elapsed = (performance.now() - startTime) * 0.001;
      uniforms.uTime.value = elapsed;
      uniforms.uTension.value = state.tension;
      uniforms.uImpactPulse.value = state.impactPulse;
      uniforms.uPlaquePull.value = state.plaquePull;
      uniforms.uLampPull.value = state.lampPull;
      uniforms.uDeskObjPull.value = state.deskObjPull;
      uniforms.uCollapse.value = state.collapse;
      uniforms.uCrtY.value = state.crtY;
      uniforms.uCrtX.value = state.crtX;
      uniforms.uCrtLuminance.value = state.crtLuminance;
      uniforms.uBlackout.value = state.blackout;
      uniforms.uGlitch.value = state.glitch;
      uniforms.uFlash.value = state.flash;

      updateDiscDom();
      onCollapseUpdateRef.current(state.collapse, state.crtY);

      if (photoReady) renderer.render(scene, camera);
      if (isSoftwareGl && photoReady) {
        afterDraw(renderFrame);
      } else {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      tl.kill();
      ro.disconnect();
      analogAudio.stopAll();
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === canvasHost) {
        canvasHost.removeChild(renderer.domElement);
      }
    };
  }, [
    photoSrc,
    photoFit,
    photoPositionY,
    discPosition.x,
    discPosition.y,
    singularity,
    isMobile,
    sfxEnabled,
    reducedMotion,
  ]);

  const discSizeClass = recordSize(isMobile);
  return (
    <div
      ref={containerRef}
      aria-live="polite"
      aria-label="Gravitational entrance transition"
      className="pointer-events-none absolute inset-0 overflow-hidden [container-type:inline-size]"
    >
      {/* Dedicated WebGL canvas container (z-20, beneath z-25 bending typography) */}
      {!reducedMotion && (
        <div
          ref={canvasHostRef}
          className="pointer-events-none absolute inset-0 z-20"
        />
      )}

      {/* Reduced-motion matte blackout plate (z-40 above typography) */}
      {reducedMotion && (
        <div
          ref={reducedBlackRef}
          className="pointer-events-none absolute inset-0 z-40 bg-black opacity-0"
        />
      )}

      {/* Detaching tactile vermilion G. disc curving into the monitor singularity (z-30) */}
      {!reducedMotion && (
        <div
          ref={discRef}
          aria-hidden="true"
          className={`pointer-events-none absolute z-30 ${discSizeClass}`}
          style={{
            left: `${discPosition.x}%`,
            top: `${discPosition.y}%`,
            transform: 'translate(-50%, -50%)',
            willChange: 'transform, left, top, opacity',
          }}
        >
          <GoldRecord />
        </div>
      )}

      {inBlackout && <div className="fixed inset-0 z-50 bg-black" aria-hidden="true" />}
      {/* Quiet Skip Intro affordance — unobtrusive, accessible via mouse, touch, or Escape */}
      <button
        type="button"
        onClick={onSkip}
        className={`pointer-events-auto fixed bottom-4 right-5 z-50 px-2 py-2 font-mono-index text-[10px] tracking-[0.14em] transition-opacity duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
          inBlackout
            ? 'invisible'
            : 'text-[#F2EFE9]/45 hover:text-[#F2EFE9]'
        }`}
      >
        Skip intro
      </button>
    </div>
  );
};
