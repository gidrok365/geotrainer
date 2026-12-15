// NULL MICRO STORIES #2 — "THE PRICE OF LOVE" (1080x1920, 30 fps, 30 s)
// Reusable components: ExpClones (exponential cloning, 3D phyllotaxis + 360° orbit), RecursiveTunnel, MirrorCore (infinite mirrors),
// Shatter (glass fragmentation), HeartFractal (heart -> fractal morph), SpaceWaves, FloorCeil, Warp (perspective break), grade().
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Null, NULL_BASE} from '../characters/Null';
import {Eva, EVA_BASE} from '../characters/Eva';
import {Fonts} from '../Fonts';
import {clamp, lerp, sstep, rnd, ease} from '../lib/math';
export const PRICE_FPS = 30; export const PRICE_DUR = 900;
const W = 1080, H = 1920, F = 900, D = 700, HZ = 900, CH = 420;
type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const hx = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sm = (t: number, a: number, b: number) => sstep(a, b, t);
// ---------- grade: golden-pink -> crimson -> violet/black -> cold void -> dim warm ----------
const STOPS: [number, string, string, string][] = [[0, '#ffd9a0', '#f48fb1', '#ffe9c2'], [6, '#ffb089', '#f06292', '#ffd0a0'], [10, '#e0457b', '#7a1f5c', '#ff9ac0'], [13, '#b0124a', '#3a0a3a', '#ff5a8a'], [16.5, '#5a0f5e', '#14041a', '#c04a9a'], [19.95, '#260733', '#050108', '#7a2a8a'],
  [20.0, '#1c1f2b', '#0b0c12', '#6a7088'], [25, '#2a2433', '#0f0d14', '#8a7a8a'], [28.5, '#1a1420', '#07060a', '#6a5a60']];
