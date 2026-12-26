import React from 'react';
import {W, H, Cam, proj, V3} from './world';
import {rnd, clamp, RGB, css} from '../lib/math';
export function Dust({cam, t, count = 160, box, seed = 1, shafts = [], base = 0.35, size = 1}: {cam: Cam; t: number; count?: number; box: number[]; seed?: number; shafts?: {x: number; z: number; top: number; r: number}[]; base?: number; size?: number}) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const r = (k: number) => rnd(seed * 1000 + i * 7 + k);
    const x0 = box[0] + r(1) * (box[1] - box[0]), y0 = box[2] + r(2) * (box[3] - box[2]), z0 = box[4] + r(3) * (box[5] - box[4]);
    const x = x0 + Math.sin(t * (0.15 + r(4) * 0.2) + r(5) * 6.28) * 0.5 + t * (r(6) - 0.5) * 0.05;
    const y = box[2] + ((y0 - box[2] - t * (0.03 + r(7) * 0.05) + 100 * (box[3] - box[2])) % (box[3] - box[2]));
    const z = z0 + Math.cos(t * (0.12 + r(8) * 0.2) + r(9) * 6.28) * 0.4;
    const p = proj(cam, [x, y, z]); if (p.dz < 0.4 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) continue;
    let boost = 0; for (const s of shafts) { const w = s.r * clamp((s.top - y) / s.top); if (Math.abs(x - s.x) < w && Math.abs(z - s.z) < w * 1.2) boost = Math.max(boost, 1 - Math.abs(x - s.x) / w); }
    const tw = 0.6 + 0.4 * Math.sin(t * (1 + r(10) * 2) + r(11) * 6);
    const a = (base * 0.25 + boost * 0.75) * tw * clamp(1.2 - p.dz / 40);
    if (a < 0.02) continue;
    out.push(<circle key={i} cx={p.x} cy={p.y} r={Math.max(0.8, p.s * 0.012 * size * (0.6 + r(12)))} fill={`rgba(220,235,255,${a.toFixed(3)})`} />);
  }
  return <g>{out}</g>;
}
export const Vignette = ({k = 0.7, tint = '2,4,8'}: any) => (
  <g><defs><radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.45" stopColor={`rgba(${tint},0)`} /><stop offset="1" stopColor={`rgba(${tint},${k})`} /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#vg)" /></g>
);
export const Grain = ({frame, k = 0.07}: any) => (
  <g style={{mixBlendMode: 'overlay'}}><defs><filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 9} result="n" /><feColorMatrix in="n" type="saturate" values="0" /></filter></defs>
    <rect width={W} height={H} filter="url(#gr)" opacity={k * 5} /></g>
);
export const Letterbox = ({ratio = 2.2}: any) => { const h = (H - W / ratio) / 2; return <g fill="#000"><rect x={0} y={0} width={W} height={h} /><rect x={0} y={H - h} width={W} height={h} /></g>; };
export const FogBands = ({frame, col = '120,160,190', k = 0.1}: any) => (
  <g style={{mixBlendMode: 'screen'}}><defs><linearGradient id="fb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={`rgba(${col},0)`} /><stop offset="0.5" stopColor={`rgba(${col},${k})`} /><stop offset="1" stopColor={`rgba(${col},0)`} /></linearGradient><filter id="fbb"><feGaussianBlur stdDeviation="30" /></filter></defs>
    {[0, 1, 2].map((i) => <rect key={i} x={-300 + ((frame * (0.5 + i * 0.3) + i * 500) % 700)} y={560 + i * 70} width={1900} height={90} fill="url(#fb)" filter="url(#fbb)" />)}</g>
);
export const Bloom = ({x, y, r, col, a}: any) => (
  <g style={{mixBlendMode: 'screen'}}><defs><radialGradient id={`bl${Math.round(x)}${Math.round(y)}`}><stop offset="0" stopColor={css(col, a)} /><stop offset="1" stopColor={css(col, 0)} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#bl${Math.round(x)}${Math.round(y)})`} /></g>
);
