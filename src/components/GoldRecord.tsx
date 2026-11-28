import React, { useId, useState } from 'react';

export const recordSize = (mobile: boolean) => mobile
  ? 'w-[clamp(58px,18cqw,88px)] aspect-square'
  : 'w-[clamp(70px,8.8cqw,138px)] aspect-square';

export function GoldRecord() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [phase] = useState(() => -(performance.now() % 6800));
  return <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full overflow-visible">
    <defs>
      <linearGradient id={id} x1="0" y1=".1" x2=".95" y2=".85" gradientUnits="objectBoundingBox">
        <stop stopColor="#785228"/><stop offset=".18" stopColor="#d5ad69"/>
        <stop offset=".34" stopColor="#fff0bb"/><stop offset=".48" stopColor="#b58a4c"/>
        <stop offset=".65" stopColor="#805a30"/><stop offset=".81" stopColor="#edce8c"/>
        <stop offset="1" stopColor="#88622e"/>
      </linearGradient>
    </defs>
    <circle cx="60" cy="61" r="55" fill="#3e2c19"/>
    <circle cx="60" cy="60" r="55" fill={`url(#${id})`} stroke="#c3a168" strokeWidth=".8"/>
    {Array.from({length:25},(_,i)=><circle key={i} cx="60" cy="60" r={30+i*.96}
      fill="none" stroke={i%3===0?'#fff1c8':'#47301b'} strokeOpacity={i%3===0?.37:.27} strokeWidth=".48"/>)}
    <circle cx="60" cy="60" r="26" fill="#a87c40" stroke="#ffe6a1" strokeWidth=".6"/>
    <g className="gold-record-label" style={{animationDelay:phase+'ms'}}>
      <text x="60" y="54" textAnchor="middle" fontFamily="Georgia, serif" fontSize="20" fill="#352515">G.</text>
      <path d="M47 73q13 7 26 0" fill="none" stroke="#edd59f" strokeWidth=".65"/>
      <path d="M61 9a51 51 0 0 1 14 2.5" fill="none" stroke="#f4e2b4" strokeWidth=".65"/>
    </g>
    <circle cx="60" cy="60" r="2.6" fill="#291c12" stroke="#f6dea0" strokeWidth=".55"/>
  </svg>;
}
