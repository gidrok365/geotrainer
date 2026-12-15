import React from 'react';
import {Env, Cam, Light, V3, Slab, Box, Quad, Shaft, Pool, proj, pstr, wallPt, shadeAt, fogTint, W, H} from '../engine/world';
import {RGB, css, rnd, clamp} from '../lib/math';
export const LB = {hw: 8, h: 8, len: 28, zc: 12.2, zb: 28};
export const lobbyLights = (flick = 0): Light[] => {
  const L: Light[] = [];
  [4, 10, 16, 22].forEach((z, i) => L.push({p: [0, 6.6, z], c: [0.55, 0.82, 1.0], k: 2.1 - flick * (i % 2 ? 0.4 : 0.1), r: 6.5, dir: [0, -1, 0], cone: [0.35, 0.82]}));
  L.push({p: [4.6, 2.3, 11.6], c: [0.35, 0.9, 0.8], k: 1.6, r: 3.2});          // coat-check lamp: teal, never amber
  L.push({p: [-1.6, 5.2, 25.4], c: [0.7, 0.85, 1.0], k: 1.8, r: 5, dir: [0, -1, 0], cone: [0.4, 0.8]});    // bench spot
  L.push({p: [0, 4.6, 26.6], c: [0.8, 0.9, 1.0], k: 1.2, r: 4.5});              // plaque wash
  return L;
};
export const lobbyEnv = (cam: Cam, flick = 0): Env => ({lights: lobbyLights(flick), amb: [0.07, 0.1, 0.15], fog: [9, 14, 24], fogD: 0.034, cam});
const WALL: RGB = [86, 100, 126], FLOOR: RGB = [22, 30, 44], CEIL: RGB = [44, 54, 74], DARK: RGB = [30, 36, 48];
function Frames({env, side}: {env: Env; side: 'L' | 'R'}) {
  const cam = env.cam; const w = wallPt(side, LB.hw, LB.zb); const out: React.ReactNode[] = []; const nrm: V3 = side === 'L' ? [1, 0, 0] : [-1, 0, 0];
  for (let i = 0; i < 8; i++) {
    const z = 3 + i * 3.1; const y0 = 0.9, y1 = 4.7, hz = 1.0; const idx = i + (side === 'L' ? 0 : 20);
    const c: V3 = w(z, 2.8);
    out.push(<Quad key={'o' + idx} cam={cam} p={[w(z - hz - 0.14, y0 - 0.14), w(z + hz + 0.14, y0 - 0.14), w(z + hz + 0.14, y1 + 0.14), w(z - hz - 0.14, y1 + 0.14)]} fill={shadeAt(env, [70, 76, 90], c, nrm, 1.1)} />);
    out.push(<Quad key={'i' + idx} cam={cam} p={[w(z - hz, y0), w(z + hz, y0), w(z + hz, y1), w(z - hz, y1)]} fill={shadeAt(env, [10, 16, 26], c, nrm, 1)} />);
    // glass sheen
    out.push(<Quad key={'s' + idx} cam={cam} p={[w(z - hz * 0.9, y0 + 0.2), w(z - hz * 0.2, y0 + 0.2), w(z + hz * 0.4, y1 - 0.2), w(z - hz * 0.3, y1 - 0.2)]} fill="rgba(160,200,235,0.07)" />);
    if (idx % 5 === 2 || idx % 7 === 3) { // a faint figure inside certain frames: the lives that were never hung
      const zz = z + (rnd(idx) - 0.5) * 0.5; const hh = 2.9 + rnd(idx + 3) * 0.3;
      const pts: [number, number][] = [[zz - 0.28, y0 + 0.2], [zz + 0.28, y0 + 0.2], [zz + 0.18, y0 + 0.2 + hh * 0.62], [zz + 0.12, y0 + 0.2 + hh * 0.74], [zz + 0.1, y0 + 0.2 + hh * 0.84], [zz, y0 + 0.2 + hh], [zz - 0.1, y0 + 0.2 + hh * 0.84], [zz - 0.12, y0 + 0.2 + hh * 0.74], [zz - 0.18, y0 + 0.2 + hh * 0.62]];
      out.push(<Quad key={'g' + idx} cam={cam} p={pts.map(([u, v]) => w(u, v))} fill="rgba(150,190,230,0.10)" />);
    }
  }
  return <g>{out}</g>;
}
export function CoatRack({env}: {env: Env}) {
  const cam = env.cam; const z = 15.6; const out: React.ReactNode[] = [];
  out.push(<Quad key="bp" cam={cam} p={[[2.4, 0, z], [7.8, 0, z], [7.8, 5.2, z], [2.4, 5.2, z]]} fill={shadeAt(env, [26, 32, 44], [5, 2.5, z], [0, 0, -1], 1)} />);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    const cx = 2.95 + c * 0.58, top = 4.4 - r * 1.35; const k = 0.16;
    const p: V3[] = [[cx - 0.17, top, z - 0.1], [cx + 0.17, top, z - 0.1], [cx + 0.26, top - 1.05, z - 0.1], [cx - 0.26, top - 1.05, z - 0.1]];
    out.push(<Quad key={r + '_' + c} cam={cam} p={p} fill={shadeAt(env, [46, 52, 66], [cx, top - 0.5, z], [0, 0, -1], 0.9)} />);
    out.push(<Quad key={'h' + r + '_' + c} cam={cam} p={[[cx - 0.015, top + 0.14, z - 0.1], [cx + 0.015, top + 0.14, z - 0.1], [cx + 0.015, top, z - 0.1], [cx - 0.015, top, z - 0.1]]} fill="rgba(120,130,150,0.5)" />);
  }
  out.push(<Quad key="rod1" cam={cam} p={[[2.4, 4.58, z - 0.1], [7.8, 4.58, z - 0.1], [7.8, 4.55, z - 0.1], [2.4, 4.55, z - 0.1]]} fill="rgba(110,120,140,0.5)" />);
  return <g>{out}</g>;
}
export function GalleryDoor({env}: {env: Env}) {
  const cam = env.cam; const z = LB.zb - 0.02; const out: React.ReactNode[] = [];
  out.push(<Quad key="g" cam={cam} p={[[-6.6, 0, z], [-4.9, 0, z], [-4.9, 3.4, z], [-6.6, 3.4, z]]} fill="rgb(196,226,255)" />);
  out.push(<Quad key="gl" cam={cam} p={[[-6.9, 0, z], [-4.6, 0, z], [-4.6, 3.7, z], [-6.9, 3.7, z]]} fill="rgba(160,210,255,0.35)" filter="url(#dglow)" blend="screen" />);
  out.push(<Quad key="sp" cam={cam} p={[[-6.6, 0.01, z], [-4.9, 0.01, z], [-3.6, 0.01, z - 5], [-7.9, 0.01, z - 5]]} fill="rgba(160,210,255,0.22)" filter="url(#dglow)" blend="screen" />);
  return <g><defs><filter id="dglow"><feGaussianBlur stdDeviation="14" /></filter></defs>{out}</g>;
}
export function Clock({env, t = 4 * 60 + 12}: {env: Env; t?: number}) {
  const cam = env.cam; const c = proj(cam, [0, 6.4, LB.zb]); const r = 1.0 * c.s; const hm = (t % 60) / 60 * 360, hh = ((t / 60) % 12) / 12 * 360;
  return (<g transform={`translate(${c.x},${c.y})`}>
    <circle r={r * 1.18} fill="rgba(160,210,255,0.08)" style={{filter: 'blur(14px)'}} />
    <circle r={r} fill="#0b121c" stroke="#9fb4cf" strokeWidth={Math.max(2, r * 0.05)} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * (i % 3 === 0 ? 0.7 : 0.78)} stroke="#cfe0f2" strokeWidth={Math.max(1, r * 0.03)} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.52} stroke="#ECEFF4" strokeWidth={Math.max(2, r * 0.07)} strokeLinecap="round" transform={`rotate(${hh})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#ECEFF4" strokeWidth={Math.max(1.5, r * 0.045)} strokeLinecap="round" transform={`rotate(${hm})`} />
    <circle r={r * 0.05} fill="#ECEFF4" />
  </g>);
}
export function Plaque({env, lift = 0}: {env: Env; lift?: number}) {
  const cam = env.cam; const a = proj(cam, [-1.9, 2.3, LB.zb]), b = proj(cam, [1.9, 4.5, LB.zb]); const w = b.x - a.x, h = a.y - b.y; const s = w / 760;
  const lines = ['TOUCH NOTHING YOU ARE NOT PREPARED TO LIVE.', 'ONE EXCHANGE PER VISIT.', 'LIVES ARE ACQUIRED WHEN NO LONGER IN USE.', 'THE MUSEUM CLOSES WHEN THE VISITOR DECIDES.'];
  const L = clamp(lift);
  return (<g transform={`translate(${a.x},${b.y}) scale(${s})`}>
    <rect x={-10} y={-10} width={780} height={h / s + 20} fill="#1a1f2a" opacity={0.9} /><rect width={760} height={h / s} fill="#6f6850" stroke="#a79e7c" strokeWidth={4} />
    <rect x={14} y={14} width={732} height={h / s - 28} fill="none" stroke="#3d3a2b" strokeWidth={2} />
    <text x={380} y={74} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} letterSpacing={9} fill="#2b281d">RULES OF THE MUSEUM</text>
    {lines.map((t, i) => (<text key={i} x={46} y={150 + i * 86} fontFamily="Inter" fontWeight={700} fontSize={20.5} letterSpacing={1.1} fill="#25221a">{i + 1}. {t}</text>))}
    <g opacity={L}><line x1={283} y1={232} x2={372} y2={228} stroke="#BF616A" strokeWidth={5} strokeLinecap="round" />
      <text x={282} y={208} fontFamily="Caveat" fontWeight={600} fontSize={52} fill="#BF616A" transform="rotate(-5 282 208)">LIFETIME</text></g>
  </g>);
}
export function Lobby({env, frame, actors = [], t = 0, lift = 0, dust = true, extraItems = []}: {env: Env; frame: number; actors?: {z: number; node: React.ReactNode}[]; t?: number; lift?: number; dust?: boolean; extraItems?: {z: number; node: React.ReactNode}[]}) {
  const cam = env.cam; const hw = LB.hw, h = LB.h;
  const items: {z: number; node: React.ReactNode}[] = [...actors, ...extraItems];
  items.push({z: 12.8, node: (<g key="counter"><Box env={env} x0={3.0} x1={6.9} y0={0} y1={1.16} z0={12.2} z1={13.4} base={[58, 52, 46]} top={[90, 100, 112]} />
    <Quad cam={cam} p={[[3.0, 1.16, 12.2], [6.9, 1.16, 12.2], [6.9, 1.2, 12.2], [3.0, 1.2, 12.2]]} fill="rgba(140,200,190,0.5)" />
    <g transform={`translate(${proj(cam, [4.7, 1.2, 12.6]).x},${proj(cam, [4.7, 1.2, 12.6]).y})`}><circle r={proj(cam, [4.7, 1.2, 12.6]).s * 0.5} fill="rgba(90,230,200,0.16)" style={{filter: 'blur(12px)'}} /></g></g>)});
  items.push({z: 24.6, node: <Box key="bench" env={env} x0={-3.6} x1={-0.2} y0={0} y1={0.46} z0={24.1} z1={25.1} base={[38, 42, 54]} top={[66, 72, 88]} />});
  [[-5.6, 7], [5.6, 7], [-5.6, 19], [5.6, 19]].forEach(([x, z], i) => items.push({z: z, node: <Box key={'p' + i} env={env} x0={x - 0.45} x1={x + 0.45} y0={0} y1={h} z0={z - 0.45} z1={z + 0.45} base={[52, 62, 82]} />}));
  const shafts = [4, 10, 16, 22].map((z) => ({x: 0, z, top: 6.6, r: 3.4}));
  const decor = (<g>
    <Frames env={env} side="L" /><Frames env={env} side="R" /><GalleryDoor env={env} /><Clock env={env} /><Plaque env={env} lift={lift} /><CoatRack env={env} />
    {[4, 10, 16, 22].map((z, i) => <Pool key={'pl' + z} cam={cam} c={[0, 0.01, z + 1.2]} r={3.3} color={[150, 215, 255]} a={0.38} id={'pool' + i} />)}
    {[4, 10, 16, 22].map((z, i) => <Shaft key={'sh' + z} cam={cam} lamp={[0, 6.4, z]} radius={3.2} color={[150, 215, 255]} a={0.2} id={'sf' + i} blur={10} />)}
  </g>);
  return <Room env={env} cfg={{hw, h, len: LB.len, wall: WALL, floor: FLOOR, ceil: CEIL, beams: [3, 7, 11, 15, 19, 23, 27]}} items={items} decor={decor} over={dust ? <Dust cam={cam} t={t} count={170} box={[-5, 5, 0.2, 6.5, 2, 26]} seed={3} shafts={shafts} /> : null} />;
}
import {Dust} from '../engine/fx';
import {Room} from './Room';
