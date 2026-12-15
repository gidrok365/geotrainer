// NULL MICRO STORIES #1 — "THE MASK" (1080x1920, 24 fps, 27.5 s, seamless loop: last frame == first frame)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Null, NULL_BASE} from '../characters/Null';
import {Fonts} from '../Fonts';
import {clamp, lerp, sstep, rnd, ease, FPS} from '../lib/math';
export const MASK_DUR = 660; // 27.5 s
const W = 1080, H = 1920, NS = 2.2, NX = 540, NY = 1560, HEADY = -362;
type RGB = [number, number, number];
const rgb = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const dark = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
const sm = (t: number, a: number, b: number) => sstep(a, b, t);
// ---------------- masks ----------------
type M = {c: RGB; lid: number; tilt: number; er: number; k: number; mw: number; mo: number; bl: number; tear: number};
const MK: M[] = [
  {c: [246, 211, 192], lid: 0.12, tilt: 0, er: 1, k: 0.95, mw: 24, mo: 0.25, bl: 0.9, tear: 0},     // 0 joy
  {c: [255, 213, 138], lid: 0.55, tilt: -8, er: 1, k: 1.1, mw: 30, mo: 0.9, bl: 1, tear: 0},       // 1 laugh
  {c: [159, 184, 196], lid: 0.35, tilt: 0, er: 1, k: 0, mw: 20, mo: 0, bl: 0, tear: 0},            // 2 stoic
  {c: [194, 53, 74], lid: 0.5, tilt: 22, er: 1, k: -0.5, mw: 22, mo: 0.2, bl: 0, tear: 0},         // 3 anger
  {c: [185, 166, 214], lid: 0.42, tilt: -24, er: 1, k: -1, mw: 20, mo: 0, bl: 0.2, tear: 1},       // 4 sorrow
  {c: [243, 243, 245], lid: 0.2, tilt: 0, er: 1, k: 0.6, mw: 18, mo: 0, bl: 0.25, tear: 0},        // 5 porcelain
  {c: [159, 211, 160], lid: 0.4, tilt: 10, er: 1, k: 0.35, mw: 20, mo: 0, bl: 0, tear: 0},         // 6 smirk
  {c: [255, 191, 105], lid: 0, tilt: 0, er: 1.5, k: 0, mw: 11, mo: 1, bl: 0, tear: 0},             // 7 surprise
  {c: [232, 107, 176], lid: 0.2, tilt: 0, er: 1, k: 0.8, mw: 26, mo: 0.15, bl: 0.6, tear: 0},      // 8 rose
  {c: [205, 205, 214], lid: 0.55, tilt: -6, er: 1, k: 0.25, mw: 18, mo: 0, bl: 0, tear: 0},        // 9 tired (last)
];
const mixM = (a: M, b: M, t: number): M => ({c: mix(a.c, b.c, t), lid: lerp(a.lid, b.lid, t), tilt: lerp(a.tilt, b.tilt, t), er: lerp(a.er, b.er, t), k: lerp(a.k, b.k, t), mw: lerp(a.mw, b.mw, t), mo: lerp(a.mo, b.mo, t), bl: lerp(a.bl, b.bl, t), tear: lerp(a.tear, b.tear, t)});
const SWAPS: [number, number][] = [[3.3, 1], [4.5, 2], [5.6, 3], [6.6, 4], [7.25, 5], [7.6, 6], [7.95, 7], [8.3, 8], [8.6, 0], [8.9, 1], [9.2, 3], [9.45, 5], [9.7, 2], [9.95, 8], [10.2, 4], [10.45, 7], [10.7, 6], [10.95, 1], [11.2, 3], [11.45, 0], [11.75, 9]];
function wornMask(t: number): M {
  let cur = MK[0]; let idx = 0;
  for (const [ts, i] of SWAPS) { const md = ts < 7 ? 0.3 : 0.17; if (t >= ts + md) { cur = MK[i]; idx = i; } else if (t >= ts) { return mixM(MK[idx], MK[i], sm(t, ts, ts + md)); } else break; }
  return cur;
}
const Mask: React.FC<{m: M; uid: string; t: number}> = ({m, uid, t}) => {
  const sk = rgb(m.c), rim = rgb(dark(m.c, 0.55)); const blink = (t % 3.4) > 3.28 ? 0.12 : 1;
  const eye = (sx: number) => (<g transform={`translate(${sx * 17},-8)`}>
    <clipPath id={`${uid}e${sx}`}><ellipse rx={8.5 * m.er} ry={9 * m.er * blink} /></clipPath>
    <ellipse rx={8.5 * m.er} ry={9 * m.er * blink} fill="#fbfbfd" /><circle cx={sx * -0.6} cy={1} r={4.2 * m.er} fill="#15111c" />
    <g clipPath={`url(#${uid}e${sx})`}><g transform={`rotate(${sx * m.tilt})`}><rect x={-16} y={-24 + 0} width={32} height={24 * (m.lid * 2)} fill={sk} transform={`translate(0,${-6 * (1 - m.lid * 2) * 0})`} /></g></g>
    <path d={`M -9 ${-10 * m.er} Q 0 ${-13 * m.er - m.tilt * sx * 0.25} 9 ${-10 * m.er}`} fill="none" stroke={rim} strokeWidth={2.2} opacity={0.7} transform={`rotate(${sx * m.tilt * 0.5})`} /></g>);
  const w = m.mw, cy = m.k * w * 0.7, open = m.mo * (6 + w * 0.35);
  const mouth = open > 1 ? `M ${-w} 0 Q 0 ${cy} ${w} 0 Q 0 ${cy + open * 2} ${-w} 0 Z` : `M ${-w} 0 Q 0 ${cy} ${w} 0`;
  return (<g>
    <ellipse rx={46} ry={54} fill={sk} stroke={rim} strokeWidth={3.2} />
    <ellipse cx={-4} cy={-14} rx={26} ry={30} fill="rgba(255,255,255,0.12)" />
    <circle cx={-27} cy={12} r={9} fill="#ff5c9a" opacity={m.bl * 0.4} /><circle cx={27} cy={12} r={9} fill="#ff5c9a" opacity={m.bl * 0.4} />
    {eye(-1)}{eye(1)}
    <g transform="translate(0,26)"><path d={mouth} fill={open > 1 ? '#3b0f26' : 'none'} stroke="#3b0f26" strokeWidth={3.4} strokeLinecap="round" /></g>
    {m.tear > 0.02 && <ellipse cx={20} cy={14 + (t * 14) % 22} rx={2.6} ry={4} fill="#8fd0ff" opacity={m.tear * 0.8} />}
  </g>);
};
// ---------------- palette / environments ----------------
type Env = {top: RGB; bot: RGB; body: RGB; skin: RGB[]; tint: RGB; glow: RGB; kind: number};
const ENVS: Env[] = [
  {top: [226, 84, 160], bot: [92, 22, 72], body: [62, 17, 58], skin: [[246, 211, 192], [233, 185, 160], [199, 150, 120]], tint: [1, 1, 1], glow: [255, 190, 225], kind: 0},
  {top: [140, 28, 62], bot: [48, 8, 26], body: [38, 8, 24], skin: [[240, 200, 180], [214, 164, 138], [170, 120, 96]], tint: [2.2, 0.7, 0.9], glow: [255, 120, 140], kind: 1},
  {top: [74, 80, 94], bot: [26, 28, 36], body: [30, 32, 42], skin: [[226, 205, 195], [200, 170, 150], [150, 118, 100]], tint: [0.7, 1.15, 1.6], glow: [255, 130, 190], kind: 2},
  {top: [255, 80, 170], bot: [70, 14, 62], body: [48, 10, 56], skin: [[255, 215, 200], [240, 180, 160], [190, 130, 120]], tint: [1.8, 1.5, 0.7], glow: [255, 220, 120], kind: 3},
  {top: [242, 182, 201], bot: [128, 66, 100], body: [88, 40, 76], skin: [[250, 222, 205], [232, 190, 165], [190, 148, 124]], tint: [1.1, 1.7, 1.1], glow: [255, 255, 255], kind: 4},
  {top: [48, 52, 64], bot: [16, 18, 24], body: [24, 24, 34], skin: [[226, 200, 190], [196, 160, 144], [140, 108, 96]], tint: [1.4, 0.9, 1.9], glow: [255, 70, 150], kind: 5},
];
const ENV_SEQ: [number, number][] = [[0, 0], [5.45, 1], [7.0, 2], [7.9, 3], [8.8, 4], [9.7, 5], [10.45, 1], [11.15, 3], [11.7, 0]];
function envAt(t: number): {a: number; b: number; k: number} {
  let a = 0, b = 0, k = 0;
  for (let i = 0; i < ENV_SEQ.length; i++) { const [ts, e] = ENV_SEQ[i]; if (t >= ts) { a = b = e; k = 0; if (i > 0 && t < ts + 0.4) { a = ENV_SEQ[i - 1][1]; k = sm(t, ts, ts + 0.4); } } }
  return {a, b, k};
}
const mixEnv = (a: Env, b: Env, k: number): Env => ({top: mix(a.top, b.top, k), bot: mix(a.bot, b.bot, k), body: mix(a.body, b.body, k), skin: a.skin.map((s, i) => mix(s, b.skin[i], k)), tint: mix(a.tint, b.tint, k), glow: mix(a.glow, b.glow, k), kind: k < 0.5 ? a.kind : b.kind});
const Decor: React.FC<{env: Env; t: number}> = ({env, t}) => {
  const g = rgb(env.glow, 0.5), n: React.ReactNode[] = [];
  if (env.kind === 1) for (let i = 0; i < 9; i++) n.push(<path key={i} d={`M ${i * 135 - 20} 0 Q ${i * 135 + 40} 500 ${i * 135 - 10} 1000 L ${i * 135 + 70} 1000 Q ${i * 135 + 110} 500 ${i * 135 + 60} 0 Z`} fill="rgba(0,0,0,0.25)" />);
  if (env.kind === 2) for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) n.push(<rect key={i * 9 + j} x={60 + i * 210} y={120 + j * 120} width={150} height={80} fill={rnd(i * 7 + j) > 0.55 ? 'rgba(255,170,210,0.35)' : 'rgba(255,255,255,0.06)'} />);
  if (env.kind === 3) for (let i = 0; i < 12; i++) n.push(<polygon key={i} points={`540,-80 ${i * 100 - 60},1100 ${i * 100 + 20},1100`} fill="rgba(255,230,140,0.10)" />);
  if (env.kind === 4) for (let i = 0; i < 4; i++) n.push(<g key={i}><rect x={60 + i * 250} y={160 + (i % 2) * 120} width={200} height={260} fill="rgba(255,255,255,0.35)" stroke="rgba(120,50,90,0.6)" strokeWidth={8} /><circle cx={160 + i * 250} cy={290 + (i % 2) * 120} r={46} fill="rgba(200,90,140,0.5)" /></g>);
  if (env.kind === 5) for (let i = 0; i < 7; i++) n.push(<rect key={i} x={20 + i * 160} y={300 - (i % 3) * 120} width={110} height={700 + (i % 3) * 120} fill="rgba(0,0,0,0.35)" />);
  if (env.kind === 5) n.push(<circle key="neon" cx={800} cy={250} r={90} fill="none" stroke="#ff4f9a" strokeWidth={10} opacity={0.8} />);
  if (env.kind === 0) for (let i = 0; i < 3; i++) n.push(<polygon key={i} points={`${200 + i * 340},-60 ${60 + i * 330 - 90},1000 ${60 + i * 330 + 160},1000`} fill={g} opacity={0.12 + 0.05 * Math.sin(t * 1.3 + i)} />);
  return <g>{n}</g>;
};
const Backdrop: React.FC<{env: Env; t: number}> = ({env, t}) => (<g>
  <rect width={W} height={1480} fill={`url(#bg)`} />
  <g style={{}}><Decor env={env} t={t} /></g>
  <rect y={1380} width={W} height={540} fill={rgb(dark(env.bot, 0.55))} />
  <rect y={1470} width={W} height={450} fill={rgb(dark(env.bot, 0.38))} />
  <ellipse cx={540} cy={1570} rx={330} ry={52} fill={rgb(env.glow, 0.18)} />
</g>);
// ---------------- crowd ----------------
type Person = {x: number; y: number; s: number; ph: number; skin: number; hair: number; row: number; i: number};
const PEOPLE: Person[] = (() => { const o: Person[] = []; const rows = [{y: 905, s: 0.55, n: 11, x0: -10, dx: 112}, {y: 1045, s: 0.8, n: 8, x0: 25, dx: 148}, {y: 1230, s: 1.05, n: 6, x0: 65, dx: 190}];
  rows.forEach((r, ri) => { for (let i = 0; i < r.n; i++) { const id = ri * 20 + i; o.push({x: r.x0 + i * r.dx + (rnd(id) - 0.5) * 26, y: r.y + (rnd(id + 3) - 0.5) * 14, s: r.s * (0.94 + rnd(id + 5) * 0.12), ph: rnd(id + 9) * 6.28, skin: Math.floor(rnd(id + 11) * 3), hair: Math.floor(rnd(id + 17) * 4), row: ri, i: id}); } }); return o; })();
