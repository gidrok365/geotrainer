import React from 'react';
import {clamp, T} from '../lib/math';
import {W, H} from './world';
// SYSTEM has no face, eye, light or body: it is typography. Captions fade in over 8f with a 4px drift.
export function SysCaption({frame, text, prefix, start, dur, y = 880, size = 40, tone = 1}: {frame: number; text: string; prefix?: string; start: number; dur: number; y?: number; size?: number; tone?: number}) {
  const f = frame - start; if (f < 0 || f > dur) return null;
  const a = clamp(f / 8) * clamp((dur - f) / 10); const drift = (1 - clamp(f / 8)) * 4;
  return (
    <g opacity={a} transform={`translate(0,${drift})`} style={{fontFamily: 'Inter', fontWeight: 700, letterSpacing: '0.12em'}}>
      <rect x={0} y={y - size * 1.5} width={W} height={size * 2.3} fill="rgba(10,13,20,0.62)" />
      <rect x={W * 0.5 - 360 * tone} y={y - size * 1.5} width={2} height={size * 2.3} fill="#88C0D0" opacity={0} />
      <text x={W / 2} y={y} textAnchor="middle" fontSize={size} fill="#ECEFF4">
        {prefix && <tspan fill="#88C0D0">{prefix} </tspan>}{text}
      </text>
      <rect x={W / 2 - 40} y={y + size * 0.45} width={80 * clamp(f / 14)} height={2} fill="#88C0D0" opacity={0.8} />
    </g>
  );
}
// in-world sign (staff corridor etc.), drawn as typography overlay with pop-in
export function SysSign({frame, text, start, x, y, size, rot = 0, dur = 9999}: any) {
  const f = frame - start; if (f < 0 || f > dur) return null;
  const s = f < 6 ? 0.86 + 0.14 * clamp(f / 6) + Math.sin(clamp(f / 6) * Math.PI) * 0.08 : 1;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={clamp(f / 4)} style={{fontFamily: 'Inter', fontWeight: 700, letterSpacing: '0.18em'}}>
      <rect x={-size * text.length * 0.42} y={-size * 0.95} width={size * text.length * 0.84} height={size * 1.5} fill="#E5E9F0" stroke="#4C566A" strokeWidth={2} />
      <text x={0} y={0} textAnchor="middle" fontSize={size} fill="#1F2430">{text}</text>
    </g>
  );
}
