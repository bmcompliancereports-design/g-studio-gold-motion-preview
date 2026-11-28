import { GoldRecord, recordSize } from './GoldRecord';
import React, { useRef, useState } from 'react';
import { DiscPosition } from '../types';

interface VermilionVinylDiscProps {
  position: DiscPosition;
  onPositionChange: (next: DiscPosition) => void;
  onActivate?: () => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
  size?: 'desktop' | 'mobile';
  hidden?: boolean;
  interactive?: boolean;
}

const DRAG_THRESHOLD_PX = 7;

export const VermilionVinylDisc: React.FC<VermilionVinylDiscProps> = ({
  position,
  onPositionChange,
  onActivate,
  stageRef,
  size = 'desktop',
  hidden = false,
  interactive = true,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const pointerDownRef = useRef<{
    clientX: number;
    clientY: number;
    dx: number;
    dy: number;
    moved: boolean;
  } | null>(null);



  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const stage = stageRef.current;
    if (!stage || hidden) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = stage.getBoundingClientRect();
    const pointerX = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerY = ((e.clientY - rect.top) / rect.height) * 100;

    pointerDownRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      dx: pointerX - position.x,
      dy: pointerY - position.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = pointerDownRef.current;
    const stage = stageRef.current;
    if (!start || !stage) return;

    const dist = Math.hypot(
      e.clientX - start.clientX,
      e.clientY - start.clientY
    );

    if (!start.moved && dist >= DRAG_THRESHOLD_PX) {
      start.moved = true;
      setIsDragging(true);
    }

    if (start.moved) {
      const rect = stage.getBoundingClientRect();
      const rawX = ((e.clientX - rect.left) / rect.width) * 100 - start.dx;
      const rawY = ((e.clientY - rect.top) / rect.height) * 100 - start.dy;
      const clampedX = Math.max(4, Math.min(96, rawX));
      const clampedY = Math.max(6, Math.min(92, rawY));
      onPositionChange({ x: clampedX, y: clampedY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = pointerDownRef.current;
    if (!start) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasDrag = start.moved;
    pointerDownRef.current = null;
    setIsDragging(false);

    // Clean click/tap triggers the Gravitational Awakening; intentional drag calibrates wall position
    if (!wasDrag && interactive && onActivate) {
      onActivate();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (hidden || !interactive || !onActivate) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate();
    }
  };

  const dimensionClass = recordSize(size !== 'desktop');
  return (
    <button
      type="button"
      disabled={hidden}
      aria-label="Enter G. STUDIO — click, tap, or press Enter on the rotating gold G. vinyl disc. Drag to calibrate wall position."
      title={
        interactive
          ? 'Click to enter G. STUDIO · Drag to calibrate wall position'
          : 'Drag to calibrate placement on wall'
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { pointerDownRef.current = null; setIsDragging(false); }}
      onKeyDown={handleKeyDown}
      className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 select-none touch-none bg-transparent border-0 p-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#D43522] focus-visible:outline-offset-4 ${dimensionClass} ${
        hidden
          ? 'opacity-0 pointer-events-none'
          : isDragging
            ? 'cursor-grabbing'
            : interactive
              ? 'cursor-pointer'
              : 'cursor-grab'
      }`}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
      }}
    >
      <GoldRecord />
    </button>
  );
};
