import React, { useEffect, useRef, useState } from 'react';
import { DIAGRAM_A, DIAGRAM_B } from './copy';

/**
 * Two editorial diagrams, drawn as inline SVG in the site's own language: 1px hairlines, mono index labels,
 * sharp rectangles, one vermilion dot. Desktop is horizontal, mobile is vertical, each with its own viewBox
 * so labels stay readable. The lines draw in once when the diagram scrolls into view, on the site's
 * exponential ease-out (never linear); reduced motion shows them drawn.
 */

const LINE = 'rgba(242,239,233,0.55)';
const SOFT = 'rgba(242,239,233,0.28)';
const INK = '#F2EFE9';
const MUTED = 'rgba(242,239,233,0.62)';
const VERMILION = '#D43522';

type Delay = React.CSSProperties & { '--d'?: string };
const d = (s: number): Delay => ({ '--d': `${s.toFixed(2)}s` });

const Path: React.FC<{ d: string; delay?: number; stroke?: string }> = ({ d: dd, delay = 0, stroke = LINE }) => (
  <path d={dd} pathLength={1} className="dg-draw" style={d(delay)} fill="none" stroke={stroke} strokeWidth={1} />
);

const Label: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  delay?: number;
  fill?: string;
}> = ({ x, y, children, size = 11, anchor = 'start', delay = 0, fill = INK }) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    textAnchor={anchor}
    dominantBaseline="middle"
    fill={fill}
    letterSpacing="0.03em"
    className="dg-fade font-mono-index"
    style={d(delay)}
  >
    {children}
  </text>
);

/** "01 BANTAY": the index in vermilion, the name in off-white */
const IndexedLabel: React.FC<{ text: string; x: number; y: number; size: number; delay: number }> = ({ text, x, y, size, delay }) => {
  const [num, ...rest] = text.split(' ');
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      dominantBaseline="middle"
      fill={INK}
      letterSpacing="0.05em"
      className="dg-fade font-mono-index"
      style={d(delay)}
    >
      <tspan fill={VERMILION}>{num}</tspan>
      <tspan dx="0.7em">{rest.join(' ')}</tspan>
    </text>
  );
};

function useDrawOnView(reducedMotion: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(reducedMotion);
  useEffect(() => {
    if (reducedMotion) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);
  return { ref, inView };
}

interface DiagramProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

/** Diagram A: Barangay Batong Malake core, three live systems, and the forward expansion vector */
export const DiagramA: React.FC<DiagramProps> = ({ isMobile, reducedMotion }) => {
  const { ref, inView } = useDrawOnView(reducedMotion);
  const [core, [n1, n2, n3], vector] = [DIAGRAM_A.core, DIAGRAM_A.nodes, DIAGRAM_A.vector];
  const nodes = [n1, n2, n3];
  const [vA, vB] = vector.split(' · ');
  const title = `Diagram: ${core} connects to ${nodes.join(', ')}, with a forward expansion vector: ${vector}.`;

  if (!isMobile) {
    const rows = [60, 180, 300];
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={title}
        viewBox="0 0 1200 360"
        className="block h-auto w-full"
        data-dg-in={inView ? '' : undefined}
        shapeRendering="geometricPrecision"
      >
        <Path d="M0.5 144.5 H360.5 V216.5 H0.5 Z" />
        <Label x={26} y={180} size={11} delay={0.5}>
          {core}
        </Label>
        <circle cx={360.5} cy={180.5} r={3.5} fill={VERMILION} className="dg-fade" style={d(0.9)} />
        <Path d="M360.5 180.5 H440.5" delay={0.25} />
        <Path d="M440.5 60.5 V300.5" delay={0.45} />
        {rows.map((y, i) => (
          <g key={y}>
            <Path d={`M440.5 ${y + 0.5} H520.5`} delay={0.7 + i * 0.12} />
            <Path d={`M520.5 ${y - 27.5} H740.5 V${y + 27.5} H520.5 Z`} delay={0.8 + i * 0.12} />
            <IndexedLabel text={nodes[i]} x={542} y={y} size={13} delay={1.1 + i * 0.12} />
            <Path d={`M740.5 ${y + 0.5} H790.5`} delay={1.2 + i * 0.12} stroke={SOFT} />
          </g>
        ))}
        <Path d="M790.5 60.5 V300.5" delay={1.45} stroke={SOFT} />
        <Path d="M790.5 180.5 H1168.5" delay={1.6} />
        {[830, 870, 910, 950, 990, 1030, 1070, 1110, 1150].map((x, i) => (
          <Path key={x} d={`M${x + 0.5} 176.5 V184.5`} delay={1.7 + i * 0.05} stroke={SOFT} />
        ))}
        <Path d="M1158.5 173.5 L1169.5 180.5 L1158.5 187.5" delay={2.1} />
        <circle cx={1190} cy={180.5} r={4.5} fill={VERMILION} className="dg-fade" style={d(2.3)} />
        <Label x={812} y={154} size={11} delay={2.0} fill={MUTED}>
          {vector}
        </Label>
      </svg>
    );
  }

  const rows = [120, 200, 280];
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={title}
      viewBox="0 0 322 500"
      className="block h-auto w-full"
      data-dg-in={inView ? '' : undefined}
    >
      <Path d="M0.5 0.5 H321.5 V60.5 H0.5 Z" />
      <Label x={14} y={30} size={10} delay={0.5}>
        {core}
      </Label>
      <circle cx={24.5} cy={60.5} r={3.5} fill={VERMILION} className="dg-fade" style={d(0.8)} />
      <Path d="M24.5 60.5 V280.5" delay={0.3} />
      {rows.map((y, i) => (
        <g key={y}>
          <Path d={`M24.5 ${y + 0.5} H64.5`} delay={0.6 + i * 0.14} />
          <Path d={`M64.5 ${y - 24.5} H321.5 V${y + 24.5} H64.5 Z`} delay={0.75 + i * 0.14} />
          <IndexedLabel text={nodes[i]} x={80} y={y} size={12} delay={1.0 + i * 0.14} />
        </g>
      ))}
      <Path d="M24.5 280.5 V452.5" delay={1.35} stroke={SOFT} />
      {[316, 344, 372, 400, 428].map((y, i) => (
        <Path key={y} d={`M19.5 ${y + 0.5} H29.5`} delay={1.5 + i * 0.06} stroke={SOFT} />
      ))}
      <Path d="M18.5 444.5 L24.5 454.5 L30.5 444.5" delay={1.9} />
      <circle cx={24.5} cy={476} r={4.5} fill={VERMILION} className="dg-fade" style={d(2.1)} />
      <Label x={64} y={360} size={10.5} delay={1.8} fill={MUTED}>
        {`${vA} ·`}
      </Label>
      <Label x={64} y={378} size={10.5} delay={1.9} fill={MUTED}>
        {vB}
      </Label>
    </svg>
  );
};

