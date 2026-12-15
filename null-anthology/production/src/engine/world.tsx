import React from 'react';
import {clamp, sstep, mixc, css, RGB} from '../lib/math';
export const W = 1920, H = 1080;
export type V3 = [number, number, number];
export type Cam = {x: number; y: number; z: number; f: number; ty: number; roll: number};
export const proj = (c: Cam, p: V3) => { const dz = p[2] - c.z; const s = c.f / dz; return {x: W / 2 + (p[0] - c.x) * s, y: H / 2 + c.ty - (p[1] - c.y) * s, s, dz}; };
const NEAR = 0.25;
export function clipNear(c: Cam, pts: V3[]): V3[] {
  const zn = c.z + NEAR; const out: V3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]; const ain = a[2] >= zn, bin = b[2] >= zn;
    if (ain) out.push(a);
    if (ain !== bin) { const t = (zn - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zn]); }
  }
  return out;
}
export const pstr = (c: Cam, pts: V3[]) => {
  const q = clipNear(c, pts); if (q.length < 3) return '';
  return q.map((p) => { const r = proj(c, p); return r.x.toFixed(1) + ',' + r.y.toFixed(1); }).join(' ');
};
// ---------- lighting ----------
export type Light = {p: V3; c: RGB; k: number; r: number; dir?: V3; cone?: [number, number]};
export type Env = {lights: Light[]; amb: RGB; fog: RGB; fogD: number; cam: Cam};
export function illum(lights: Light[], p: V3, n: V3, amb: RGB): RGB {
  let r = amb[0], g = amb[1], b = amb[2];
  for (const L of lights) {
    const dx = L.p[0] - p[0], dy = L.p[1] - p[1], dz = L.p[2] - p[2];
    const d = Math.hypot(dx, dy, dz) + 1e-3;
    const ndl = clamp(((n[0] * dx + n[1] * dy + n[2] * dz) / d) * 0.8 + 0.2);
    let att = (L.k * ndl) / (1 + (d * d) / (L.r * L.r));
    if (L.dir && L.cone) { const cs = -(dx * L.dir[0] + dy * L.dir[1] + dz * L.dir[2]) / d; att *= sstep(L.cone[0], L.cone[1], cs); }
    r += L.c[0] * att; g += L.c[1] * att; b += L.c[2] * att;
  }
  return [r, g, b];
}
export function shadeAt(env: Env, base: RGB, p: V3, n: V3, extra = 1): string {
  const l = illum(env.lights, p, n, env.amb);
  const col: RGB = [base[0] * l[0] * extra, base[1] * l[1] * extra, base[2] * l[2] * extra];
  const dist = Math.hypot(p[0] - env.cam.x, p[1] - env.cam.y, p[2] - env.cam.z);
  const f = 1 - Math.exp(-dist * env.fogD);
  return css(mixc(col, env.fog, f));
}
export const fogTint = (env: Env, col: RGB, p: V3): string => {
  const dist = Math.hypot(p[0] - env.cam.x, p[1] - env.cam.y, p[2] - env.cam.z);
  return css(mixc(col, env.fog, 1 - Math.exp(-dist * env.fogD)));
};
// ---------- surfaces ----------
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export function Slab(props: {env: Env; o: V3; u: V3; v: V3; nu: number; nv: number; base: RGB; n: V3; seam?: number; extra?: number}) {
  const {env, o, u, v, nu, nv, base, n, seam = 0.8, extra = 1} = props; const cam = env.cam; const out: React.ReactNode[] = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const p00 = add(add(o, u, i / nu), v, j / nv), p10 = add(add(o, u, (i + 1) / nu), v, j / nv);
    const p11 = add(add(o, u, (i + 1) / nu), v, (j + 1) / nv), p01 = add(add(o, u, i / nu), v, (j + 1) / nv);
    const c = add(add(o, u, (i + 0.5) / nu), v, (j + 0.5) / nv);
    const pts = pstr(cam, [p00, p10, p11, p01]); if (!pts) continue;
    const col = shadeAt(env, base, c, n, extra);
    out.push(<polygon key={i + '_' + j} points={pts} fill={col} stroke={col} strokeWidth={seam} />);
  }
  return <g>{out}</g>;
}
export function Quad(props: {cam: Cam; p: V3[]; fill: string; opacity?: number; stroke?: string; sw?: number; filter?: string; blend?: string}) {
  const pts = pstr(props.cam, props.p); if (!pts) return null;
  return <polygon points={pts} fill={props.fill} opacity={props.opacity} stroke={props.stroke} strokeWidth={props.sw} filter={props.filter} style={props.blend ? {mixBlendMode: props.blend as any} : undefined} />;
}
export function Box(props: {env: Env; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; base: RGB; top?: RGB; extra?: number}) {
  const {env, x0, x1, y0, y1, z0, z1, base, extra = 1} = props; const cam = env.cam; const top = props.top || base;
  const nodes: React.ReactNode[] = [];
  const face = (k: string, pts: V3[], n: V3, b: RGB) => {
    const s = pstr(cam, pts); if (!s) return;
    const c: V3 = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2, (pts[0][2] + pts[2][2]) / 2];
    const col = shadeAt(env, b, c, n, extra); nodes.push(<polygon key={k} points={s} fill={col} stroke={col} strokeWidth={0.6} />);
  };
  if (cam.x < x0) face('l', [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], base);
  if (cam.x > x1) face('r', [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], base);
  if (cam.z < z0) face('f', [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], base);
  if (cam.y < y0) face('b', [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], [0, -1, 0], base);
  if (cam.y > y1) face('t', [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], top);
  return <g>{nodes}</g>;
}
// a point on a wall plane from 2D wall coords. side: 'L' x=-hw, 'R' x=+hw, 'B' back z=zb
export const wallPt = (side: string, hw: number, zb: number) => (u: number, v: number): V3 =>
  side === 'L' ? [-hw, v, u] : side === 'R' ? [hw, v, u] : [u, v, zb];
