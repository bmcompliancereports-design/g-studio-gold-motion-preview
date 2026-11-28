import React, { useRef, useState } from 'react';
import {
  CompareMode,
  DiscPosition,
  VariationRecord,
  ViewportMode,
} from '../types';
import { DesktopStage } from './DesktopStage';
import { MobileStage } from './MobileStage';

interface CompareViewProps {
  mode: Exclude<CompareMode, 'single'>;
  viewportMode: ViewportMode;
  isNarrowScreen: boolean;
  variations: VariationRecord[];
  leftVariation: VariationRecord;
  rightVariation: VariationRecord;
  onSelectLeft: (id: string) => void;
  onSelectRight: (id: string) => void;
  onOpenFullScreen: (id: string) => void;
  desktopPhotoSrc: string;
  mobilePhotoSrc: string;
  onDiscPositionChange: (
    variationId: string,
    target: 'desktop' | 'mobile',
    next: DiscPosition
  ) => void;
  showGrid: boolean;
}

export const CompareView: React.FC<CompareViewProps> = ({
  mode,
  viewportMode,
  isNarrowScreen,
  variations,
  leftVariation,
  rightVariation,
  onSelectLeft,
  onSelectRight,
  onOpenFullScreen,
  desktopPhotoSrc,
  mobilePhotoSrc,
  onDiscPositionChange,
  showGrid,
}) => {
  const [curtainPct, setCurtainPct] = useState<number>(50);
  const [isDraggingCurtain, setIsDraggingCurtain] = useState<boolean>(false);
  const curtainContainerRef = useRef<HTMLDivElement>(null);

  const isMobilePlates = isNarrowScreen || viewportMode === 'mobile';

  const updateCurtainFromClientX = (clientX: number) => {
    const el = curtainContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setCurtainPct(Math.max(8, Math.min(92, raw)));
  };

  const handleCurtainPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCurtain(true);
    updateCurtainFromClientX(e.clientX);
  };

  const handleCurtainPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCurtain) return;
    updateCurtainFromClientX(e.clientX);
  };

  const handleCurtainPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCurtain) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDraggingCurtain(false);
  };

  const renderStage = (item: VariationRecord) => {
    if (isMobilePlates) {
      return (
        <MobileStage
          variation={item}
          totalVariations={variations.length}
          photoSrc={mobilePhotoSrc}
          discPosition={item.mobileDisc}
          onDiscPositionChange={(next) =>
            onDiscPositionChange(item.id, 'mobile', next)
          }
          showGrid={showGrid}
          isComparisonPlate
        />
      );
    }
    return (
      <DesktopStage
        variation={item}
        totalVariations={variations.length}
        photoSrc={desktopPhotoSrc}
        discPosition={item.desktopDisc}
        onDiscPositionChange={(next) =>
          onDiscPositionChange(item.id, 'desktop', next)
        }
        showGrid={showGrid}
        isComparisonPlate
      />
    );
  };

  if (mode === 'curtain') {
    const stageContent = (
      <div
        ref={curtainContainerRef}
        className="relative h-full w-full overflow-hidden bg-[#070707] select-none"
      >
        {/* Right (Exploration) layer underneath */}
        <div className="absolute inset-0">{renderStage(rightVariation)}</div>

        {/* Left (Anchor / Reference) layer clipped to curtainPct */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - curtainPct}% 0 0)` }}
        >
          {renderStage(leftVariation)}
        </div>

        {/* Hairline vertical vermilion divider + keyboard-accessible handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparison curtain position"
          aria-valuemin={8}
          aria-valuemax={92}
          aria-valuenow={Math.round(curtainPct)}
          onPointerDown={handleCurtainPointerDown}
          onPointerMove={handleCurtainPointerMove}
          onPointerUp={handleCurtainPointerUp}
          onPointerCancel={handleCurtainPointerUp}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setCurtainPct((p) => Math.max(8, p - 2));
            if (e.key === 'ArrowRight') setCurtainPct((p) => Math.min(92, p + 2));
          }}
          className="absolute inset-y-0 z-40 w-8 -translate-x-1/2 cursor-ew-resize flex items-center justify-center touch-none"
          style={{ left: `${curtainPct}%` }}
        >
          <div className="h-full w-px bg-[#D43522]" />
          <div
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 h-9 w-[11px] border border-[#D43522] bg-[#070707] flex flex-col items-center justify-center gap-1"
          >
            <span className="block h-px w-1.5 bg-[#F2EFE9]/70" />
            <span className="block h-px w-1.5 bg-[#F2EFE9]/70" />
          </div>
        </div>

        {/* Quiet unboxed plate markers in top corners */}
        <div className="pointer-events-auto absolute bottom-3 left-4 z-40 flex items-center gap-2 bg-[#070707]/85 px-2.5 py-1 border border-[#F2EFE9]/12">
          <span className="font-mono-index text-[10px] tracking-[0.12em] text-[#D43522]">
            {leftVariation.isAnchor ? 'ANCHOR 03' : leftVariation.id}
          </span>
          <span aria-hidden="true" className="text-[#5A5650] text-[10px]">
            ·
          </span>
          <select
            aria-label="Left curtain variation"
            value={leftVariation.id}
            onChange={(e) => onSelectLeft(e.target.value)}
            className="bg-transparent font-display text-[11px] text-[#F2EFE9] focus:outline-none cursor-pointer"
          >
            {variations.map((v) => (
              <option key={v.id} value={v.id} className="bg-[#0B0B0B] text-[#F2EFE9]">
                {v.isAnchor ? `${v.id} ${v.name} (Anchor)` : `${v.id} ${v.name}`}
              </option>
            ))}
          </select>
        </div>

        <div className="pointer-events-auto absolute bottom-3 right-4 z-40 flex items-center gap-2 bg-[#070707]/85 px-2.5 py-1 border border-[#F2EFE9]/12">
          <span className="font-mono-index text-[10px] tracking-[0.12em] text-[#9A958D]">
            {rightVariation.isAnchor ? 'ANCHOR 03' : rightVariation.id}
          </span>
          <span aria-hidden="true" className="text-[#5A5650] text-[10px]">
            ·
          </span>
          <select
            aria-label="Right curtain variation"
            value={rightVariation.id}
            onChange={(e) => onSelectRight(e.target.value)}
            className="bg-transparent font-display text-[11px] text-[#F2EFE9] focus:outline-none cursor-pointer"
          >
            {variations.map((v) => (
              <option key={v.id} value={v.id} className="bg-[#0B0B0B] text-[#F2EFE9]">
                {v.isAnchor ? `${v.id} ${v.name} (Anchor)` : `${v.id} ${v.name}`}
              </option>
            ))}
          </select>
        </div>
      </div>
    );

    if (isMobilePlates && !isNarrowScreen) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#050505] py-5 px-6">
          <div className="relative h-full max-h-[820px] aspect-[9/16] border border-[#F2EFE9]/14 overflow-hidden">
            {stageContent}
          </div>
        </div>
      );
    }

    return stageContent;
  }

  // Split Mode: True Side-by-Side Architectural Plates
  const plates: Array<{
    key: 'left' | 'right';
    item: VariationRecord;
    onSelect: (id: string) => void;
    ariaLabel: string;
  }> = [
    {
      key: 'left',
      item: leftVariation,
      onSelect: onSelectLeft,
      ariaLabel: 'Left comparison plate variation',
    },
    {
      key: 'right',
      item: rightVariation,
      onSelect: onSelectRight,
      ariaLabel: 'Right comparison plate variation',
    },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#050505] px-4 md:px-[4.5%] py-5 overflow-y-auto">
      <div
        className={`w-full ${
          isMobilePlates
            ? 'flex flex-col sm:flex-row items-center justify-center gap-6 md:gap-10 h-full'
            : 'grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-center'
        }`}
      >
        {plates.map(({ key, item, onSelect, ariaLabel }) => (
          <section
            key={key}
            aria-label={item.isAnchor ? 'Anchor Version 03' : `Variation ${item.id}`}
            className={`flex flex-col ${
              isMobilePlates ? 'h-full max-h-[780px] items-center' : 'w-full'
            }`}
          >
            {/* Plate header caption — clean unboxed Swiss metadata */}
            <div
              className={`mb-2.5 flex items-center justify-between gap-3 ${
                isMobilePlates ? 'w-full max-w-[380px]' : 'w-full'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`font-mono-index text-[10.5px] tracking-[0.12em] whitespace-nowrap shrink-0 ${
                    item.isAnchor ? 'text-[#D43522]' : 'text-[#9A958D]'
                  }`}
                >
                  {item.isAnchor ? 'ANCHOR 03' : `PLATE ${item.id}`}
                </span>
                <span aria-hidden="true" className="text-[#4A4641] text-[10px]">
                  ·
                </span>
                <select
                  aria-label={ariaLabel}
                  value={item.id}
                  onChange={(e) => onSelect(e.target.value)}
                  className="bg-transparent font-display text-[12px] text-[#F2EFE9] focus:outline-none cursor-pointer truncate"
                >
                  {variations.map((v) => (
                    <option
                      key={v.id}
                      value={v.id}
                      className="bg-[#0B0B0B] text-[#F2EFE9]"
                    >
                      {v.isAnchor
                        ? `${v.id} ${v.name} — Preserved Anchor`
                        : v.branchedFrom
                          ? `${v.id} ${v.name} (from ${v.branchedFrom})`
                          : `${v.id} ${v.name}`}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => onOpenFullScreen(item.id)}
                className="font-mono-index text-[10px] tracking-[0.1em] text-[#7D7871] hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open full
              </button>
            </div>

            {/* Proportional plate frame */}
            <div
              className={`relative overflow-hidden border bg-[#070707] ${
                item.isAnchor
                  ? 'border-[#F2EFE9]/16 border-t-[#D43522]'
                  : 'border-[#F2EFE9]/12'
              } ${
                isMobilePlates
                  ? 'flex-1 min-h-0 aspect-[9/16]'
                  : 'w-full aspect-[16/9]'
              }`}
            >
              {renderStage(item)}
            </div>

            {/* Subtle provenance caption */}
            <div
              className={`mt-2 flex items-center justify-between gap-3 text-[10.5px] text-[#6E6A63] ${
                isMobilePlates ? 'w-full max-w-[380px]' : 'w-full'
              }`}
            >
              <span className="truncate">
                {item.isAnchor
                  ? 'Preserved baseline · locked against overwrite'
                  : item.branchedFrom
                    ? `Branched from ${item.branchedFrom} · ${
                        item.photoFit === 'contain' ? 'Full frame' : 'Full bleed'
                      }`
                    : item.principle}
              </span>
              <span className="font-mono-index text-[10px] text-[#5B5751] whitespace-nowrap shrink-0">
                {isMobilePlates ? '9:16' : '16:9'}
              </span>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
