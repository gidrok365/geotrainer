import React from 'react';
import {RGB, css, mixc, hex, Pose} from '../lib/math';
export const rad = (d: number) => (d * Math.PI) / 180;
// planar 2-bone arm. angles: from straight-down, positive = outward then up. side: -1 screen-left, +1 screen-right
export const fk = (sx: number, sy: number, side: number, a1: number, a2: number, L1: number, L2: number) => {
  const ex = sx + side * Math.sin(rad(a1)) * L1, ey = sy + Math.cos(rad(a1)) * L1;
  const hx = ex + side * Math.sin(rad(a2)) * L2, hy = ey + Math.cos(rad(a2)) * L2;
  return {ex, ey, hx, hy};
};
export type Tint = RGB; // per-channel light multiplier at the actor's position
export const tintc = (h: string | RGB, t: any = [1, 1, 1], k = 1): string => {
  const c = typeof h === 'string' ? hex(h) : h; let o: RGB = [c[0] * t[0] * k, c[1] * t[1] * k, c[2] * t[2] * k];
  if (t.fog) o = mixc(o, t.fog.c, t.fog.f); return css(o);
};
export type Rim = {side: number; col: RGB; k: number} | undefined;
export const Hand = ({x, y, ang, fill, held}: {x: number; y: number; ang: number; fill: string; held?: string}) => (
  <g transform={`translate(${x},${y})`}>
    {held === 'pen' && <g transform={`rotate(${180 - ang})`}><rect x={-2} y={-30} width={4.5} height={46} rx={2} fill="#BF616A" /><rect x={-2} y={-30} width={4.5} height={8} rx={2} fill="#6d2c33" /></g>}
    {held === 'phone' && <g transform={`rotate(${180 - ang})`}><rect x={-9} y={-14} width={18} height={32} rx={3.5} fill="#171b24" /><rect x={-7} y={-12} width={14} height={28} rx={2.2} fill="#F2A93B" opacity={0.95} /></g>}
    {held === 'phoneDark' && <g transform={`rotate(${180 - ang})`}><rect x={-9} y={-14} width={18} height={32} rx={3.5} fill="#171b24" /></g>}
    <ellipse cx={0} cy={4} rx={8.5} ry={10} fill={fill} />
  </g>
);
export const Limb = ({x1, y1, x2, y2, w, fill}: any) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={fill} strokeWidth={w} strokeLinecap="round" />;

// 2-bone IK: returns [a1,a2] in this rig's angle convention (from straight-down, positive outward then up)
export const solveArm = (side: number, sx: number, sy: number, tx: number, ty: number, L1: number, L2: number, outward = 1): [number, number] => {
  if (outward === undefined || Number.isNaN(outward)) outward = 1;
  let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy); const mx = L1 + L2 - 0.5, mn = Math.abs(L1 - L2) + 0.5; const dd = Math.min(mx, Math.max(mn, d));
  const ux = dx / (d || 1), uy = dy / (d || 1); tx = sx + ux * dd; ty = sy + uy * dd; d = dd;
  const ca = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))); const al = Math.acos(ca);
  const base = Math.atan2(dy, dx); const cand = [base + al, base - al];
  const pts = cand.map((a) => ({ex: sx + Math.cos(a) * L1, ey: sy + Math.sin(a) * L1}));
  // choose elbow that is more outward (side*x larger) and lower
  const score = (p: any) => outward * side * (p.ex - sx) * 1.0 + p.ey * 0.35;
  const k = score(pts[0]) >= score(pts[1]) ? 0 : 1; const {ex, ey} = pts[k];
  const deg = (v: number) => (v * 180) / Math.PI;
  return [deg(Math.atan2(side * (ex - sx), ey - sy)), deg(Math.atan2(side * (tx - ex), ty - ey))];
};