function grade(t: number) {
  let i = 0; while (i < STOPS.length - 2 && t >= STOPS[i + 1][0]) i++;
  const a = STOPS[i], b = STOPS[i + 1]; const k = (t < 19.95 || t >= 20) ? clamp((t - a[0]) / (b[0] - a[0])) : 0; const kk = (a[0] === 19.95) ? 1 : k;
  const e = kk * kk * (3 - 2 * kk); return {top: mix(hx(a[1]), hx(b[1]), e), bot: mix(hx(a[2]), hx(b[2]), e), glow: mix(hx(a[3]), hx(b[3]), e)};
}
// ---------- hearts / fractal ----------
const HEART = [[0, 30, -18, 18, -44, 6, -44, -12], [-44, -12, -44, -38, -12, -46, 0, -20], [0, -20, 12, -46, 44, -38, 44, -12], [44, -12, 44, 6, 18, 18, 0, 30]];
const GEO = [[0, 30, -15, 20, -29, 4, -44, -12], [-44, -12, -29, -15, -15, -17, 0, -20], [0, -20, 15, -17, 29, -15, 44, -12], [44, -12, 29, 4, 15, 20, 0, 30]];
const heartPath = (m: number) => { const s = HEART.map((r, i) => r.map((v, j) => lerp(v, GEO[i][j], m))); return `M ${s[0][0]} ${s[0][1]} ` + s.map((r) => `C ${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]} ${r[7]}`).join(' ') + ' Z'; };
const HeartFractal: React.FC<{m: number; depth: number; col: string; rot: number; a: number}> = ({m, depth, col, rot, a}) => {
  const kids = depth > 0 && m > 0.15;
  return (<g transform={`rotate(${rot})`} opacity={a}>
    <path d={heartPath(m)} fill={col} />
    {kids && [[-44, -12], [44, -12], [0, 30]].map(([x, y], i) => <g key={i} transform={`translate(${x * m * 1.0},${y * m}) scale(${0.5})`}><HeartFractal m={m} depth={depth - 1} col={col} rot={rot * 0.6 + i * 40 * m} a={1} /></g>)}
  </g>);
};
// ---------- camera projection ----------
type P = {sx: number; sy: number; s: number; depth: number};
const proj = (x: number, z: number, th: number, h = CH, y = 0): P => { const c = Math.cos(th), sn = Math.sin(th); const zr = x * sn + z * c, xr = x * c - z * sn; const depth = D + zr; const s = F / Math.max(60, depth); return {sx: 540 + xr * s, sy: HZ + (h - y) * s, s, depth}; };
// ---------- clones ----------
const BASE_POS: [number, number][] = [[-190, 0], [190, 0], [-390, 260], [390, 260]];
const BIRTH_BASE = [-99, 3.55, 8.35, 8.55];
const birthOf = (i: number) => (i < 4 ? BIRTH_BASE[i] : i < 8 ? 9.2 + (i - 4) * 0.22 : 10 + Math.log2((i + 1) / 8));
const MAXN = 420;
const clonePos = (i: number): [number, number] => { if (i < 4) return BASE_POS[i]; const k = i - 4; const R = 320 + 62 * Math.sqrt(k); const ang = k * 2.39996 + 0.7; return [R * Math.cos(ang), R * Math.sin(ang)]; };
const Clones: React.FC<{t: number; th: number; vis: number; cull: number}> = ({t, th, vis, cull}) => {
  const items: {i: number; p: P; x: number; b: number}[] = [];
  for (let i = 0; i < MAXN; i++) { const b = (t - birthOf(i)) / 0.35; if (b <= 0) continue; if (i >= 2 && i < 4 && t < 8.35) continue; const [x, z] = clonePos(i); const p = proj(x, z, th); if (p.depth < 330) continue; items.push({i, p, x, b: Math.min(1, b)}); }
  items.sort((a, b) => b.p.depth - a.p.depth);
  return (<g opacity={vis}>
    {items.map(({i, p, b}) => { const side = p.sx < 540 ? 1 : -1; const fog = clamp(1 - (p.depth - 700) / 2600, 0.25, 1); const near = clamp((p.depth - 330) / 220); const sc = p.s * ease('out', b) * (i > 3 ? 1 : 1);
      return <use key={i} href="#evaH" transform={`translate(${p.sx},${p.sy}) scale(${side * sc},${sc})`} opacity={fog * near * b} />; })}
  </g>);
};
// ---------- recursive tunnel / mirrors ----------
const RecursiveTunnel: React.FC<{t: number; k: number; g: ReturnType<typeof grade>}> = ({t, k, g}) => (<g opacity={k}>
  {Array.from({length: 16}, (_, i) => { const z = ((i + t * 0.7) % 16); const s = Math.pow(0.8, z); const hot = i % 2; const rot = Math.sin(t * 0.4) * 9 * (z / 16) + t * 3;
    return <rect key={i} x={-620} y={-1040} width={1240} height={2080} rx={120} transform={`translate(540,${HZ + 60}) rotate(${rot}) scale(${s})`} fill="none" stroke={rgb(hot ? g.glow : mix(g.top, [255, 255, 255], 0.2), 0.55 * (1 - z / 16))} strokeWidth={14 * s + 1} />; })}
</g>);
const MirrorCore: React.FC<{t: number; k: number; g: ReturnType<typeof grade>}> = ({t, k, g}) => (<g opacity={k}>
  {[1, 2, 3, 4, 5].map((n) => <use key={n} href="#coreG" transform={`translate(540,${HZ + 540 - 540 * Math.pow(0.7, n)}) scale(${(n % 2 ? -1 : 1) * Math.pow(0.7, n)},${Math.pow(0.7, n)}) translate(-540,-${HZ + 540})`} opacity={0.5 / n} />)}
</g>);
const FloorCeil: React.FC<{t: number; th: number; k: number; g: ReturnType<typeof grade>}> = ({t, th, k, g}) => {
  const els: React.ReactNode[] = [];
  for (const [y, h, name] of [[0, CH, 'f'], [1500, CH, 'c']] as [number, number, string][]) {
    for (let j = 0; j < 16; j++) { const a = j / 16 * Math.PI * 2; const pts: string[] = []; for (const r of [200, 900, 2200, 4200]) { const p = proj(r * Math.cos(a), r * Math.sin(a), th, h, y); pts.push(`${p.sx},${p.sy}`); } els.push(<polyline key={name + 'r' + j} points={pts.join(' ')} fill="none" stroke={rgb(g.glow, 0.28)} strokeWidth={3} />); }
    for (const r of [450, 800, 1400, 2400]) { const pts: string[] = []; for (let q = 0; q <= 40; q++) { const a = q / 40 * Math.PI * 2; const p = proj(r * Math.cos(a), r * Math.sin(a), th, h, y); pts.push(`${p.sx},${p.sy}`); } els.push(<polyline key={name + 'c' + r} points={pts.join(' ')} fill="none" stroke={rgb(g.glow, 0.25)} strokeWidth={3} />); }
  }
  return <g opacity={k} clipPath="url(#all)">{els}</g>;
};
const SpaceWaves: React.FC<{t: number; k: number; g: ReturnType<typeof grade>; rate: number}> = ({t, k, g, rate}) => (<g opacity={k}>
  {Array.from({length: 6}, (_, i) => { const u = ((t * rate + i / 6) % 1); const r = 120 + u * 1300; return <ellipse key={i} cx={540} cy={HZ + CH * 1.286} rx={r} ry={r * 0.27} fill="none" stroke={rgb(g.glow, 0.5 * (1 - u))} strokeWidth={10 * (1 - u) + 2} />; })}
</g>);
// ---------- glass shatter ----------
const SHARDS = (() => { const rings = [0, 150, 380, 760, 1700]; const out: {pts: [number, number][]; c: [number, number]; k: number; d: number; r: number}[] = []; const ns = 13;
  const ang = Array.from({length: ns + 1}, (_, s) => (s / ns) * Math.PI * 2 + (rnd(s + 3) - 0.5) * 0.28); ang[ns] = ang[0] + Math.PI * 2;
  for (let k = 0; k < 4; k++) for (let s = 0; s < ns; s++) { const rj = (a: number, kk: number) => rings[kk] * (kk === 0 ? 1 : 0.88 + rnd(s * 7 + kk * 13 + (a > 0 ? 3 : 0)) * 0.24);
    const p: [number, number][] = [[rj(0, k) * Math.cos(ang[s]), rj(0, k) * Math.sin(ang[s])], [rj(1, k + 1) * Math.cos(ang[s]), rj(1, k + 1) * Math.sin(ang[s])], [rj(1, k + 1) * Math.cos(ang[s + 1]), rj(1, k + 1) * Math.sin(ang[s + 1])], [rj(0, k) * Math.cos(ang[s + 1]), rj(0, k) * Math.sin(ang[s + 1])]];
    const c: [number, number] = [(p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4]; out.push({pts: p, c, k, d: rnd(k * 31 + s) * 0.5, r: (rnd(k * 17 + s * 5) - 0.5) * 70}); }
  return out; })();
const Shatter: React.FC<{u: number}> = ({u}) => {
  if (u < 0 || u > 3.4) return null;
  return (<g transform="translate(540,1010)">
    {SHARDS.map((s, i) => { const fallT = Math.max(0, u - 1.0 - s.d); const dy = 900 * fallT * fallT; const dx = s.c[0] * 0.25 * fallT; const rot = s.r * fallT; const show = clamp((u * 1900 - s.k * 330) / 120); const fa = 1 - sm(u, 1.5 + s.d, 3.0 + s.d);
      return (<g key={i} transform={`translate(${s.c[0] + dx},${s.c[1] + dy}) rotate(${rot}) translate(${-s.c[0]},${-s.c[1]})`} opacity={show * fa}>
        <polygon points={s.pts.map((p) => p.join(',')).join(' ')} fill={`rgba(255,${230 - s.k * 20},${240 - s.k * 10},${0.06 + 0.1 * rnd(i)})`} stroke="rgba(255,255,255,0.85)" strokeWidth={2.2} strokeLinejoin="round" />
        <polygon points={s.pts.map((p) => p.join(',')).join(' ')} fill="url(#glassg)" opacity={0.6} /></g>); })}
  </g>);
};
// ---------- flowers & motes ----------
const Flower: React.FC<{x: number; y: number; s: number; c: string; rot: number}> = ({x, y, s, c, rot}) => (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={0} cy={-14} rx={9} ry={15} fill={c} transform={`rotate(${i * 72})`} opacity={0.95} />)}<circle r={7} fill="#ffe08a" /></g>);
const Bloom: React.FC<{t: number}> = ({t}) => { const u = t - 1.15; if (u < 0) return null; const fade = 1 - sm(t, 3.0, 4.2); const fl = Array.from({length: 46}, (_, i) => { const a = rnd(i) * 6.283, r = 110 + rnd(i + 9) * 520; const x = 480 + r * Math.cos(a) * 0.9, y = 900 + r * Math.sin(a) * 0.9; const d = rnd(i + 4) * 1.2; const g = ease('spring', clamp((u - d) / 0.9));
  return <Flower key={i} x={x} y={y} s={(0.8 + rnd(i + 2) * 1.5) * g} c={['#ffd27f', '#ff8fb8', '#fff0d0', '#ffb0a0'][i % 4]} rot={rnd(i + 6) * 72 + t * 12} />; });
  return <g opacity={fade}>{fl}</g>; };