/** Diagram B: the LTIA ascent, 7 Municipal to 4 Provincial to 2 Regional to 1 National Nominee */
export const DiagramB: React.FC<DiagramProps> = ({ isMobile, reducedMotion }) => {
  const { ref, inView } = useDrawOnView(reducedMotion);
  const steps = DIAGRAM_B;
  const title = `Diagram: the LTIA ascent, ${steps.map((s) => s.label).join(', then ')}.`;

  if (!isMobile) {
    const xs = [150, 450, 750, 1050];
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={title}
        viewBox="0 0 1200 170"
        className="block h-auto w-full"
        data-dg-in={inView ? '' : undefined}
      >
        <Path d="M0.5 100.5 H1200" />
        {[300, 600, 900].map((x, i) => (
          <Path key={x} d={`M${x - 4}.5 94.5 L${x + 4}.5 100.5 L${x - 4}.5 106.5`} delay={0.9 + i * 0.25} />
        ))}
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          const x = xs[i];
          const w = 12;
          const start = x - ((s.count - 1) * w) / 2;
          return (
            <g key={s.label}>
              {Array.from({ length: s.count }).map((_, k) => (
                <Path
                  key={k}
                  d={`M${(start + k * w).toFixed(1)} 100.5 V${last ? 62.5 : 70.5}`}
                  delay={0.5 + i * 0.3 + k * 0.04}
                  stroke={last ? VERMILION : LINE}
                />
              ))}
              {last && <circle cx={x} cy={100.5} r={5} fill={VERMILION} className="dg-fade" style={d(1.9)} />}
              <Label x={x} y={134} size={12} anchor="middle" delay={0.8 + i * 0.3} fill={last ? INK : MUTED}>
                {s.label}
              </Label>
            </g>
          );
        })}
      </svg>
    );
  }

  const ys = [30, 120, 210, 300];
  const xs = [24, 44, 64, 84];
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={title}
      viewBox="0 0 322 340"
      className="block h-auto w-full"
      data-dg-in={inView ? '' : undefined}
    >
      <Path d="M24.5 30.5 V75.5 H44.5 V120.5 V165.5 H64.5 V210.5 V255.5 H84.5 V300.5" />
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        const x = xs[i];
        const y = ys[i];
        return (
          <g key={s.label}>
            {last ? (
              <circle cx={x + 0.5} cy={y + 0.5} r={5} fill={VERMILION} className="dg-fade" style={d(1.5)} />
            ) : (
              <Path d={`M${x - 4}.5 ${y - 3.5} H${x + 4}.5 V${y + 4.5} H${x - 4}.5 Z`} delay={0.3 + i * 0.25} />
            )}
            <Label x={x + 22} y={y} size={12} delay={0.5 + i * 0.25} fill={last ? INK : MUTED}>
              {s.label}
            </Label>
            {Array.from({ length: s.count }).map((_, k) => (
              <Path
                key={k}
                d={`M${x + 22 + k * 9}.5 ${y + 14}.5 V${y + 26}.5`}
                delay={0.6 + i * 0.25 + k * 0.04}
                stroke={last ? VERMILION : LINE}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
