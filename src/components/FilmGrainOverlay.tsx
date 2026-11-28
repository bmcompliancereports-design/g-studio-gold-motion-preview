import React, { useId } from 'react';

export const FilmGrainOverlay: React.FC = () => {
  const filterId = useId();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 opacity-[0.055] mix-blend-overlay"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <filter id={filterId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>
    </div>
  );
};