const Motes: React.FC<{t: number; g: ReturnType<typeof grade>; k: number}> = ({t, g, k}) => (<g opacity={k}>{Array.from({length: 100}, (_, i) => { const ph = (t / (5 + rnd(i) * 5) + rnd(i + 7)) % 1; const x = rnd(i + 1) * W + Math.sin(t + i) * 22; const y = 1800 - ph * 1900; return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 3) * 4} fill={rgb(g.glow, 0.7)} opacity={Math.sin(ph * Math.PI)} />; })}</g>);
const Hearts: React.FC<{t: number; k: number; m: number; g: ReturnType<typeof grade>}> = ({t, k, m, g}) => (<g opacity={k}>{Array.from({length: 22 + Math.round(34 * sm(t, 9, 14))}, (_, i) => { const ph = (t / (3.6 + rnd(i) * 2.6) + rnd(i + 3)) % 1; const x = 60 + rnd(i + 1) * 960 + Math.sin(t * 1.2 + i) * 26; const y = 1500 - ph * 1500; const s = 0.7 + rnd(i + 8) * 1.2 + m * 1.6;
  return <g key={i} transform={`translate(${x},${y}) scale(${s})`}><HeartFractal m={m} depth={m > 0.4 ? 2 : 0} col={m > 0.5 ? rgb(mix([255, 120, 170], g.glow, 0.5), 0.8) : 'rgba(255,140,190,0.85)'} rot={m * (t * 30 + i * 20)} a={Math.sin(ph * Math.PI)} /></g>; })}</g>);
