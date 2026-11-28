import React from 'react';
import {
  BaseLayoutId,
  CompareMode,
  PhotoFitMode,
  VariationRecord,
  ViewportMode,
} from '../types';

interface StudioControlRailProps {
  variations: VariationRecord[];
  activeVariation: VariationRecord;
  onVariationChange: (id: string) => void;
  onBranchFromActive: () => void;
  onUpdateBranch: (
    id: string,
    patch: Partial<Pick<VariationRecord, 'layout' | 'photoFit' | 'photoPositionY'>>
  ) => void;
  onDeleteBranch: (id: string) => void;
  compareMode: CompareMode;
  onCompareModeChange: (next: CompareMode) => void;
  viewportMode: ViewportMode;
  onViewportModeChange: (next: ViewportMode) => void;
  isNarrowScreen: boolean;
  showGrid: boolean;
  onToggleGrid: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  hasCustomPhoto: boolean;
  onTriggerPhotoUpload: () => void;
  onResetStudio: () => void;
  onOpenSettings: () => void;
  controlsHidden: boolean;
  onToggleControlsHidden: () => void;
}

export const StudioControlRail: React.FC<StudioControlRailProps> = ({
  variations,
  activeVariation,
  onVariationChange,
  onBranchFromActive,
  onUpdateBranch,
  onDeleteBranch,
  compareMode,
  onCompareModeChange,
  viewportMode,
  onViewportModeChange,
  isNarrowScreen,
  showGrid,
  onToggleGrid,
  sfxEnabled,
  onToggleSfx,
  hasCustomPhoto,
  onTriggerPhotoUpload,
  onResetStudio,
  onOpenSettings,
  controlsHidden,
  onToggleControlsHidden,
}) => {
  if (controlsHidden) {
    return (
      <button
        type="button"
        onClick={onToggleControlsHidden}
        aria-label="Show comparison controls"
        className="fixed bottom-3 right-4 z-50 px-2.5 py-2 font-mono-index text-[10px] tracking-[0.14em] text-[#F2EFE9]/45 hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
      >
        Controls
      </button>
    );
  }

  const isBranched = Boolean(activeVariation.branchedFrom) && !activeVariation.isAnchor;

  return (
    <div className="relative z-40 w-full shrink-0 select-none">
      {/* Non-destructive branch refinement hairline bar (ONLY shown on branches 04+, never on Anchor 03) */}
      {isBranched && compareMode === 'single' && (
        <div
          aria-label="Branched variation framing controls"
          className="h-[34px] w-full border-t border-[#F2EFE9]/10 bg-[#0A0A0A] px-4 md:px-[4.5%] flex items-center justify-between gap-4 overflow-x-auto"
        >
          <div className="flex items-center gap-4 text-[10.5px] whitespace-nowrap shrink-0">
            <span className="font-mono-index tracking-[0.08em] text-[#9E9992]">
              Variation {activeVariation.id} · Branched from {activeVariation.branchedFrom}
            </span>

            <span aria-hidden="true" className="text-[#3A3733]">
              /
            </span>

            {/* Base typographic grammar */}
            <div className="flex items-center gap-2">
              <span className="text-[#6E6A63]">Composition</span>
              {(['01', '02', '03'] as BaseLayoutId[]).map((layoutId) => (
                <button
                  key={layoutId}
                  type="button"
                  onClick={() =>
                    onUpdateBranch(activeVariation.id, { layout: layoutId })
                  }
                  className={`font-mono-index px-1 py-0.5 transition-colors duration-150 cursor-pointer ${
                    activeVariation.layout === layoutId
                      ? 'text-[#F2EFE9] underline decoration-[#D43522] underline-offset-4'
                      : 'text-[#6E6A63] hover:text-[#C8C3BC]'
                  }`}
                >
                  {layoutId}
                </button>
              ))}
            </div>

            <span aria-hidden="true" className="text-[#3A3733]">
              /
            </span>

            {/* Photo framing fidelity */}
            <div className="flex items-center gap-2">
              <span className="text-[#6E6A63]">Photo</span>
              {(
                [
                  { id: 'cover', label: 'Full bleed' },
                  { id: 'contain', label: 'Exact frame' },
                ] as Array<{ id: PhotoFitMode; label: string }>
              ).map((fit) => (
                <button
                  key={fit.id}
                  type="button"
                  onClick={() =>
                    onUpdateBranch(activeVariation.id, { photoFit: fit.id })
                  }
                  className={`px-1 py-0.5 transition-colors duration-150 cursor-pointer ${
                    activeVariation.photoFit === fit.id
                      ? 'text-[#F2EFE9] underline decoration-[#D43522] underline-offset-4'
                      : 'text-[#6E6A63] hover:text-[#C8C3BC]'
                  }`}
                >
                  {fit.label}
                </button>
              ))}
            </div>

            {activeVariation.photoFit === 'cover' && (
              <>
                <span aria-hidden="true" className="text-[#3A3733]">
                  /
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[#6E6A63]">Horizon</span>
                  <button
                    type="button"
                    aria-label="Shift photo framing upward"
                    onClick={() =>
                      onUpdateBranch(activeVariation.id, {
                        photoPositionY: Math.max(
                          0,
                          activeVariation.photoPositionY - 5
                        ),
                      })
                    }
                    className="font-mono-index px-1 text-[#8E8982] hover:text-[#F2EFE9] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-mono-index text-[#C8C3BC] w-8 text-center">
                    {activeVariation.photoPositionY}%
                  </span>
                  <button
                    type="button"
                    aria-label="Shift photo framing downward"
                    onClick={() =>
                      onUpdateBranch(activeVariation.id, {
                        photoPositionY: Math.min(
                          100,
                          activeVariation.photoPositionY + 5
                        ),
                      })
                    }
                    className="font-mono-index px-1 text-[#8E8982] hover:text-[#F2EFE9] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onDeleteBranch(activeVariation.id)}
            className="text-[10.5px] tracking-[0.04em] text-[#7A756E] hover:text-[#D43522] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Remove branch
          </button>
        </div>
      )}

      {/* Primary matte hairline comparison rail */}
      <footer
        aria-label="Art direction variation comparison rail"
        className="h-[44px] w-full border-t border-[#F2EFE9]/12 bg-[#080808] px-4 md:px-[4.5%] flex items-center justify-between gap-4"
      >
        {/* Left zone: Variations + Anchor Version 03 + Branch trigger */}
        <div
          role="tablist"
          aria-label="Typographic variations"
          className="flex h-full items-stretch gap-4 md:gap-6 overflow-x-auto"
        >
          {variations.map((item) => {
            const active =
              compareMode === 'single' && item.id === activeVariation.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                title={item.principle}
                onClick={() => {
                  onVariationChange(item.id);
                  if (compareMode !== 'single') {
                    onCompareModeChange('single');
                  }
                }}
                className={`relative flex items-center gap-1.5 h-full px-0.5 text-[11px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#F2EFE9]'
                    : item.isAnchor
                      ? 'text-[#C2BDB6] hover:text-[#F2EFE9]'
                      : 'text-[#7A756E] hover:text-[#C8C3BC]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-[-1px] inset-x-0 h-[2px] bg-[#D43522]"
                  />
                )}
                <span
                  className={`font-mono-index text-[11px] tracking-[0.06em] ${
                    item.isAnchor && !active ? 'text-[#D43522]' : ''
                  }`}
                >
                  {item.id}
                </span>
                <span className="hidden sm:inline font-display text-[11.5px] font-normal tracking-[0.02em]">
                  {item.isAnchor ? 'Anchor' : item.name}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onBranchFromActive}
            title={`Create a new variation branched from ${
              activeVariation.isAnchor ? 'Anchor Version 03' : `Variation ${activeVariation.id}`
            }`}
            className="flex items-center h-full pl-2 ml-1 border-l border-[#F2EFE9]/10 text-[11px] tracking-[0.03em] text-[#8A857E] hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            + Branch
          </button>
        </div>

        {/* Center zone: Comparison mode & Viewport frame */}
        <div className="flex h-full items-center gap-4 md:gap-5 shrink-0">
          <div
            role="group"
            aria-label="Comparison view mode"
            className="flex h-full items-center gap-2.5"
          >
            {(
              [
                { id: 'single', label: 'Single' },
                { id: 'split', label: 'Side by side' },
                { id: 'curtain', label: 'Curtain' },
              ] as Array<{ id: CompareMode; label: string }>
            ).map((opt, idx) => (
              <React.Fragment key={opt.id}>
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="hidden md:inline text-[#3A3733] text-[10px]"
                  >
                    /
                  </span>
                )}
                <button
                  type="button"
                  aria-pressed={compareMode === opt.id}
                  onClick={() => onCompareModeChange(opt.id)}
                  className={`h-full px-0.5 text-[11px] tracking-[0.03em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    opt.id === 'curtain' ? 'hidden md:inline-flex items-center' : ''
                  } ${
                    compareMode === opt.id
                      ? 'text-[#F2EFE9]'
                      : 'text-[#6F6A63] hover:text-[#BEB9B2]'
                  }`}
                >
                  {opt.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          {!isNarrowScreen && (
            <>
              <span aria-hidden="true" className="h-3 w-px bg-[#F2EFE9]/12" />
              <div
                role="group"
                aria-label="Composition viewport"
                className="flex h-full items-center gap-2.5"
              >
                <button
                  type="button"
                  aria-pressed={viewportMode === 'desktop'}
                  onClick={() => onViewportModeChange('desktop')}
                  className={`h-full px-0.5 text-[11px] tracking-[0.03em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    viewportMode === 'desktop'
                      ? 'text-[#F2EFE9]'
                      : 'text-[#6F6A63] hover:text-[#BEB9B2]'
                  }`}
                >
                  Desktop
                </button>
                <span aria-hidden="true" className="text-[#3A3733] text-[10px]">
                  /
                </span>
                <button
                  type="button"
                  aria-pressed={viewportMode === 'mobile'}
                  onClick={() => onViewportModeChange('mobile')}
                  className={`h-full px-0.5 text-[11px] tracking-[0.03em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    viewportMode === 'mobile'
                      ? 'text-[#F2EFE9]'
                      : 'text-[#6F6A63] hover:text-[#BEB9B2]'
                  }`}
                >
                  Mobile
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right zone: Quiet art-director utility actions */}
        <div className="flex h-full items-center gap-3.5 md:gap-5 shrink-0">
          <button
            type="button"
            aria-pressed={sfxEnabled}
            onClick={onToggleSfx}
            title="Toggle synthesized CRT shutdown sound"
            className={`hidden md:flex items-center h-full px-0.5 text-[11px] tracking-[0.04em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              sfxEnabled
                ? 'text-[#8C8780] hover:text-[#F2EFE9]'
                : 'text-[#5A5650] hover:text-[#BEB9B2]'
            }`}
          >
            Sound: {sfxEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            aria-pressed={showGrid}
            onClick={onToggleGrid}
            className={`hidden sm:flex items-center h-full px-0.5 text-[11px] tracking-[0.04em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              showGrid
                ? 'text-[#D43522]'
                : 'text-[#7A756E] hover:text-[#F2EFE9]'
            }`}
          >
            Grid
          </button>

          <button
            type="button"
            onClick={onTriggerPhotoUpload}
            className="h-full px-0.5 text-[11px] tracking-[0.04em] text-[#7A756E] hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasCustomPhoto ? 'Change photo' : 'Upload photo'}
          </button>

          {hasCustomPhoto && (
            <button
              type="button"
              onClick={onResetStudio}
              className="h-full px-0.5 text-[11px] tracking-[0.04em] text-[#7A756E] hover:text-[#D43522] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Studio Settings"
            className="h-full px-0.5 text-[11px] tracking-[0.04em] text-[#7A756E] hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Settings
          </button>

          <button
            type="button"
            onClick={onToggleControlsHidden}
            title="Hide rail (H)"
            className="hidden lg:flex items-center h-full px-0.5 text-[11px] tracking-[0.04em] text-[#66625C] hover:text-[#F2EFE9] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hide
          </button>
        </div>
      </footer>
    </div>
  );
};
