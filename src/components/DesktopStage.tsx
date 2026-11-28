import React, { useEffect, useRef, useState } from 'react';
import {
  DESKTOP_SINGULARITY,
  DiscPosition,
  VariationRecord,
} from '../types';
import { FilmGrainOverlay } from './FilmGrainOverlay';
import { GravitationalOverlay } from './GravitationalOverlay';
import { SwissGridOverlay } from './SwissGridOverlay';
import { VermilionVinylDisc } from './VermilionVinylDisc';
import { applyCollapseToLayer, useEntranceReveal } from '../motion/useEntranceReveal';

interface DesktopStageProps {
  variation: VariationRecord;
  totalVariations: number;
  photoSrc: string;
  discPosition: DiscPosition;
  onDiscPositionChange: (next: DiscPosition) => void;
  showGrid: boolean;
  isComparisonPlate?: boolean;
  isTransitioning?: boolean;
  sfxEnabled?: boolean;
  reducedMotion?: boolean;
  onActivateDisc?: () => void;
  onAwakeningReady?: () => void;
  onSkipIntro?: () => void;
}

export const DesktopStage: React.FC<DesktopStageProps> = ({
  variation,
  totalVariations,
  photoSrc,
  discPosition,
  onDiscPositionChange,
  showGrid,
  isComparisonPlate = false,
  isTransitioning = false,
  sfxEnabled = true,
  reducedMotion = false,
  onActivateDisc,
  onAwakeningReady,
  onSkipIntro,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const typographyLayerRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoSrc]);

  // Reset typography transform cleanly whenever returning from transition
  useEffect(() => {
    const el = typographyLayerRef.current;
    if (!isTransitioning && el) {
      el.style.transform = '';
      el.style.opacity = '';
      el.style.filter = '';
    }
  }, [isTransitioning]);

  const handleCollapseUpdate = (collapse: number, crtY: number) => {
    const el = typographyLayerRef.current;
    if (!el) return;
    applyCollapseToLayer(el, collapse, crtY, DESKTOP_SINGULARITY.screenCenter);
  };

  useEntranceReveal({
    stageRef,
    typographyRef: typographyLayerRef,
    layoutKey: `${variation.id}-${variation.layout}-${photoSrc}`,
    enabled: !isComparisonPlate && !reducedMotion,
    isTransitioning,
  });

  const layout = variation.layout;
  const totalFormatted = String(Math.max(3, totalVariations)).padStart(2, '0');
  const plateIndex = variation.isAnchor
    ? '03 / 03'
    : `${variation.id} / ${totalFormatted}`;

  return (
    <main
      ref={stageRef}
      aria-label={`G. STUDIO desktop entrance — ${variation.isAnchor ? 'Anchor Version 03' : `Variation ${variation.id} ${variation.name}`}`}
      className="relative h-full w-full overflow-hidden bg-[#070707] [container-type:inline-size]"
    >
      {/* Untouched workstation photograph environment */}
      {!imgFailed ? (
        <img
          src={photoSrc}
          alt="Minimalist near-black visual artist workstation with desk lamp, dark studio display, and brushed gold plaque on the right wall"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className={`h-full w-full select-none pointer-events-none ${
            variation.photoFit === 'contain' ? 'object-contain' : 'object-cover'
          }`}
          style={{ objectPosition: `50% ${variation.photoPositionY}%` }}
        />
      ) : (
        <div aria-hidden="true" className="h-full w-full bg-[#090909]" />
      )}

      {/* WebGL Gravitational Lensing & Analog CRT Collapse Engine (mounts strictly during transition) */}
      {isTransitioning && onAwakeningReady && onSkipIntro && (
        <GravitationalOverlay
          photoSrc={photoSrc}
          photoFit={variation.photoFit}
          photoPositionY={variation.photoPositionY}
          discPosition={discPosition}
          singularity={DESKTOP_SINGULARITY}
          isMobile={false}
          sfxEnabled={sfxEnabled}
          reducedMotion={reducedMotion}
          onCollapseUpdate={handleCollapseUpdate}
          onAwakeningReady={onAwakeningReady}
          onSkip={onSkipIntro}
        />
      )}

      {/* Tactile rotating vermilion vinyl disc marked "G." on the left wall opposite the golden plaque */}
      <VermilionVinylDisc
        position={discPosition}
        onPositionChange={onDiscPositionChange}
        onActivate={!isComparisonPlate ? onActivateDisc : undefined}
        interactive={!isComparisonPlate}
        hidden={isTransitioning}
        stageRef={stageRef}
        size="desktop"
      />

      {/* Preserved typographic layer (bends seamlessly into monitor singularity during collapse) */}
      <div
        ref={typographyLayerRef}
        className="pointer-events-none absolute inset-0 z-[25]"
        style={isTransitioning ? { willChange: 'transform, opacity' } : undefined}
      >
        {/* Layout 01 — Monolith: Asymmetric Swiss grid with upper-left anchor & lower-left plinth */}
        {layout === '01' && (
          <div className="absolute inset-0">
            {/* Upper-left monumental Swiss wordmark */}
            <div className="absolute top-[5.5%] left-[4.5%]">
              <h1 className="font-display text-[clamp(1.5rem,5.8cqw,5.6rem)] font-bold leading-[0.88] tracking-[-0.045em] text-[#F2EFE9] select-none">
                G<span className="text-[#D43522]">.</span> STUDIO
              </h1>
            </div>

            {/* Upper-right quiet archival index (clears right-wall golden plaque below) */}
            <div className="absolute top-[6.8%] right-[4.5%] text-right">
              <p className="font-mono-index text-[clamp(7.5px,0.78cqw,11px)] tracking-[0.08em] text-[#9E9992]">
                Creative Experiment 001
              </p>
              <p className="mt-[0.4cqw] text-[clamp(8px,0.84cqw,12px)] tracking-[0.02em] text-[#757069]">
                Independent Visual Artist · Digital Studio
              </p>
            </div>

            {/* Lower-left manifesto anchored in deep floor shadow clear of the desk */}
            <div className="absolute bottom-[9.5%] left-[4.5%] max-w-[27%]"><p className="font-mono-index text-[10px] tracking-[0.12em] text-[#d8ccad]">Touch the gold record</p></div>

            {/* Bottom-right subtle plate index */}
            <div className="absolute bottom-[9.5%] right-[4.5%] text-right">
              <p className="font-mono-index text-[clamp(7.5px,0.78cqw,11px)] tracking-[0.12em] text-[#706C65]">
                {plateIndex}
              </p>
            </div>
          </div>
        )}

        {/* Layout 02 — Aperture: Full-perimeter architectural tension framing the room */}
        {layout === '02' && (
          <div className="absolute inset-0">
            {/* Top perimeter split lockup joined by an architectural hairline */}
            <div className="absolute top-[5%] inset-x-[4.5%] flex items-center">
              <h1 className="font-display text-[clamp(1.2rem,3.6cqw,3.5rem)] font-bold leading-none tracking-[-0.045em] text-[#F2EFE9] whitespace-nowrap shrink-0">
                G<span className="text-[#D43522]">.</span>
              </h1>

              <div className="mx-[2cqw] flex flex-1 items-center">
                <div aria-hidden="true" className="h-px flex-1 bg-[#F2EFE9]/16" />
                <span className="px-[1.4cqw] font-mono-index text-[clamp(7.5px,0.78cqw,11px)] tracking-[0.16em] text-[#8F8A83] whitespace-nowrap shrink-0">
                  001
                </span>
                <div aria-hidden="true" className="h-px flex-1 bg-[#F2EFE9]/16" />
              </div>

              <span
                aria-hidden="true"
                className="font-display text-[clamp(1.2rem,3.6cqw,3.5rem)] font-light leading-none tracking-[0.1em] text-[#F2EFE9] whitespace-nowrap shrink-0"
              >
                STUDIO
              </span>
            </div>

            {/* Manifesto aligned precisely to the workstation desk's left architectural axis */}
            <div className="absolute top-[18.5%] left-[36.5%] max-w-[44%]"><p className="font-mono-index text-[10px] tracking-[0.12em] text-[#d8ccad]">Touch the gold record</p></div>

            {/* Far-left vertical editorial spine safely outside the vinyl disc */}
            <div className="absolute left-[1.9%] bottom-[10%]">
              <p className="writing-vertical-rl rotate-180 font-mono-index text-[clamp(7px,0.7cqw,10px)] tracking-[0.2em] text-[#736E67] whitespace-nowrap">
                Independent Visual Artist — Digital Direction
              </p>
            </div>

            {/* Lower-left tabular colophon */}
            <div className="absolute bottom-[9.5%] left-[4.5%]">
              <div aria-hidden="true" className="mb-[1cqw] h-px w-[3.8cqw] min-w-[24px] bg-[#F2EFE9]/18" />
              <p className="font-mono-index text-[clamp(7.5px,0.78cqw,11px)] tracking-[0.06em] text-[#8E8982]">
                Experiment 001 <span aria-hidden="true" className="mx-1.5 text-[#58544E]">·</span> Plate {variation.id}
              </p>
            </div>
          </div>
        )}

        {/* Layout 03 — Anchor Version 03 (Monograph): Preserved baseline sculptural serif counterpoint */}
        {layout === '03' && (
          <div className="absolute inset-0">
            {/* Quiet top-left archival stamp leaving vast plaster space around the vermilion disc */}
            <div className="absolute top-[6%] left-[4.5%]">
              <p className="studio-wordmark">
                G<span className="text-[#D43522]">.</span> STUDIO
              </p>
              <p className="mt-[0.4cqw] font-mono-index text-[clamp(7.5px,0.78cqw,11px)] tracking-[0.06em] text-[#827E77]">
                Creative Experiment 001
              </p>
            </div>

            {/* Upper-right-of-center sculptural thesis aligned to monitor left edge, clear of golden plaque */}
            <div className="absolute top-[11%] left-[49.5%] max-w-[37%]"><p className="font-mono-index text-[10px] tracking-[0.12em] text-[#d8ccad]">Touch the gold record</p></div>

            {/* Lower-left oversized monograph initial anchoring the diagonal counterweight */}
            <div className="absolute bottom-[8%] left-[4.2%]">
              <p
                aria-hidden="true"
                className="font-display text-[clamp(2.1rem,8cqw,7.5rem)] font-bold leading-[0.76] tracking-[-0.055em] text-[#F2EFE9] select-none"
              >
                G<span className="text-[#D43522]">.</span>
              </p>
            </div>

            {/* Bottom-right quiet practice credit */}
            <div className="absolute bottom-[9.5%] right-[4.5%] text-right">
              <p className="text-[clamp(8px,0.85cqw,12px)] tracking-[0.03em] text-[#88837C]">
                Visual Artist · Digital Studio
              </p>
              <p className="mt-[0.3cqw] font-mono-index text-[clamp(7px,0.72cqw,10px)] tracking-[0.14em] text-[#66625C]">
                {isComparisonPlate && variation.isAnchor ? 'ANCHOR 03' : plateIndex}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Optional Swiss architectural grid */}
      <SwissGridOverlay
        visible={showGrid && !isTransitioning}
        mode="desktop"
        horizonY={discPosition.y}
      />

      {/* Authentic 35mm monochrome photographic film grain (WebGL handles grain during collapse) */}
      {!isTransitioning && <FilmGrainOverlay />}
    </main>
  );
};
