import React, { useEffect, useRef, useState } from 'react';
import {
  DiscPosition,
  MOBILE_SINGULARITY,
  VariationRecord,
} from '../types';
import { FilmGrainOverlay } from './FilmGrainOverlay';
import { GravitationalOverlay } from './GravitationalOverlay';
import { SwissGridOverlay } from './SwissGridOverlay';
import { VermilionVinylDisc } from './VermilionVinylDisc';
import { applyCollapseToLayer, useEntranceReveal } from '../motion/useEntranceReveal';

interface MobileStageProps {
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

export const MobileStage: React.FC<MobileStageProps> = ({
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
    applyCollapseToLayer(el, collapse, crtY, MOBILE_SINGULARITY.screenCenter);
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
      aria-label={`G. STUDIO mobile entrance — ${variation.isAnchor ? 'Anchor Version 03' : `Variation ${variation.id} ${variation.name}`}`}
      className="relative h-full w-full overflow-hidden bg-[#070707] [container-type:inline-size]"
    >
      {/* Untouched vertical mobile workstation photograph */}
      {!imgFailed ? (
        <img
          src={photoSrc}
          alt="Vertical editorial view of a minimalist dark visual artist workstation with tall plaster wall negative space and brushed gold plaque on the right wall"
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

      {/* WebGL Gravitational Lensing & Analog CRT Collapse Engine */}
      {isTransitioning && onAwakeningReady && onSkipIntro && (
        <GravitationalOverlay
          photoSrc={photoSrc}
          photoFit={variation.photoFit}
          photoPositionY={variation.photoPositionY}
          discPosition={discPosition}
          singularity={MOBILE_SINGULARITY}
          isMobile={true}
          sfxEnabled={sfxEnabled}
          reducedMotion={reducedMotion}
          onCollapseUpdate={handleCollapseUpdate}
          onAwakeningReady={onAwakeningReady}
          onSkip={onSkipIntro}
        />
      )}

      {/* Tactile rotating vermilion vinyl disc mounted on the left wall directly across from the golden plaque */}
      <VermilionVinylDisc
        position={discPosition}
        onPositionChange={onDiscPositionChange}
        onActivate={!isComparisonPlate ? onActivateDisc : undefined}
        interactive={!isComparisonPlate}
        hidden={isTransitioning}
        stageRef={stageRef}
        size="mobile"
      />

      {/* Preserved mobile typographic layer */}
      <div
        ref={typographyLayerRef}
        className="pointer-events-none absolute inset-0 z-[25]"
        style={isTransitioning ? { willChange: 'transform, opacity' } : undefined}
      >
        {/* Mobile Layout 01 — Monolith: Stacked upper-left display lockup + suspended mid-wall thesis */}
        {layout === '01' && (
          <div className="absolute inset-0">
            {/* Upper-left stacked Swiss monolith */}
            <div className="absolute top-[5.8%] left-[7%]">
              <h1 className="font-display text-[#F2EFE9] select-none">
                <span className="block text-[clamp(2.2rem,14.5cqw,4.1rem)] font-bold leading-[0.82] tracking-[-0.05em]">
                  G<span className="text-[#D43522]">.</span>
                </span>
                <span className="mt-1.5 block text-[clamp(1.35rem,8.5cqw,2.45rem)] font-semibold leading-[0.9] tracking-[-0.03em]">
                  STUDIO
                </span>
              </h1>
            </div>

            {/* Upper-right edition index */}
            <div className="absolute top-[6.5%] right-[7%] text-right">
              <p className="font-mono-index text-[clamp(8.5px,2.6cqw,10px)] tracking-[0.14em] text-[#9A958D]">
                001
              </p>
            </div>

            {/* Manifesto poised cleanly in the dark plaster negative space above the desk */}
            <div className="absolute top-[28.5%] left-[7%] max-w-[78%]"><p className="font-mono-index text-[10px] tracking-[0.12em] text-[#d8ccad]">Touch the gold record</p></div>

            {/* Quiet concrete floor colophon */}
            <div className="absolute bottom-[3.8%] inset-x-[7%] flex items-baseline justify-between">
              <p className="text-[clamp(8.5px,2.7cqw,10.5px)] tracking-[0.03em] text-[#848079]">
                Visual Artist · Digital Studio
              </p>
              <p className="font-mono-index text-[clamp(8.5px,2.6cqw,10px)] tracking-[0.12em] text-[#6E6A63]">
                {plateIndex}
              </p>
            </div>
          </div>
        )}

        {/* Mobile Layout 02 — Aperture: Top split perimeter + right-aligned upper wall counterbalance */}
        {layout === '02' && (
          <div className="absolute inset-0">
            {/* Full-width top perimeter lockup */}
            <div className="absolute top-[5.2%] inset-x-[6.5%] flex items-center">
              <h1 className="font-display text-[clamp(18px,6.4cqw,25px)] font-bold leading-none tracking-[-0.04em] text-[#F2EFE9] whitespace-nowrap shrink-0">
                G<span className="text-[#D43522]">.</span>
              </h1>
              <div aria-hidden="true" className="mx-4 h-px flex-1 bg-[#F2EFE9]/18" />
              <span
                aria-hidden="true"
                className="font-display text-[clamp(16px,5.6cqw,22px)] font-light leading-none tracking-[0.12em] text-[#F2EFE9] whitespace-nowrap shrink-0"
              >
                STUDIO
              </span>
            </div>

            {/* Right-aligned manifesto counterbalancing the left-wall vermilion disc below */}
            <div className="absolute top-[20.5%] right-[6.5%] left-[14%] text-right"><p className="font-mono-index text-[10px] tracking-[0.12em] text-[#d8ccad]">Touch the gold record</p></div>

            {/* Bottom concrete floor datum */}
            <div className="absolute bottom-[3.8%] inset-x-[6.5%] flex items-baseline justify-between">
              <p className="font-mono-index text-[clamp(8.5px,2.6cqw,10px)] tracking-[0.08em] text-[#8A857E]">
                Creative Experiment 001
              </p>
              <p className="font-mono-index text-[clamp(8.5px,2.6cqw,10px)] tracking-[0.12em] text-[#6D6962]">
                {plateIndex}
              </p>
            </div>
          </div>
        )}

        {/* Mobile Layout 03 — Anchor Version 03 (Monograph): Preserved baseline */}
        {layout === '03' && (
          <div className="absolute inset-0">
            {/* Top-center museum archival header */}
            <div className="absolute top-[5.5%] inset-x-0 text-center">
              <p className="studio-wordmark">
                G<span className="text-[#D43522]">.</span> STUDIO
              </p>
              <div aria-hidden="true" className="mx-auto mt-3 h-5 w-px bg-[#F2EFE9]/20" />
            </div>

            {/* Centered sculptural editorial thesis floating in the dark upper wall */}
            <div className="absolute top-[17.5%] inset-x-[7%] text-center"><p className="font-mono-index text-[10px] tracking-[0.12em] text-[#d8ccad]">Touch the gold record</p></div>

            {/* Bottom concrete plinth signature */}
            <div className="absolute bottom-[3.4%] inset-x-[7%] flex items-end justify-between">
              <p
                aria-hidden="true"
                className="font-display text-[clamp(24px,9.2cqw,36px)] font-bold leading-[0.78] tracking-[-0.055em] text-[#F2EFE9] select-none"
              >
                G<span className="text-[#D43522]">.</span>
              </p>
              <p className="font-mono-index text-[clamp(8.5px,2.6cqw,10px)] tracking-[0.08em] text-[#87827B]">
                {isComparisonPlate && variation.isAnchor ? 'ANCHOR 03' : 'Experiment 001'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Optional Swiss architectural grid */}
      <SwissGridOverlay
        visible={showGrid && !isTransitioning}
        mode="mobile"
        horizonY={discPosition.y}
      />

      {/* Authentic 35mm monochrome photographic film grain */}
      {!isTransitioning && <FilmGrainOverlay />}
    </main>
  );
};
