import React from 'react';
import {Env, Cam, Light, V3, Slab, Box, Quad, proj, pstr, wallPt, shadeAt, W, H} from '../engine/world';
import {RGB, css, rnd, mixc, clamp, lerp, T, sstep} from '../lib/math';
import {Room} from './Room';
export const AP = {hw: 3.4, h: 2.9, len: 7.6, deskZ: [4.55, 5.45] as [number, number], seatZ: 5.95, wallZ: 7.6};
export const AMB: RGB = [255, 160, 62];
export const apartmentEnv = (cam: Cam, mood = 0, phone = 0): Env => {
  const warm: RGB = [1.0, 0.6, 0.24], cool: RGB = [0.55, 0.72, 1.0];
  const kc = mixc(warm, cool, mood);
  const lights: Light[] = [
    {p: [-3.1, 1.8, 4.4], c: kc, k: lerp(3.6, 1.7, mood), r: 6.5},
    {p: [0, 2.7, 3.5], c: mixc([1.0, 0.7, 0.35], [0.5, 0.65, 1], mood), k: lerp(0.5, 0.5, mood), r: 5},
  ];
  if (phone > 0) lights.push({p: [-0.62, 0.95, 4.9], c: [1.0, 0.66, 0.22], k: 1.9 * phone, r: 1.5});
  return {lights, amb: mixc([0.2, 0.14, 0.11], [0.06, 0.09, 0.14], mood), fog: mixc([28, 15, 9], [9, 14, 24], mood), fogD: 0.03, cam};
};
const WALLC: RGB = [168, 142, 120], FLOORC: RGB = [112, 78, 52], CEILC: RGB = [200, 188, 176];
export const NOTE_TXT = ['IS A DOOR STILL\nA DOOR IF NOBODY\nOPENS IT?', 'DO MAPS\nDREAM?', 'WHO WAS I BEFORE\nI HAD OPINIONS?', 'WHAT IS THE\nOPPOSITE OF A\nDECISION?', 'CAN YOU MISS A\nPLACE YOU\nNEVER WENT?', 'IF I SAY NOTHING,\nWHO ANSWERS?', 'HOW LONG IS A\nSECOND TO\nA CLOCK?', "WHO KEEPS THE\nLIVES I DON'T\nUSE?", 'WHAT DOES\n4:12 WEIGH?', 'IS WAITING\nA KIND OF\nLEAVING?'];
const NCOL: RGB[] = [[250, 228, 140], [247, 200, 150], [240, 232, 214], [244, 176, 168], [196, 226, 204]];
export type NoteDef = {i: number; u: number; v: number; rot: number; col: RGB; txt: string | null; sz: number};
export const NOTES: NoteDef[] = (() => {
  const out: NoteDef[] = []; let k = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
    const i = r * 10 + c; const u = -2.45 + c * 0.545 + (rnd(i) - 0.5) * 0.16; const v = 0.95 + r * 0.33 + (rnd(i + 99) - 0.5) * 0.1;
    out.push({i, u, v, rot: (rnd(i + 7) - 0.5) * 16, col: NCOL[Math.floor(rnd(i + 3) * NCOL.length)], txt: null, sz: 0.27 + rnd(i + 5) * 0.03});
  }
  const picks = [24, 25, 14, 33, 41, 36, 27, 22, 30, 18]; picks.forEach((idx, n) => { out[idx].txt = NOTE_TXT[n]; out[idx].sz = 0.31; });
  return out;
})();
export const DOOR = {w: 1.16, h: 2.28, z: 7.55};
const doorPerim = (s: number): {u: number; v: number; r: number} => {
  const w = DOOR.w, h = DOOR.h, P = 2 * h + w, d = s * P;
  if (d < h) return {u: -w / 2, v: d, r: 90};
  if (d < h + w) return {u: -w / 2 + (d - h), v: h, r: 0};
  return {u: w / 2, v: h - (d - h - w), r: 90};
};
export function Note({cam, n, u, v, z, rot, scale = 1, shadow = true, blur = 0}: any) {
  const p = proj(cam, [u, v, z]); const s = n.sz * p.s * scale; if (p.dz < 0.3) return null;
  const fs = s * 0.115;
  return (
    <g transform={`translate(${p.x},${p.y}) rotate(${rot})`} style={blur ? {filter: `blur(${blur}px)`} : undefined}>
      {shadow && <rect x={-s / 2 + s * 0.03} y={-s / 2 + s * 0.045} width={s} height={s} fill="rgba(20,8,0,0.35)" />}
      <rect x={-s / 2} y={-s / 2} width={s} height={s} fill={css(n.col)} />
      <rect x={-s / 2} y={s / 2 - s * 0.12} width={s} height={s * 0.12} fill="rgba(90,60,20,0.14)" />
      {n.txt ? n.txt.split('\n').map((ln: string, k: number, a: string[]) => <text key={k} x={0} y={-s * 0.2 + k * fs * 1.12 + (3 - a.length) * fs * 0.5} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={fs} fill="#3a2a1a">{ln}</text>)
        : [0, 1, 2].map((k) => <rect key={k} x={-s * 0.32} y={-s * 0.22 + k * s * 0.17} width={s * (0.35 + rnd(n.i * 3 + k) * 0.3)} height={Math.max(1, s * 0.025)} fill="rgba(60,40,20,0.5)" />)}
    </g>
  );
}
// notes on wall, with optional flight toward the doorway. fl(i) -> progress 0..1 per note
export function NoteWall({cam, fl, blur = 0}: {cam: Cam; fl: (i: number) => number; blur?: number}) {
  const out: React.ReactNode[] = [];
  NOTES.forEach((n) => {
    const u = fl(n.i);
    const ds = doorPerim(rnd(n.i + 41)); const tgt = {u: ds.u, v: ds.v, rot: ds.r + (rnd(n.i) - 0.5) * 10};
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; const a = Math.sin(Math.PI * clamp(u));
    const x = lerp(n.u, tgt.u, e), y = lerp(n.v, tgt.v, e) + a * 0.55, z = AP.wallZ - 0.03 - a * 1.5 - (u >= 1 ? 0.04 : 0);
    out.push(<Note key={n.i} cam={cam} n={n} u={x} v={y} z={z} rot={lerp(n.rot, tgt.rot, e) + a * (rnd(n.i + 2) - 0.5) * 120} scale={lerp(1, 0.72, e)} blur={blur} />);
  });
  return <g>{out}</g>;
}
export function DoorGlow({cam, open, t}: {cam: Cam; open: number; t: number}) {
  const w = DOOR.w, h = DOOR.h, z = DOOR.z; const a = proj(cam, [-w / 2, 0, z]), b = proj(cam, [w / 2, h, z]);
  const fl = proj(cam, [0, 0, z]);
  return (
    <g opacity={open}>
      <defs>
        <linearGradient id="dgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bcd8ff" /><stop offset="0.6" stopColor="#8fb8ee" /><stop offset="1" stopColor="#d8ecff" /></linearGradient>
        <linearGradient id="dsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(150,200,255,0.55)" /><stop offset="1" stopColor="rgba(150,200,255,0)" /></linearGradient>
        <filter id="dbl"><feGaussianBlur stdDeviation="22" /></filter><filter id="dbl2"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      <g style={{mixBlendMode: 'screen'}}>
        <Quad cam={cam} p={[[-w / 2 - 0.1, 0.005, z], [w / 2 + 0.1, 0.005, z], [w * 1.7, 0.005, 3.8], [-w * 1.7, 0.005, 3.8]]} fill="url(#dsp)" filter="url(#dbl)" />
        <rect x={a.x - 70} y={b.y - 70} width={b.x - a.x + 140} height={a.y - b.y + 90} fill="rgba(150,200,255,0.5)" filter="url(#dbl)" />
      </g>
      <rect x={a.x} y={b.y} width={b.x - a.x} height={a.y - b.y} fill="url(#dgl)" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={a.x + (b.x - a.x) * (0.1 + i * 0.2)} y={b.y} width={(b.x - a.x) * 0.012} height={a.y - b.y} fill="rgba(255,255,255,0.35)" opacity={0.5 + 0.5 * Math.sin(t * 1.3 + i)} />)}
    </g>
  );
}
function Slats({cam}: {cam: Cam}) {
  const w = wallPt('L', AP.hw, 0); const out: React.ReactNode[] = [];
  out.push(<Quad key="w" cam={cam} p={[w(2.0, 0.95), w(4.6, 0.95), w(4.6, 2.5), w(2.0, 2.5)]} fill="rgb(255,226,170)" />);
  for (let i = 0; i < 12; i++) { const v = 0.97 + i * 0.13; out.push(<Quad key={i} cam={cam} p={[w(2.0, v), w(4.6, v), w(4.6, v + 0.075), w(2.0, v + 0.075)]} fill="rgba(60,36,20,0.9)" />); }
  out.push(<Quad key="fr" cam={cam} p={[w(1.93, 0.9), w(4.67, 0.9), w(4.67, 0.96), w(1.93, 0.96)]} fill="rgb(70,50,40)" />);
  return <g>{out}</g>;
}
// raking sun: slanted bars on the back wall, floor and desk. drift = slow upward creep
export function SunBars({cam, drift, a = 1}: {cam: Cam; drift: number; a?: number}) {
  const out: React.ReactNode[] = []; const wb = wallPt('B', AP.hw, AP.wallZ);
  for (let i = -1; i < 9; i++) {
    const v0 = 0.3 + i * 0.27 + drift; const sl = -0.1;
    out.push(<Quad key={'b' + i} cam={cam} p={[wb(-3.2, v0 + 3.2 * -sl * 0.0 + 0.2), wb(3.2, v0 + 6.4 * sl + 0.2), wb(3.2, v0 + 6.4 * sl + 0.2 + 0.13), wb(-3.2, v0 + 0.33)]} fill="rgba(255,190,90,0.34)" blend="screen" />);
  }
  for (let i = 0; i < 9; i++) { const z0 = 1.0 + i * 0.72 + drift * 1.2;
    out.push(<Quad key={'f' + i} cam={cam} p={[[-2.8, 0.012, z0], [3.3, 0.012, z0 + 1.7], [3.3, 0.012, z0 + 1.7 + 0.2], [-2.8, 0.012, z0 + 0.2]]} fill="rgba(255,176,80,0.28)" blend="screen" />); }
  return <g opacity={a} filter="url(#sunb)"><defs><filter id="sunb"><feGaussianBlur stdDeviation="3" /></filter></defs>{out}</g>;
}
export function Apartment({env, frame, actors = [], t, noteFlight, mood = 0, doorOpen = 0, extra, dustT, hideSun = false, steam = true}: any) {
  const cam = env.cam; const items = [...actors];
  const [d0, d1] = AP.deskZ;
  items.push({z: 5.0, node: (<g key="desk">
    <Box env={env} x0={-1.5} x1={1.5} y0={0} y1={0.74} z0={d0} z1={d1} base={[92, 62, 40]} top={[130, 92, 62]} />
    <Box env={env} x0={-1.55} x1={1.55} y0={0.74} y1={0.78} z0={d0 - 0.04} z1={d1 + 0.04} base={[120, 86, 58]} top={[158, 116, 80]} />
  </g>)});
  items.push({z: 6.3, node: <g key="chair"><Box env={env} x0={-0.3} x1={0.3} y0={0.45} y1={1.18} z0={6.3} z1={6.38} base={[40, 28, 24]} /><Box env={env} x0={-0.32} x1={0.32} y0={0.4} y1={0.46} z0={5.65} z1={6.3} base={[44, 30, 26]} /></g>});
  items.push({z: 4.7, node: <g key="phone"><Box env={env} x0={-0.7} x1={-0.54} y0={0.78} y1={0.795} z0={4.72} z1={4.98} base={[24, 24, 30]} top={[24, 24, 30]} /></g>});
  items.push({z: 5.0, node: <g key="mug"><Box env={env} x0={0.55} x1={0.65} y0={0.78} y1={0.88} z0={4.8} z1={4.9} base={[200, 190, 180]} /></g>});
  const decor = (<g>
    <Slats cam={cam} />
    <Quad cam={cam} p={[[-1.7, 0.003, 3.4], [1.7, 0.003, 3.4], [1.7, 0.003, 6.6], [-1.7, 0.003, 6.6]]} fill={shadeAt(env, [90, 42, 34], [0, 0, 5], [0, 1, 0], 1)} />
    {/* wall clock showing 4:12 */}
    <g transform={`translate(${proj(cam, [2.5, 2.35, AP.wallZ]).x},${proj(cam, [2.5, 2.35, AP.wallZ]).y})`}>
      <circle r={proj(cam, [2.5, 2.35, AP.wallZ]).s * 0.22} fill="#e8e0d0" stroke="#4a3a2a" strokeWidth={4} />
      <line x1={0} y1={0} x2={0} y2={-proj(cam, [2.5, 2.35, AP.wallZ]).s * 0.11} stroke="#2a2018" strokeWidth={4} strokeLinecap="round" transform="rotate(126)" />
      <line x1={0} y1={0} x2={0} y2={-proj(cam, [2.5, 2.35, AP.wallZ]).s * 0.17} stroke="#2a2018" strokeWidth={3} strokeLinecap="round" transform="rotate(72)" />
    </g>
    {extra}
    <NoteWall cam={cam} fl={noteFlight} />
    {!hideSun && <SunBars cam={cam} drift={dustT * 0.012} a={1 - mood * 0.9} />}
  </g>);
  return <Room env={env} cfg={{hw: AP.hw, h: AP.h, len: AP.len, wall: WALLC, floor: FLOORC, ceil: CEILC, nz: 16, floorExtra: 1.05}} items={items} decor={decor} />;
}
