import React from 'react';
import {Env, proj, illum} from './world';
import {clamp, RGB} from '../lib/math';
export type ActorProps = {env: Env; x: number; y?: number; z: number; h: number; H0: number; frame: number; render: (frame: number, shadow: boolean, tint: any, rim: any) => React.ReactNode; lag?: number; reflect?: number; cast?: number; flip?: number; id: string; ground?: boolean};
export function Actor({env, x, y = 0, z, h, H0, frame, render, lag = 9, reflect = 0.2, cast = 0.5, flip = 1, id, ground = true}: ActorProps) {
  const cam = env.cam; const p = proj(cam, [x, y, z]); if (p.dz < 0.5) return null;
  const sc = (p.s * h) / H0;
  const l = illum(env.lights, [x, y + h * 0.55, z], [0, 0, -1], env.amb);
  const dist = Math.hypot(x - cam.x, y - cam.y, z - cam.z); const f = clamp(1 - Math.exp(-dist * env.fogD), 0, 0.85);
  const tint: any = Object.assign([l[0], l[1], l[2]], {fog: {c: env.fog, f}});
  // dominant light for rim + cast shadow
  let best: any = null, bk = 0;
  for (const L of env.lights) { const d = Math.hypot(L.p[0] - x, L.p[1] - y, L.p[2] - z) + 0.1; let a = L.k / (1 + (d * d) / (L.r * L.r)); if (L.dir && L.cone) { const dx = x - L.p[0], dy = y + h * 0.5 - L.p[1], dz = z - L.p[2]; const cs = (dx * L.dir[0] + dy * L.dir[1] + dz * L.dir[2]) / d; a *= clamp((cs - L.cone[0]) / (L.cone[1] - L.cone[0])); } if (a > bk) { bk = a; best = L; } }
  const rim = best ? {side: best.p[0] < x ? -1 : 1, col: best.c, k: clamp(bk * 0.5, 0, 0.55)} : undefined;
  const lx = best ? (best.p[0] - x) / Math.max(1, best.p[1]) : 0, lz = best ? (best.p[2] - z) : 0;
  const kx = clamp(lx * 0.9, -1.4, 1.4); const sy = lz > 0 ? -0.24 : 0.2;
  const fr = (x0: number) => Math.max(0, frame - x0);
  const cr = p.s * 0.42; const cy = p.s * 0.42 * 0.2;
  return (
    <g>
      <defs><filter id={'sb' + id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={Math.max(1.2, sc * 7)} /></filter>
        <radialGradient id={'cs' + id}><stop offset="0" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
      {ground && <ellipse cx={p.x} cy={p.y} rx={cr * 1.5} ry={Math.max(3, cy * 1.5)} fill={`url(#cs${id})`} />}
      {ground && cast > 0 && <g transform={`translate(${p.x},${p.y}) scale(${sc},${sc}) matrix(1,0,${kx},${sy},0,0)`} opacity={cast * (0.9 - f * 0.5)} filter={`url(#sb${id})`}>{render(fr(0) - lag, true, tint, undefined)}</g>}
      {ground && reflect > 0 && <g transform={`translate(${p.x},${p.y + 2}) scale(${sc * flip},${-sc * 0.96})`} opacity={reflect * (1 - f)} style={{filter: 'blur(1.4px)'}}>{render(frame, false, tint, undefined)}</g>}
      <g transform={`translate(${p.x},${p.y}) scale(${sc})`}>{render(frame, false, tint, rim)}</g>
    </g>
  );
}
