import React from 'react';

interface SwissGridOverlayProps {
  visible: boolean;
  mode: 'desktop' | 'mobile';
  horizonY: number;
}

export const SwissGridOverlay: React.FC<SwissGridOverlayProps> = ({
  visible,
  mode,
  horizonY,
}) => {
  if (!visible) return null;

  const columns = mode === 'desktop' ? 12 : 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Swiss architectural column guides */}
      <div
        className={`h-full w-full grid ${
          mode === 'desktop' ? 'grid-cols-12 px-[4.5%] gap-5' : 'grid-cols-4 px-6 gap-3'
        }`}
      >
        {Array.from({ length: columns }).map((_, idx) => (
          <div
            key={idx}
            className="h-full border-x border-[#F2EFE9]/[0.055]"
          />
        ))}
      </div>

      {/* Horizontal proportion rules */}
      <div className="absolute inset-x-0 top-[6%] border-t border-[#F2EFE9]/[0.07]" />
      <div className="absolute inset-x-0 bottom-[10%] border-t border-[#F2EFE9]/[0.07]" />

      {/* Vermilion alignment axis connecting the vinyl disc and golden plaque plane */}
      <div
        className="absolute inset-x-0 border-t border-[#D43522]/35"
        style={{ top: `${horizonY}%` }}
      />
    </div>
  );
};