// ---------- poses ----------
const nullPose = (t: number) => { const p: any = {...NULL_BASE, breath: 0.2, sway: Math.sin(t * 0.9) * 3}; const b = Math.sin(t * 6.3);
  if (t < 6) { p.lean = -3; p.head = lerp(0, -9, sm(t, 0.6, 1.3)); p.ikL = 1; p.ikR = 1; p.tLx = -70; p.tLy = -230; p.tRx = 70; p.tRy = -230; }
  else if (t < 10) { const h = sm(t, 6.2, 7.0); p.ikL = 1; p.ikR = 1; p.tLx = lerp(-70, -118, h); p.tLy = lerp(-230, -262, h); p.tRx = lerp(70, 118, h); p.tRy = lerp(-262 * 0 - 230, -262, h); p.head = lerp(-9, 8, sm(t, 6.4, 7.2)) - 4 * sm(t, 8.2, 9); p.slash = 30 + 25 * sm(t, 6.8, 8.5); }
  else if (t < 15) { p.ikL = 1; p.ikR = 1; p.tLx = -120 - 14 * b; p.tLy = -400 - 20 * b; p.tRx = 120 + 14 * b; p.tRy = -400 - 20 * b; p.head = Math.sin(t * 5) * 5; p.slash = 40 + 20 * b; p.lean = Math.sin(t * 3) * 3; }
  else if (t < 19.85) { p.ikL = 1; p.ikR = 1; p.tLx = -34; p.tLy = -386; p.tRx = 34; p.tRy = -386; p.head = Math.sin(t * 7) * 6; p.slash = 65 + 25 * Math.sin(t * 5); p.lean = 4 + Math.sin(t * 4) * 3; p.shrink = 6; }
  else if (t < 20.0 + 0.9) { const s = sm(t, 19.85, 20.0); p.ikL = 1; p.ikR = 1; p.tLx = lerp(-34, -130, s); p.tLy = lerp(-386, -450, s); p.tRx = lerp(34, 130, s); p.tRy = lerp(-386, -450, s); p.head = -10 * s; p.slash = 80; p.lean = -3 * s; }
  else { const s = sm(t, 20.6, 22.5); p.head = 8 * s; p.lean = 4 * s; p.slash = lerp(80, 30, s); p.ikL = 0; p.ikR = 0; p.sway = 0; p.breath = 0.5; }
  return p; };