// ---------- light volumes ----------
export function Shaft(props: {cam: Cam; lamp: V3; radius: number; floorY?: number; color: RGB; a: number; w0?: number; blur?: number; id: string}) {
  const {cam, lamp, radius, floorY = 0, color, a, w0 = 0.25, blur = 7, id} = props;
  const q: V3[] = [[lamp[0] - w0, lamp[1], lamp[2]], [lamp[0] + w0, lamp[1], lamp[2]], [lamp[0] + radius, floorY, lamp[2] + radius * 0.35], [lamp[0] - radius, floorY, lamp[2] + radius * 0.35]];
  const pts = pstr(cam, q); if (!pts) return null;
  const top = proj(cam, lamp), bot = proj(cam, [lamp[0], floorY, lamp[2]]);
  return (<g style={{mixBlendMode: 'screen'}}>
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={top.x} y1={top.y} x2={bot.x} y2={bot.y}>
        <stop offset="0" stopColor={css(color)} stopOpacity={a} /><stop offset="0.6" stopColor={css(color)} stopOpacity={a * 0.45} /><stop offset="1" stopColor={css(color)} stopOpacity={a * 0.15} />
      </linearGradient>
      <filter id={id + 'b'} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation={blur} /></filter>
    </defs>
    <polygon points={pts} fill={`url(#${id})`} filter={`url(#${id}b)`} />
  </g>);
}
export function Pool(props: {cam: Cam; c: V3; r: number; color: RGB; a: number; id: string; refl?: boolean}) {
  const {cam, c, r, color, a, id} = props; const N = 20; const pts: V3[] = [];
  for (let i = 0; i < N; i++) { const t = (i / N) * Math.PI * 2; pts.push([c[0] + Math.cos(t) * r, c[1], c[2] + Math.sin(t) * r]); }
  const s = pstr(cam, pts); if (!s) return null; const q = proj(cam, c); const rr = proj(cam, [c[0] + r, c[1], c[2]]).s * r;
  return (<g style={{mixBlendMode: 'screen'}}><defs><radialGradient id={id} cx={q.x} cy={q.y} r={rr} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={css(color)} stopOpacity={a} /><stop offset="0.55" stopColor={css(color)} stopOpacity={a * 0.4} /><stop offset="1" stopColor={css(color)} stopOpacity={0} /></radialGradient></defs>
    <polygon points={s} fill={`url(#${id})`} /></g>);
}
