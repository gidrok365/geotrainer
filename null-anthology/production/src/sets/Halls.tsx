import React from 'react';
import {Env, Cam, Light, V3, Quad, Box, Pool, Shaft, proj, wallPt, shadeAt, W, H} from '../engine/world';
import {Room} from './Room';
import {RGB, css, rnd, clamp, lerp} from '../lib/math';
import {Dust} from '../engine/fx';
// =============== GALLERY (scene 3 + coda) ===============
export const GL = {hw: 9, h: 7.2, len: 26};
export const galleryEnv = (cam: Cam, key: RGB = [0.5, 0.7, 1], k = 2.2, dim = 1): Env => ({
  lights: [
    {p: [0, 6.6, 6], c: [0.55, 0.78, 1], k: 0.5 * dim, r: 5, dir: [0, -1, 0], cone: [0.3, 0.8]},
    {p: [0, 6.6, 15], c: [0.55, 0.78, 1], k: 0.5 * dim, r: 5, dir: [0, -1, 0], cone: [0.3, 0.8]},
    {p: [0, 3.4, GL.len - 2.6], c: key.map((v) => v > 1 ? v / 255 : v) as RGB, k: k * 0.5 * dim, r: 6},
    {p: [0, 1.6, GL.len - 9], c: key.map((v) => v > 1 ? v / 255 : v) as RGB, k: k * 0.12 * dim, r: 5},
  ], amb: [0.06, 0.08, 0.13], fog: [8, 12, 20], fogD: 0.03, cam,
});
export type DioFn = (a: {frame: number; ts: number; par: number}) => React.ReactNode;
export const DIO_W = 2000, DIO_H = 940;
// a lit diorama window on the back wall (frontal), drawn with parallax from camera x
export function Diorama({env, art, frame, ts, glow = [120, 160, 220], id = 'd', x0 = -5.2, x1 = 5.2, y0 = 0.8, y1 = 5.5, z = GL.len}: {env: Env; art: DioFn; frame: number; ts: number; glow?: RGB; id?: string; x0?: number; x1?: number; y0?: number; y1?: number; z?: number}) {
  const cam = env.cam; if (cam.z > z - 0.4) return null; const a = proj(cam, [x0, y1, z]), b = proj(cam, [x1, y0, z]); const sc = (b.x - a.x) / DIO_W; const par = (cam.x - (x0 + x1) / 2) * 0.12;
  const fr = 0.16 * sc * DIO_W;
  return (<g>
    <rect x={a.x - fr * 0.4} y={a.y - fr * 0.4} width={b.x - a.x + fr * 0.8} height={b.y - a.y + fr * 0.8} fill="#0a0d14" stroke="#3a4254" strokeWidth={3} />
    <defs><clipPath id={'dc' + id}><rect x={0} y={0} width={DIO_W} height={DIO_H} /></clipPath></defs>
    <g transform={`translate(${a.x},${a.y}) scale(${sc})`}><g clipPath={`url(#dc${id})`}>{art({frame, ts, par})}</g>
      <rect width={DIO_W} height={DIO_H} fill="none" stroke={css(glow, 0.55)} strokeWidth={10} />
      <path d={`M 0 0 L ${DIO_W * 0.34} 0 L ${DIO_W * 0.12} ${DIO_H} L 0 ${DIO_H} Z`} fill="rgba(200,225,255,0.045)" /></g>
    <g style={{mixBlendMode: 'screen'}}><rect x={a.x - 40} y={a.y - 40} width={b.x - a.x + 80} height={b.y - a.y + 80} fill="none" stroke={css(glow, 0.22)} strokeWidth={46} style={{filter: 'blur(22px)'}} /></g>
  </g>);
}
function SideWindows({env, cols}: {env: Env; cols: RGB[]}) {
  const out: React.ReactNode[] = [];
  (['L', 'R'] as const).forEach((side, si) => {
    const w = wallPt(side, GL.hw, GL.len);
    [3.5, 8.5, 13.5, 18.5].forEach((z, i) => {
      const c = cols[(i + si * 2) % cols.length]; const hz = 1.9;
      out.push(<Quad key={side + i + 'f'} cam={env.cam} p={[w(z - hz - 0.2, 0.7), w(z + hz + 0.2, 0.7), w(z + hz + 0.2, 4.6), w(z - hz - 0.2, 4.6)]} fill="#0b0f18" />);
      out.push(<Quad key={side + i + 'g'} cam={env.cam} p={[w(z - hz, 0.9), w(z + hz, 0.9), w(z + hz, 4.4), w(z - hz, 4.4)]} fill={css(c, 0.9)} />);
      out.push(<Quad key={side + i + 'h'} cam={env.cam} p={[w(z - hz * 0.9, 0.9), w(z + hz * 0.9, 0.9), w(z + hz * 0.5, 3.0), w(z - hz * 0.5, 3.0)]} fill="rgba(255,255,255,0.08)" />);
      out.push(<Pool key={side + i + 'p'} cam={env.cam} c={[side === 'L' ? -GL.hw + 3 : GL.hw - 3, 0.01, z]} r={3.6} color={c} a={0.28} id={'sp' + side + i} />);
    });
  });
  return <g>{out}</g>;
}
export function Gallery({env, items = [], frame, ts, art, glow = [120, 160, 220], artId = 'g', sideCols = [[255, 190, 90], [255, 110, 160], [100, 220, 190], [140, 160, 255]], showSides = true, plinth = true, dust = true, over}: any) {
  const cam = env.cam;
  const decor = (<g>
    {showSides && <SideWindows env={env} cols={sideCols} />}
    {art && <Diorama env={env} art={art} frame={frame} ts={ts} glow={glow} id={artId} />}
    <Pool cam={cam} c={[0, 0.01, GL.len - 5]} r={6.5} color={glow} a={0.34} id={'gp' + artId} />
    <Pool cam={cam} c={[0, 0.01, GL.len - 11]} r={5} color={glow} a={0.16} id={'gq' + artId} />
    {[6, 15].map((z, i) => <Shaft key={i} cam={cam} lamp={[0, 6.6, z]} radius={2.8} color={[140, 190, 255]} a={0.1} id={'gs' + i} blur={10} />)}
  </g>);
  const its = [...items];
  if (plinth) its.push({z: GL.len - 3.0, node: <g key="pl">
    <Box env={env} x0={-3.3} x1={-2.4} y0={0} y1={0.95} z0={GL.len - 3.4} z1={GL.len - 2.9} base={[40, 46, 60]} top={[70, 78, 96]} />
    <Quad cam={cam} p={[[-3.18, 0.62, GL.len - 3.405], [-2.52, 0.62, GL.len - 3.405], [-2.52, 0.84, GL.len - 3.405], [-3.18, 0.84, GL.len - 3.405]]} fill="#b59a5c" />
    <Quad cam={cam} p={[[-3.18, 0.3, GL.len - 3.405], [-2.52, 0.3, GL.len - 3.405], [-2.52, 0.52, GL.len - 3.405], [-3.18, 0.52, GL.len - 3.405]]} fill="#6b2c34" /></g>});
  return <Room env={env} cfg={{hw: GL.hw, h: GL.h, len: GL.len, wall: [58, 66, 86], floor: [18, 24, 36], ceil: [30, 38, 54], beams: [4, 10, 16, 22]}} items={its} decor={decor} over={<g>{over}{dust ? <Dust cam={cam} t={ts} count={120} box={[-7, 7, 0.2, 6, 2, GL.len - 1]} seed={7} /> : null}</g>} />;
}
// =============== STAFF CORRIDOR (scene 4/5) ===============
export const CR = {hw: 2.3, h: 2.9, len: 34};
export const corridorEnv = (cam: Cam, k = 1): Env => ({
  lights: [
    ...[3, 9, 15, 21, 27].map((z, i) => ({p: [0, 2.7, z] as V3, c: [0.7, 0.85, 1] as RGB, k: 1.8 * k, r: 4.5, dir: [0, -1, 0] as V3, cone: [0.4, 0.85] as [number, number]})),
    {p: [0, 1.6, 33], c: [0.8, 0.85, 0.95], k: 0.5 * k, r: 4},
  ], amb: [0.09, 0.115, 0.17], fog: [9, 13, 22], fogD: 0.04, cam,
});
export type Box2 = {z: number; side: 'L' | 'R'; col: RGB; art?: DioFn; name?: string};
export function Corridor({env, frame, ts, boxes = [], items = [], doorGlow = 0, door = true, over}: any) {
  const cam = env.cam; const nodes: React.ReactNode[] = [];
  (boxes as Box2[]).forEach((b, i) => {
    const w = wallPt(b.side, CR.hw, CR.len); const hz = 0.55; const y0 = 0.9, y1 = 1.8; const n: V3 = b.side === 'L' ? [1, 0, 0] : [-1, 0, 0];
    nodes.push(<Quad key={'bf' + i} cam={cam} p={[w(b.z - hz - 0.08, y0 - 0.08), w(b.z + hz + 0.08, y0 - 0.08), w(b.z + hz + 0.08, y1 + 0.08), w(b.z - hz - 0.08, y1 + 0.08)]} fill="#0a0d14" />);
    nodes.push(<Quad key={'bg' + i} cam={cam} p={[w(b.z - hz, y0), w(b.z + hz, y0), w(b.z + hz, y1), w(b.z - hz, y1)]} fill={css(b.col, 0.92)} />);
    nodes.push(<Quad key={'bh' + i} cam={cam} p={[w(b.z - hz * 0.8, y0), w(b.z + hz * 0.8, y0), w(b.z + hz * 0.4, y0 + 0.5), w(b.z - hz * 0.4, y0 + 0.5)]} fill="rgba(0,0,0,0.28)" />);
    nodes.push(<Pool key={'bp' + i} cam={cam} c={[b.side === 'L' ? -CR.hw + 1.1 : CR.hw - 1.1, 0.01, b.z]} r={1.5} color={b.col} a={0.3} id={'cb' + i} />);
  });
  const dz = CR.len; const dc = proj(cam, [0, 1.1, dz]);
  const decor = (<g>
    {nodes}
    {door && <g><Quad cam={cam} p={[[-0.9, 0, dz - 0.02], [0.9, 0, dz - 0.02], [0.9, 2.3, dz - 0.02], [-0.9, 2.3, dz - 0.02]]} fill={shadeAt(env, [90, 94, 100], [0, 1, dz], [0, 0, -1], 1.3)} stroke="#222831" sw={3} />
      <Quad cam={cam} p={[[-0.7, 1.0, dz - 0.03], [0.7, 1.0, dz - 0.03], [0.7, 1.5, dz - 0.03], [-0.7, 1.5, dz - 0.03]]} fill="rgba(0,0,0,0)" />
      {doorGlow > 0 && <g style={{mixBlendMode: 'screen'}}><ellipse cx={dc.x} cy={dc.y} rx={dc.s * 1.8} ry={dc.s * 2.4} fill={`rgba(150,190,230,${0.18 * doorGlow})`} style={{filter: 'blur(26px)'}} /></g>}</g>}
  </g>);
  return <Room env={env} cfg={{hw: CR.hw, h: CR.h, len: CR.len, wall: [74, 84, 104], floor: [20, 26, 38], ceil: [34, 40, 56], beams: [6, 12, 18, 24, 30]}} items={items} decor={decor} over={<g>{over}<Dust cam={cam} t={ts} count={70} box={[-2, 2, 0.2, 2.7, 1, CR.len - 1]} seed={11} /></g>} />;
}
// =============== WORKSHOP (scene 6) ===============
export const WK = {hw: 13, h: 10, len: 38};
export const workshopEnv = (cam: Cam, lamp = 1, dim = 1, door = 0): Env => ({
  lights: [
    {p: [0, 4.6, 17], c: [1, 0.86, 0.62], k: 2.6 * lamp, r: 6.5, dir: [0, -1, 0], cone: [0.35, 0.8]},
    {p: [0, 3.2, 17], c: [1, 0.84, 0.6], k: 1.0 * lamp, r: 4.5},
    {p: [-8, 8, 24], c: [0.5, 0.65, 1], k: 0.35 * dim, r: 12},
    {p: [8, 8, 30], c: [0.5, 0.65, 1], k: 0.3 * dim, r: 12},
    {p: [0, 1.6, WK.len - 1.2], c: [0.6, 0.75, 1], k: 1.1 * door, r: 5},
  ], amb: [0.04, 0.05, 0.09], fog: [6, 8, 14], fogD: 0.028, cam,
});
// rows of tiny unfinished dioramas receding into the dark
export function Shelves({env, ts, near = 1, lit = 1}: {env: Env; ts: number; near?: number; lit?: number}) {
  const cam = env.cam; const out: React.ReactNode[] = [];
  (['L', 'R'] as const).forEach((side, si) => {
    const w = wallPt(side, WK.hw, WK.len); const n: V3 = side === 'L' ? [1, 0, 0] : [-1, 0, 0];
    for (let r = 0; r < 6; r++) {
      const y = 0.4 + r * 1.55; out.push(<Quad key={side + 'sh' + r} cam={cam} p={[w(0, y), w(WK.len, y), w(WK.len, y + 0.07), w(0, y + 0.07)]} fill={shadeAt(env, [60, 52, 44], w(20, y), n, 1)} />);
      for (let k = 0; k < 24; k++) {
        const z = 4 + k * 1.45 + rnd(k * 7 + r * 3 + si) * 0.5; const sw = 0.5 + rnd(k + r * 5 + si * 9) * 0.5; const hh = 0.5 + rnd(k * 3 + r) * 0.45; const c = shadeAt(env, [70, 66, 62], w(z, y + 0.3), n, 1.2); const lit = rnd(k * 11 + r * 2 + si) > 0.72;
        out.push(<Quad key={`${side}b${r}_${k}`} cam={cam} p={[w(z, y + 0.07), w(z + sw, y + 0.07), w(z + sw, y + 0.07 + hh), w(z, y + 0.07 + hh)]} fill={c} />);
        out.push(<Quad key={`${side}i${r}_${k}`} cam={cam} p={[w(z + 0.07, y + 0.14), w(z + sw - 0.07, y + 0.14), w(z + sw - 0.07, y + hh), w(z + 0.07, y + hh)]} fill={lit ? css([255, 200, 130], 0.28 + 0.1 * Math.sin(ts * 0.7 + k + r)) : 'rgba(8,10,16,0.9)'} />);
      }
    }
  });
  return <g>{out}</g>;
}
export function Workshop({env, ts, items = [], over, benchLit = true, shelfLit = 1, doorLit = 0, dioArt, frame = 0}: any) {
  const cam = env.cam;
  const decor = (<g>
    <Shelves env={env} ts={ts} lit={shelfLit} />
    <Quad cam={cam} p={[[-1.1, 0, WK.len - 0.02], [1.1, 0, WK.len - 0.02], [1.1, 2.7, WK.len - 0.02], [-1.1, 2.7, WK.len - 0.02]]} fill={doorLit > 0 ? 'rgb(150,185,230)' : '#10151f'} />
    {doorLit > 0 && <Pool cam={cam} c={[0, 0.01, WK.len - 3]} r={4} color={[150, 190, 240]} a={0.3 * doorLit} id="wkd" />}
    {dioArt && <Diorama env={env} art={dioArt} frame={frame} ts={ts} glow={[255, 190, 110]} id="apt" x0={-1.5} x1={1.5} y0={1.05} y1={2.5} z={16.45} />}
    <Pool cam={cam} c={[0, 0.01, 17]} r={5.2} color={[255, 205, 140]} a={benchLit ? 0.4 : 0.05} id="wkp" />
    <Shaft cam={cam} lamp={[0, 4.6, 17]} radius={3.2} floorY={1.0} color={[255, 210, 150]} a={benchLit ? 0.22 : 0.02} id="wks" blur={9} />
  </g>);
  return <Room env={env} cfg={{hw: WK.hw, h: WK.h, len: WK.len, wall: [58, 52, 50], floor: [24, 22, 26], ceil: [26, 28, 40], nz: 26}} items={items} decor={decor} over={<g>{over}<Dust cam={cam} t={ts} count={150} box={[-8, 8, 0.2, 8, 3, WK.len - 2]} seed={5} shafts={[{x: 0, z: 17, top: 4.6, r: 3}]} /></g>} />;
}