const Crowd: React.FC<{t: number; env: Env; smile: number; tense: number; rise: number; angry: number}> = ({t, env, smile, tense, rise, angry}) => (<g>
  {PEOPLE.map((p) => {
    const rv = clamp(rise - (2 - p.row) * 0.18 - rnd(p.i) * 0.1, 0, 1); const off = (1 - sm(rv, 0, 1)) * 520;
    const clap = Math.sin(t * Math.PI * 2 * 3.1 + p.ph * 0.0) * 0.5 + 0.5; // synchronous
    const turn = lerp(7 * Math.sin(t * 3.9), 11 * Math.tanh(3 * Math.sin(t * 2.2)), tense);
    const sk = env.skin[p.skin]; const smileK = clamp(smile * (1 + tense * 0.42), -0.6, 1.5); const sy = 0.9 + 0.1 * Math.sin(t * 5 + p.ph * (1 - tense));
    const hr = ['#2a1730', '#5a2a1c', '#1b1b25', '#7a4a2a'][p.hair]; const mouthW = 16 + tense * 8;
    const bob = (p.row === 2 ? 5 : 3) * Math.sin(t * Math.PI * 2 * 3.1 + 1.0) * (1 - tense * 0.8) * (smile > 0.2 ? 1 : 0.2);
    return (<g key={p.i} transform={`translate(${p.x},${p.y + off + bob}) scale(${p.s})`}>
      <rect x={-50} y={34} width={100} height={150} rx={42} fill={rgb(dark(env.body, 0.8 + 0.4 * rnd(p.i + 2)))} />
      <g transform={`rotate(${turn})`}>
        <circle r={40} fill={rgb(sk)} /><path d={`M -40 -4 A 40 40 0 0 1 40 -4 Q 0 -${14 + p.hair * 3} -40 -4 Z`} fill={hr} />
        {[-1, 1].map((sx) => (<g key={sx} transform={`translate(${sx * 15},-2)`}><ellipse rx={7.2} ry={8.4 * clamp(1 - (smile > 1.1 ? 0.0 : 0))} fill="#fff" /><circle cx={-sx * 0.5 * tense + 0.8 * Math.sin(t * 0.8 + p.ph) * (1 - tense)} cy={1} r={lerp(3.6, 2.2, tense)} fill="#17121d" /></g>))}
        {angry > 0.05 && [-1, 1].map((sx) => <line key={sx} x1={sx * 24} y1={-17 + 0} x2={sx * 6} y2={-9 + 0} stroke={hr} strokeWidth={3.5} opacity={angry} />)}
        <path d={`M ${-mouthW} 17 Q 0 ${17 + smileK * 20} ${mouthW} 17`} fill="none" stroke="#6b1d3a" strokeWidth={3.6} strokeLinecap="round" />
        <circle cx={-26} cy={14} r={6} fill="#ff5c9a" opacity={0.28 * clamp(smileK)} /><circle cx={26} cy={14} r={6} fill="#ff5c9a" opacity={0.28 * clamp(smileK)} />
      </g>
      {smile > 0.15 && <g><ellipse cx={-34 + 24 * (1 - clap)} cy={72 - 8 * clap} rx={12} ry={15} fill={rgb(sk)} transform={`rotate(${-18},0,0)`} /><ellipse cx={34 - 24 * (1 - clap)} cy={72 - 8 * clap} rx={12} ry={15} fill={rgb(sk)} /></g>}
    </g>);
  })}
</g>);
// ---------------- particles ----------------
const Confetti: React.FC<{t: number; dens: number; ash?: number}> = ({t, dens, ash = 0}) => (<g>
  {Array.from({length: 64}, (_, i) => { const cyc = 3.6 + rnd(i) * 2.2; const ph = (t / cyc + rnd(i + 9)) % 1; const y = -60 + ph * 2050; const x = rnd(i + 3) * 1080 + Math.sin(t * 1.4 + i) * 26; const vis = sm(dens - rnd(i + 21), 0, 0.12);
    const col = ash > 0.5 ? '#c8ccd8' : ['#ffd6ea', '#ff7fb5', '#ffffff', '#ffd27f'][i % 4];
    return vis > 0.01 ? <rect key={i} x={-7} y={-4} width={14 + rnd(i) * 6} height={8} fill={col} opacity={vis * (ash > 0.5 ? 0.45 : 0.9)} transform={`translate(${x},${y}) rotate(${t * (80 + 140 * rnd(i + 4)) + i * 40}) scale(1,${0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i))})`} /> : null; })}
</g>);
const Hearts: React.FC<{t: number; k: number}> = ({t, k}) => (<g>
  {Array.from({length: 9}, (_, i) => { const ph = (t / (4 + rnd(i) * 2) + rnd(i + 7)) % 1; const x = 100 + rnd(i + 1) * 880 + Math.sin(t + i) * 20; const y = 1250 - ph * 1100; const vis = sm(k - rnd(i + 5) * 0.8, 0, 0.2) * Math.sin(ph * Math.PI);
    return <path key={i} d="M 0 8 C -14 -4 -12 -16 0 -9 C 12 -16 14 -4 0 8 Z" fill="#ff8fc0" opacity={vis * 0.85} transform={`translate(${x},${y}) scale(${1.1 + rnd(i) * 0.9})`} />; })}
</g>);
// ---------------- NULL pose ----------------
function nullPose(t: number, back: number, mode: string) {
  const b = Math.sin(t * Math.PI * 2 * 1.55);
  const p: any = {...NULL_BASE, back, breath: 0.2, sway: Math.sin(t * 0.9) * 3};
  if (mode === 'stage') { const rev = t > 4 ? 1 : 0; p.ikL = 1; p.ikR = 1; const lift = 0.5 + 0.5 * b; p.tLx = -92 - 14 * lift; p.tLy = -330 - 40 * lift; p.tRx = 92 + 14 * lift; p.tRy = -330 - 40 * lift; p.lean = b * 1.6; p.head = Math.sin(t * 1.3) * 2; p.slash = 30 + Math.sin(t * 2) * 3; void rev; }
  return p;
}
const Giver: React.FC<{t: number; ts: number; idx: number; i: number}> = ({t, ts, idx, i}) => {
  const fast = ts >= 7; const ap = fast ? 0.2 : 0.55, rt = fast ? 0.2 : 0.45; const u = t - (ts - ap); if (u < -0.02 || u > ap + rt) return null;
  const side = i % 2 ? 1 : -1; const hx = NX, hy = NY + HEADY * NS; const tx = hx + side * 18, ty = hy + 14; const ex = hx + side * 760, ey = hy + 260 + (i % 3) * 90;
  const k = u < ap ? ease('out', u / ap) : 1 - ease('in', (u - ap) / rt); const x = lerp(ex, tx, k), y = lerp(ey, ty, k);
  const sleeve = ['#5a1c3d', '#2c2f3c', '#7a2447', '#3c3358'][i % 4]; const vis = u < ap ? 1 : 1 - sm(u, ap - 0.02, ap + 0.12); const mk = MK[idx];
  return (<g>
    <line x1={ex + side * 220} y1={ey + 160} x2={x} y2={y} stroke={sleeve} strokeWidth={58} strokeLinecap="round" />
    <circle cx={x} cy={y} r={30} fill={rgb([236, 196, 172])} />
    <g transform={`translate(${x - side * 4},${y - 24}) scale(${NS * 0.92}) rotate(${side * 12})`} opacity={vis}><Mask m={mk} uid={`g${i}`} t={t} /></g>
  </g>);
};
// ---------------- stage scene (A / C) ----------------
const Stage: React.FC<{t: number; mode: 'A' | 'C'}> = ({t, mode}) => {
  const ev = envAt(mode === 'A' ? t : 0); const env = mixEnv(ENVS[ev.a], ENVS[ev.b], ev.k);
  const worn = wornMask(t); const lagM = wornMask(Math.max(0, t - 0.22));
  let smile = clamp(lerp(0.15, 1.05, (lagM.k + 1) / 2)); let angry = lagM.tilt > 12 ? sm(lagM.tilt, 12, 22) : 0; let tense = 0; let rise = 1;
  if (mode === 'A') { tense = sm(t, 8.5, 12); if (t < 3.3) smile = 1; }
  if (mode === 'C') { const u = t - 22; rise = clamp((u - 0.2) / 1.4); smile = 1.05; tense = 0.35 + 0.65 * sm(u, 1.5, 4.5) * (1 - sm(u, 4.7, 5.4)); }
  // empty-mask / NULL visibility
  let nullOp = 1, maskA = 1, M_ = worn; let maskDy = 0;
  if (mode === 'A') { maskA = sm(t, 0.0, 0.5); if (t > 11.5) { nullOp = 1; } }
  if (mode === 'C') { const u = t - 22; nullOp = sm(u, 4.5, 5.4); M_ = mixM(mixM(MK[9], {...MK[0], k: 1.45, mw: 30, mo: 0.55}, sm(u, 1.0, 2.6)), MK[0], sm(u, 4.2, 5.5)); maskA = sm(u, 4.7, 5.5) * 0 + (u < 4.7 ? 1 : 1 - 0) ; maskDy = Math.sin(u * 1.8) * 5 * (1 - sm(u, 4.5, 5.5)); }
  const aE = mode === 'A' ? sm(t, 0.15, 0.55) : 1; const hov = 1 - ease('spring', aE);
  const maskT = mode === 'A' ? `translate(${0 * hov},${-46 * hov}) rotate(${-10 * hov}) scale(${1 - 0.05 * hov})` : `translate(0,${-46 * (mode === 'C' ? 1 - sm(t - 22, 4.7, 5.5) * 0 : 1) + 0}) rotate(-10) scale(0.95)`;
  const cMask = mode === 'C' ? (t - 22 < 4.7 ? `translate(0,${-46 + maskDy}) rotate(${-10 + Math.sin((t - 22) * 2.2) * 3}) scale(0.95)` : `translate(0,-46) rotate(-10) scale(0.95)`) : maskT;
  const pulse = mode === 'A' ? SWAPS.reduce((a, [ts]) => a + (t > ts ? Math.exp(-(t - ts) / 0.11) * 0.026 : 0), 0) : 0;
  const body = nullPose(t, 0, 'stage'); const tint = mode === 'A' ? env.tint : ENVS[0].tint;
  const acc = ev.k > 0.5 ? ev.b : ev.a; const accessory = mode === 'A' ? acc : 0;
  return (<g>
    <Backdrop env={env} t={t} />
    <Crowd t={t} env={env} smile={smile} tense={tense} rise={rise} angry={angry} />
    <g transform={`translate(${NX},${NY}) scale(${NS})`} opacity={nullOp}>
      <ellipse cx={0} cy={6} rx={96} ry={14} fill="rgba(0,0,0,0.45)" />
      <Null p={body} frame={Math.round(t * FPS)} tint={tint as any} />
      {accessory === 1 && <path d="M 0 -300 L -26 -314 L -26 -286 Z M 0 -300 L 26 -314 L 26 -286 Z" fill="#ff7fb5" />}
      {accessory === 2 && <path d="M -9 -300 L 9 -300 L 14 -190 L 0 -176 L -14 -190 Z" fill="#a4163c" />}
      {accessory === 3 && <path d="M -36 -300 Q 0 -270 36 -300 L 30 -284 Q 0 -256 -30 -284 Z" fill="#ffd27f" />}
      {accessory === 4 && <circle cx={22} cy={-262} r={9} fill="#ff7fb5" />}
      {accessory === 5 && <rect x={-36} y={-304} width={72} height={9} fill="#ff4f9a" />}
    </g>
    <g transform={`translate(${NX},${NY + HEADY * NS}) scale(${NS * (1 + 0)})`} opacity={mode === 'A' ? 1 : clamp((t - 22 - 0.1) / 0.5)}>
      <g transform={cMask}><Mask m={M_} uid="wm" t={t} /></g>
    </g>
    {mode === 'A' && SWAPS.map(([ts, idx], i) => <Giver key={i} t={t} ts={ts} idx={idx} i={i} />)}
    <rect width={W} height={H} fill="none" />
    <Confetti t={t} dens={mode === 'A' ? (t < 3.8 ? 0.75 * sm(t, 0.35, 0.9) + 0.25 : t < 7 ? 0.22 : 0.45 * (1 - sm(t, 9.5, 11.5))) : 0.5 * (1 - tense) + 0.05} ash={mode === 'C' && tense > 0.6 ? 1 : 0} />
    <Hearts t={t} k={mode === 'A' ? 1 - sm(t, 3.2, 4.4) : 0} />
    <g style={{}}>{[-1, 1].map((sx) => <polygon key={sx} points={`${540 + sx * 420},-80 ${NX - 120},${NY - 60} ${NX + 120},${NY - 60}`} fill={rgb(env.glow, 0.14 + 0.05 * Math.sin(t * 1.7))} />)}</g>
    <pre style={{display: 'none'}}>{pulse}</pre>
  </g>);
};
export const stagePulse = (t: number) => SWAPS.reduce((a, [ts]) => a + (t > ts && t < ts + 1 ? Math.exp(-(t - ts) / 0.11) * 0.026 : 0), 0);
// ---------------- mirror room (B) ----------------
const MIR = {x: 150, y: 260, w: 780, h: 1070};
const Mirror: React.FC<{t: number}> = ({t}) => {
  const rx = 330, ox = 330; const m9 = MK[9];
  const rem = sm(t, 13.6, 14.9); // mask lifts off
  const hand = sm(t, 13.5, 14.3) * (1 - sm(t, 14.9, 15.8));
  const dropT = t - 15.35; const dropped = dropT > 0;
  const reflOp = 1 - sm(t, 17.3, 19.2);
  const rp: any = {...NULL_BASE, breath: 0.25, ikR: hand, tRx: lerp(30, 12, rem), tRy: lerp(-300, -352, hand) - 26 * (1 - hand) * 0, lookX: 0, lookY: 0, head: Math.sin(t * 0.8) * 1.5};
  const blink = (t % 4.1) > 4.0 ? 1 : 0; rp.blink = blink;
  const maskOff = rem; const maskY = -46 * maskOff + (hand > 0.01 ? 0 : 0);
  const maskVis = 1 - sm(t, 15.0, 15.25);
  const maskHandX = lerp(0, 62, sm(t, 14.7, 15.3)), maskHandY = lerp(-46 * 1, 50, sm(t, 14.7, 15.3));
  const dp = (u: number) => ({y: 0 + 480 * u * u * 0 + 0, r: 0}); void dp;
  const fall = clamp(dropT / 0.45); const fy = lerp(-10, 150, fall * fall) - (fall >= 1 ? Math.abs(Math.sin((dropT - 0.45) * 9)) * 18 * Math.exp(-(dropT - 0.45) * 4) : 0);
  const floorMask = dropped ? (<g transform={`translate(${ox + 74},${0}) `}></g>) : null; void floorMask;
  const sparkle = sm(t, 17.2, 17.6) * (1 - sm(t, 19.5, 20.5));
  return (<g>
    <clipPath id="mir"><path d={`M ${MIR.x} ${MIR.y + 260} Q ${MIR.x} ${MIR.y} ${MIR.x + MIR.w / 2} ${MIR.y} Q ${MIR.x + MIR.w} ${MIR.y} ${MIR.x + MIR.w} ${MIR.y + 260} L ${MIR.x + MIR.w} ${MIR.y + MIR.h} L ${MIR.x} ${MIR.y + MIR.h} Z`} /></clipPath>
    <rect width={W} height={H} fill="url(#roomg)" />
    <path d={`M ${MIR.x - 26} ${MIR.y + 262} Q ${MIR.x - 26} ${MIR.y - 26} ${MIR.x + MIR.w / 2} ${MIR.y - 26} Q ${MIR.x + MIR.w + 26} ${MIR.y - 26} ${MIR.x + MIR.w + 26} ${MIR.y + 262} L ${MIR.x + MIR.w + 26} ${MIR.y + MIR.h + 26} L ${MIR.x - 26} ${MIR.y + MIR.h + 26} Z`} fill="#3a1830" stroke="#8c3a68" strokeWidth={8} />
    <g clipPath="url(#mir)">
      <rect x={MIR.x} y={MIR.y} width={MIR.w} height={MIR.h} fill="url(#mirg)" />
      <rect x={MIR.x} y={MIR.y + MIR.h - 150} width={MIR.w} height={150} fill="rgba(10,10,16,0.55)" />
      <g opacity={reflOp}>
        <g transform={`translate(${rx},${MIR.y + MIR.h - 60}) scale(1.25)`}>
          <Null p={rp} frame={Math.round(t * FPS)} tint={[1.15, 1.25, 1.6] as any} />
          {maskVis > 0.01 && <g transform={`translate(${maskHandX * 0},${HEADY})`} opacity={maskVis}>
            <g transform={`translate(${rem > 0.01 ? lerp(0, 34, rem) : 0},${lerp(0, -26, rem) + (t > 14.7 ? maskHandY + 46 : 0)}) rotate(${lerp(0, -18, rem)}) scale(${lerp(1, 0.96, rem)})`}><Mask m={m9} uid="rm" t={t} /></g></g>}
        </g>
      </g>
      {dropped && <g transform={`translate(${rx + 80},${MIR.y + MIR.h - 40}) scale(0.9,0.42)`} opacity={reflOp > 0 ? 1 : 1}><Mask m={m9} uid="rf" t={t} /></g>}
      {Array.from({length: 38}, (_, i) => { const ph = ((t - 17.2) * 0.35 + rnd(i)) % 1; const x = rx + (rnd(i + 3) - 0.5) * 150 + Math.sin(t * 2 + i) * 20; const y = MIR.y + MIR.h - 60 - rnd(i + 5) * 430 - ph * 220; return sparkle > 0.01 ? <circle key={i} cx={x} cy={y} r={2.5 + rnd(i) * 3.5} fill={i % 3 ? '#ffd6ea' : '#cfe3f2'} opacity={sparkle * (1 - ph) * 0.8} /> : null; })}
      <rect x={MIR.x} y={MIR.y} width={MIR.w} height={MIR.h} fill="url(#gleam)" opacity={0.5} transform={`translate(${Math.sin(t * 0.4) * 60},0)`} />
      <rect x={MIR.x} y={MIR.y} width={MIR.w} height={MIR.h} fill="url(#pinkin)" opacity={sm(t, 20.6, 22.0)} />
    </g>
    <ellipse cx={ox + 70} cy={1805} rx={150} ry={26} fill="rgba(0,0,0,0.4)" />
    {dropped && <g transform={`translate(${ox + 150},${1838 + (fall >= 1 ? 0 : fy - 150 + 150)}) scale(1.4,0.8) rotate(${lerp(0, 200, fall)})`}><Mask m={m9} uid="fm" t={t} /></g>}
    <g transform={`translate(${ox},1850) scale(1.9)`} opacity={1 - sm(t, 18.0, 19.6)}>
      <Null p={{...NULL_BASE, back: 1, breath: 0.25, ikR: hand, tRx: lerp(30, 12, rem), tRy: lerp(-300, -352, hand), head: Math.sin(t * 0.8) * 1.5, ikL: 0, lean: Math.sin(t * 0.7) * 1} as any} frame={Math.round(t * FPS)} tint={[0.75, 0.85, 1.1] as any} />
      {hand > 0.2 && maskVis > 0.01 && t > 14.5 && t < 15.35 && <g transform={`translate(62,${lerp(-352, -210, sm(t, 14.7, 15.3))}) scale(0.7)`}><Mask m={m9} uid="hm" t={t} /></g>}
    </g>
  </g>);
};
// ---------------- main ----------------
const SUBS: [number, number, string][] = [[0.4, 1.9, 'Everyone loved him.'], [3.25, 6.0, 'So he became whatever they wanted.'], [7.2, 9.7, 'A different face for every person.'], [12.4, 16.4, 'Until one night, he took them all off.'], [17.3, 19.7, 'But there was nobody underneath.'], [22.6, 24.4, 'They never noticed.']];
export const MaskClip: React.FC<{cover?: boolean; at?: number}> = ({cover, at = 0}) => {
  const f = useCurrentFrame() + at; const t = f / FPS;
  // scene opacities
  const aO = t < 12.6 ? 1 - sm(t, 11.7, 12.5) : 0; const bO = t > 12.0 && t < 22.4 ? sm(t, 12.3, 13.1) * (1 - sm(t, 21.8, 22.5)) : 0; const cO = sm(t, 22.0, 22.6);
  const useA = t < 12.6, useC = t >= 21.6;
  // cameras
  const camA = {s: 1 + 0.04 * sm(t, 0, 3.3) + 0.05 * sm(t, 8, 11.7) + stagePulse(t), x: 540 + Math.sin(t * 0.6) * 6, y: 980 - 18 * sm(t, 8, 11.7)};
  const mz = sm(t, 17.0, 22.2); const camB = {s: lerp(1, 2.0, mz * mz * (3 - 2 * mz)), x: lerp(540, 540, mz), y: lerp(960, 860, mz)};
  const u = t - 22; const camC = {s: lerp(1.42, 1.0, sm(u, 0, 1.6)) + 0.04 * sm(u, 1.5, 4.6) - 0.04 * sm(u, 4.6, 5.5), x: 540 + Math.sin(t * 0.6) * 6, y: lerp(900, 980, sm(u, 0, 1.6))};
  const cm = (c: any) => `translate(540,960) scale(${c.s}) translate(${-c.x},${-c.y})`;
  const flash = sm(t, 21.4, 22.1) * (1 - sm(t, 22.1, 22.9));
  const dim = 0.25 * sm(t, 12.2, 13.0) * (1 - sm(t, 21.8, 22.2));
  const sub = SUBS.find(([a, b]) => t >= a - 0.05 && t <= b + 0.2); const so = sub ? Math.min(clamp((t - sub[0] + 0.05) / 0.2), clamp((sub[1] + 0.2 - t) / 0.25)) : 0;
  return (<AbsoluteFill style={{background: '#10060f'}}><Fonts />
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rgb(mixEnv(ENVS[envAt(t).a], ENVS[envAt(t).b], envAt(t).k).top)} /><stop offset="1" stopColor={rgb(mixEnv(ENVS[envAt(t).a], ENVS[envAt(t).b], envAt(t).k).bot)} /></linearGradient>
        <linearGradient id="roomg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1c2e" /><stop offset="1" stopColor="#0c0a10" /></linearGradient>
        <linearGradient id="mirg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6a92" /><stop offset="1" stopColor="#3a2a46" /></linearGradient>
        <linearGradient id="gleam" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stopColor="rgba(255,255,255,0)" /><stop offset="0.4" stopColor="rgba(255,255,255,0.10)" /><stop offset="0.5" stopColor="rgba(255,255,255,0.0)" /><stop offset="1" stopColor="rgba(255,255,255,0)" /></linearGradient>
        <radialGradient id="pinkin" cx="0.5" cy="0.55" r="0.7"><stop offset="0" stopColor="rgba(255,120,190,0.55)" /><stop offset="1" stopColor="rgba(255,120,190,0)" /></radialGradient>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(20,2,20,0)" /><stop offset="0.6" stopColor="rgba(20,2,20,0.8)" /><stop offset="1" stopColor="rgba(20,2,20,0.95)" /></linearGradient>
        <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="rgba(10,2,10,0)" /><stop offset="1" stopColor="rgba(10,2,10,0.75)" /></radialGradient>
      </defs>
      {useA && <g opacity={aO} transform={cm(camA)}><Stage t={t} mode="A" /></g>}
      {t >= 11.9 && t < 22.6 && <g opacity={bO} transform={cm(camB)}><Mirror t={t} /></g>}
      {useC && <g opacity={cO} transform={cm(camC)}><Stage t={t} mode="C" /></g>}
      <rect width={W} height={H} fill="#0a0410" opacity={dim} />
      <rect width={W} height={H} fill="rgb(255,150,205)" opacity={flash * 0.55} />
      <rect width={W} height={H} fill="url(#vig)" />
      <g transform="translate(58,108)" opacity={0.85}><circle r={16} fill="none" stroke="#ECEFF4" strokeWidth={4} /><line x1={-12} y1={12} x2={12} y2={-12} stroke="#ECEFF4" strokeWidth={4} strokeLinecap="round" /><text x={30} y={6} fontFamily="Inter" fontWeight={700} fontSize={20} letterSpacing={5} fill="#ECEFF4">NULL · MICRO STORIES</text></g>
      {cover && <g><rect y={1280} width={W} height={640} fill="url(#cv)" /><text x={540} y={1560} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={150} letterSpacing={8} fill="#fff" stroke="rgba(30,4,28,0.7)" strokeWidth={14} paintOrder="stroke">THE MASK</text><text x={540} y={1650} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={36} letterSpacing={12} fill="#ffd0e6">EVERYONE LOVED HIM</text><text x={540} y={1790} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={26} letterSpacing={10} fill="#c9a3b8">NULL · MICRO STORIES</text></g>}
      {!cover && sub && <text x={540} y={1722} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={46} fill="#fff" stroke="rgba(20,4,20,0.85)" strokeWidth={9} paintOrder="stroke" opacity={so} style={{letterSpacing: 0.5}}>{sub[2]}</text>}
    </svg>
  </AbsoluteFill>);
};