const evaPose = (t: number, i: number) => { const p: any = {...EVA_BASE, breath: 0.2, sway: 0}; if (i === 0) { if (t < 6) { p.head = lerp(4, 15, sm(t, 0.5, 1.2)); p.lean = lerp(0, 5, sm(t, 0.5, 1.2)); p.ikR = 1; p.tRx = 30 * 0 + 90; p.tRy = -240; } else if (t < 10) { p.ikR = 1; p.tRx = 170; p.tRy = -240; p.lean = 6; p.head = 8; } } return p; };
const SUBS: [number, number, string][] = [[0.7, 3.0, 'I wish you loved me more.'], [4.3, 6.2, 'Of course, darling.'], [6.7, 9.0, 'But do you really love me?'], [10.3, 11.4, 'More.'], [12.0, 13.1, 'More.'], [13.6, 14.9, 'MORE!'], [15.0, 19.7, 'I love you. I love you. I love you.'], [19.85, 20.7, 'STOP!'], [25.4, 29.0, 'You never wanted love. You wanted proof.']];
export const PriceClip: React.FC<{cover?: boolean; at?: number}> = ({cover, at = 0}) => {
  const f = useCurrentFrame() + at; const t = f / PRICE_FPS; const g = grade(t);
  const chaos = t < 20 ? sm(t, 8.5, 12) : 0; const live = t < 20; const void_ = t >= 20;
  const th = t < 10 ? 0 : (t < 20 ? lerp(0, Math.PI * 2 * 1.0, ease('io', clamp((t - 10) / 10))) : 0) + (t >= 10 && t < 20 ? Math.sin(t * 0.8) * 0.1 : 0);
  // camera / warp
  const shake = live ? chaos * (3 + 6 * sm(t, 15, 19.9)) : 0; const cx = Math.sin(t * 7.1) * shake, cy = Math.cos(t * 5.3) * shake;
  const w1 = sm(t, 15, 17) * (1 - sm(t, 19.7, 19.95)); const skx = Math.sin(t * 1.1) * 9 * w1, sky = Math.cos(t * 0.9) * 5 * w1;
  const fold = sm(t, 17, 19.95); const wz = 1 - 0.38 * fold + 0.04 * Math.sin(t * 2.4) * w1; const wr = fold * 38 + Math.sin(t * 0.7) * 3 * w1;
  const warp = live ? `translate(${540 + cx},${960 + cy}) rotate(${wr}) skewX(${skx}) skewY(${sky}) scale(${wz}) translate(-540,-960)` : '';
  const pulse = live && t > 8 ? 0.012 * Math.sin(t * Math.PI * 2 * 1.6) * chaos : 0;
  // NULL
  const np = nullPose(t); const nullP = proj(0, 0, 0); const nullScale = nullP.s * (1 + pulse);
  const mf = sm(t, 15.2, 18.6); // heart -> fractal morph
  const sub = SUBS.find(([a, b]) => t >= a - 0.05 && t <= b + 0.25); const so = sub ? Math.min(clamp((t - sub[0] + 0.05) / 0.18), sub === SUBS[8] ? clamp((30 - t) / 0.4) : clamp((sub[1] + 0.25 - t) / 0.25)) : 0;
  // Eva (hero girl) pose items
  const eva0 = proj(BASE_POS[0][0], BASE_POS[0][1], 0); const eva1 = proj(BASE_POS[1][0], BASE_POS[1][1], 0);
  const lastU = t - 24; const lastIn = sm(t, 24.0, 25.0); const leave = sm(t, 27.2, 29.3); const turnT = sm(t, 27.0, 27.7);
  const lastP = proj(-200 + 60 * leave * -1, 0 + 900 * leave, 0); void lastU;
  const evaLast: any = {...EVA_BASE, breath: 0.3, back: turnT > 0.5 ? 1 : 0, lookX: turnT < 0.5 ? -4 * turnT * 2 : 0, walk: t * 7.5, walkAmp: leave > 0.02 ? 0.9 : 0, lean: 0, head: turnT < 0.5 ? 6 * turnT * 2 : 0};
  const talkE = t > 25.4 && t < 28.7 ? 0.5 + 0.5 * Math.sin(t * 13) : 0;
  const hugE = (i: number) => { const p: any = {...EVA_BASE, breath: 0.25}; return p; }; void hugE;
  const bg = `url(#bg)`;
  return (<AbsoluteFill style={{background: '#000'}}><Fonts />
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rgb(g.top)} /><stop offset="1" stopColor={rgb(g.bot)} /></linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={rgb(g.glow, 0.75)} /><stop offset="1" stopColor={rgb(g.glow, 0)} /></radialGradient>
        <linearGradient id="glassg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="rgba(255,255,255,0.5)" /><stop offset="0.5" stopColor="rgba(255,255,255,0)" /><stop offset="1" stopColor="rgba(255,200,230,0.3)" /></linearGradient>
        <radialGradient id="vig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.5" stopColor="rgba(8,0,10,0)" /><stop offset="1" stopColor="rgba(8,0,10,0.72)" /></radialGradient>
        <clipPath id="all"><rect width={W} height={H} /></clipPath>
        <g id="evaH"><g transform="translate(0,0)"><Eva p={{...EVA_BASE, ikR: 1, tRx: 96, tRy: -250, lean: 5}} frame={0} /></g></g>
        <g id="coreG"><g transform={`translate(540,${nullP.sy}) scale(${nullP.s})`}><Null p={{...NULL_BASE, ikL: 1, ikR: 1, tLx: -100, tLy: -240, tRx: 100, tRy: -240}} frame={0} /></g>
          <use href="#evaH" transform={`translate(${540 - 190 * nullP.s},${nullP.sy}) scale(${nullP.s},${nullP.s})`} /><use href="#evaH" transform={`translate(${540 + 190 * nullP.s},${nullP.sy}) scale(${-nullP.s},${nullP.s})`} /></g>
      </defs>
      <rect width={W} height={H} fill={bg} />
      {live && <g transform={warp}>
        <ellipse cx={540} cy={1000} rx={700} ry={900} fill="url(#glow)" opacity={0.55 + 0.2 * Math.sin(t * 1.5)} />
        <RecursiveTunnel t={t} k={sm(t, 9.5, 12.5)} g={g} />
        <FloorCeil t={t} th={th} k={sm(t, 9.8, 12.5)} g={g} />
        <MirrorCore t={t} k={sm(t, 10.5, 13) * 0.9} g={g} />
        <SpaceWaves t={t} k={sm(t, 10, 12)} g={g} rate={0.5 + 0.9 * sm(t, 12, 18)} />
        <Motes t={t} g={g} k={0.85} />
        <Bloom t={t} />
        <Hearts t={t} k={t < 6 ? sm(t, 0.9, 1.5) : 1} m={mf} g={g} />
        {/* depth-sorted NULL + clones */}
        <Clones t={t} th={th} vis={1} cull={0} />
        {(() => { const nl = nullScale; const lip = t > 0.9 && t < 3.0; return (<g>
          <g transform={`translate(540,${nullP.sy}) scale(${nl})`}><ellipse cx={0} cy={6} rx={90} ry={13} fill="rgba(0,0,0,0.35)" /><Null p={np} frame={f} talk={t > 0.7 && t < 3 || (t > 6.7 && t < 8.8) || (t > 10.3 && t < 14.8) || (t > 19.8 && t < 20.7) ? 1 : 0} /></g>
          {lip && <path d="M 0 8 C -14 -4 -12 -16 0 -9 C 12 -16 14 -4 0 8 Z" fill="#ff4f86" transform={`translate(${540 - 118 * nl * 0.62},${nullP.sy - 330 * nl}) scale(${1.4 + 0.5 * Math.sin(t * 8)})`} opacity={sm(t, 0.9, 1.1)} />}
        </g>); })()}
        {/* hero girls */}
        {(() => { const lean = (p: any) => p; void lean; return (<g>
          <g transform={`translate(${eva0.sx},${eva0.sy}) scale(${eva0.s})`}><Eva p={evaPose(t, 0)} frame={f} talk={0} /></g>
          {t > 3.55 && <g transform={`translate(${eva1.sx},${eva1.sy}) scale(${-eva1.s * ease('out', clamp((t - 3.55) / 0.5))},${eva1.s})`} opacity={clamp((t - 3.55) / 0.5)}><Eva p={{...evaPose(t, 0)}} frame={f} talk={t > 4.3 && t < 6 ? 1 : 0} flip={1} /></g>}
        </g>); })()}
        <Shatter u={t - 3.0} />
        {t >= 15 && <ellipse cx={540} cy={960} rx={540} ry={900} fill="none" stroke={rgb(g.glow, 0.0)} />}
      </g>}
      {void_ && <g>
        <ellipse cx={540} cy={1300} rx={520} ry={260} fill="url(#glow)" opacity={0.25} />
        <g transform={`translate(540,${nullP.sy}) scale(${nullP.s})`}><ellipse cx={0} cy={6} rx={90} ry={13} fill="rgba(0,0,0,0.5)" /><Null p={np} frame={f} /></g>
        {lastIn > 0.001 && <g opacity={lastIn * (1 - sm(t, 28.6, 29.6))} transform={`translate(${lastP.sx},${lastP.sy}) scale(${lastP.s * (1 - 0.35 * leave)})`}><ellipse cx={0} cy={6} rx={90} ry={13} fill="rgba(0,0,0,0.5)" /><Eva p={evaLast} frame={f} talk={talkE} /></g>}
      </g>}
      <rect width={W} height={H} fill="url(#vig)" />
      <rect width={W} height={H} fill="#000" opacity={sm(t, 29.2, 30.0)} />
      <g transform="translate(58,108)" opacity={0.8}><circle r={16} fill="none" stroke="#ECEFF4" strokeWidth={4} /><line x1={-12} y1={12} x2={12} y2={-12} stroke="#ECEFF4" strokeWidth={4} strokeLinecap="round" /><text x={30} y={6} fontFamily="Inter" fontWeight={700} fontSize={20} letterSpacing={5} fill="#ECEFF4">NULL · MICRO STORIES</text></g>
      {cover && <g><rect y={1250} width={W} height={670} fill="url(#cvg)" /><text x={540} y={1530} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={118} letterSpacing={6} fill="#fff" stroke="rgba(30,0,20,0.7)" strokeWidth={12} paintOrder="stroke">THE PRICE</text><text x={540} y={1660} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={118} letterSpacing={6} fill="#ff9ec3" stroke="rgba(30,0,20,0.7)" strokeWidth={12} paintOrder="stroke">OF LOVE</text><text x={540} y={1790} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={28} letterSpacing={10} fill="#ffd0e0">NULL · MICRO STORIES</text></g>}
      {!cover && sub && <text x={540} y={1722} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={sub[2] === 'STOP!' || sub[2] === 'MORE!' ? 70 : 46} fill="#fff" stroke="rgba(20,4,20,0.9)" strokeWidth={9} paintOrder="stroke" opacity={so}>{sub[2]}</text>}
      <defs><linearGradient id="cvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(20,0,16,0)" /><stop offset="0.5" stopColor="rgba(20,0,16,0.78)" /><stop offset="1" stopColor="rgba(20,0,16,0.95)" /></linearGradient></defs>
    </svg>
  </AbsoluteFill>);
};
