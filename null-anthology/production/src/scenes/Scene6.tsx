import React from 'react';
import {W, H, Env, Box, Quad, proj} from '../engine/world';
import {Workshop, WK, workshopEnv} from '../sets/Halls';
import {NullA, EvaA, VoidA} from '../engine/cast';
import {NULL_BASE} from '../characters/Null';
import {EVA_BASE} from '../characters/Eva';
import {VOID_FORMS, voidForm} from '../characters/Void';
import {camSeq, sStart, sec, inShot, shotAt, talk, line} from '../lib/stage';
import {poseAt, clamp, lerp, T, FPS, rnd} from '../lib/math';
import {t0, ln, lend, walkP} from '../lib/dir';
import {FogBands} from '../engine/fx';
// ---------- the frozen apartment diorama (4:12, thumb over DECLINE) ----------
export const AptMiniArt = ({frame, ts}: any) => (<g>
  <defs><radialGradient id="amg" cx="0.5" cy="0.4" r="0.9"><stop offset="0" stopColor="#ffbf6e" /><stop offset="1" stopColor="#6a3a1c" /></radialGradient></defs>
  <rect width={2000} height={940} fill="url(#amg)" />
  <rect y={760} width={2000} height={180} fill="#4a2a16" />
  {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={1380} y={90 + i * 50} width={430} height={26} fill="rgba(255,230,170,0.55)" />)}
  <rect x={1360} y={60} width={470} height={290} fill="none" stroke="#3a2012" strokeWidth={14} />
  {Array.from({length: 40}, (_, i) => <rect key={i} x={110 + (i % 8) * 150 + rnd(i) * 30} y={90 + Math.floor(i / 8) * 80 + rnd(i + 3) * 20} width={64} height={64} fill={['#ffe28a', '#ffb3c1', '#b8f0c0', '#bcd8ff'][i % 4]} transform={`rotate(${(rnd(i + 8) - 0.5) * 14} ${130 + (i % 8) * 150} ${120 + Math.floor(i / 8) * 80})`} opacity={0.9} />)}
  <g transform="translate(1020,300)"><circle r={64} fill="#e8edf5" stroke="#2a2f3a" strokeWidth={8} /><line x1={0} y1={0} x2={0} y2={-34} stroke="#1a1d26" strokeWidth={6} transform="rotate(126)" /><line x1={0} y1={0} x2={0} y2={-50} stroke="#1a1d26" strokeWidth={4} transform="rotate(72)" /></g>
  <rect x={420} y={560} width={1100} height={60} fill="#6b3d1f" /><rect x={470} y={620} width={36} height={200} fill="#5a3218" /><rect x={1430} y={620} width={36} height={200} fill="#5a3218" />
  <rect x={1150} y={470} width={190} height={92} rx={8} fill="#2a2f3a" /><rect x={1160} y={478} width={170} height={74} fill="#88C0D0" opacity={0.5} />
  <g transform="translate(900,820) scale(0.78)"><Null0 frame={frame} /></g>
  <rect x={680} y={470} width={90} height={90} rx={6} fill="#d8dee9" /><path d="M 700 460 q -10 -50 10 -90 q 20 40 10 90" stroke="rgba(255,255,255,0.4)" strokeWidth={8} fill="none" />
  <g transform="translate(790,540)"><rect width={64} height={30} rx={5} fill="#111" /><rect x={5} y={4} width={54} height={22} rx={3} fill="#BF616A" opacity={0.85} /><circle cx={30} cy={-18} r={10} fill="#e9c9b4" /></g>
  {Array.from({length: 26}, (_, i) => <circle key={'d' + i} cx={rnd(i) * 2000} cy={rnd(i + 9) * 900} r={2 + rnd(i + 5) * 3} fill="#ffe9bb" opacity={0.5} />)}
</g>);
import {Null} from '../characters/Null';
const Null0 = ({frame}: any) => <Null p={{...NULL_BASE, sit: 1, hide: 1, lean: 9, head: -7, slash: 28, ikR: 1, fore: 1, elb: -0.2, tRx: 40, tRy: -262, breath: 0}} frame={frame} />;
// ---------- 06-047 label maker ----------
function LabelMaker({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const txt = 'THE MAN WHO DE'; const n = Math.min(txt.length, Math.max(0, Math.floor((s - 0.3) / 0.33)));
  const done = n >= txt.length; const jit = done && s > 0.3 + txt.length * 0.33 && s < 6 ? Math.sin(s * 70) * 2.2 : 0;
  const stripLen = 40 + n * 41; const shown = txt.slice(0, n) + (done ? '—' : '');
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + s * 0.012}) translate(${-W / 2},${-H / 2})`}>
    <defs><linearGradient id="lmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b5560" /><stop offset="1" stopColor="#10242b" /></linearGradient><radialGradient id="lmw" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#4a3f36" /><stop offset="1" stopColor="#0a0a0e" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#lmw)" /><rect y={780} width={W} height={300} fill="#1b1814" />
    <g transform={`translate(${jit},0)`}><rect x={1030} y={470} width={Math.max(40, stripLen)} height={84} fill="#f2f0e6" stroke="#bdb9a8" strokeWidth={2} />
      <text x={1046} y={528} fontFamily="IBM Plex Mono" fontWeight={700} fontSize={50} fill="#111" letterSpacing={1}>{shown}</text></g>
    <g transform="translate(110,330)"><rect width={940} height={470} rx={44} fill="url(#lmg)" stroke="#08141a" strokeWidth={8} />
      <rect x={60} y={50} width={560} height={110} rx={10} fill="#0d1a14" /><text x={80} y={125} fontFamily="IBM Plex Mono" fontWeight={500} fontSize={50} fill="#8fe39a" opacity={0.9}>{txt.slice(0, n)}{Math.floor(s * 2.5) % 2 ? '_' : ''}</text>
      {Array.from({length: 4}, (_, r) => Array.from({length: 9}, (_, c) => <rect key={r + '_' + c} x={50 + c * 92} y={220 + r * 60} width={72} height={42} rx={8} fill={n > 0 && s % 0.28 < 0.1 && (n * 7 + r * 3 + c) % 11 === 0 ? '#d8dee9' : '#1d3b45'} />))}
      <rect x={900} y={150} width={50} height={96} fill="#08141a" /></g>
  </g>);
}
// ---------- 06-057 the glass ----------
function GlassECU({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const reach = clamp((s - 0.6) / 4.6); const touch = clamp((s - 5.2) / 0.5); const flash = clamp((s - 6.4) / 1.4);
  const hx = lerp(-250, 1120, reach * reach * (3 - 2 * reach)); const hy = lerp(700, 560, reach);
  return (<g>
    <g transform={`translate(${W / 2},${H / 2}) scale(${1.6 + s * 0.05}) translate(${-1100},${-560})`}><AptMiniArt frame={frame} ts={s} /></g>
    <g opacity={0.5}><rect width={W} height={H} fill="rgba(180,215,255,0.12)" /><path d={`M 200 0 L 700 0 L 300 ${H} L 0 ${H} Z`} fill="rgba(255,255,255,0.07)" /></g>
    {reach > 0.72 && Array.from({length: 4}, (_, i) => { const u = clamp((s - 4.2 - i * 0.25) / 1.5); return u > 0 && u < 1 ? <ellipse key={i} cx={1080} cy={590} rx={u * 380} ry={u * 300} fill="none" stroke="rgba(190,225,255,0.6)" strokeWidth={5 * (1 - u)} /> : null; })}
    <g transform={`translate(${hx},${hy})`}><rect x={-540} y={-70} width={540} height={150} fill="#1c2430" transform="rotate(4)" /><ellipse rx={100} ry={74} fill="#9fb7d6" />{[-38, -12, 14, 40].map((o, i) => <rect key={i} x={30 + (i === 0 ? 20 : 0)} y={o - 16} width={110 - (i === 3 ? 20 : 0)} height={28} rx={14} fill="#9fb7d6" />)}</g>
    <rect width={W} height={H} fill="#fff" opacity={flash * flash} />
  </g>);
}
function nullPose(frame: number, id: string) {
  const b: any = {...NULL_BASE, breath: 0.15, slash: 30};
  const ts = frame / FPS;
  switch (id) {
    case '06-044': return {...b, back: 1, ...walkP(ts - t0(id) - 0.5)};
    case '06-045': return poseAt(frame, b, [[ln('D061') - 0.2, {slash: 22, head: -4, lookX: 5}, 'soft'], [ln('D062') - 0.2, {slash: 36, head: 5, lookX: 8}, 'soft']]);
    case '06-046': return {...b, back: 1, lean: 2};
    case '06-048': return poseAt(frame, b, [[ln('D063'), {slash: 20, head: -5, lean: 3}, 'soft'], [ln('D064') + 0.3, {slash: 34, head: 5, lookX: 6}, 'soft']]);
    case '06-049': return poseAt(frame, b, [[ln('D065'), {slash: 20, head: -3, lean: 3, lookY: 2}, 'soft'], [ln('D066'), {slash: 10, head: 0, lean: 5}, 'soft'], [ln('D067') - 0.2, {slash: 4, head: 3, lean: 2, aL1: 18, aR1: 18}, 'soft'], [ln('D068') + 0.5, {slash: 30, head: 5, lookX: -6}, 'soft']]);
    case '06-050': return poseAt(frame, b, [[t0(id) + 2, {slash: 34, head: 5, lookX: 6, lean: -3}, 'soft']]);
    case '06-051': return poseAt(frame, b, [[ln('D069'), {slash: 28, head: 4, lookX: 6}, 'soft'], [ln('D071'), {slash: 36, head: 5, aR1: 22, aR2: 50}, 'spring'], [ln('D074') - 0.2, {slash: 22, head: -4, aR1: 6, aR2: 4}, 'soft']]);
    case '06-052': return {...poseAt(frame, {...b, sit: 1, hide: 1, lookY: 5, head: -6, lean: 4, slash: 18}, [[ln('D076') + 4, {slash: 12, head: -9}, 'soft']])};
    case '06-053': return poseAt(frame, {...b, sit: 1, hide: 1, lean: 3}, [[ln('D077'), {slash: 28, head: 3, lookX: 6}, 'soft'], [ln('D079'), {slash: 36, head: 5}, 'spring'], [ln('D080'), {slash: 24, head: -4, lean: 6}, 'soft'], [ln('D080') + 5, {slash: 40, head: 2, lean: 0}, 'soft']]);
    case '06-054': return poseAt(frame, b, [[t0(id) + 1.2, {slash: 36, head: 6, lookY: 5}, 'soft'], [t0(id) + 2.4, {aR1: 52, aR2: 70}, 'io'], [t0(id) + 4.4, {aR1: 40, aR2: 130}, 'io']]);
    case '06-055': return {...b, back: 1, lookX: 0};
    case '06-056': return {...b, back: 1, lean: 1};
    case '06-057': return {...b, back: 1};
  }
  return b;
}
export function Scene6({frame}: {frame: number}) {
  const ts = frame / FPS; const id: string = shotAt(frame).id; const s0 = t0(id);
  if (id === '06-047') return <LabelMaker frame={frame} start={sStart(id)} />;
  if (id === '06-057') return <GlassECU frame={frame} start={sStart(id)} />;
  const toDoor = (id === '06-056') || (id === '06-049' && ts > ln('D068') - 0.5) ;
  const cam = camSeq(frame, [
    ['06-044', {x: 0, y: 2.3, z: -2.0, f: 1000}, {x: 0, y: 2.1, z: 3.0, f: 1100}, 'io'],
    ['06-045', {x: -0.2, y: 1.3, z: 7.0, f: 1900, ty: 25}, {x: -0.2, y: 1.3, z: 7.6, f: 1950, ty: 25}, 'lin'],
    ['06-046', {x: 0, y: 1.6, z: 4.5, f: 1500}, {x: 0, y: 1.55, z: 11.0, f: 1900}, 'io'],
    ['06-048', {x: 0, y: 1.3, z: 8.0, f: 1950, ty: 25}, {x: 0, y: 1.3, z: 8.5, f: 2000, ty: 25}, 'lin'],
    ['06-049', toDoor ? {x: 0, y: 1.3, z: 24.0, f: 1700, ty: 20} : {x: -0.8, y: 1.45, z: 8.6, f: 2500, ty: -5}, toDoor ? {x: 0, y: 1.3, z: 24.0, f: 1700, ty: 20} : {x: -0.8, y: 1.45, z: 9.8, f: 2650, ty: -5}, 'lin'],
    ['06-050', {x: 0, y: 1.35, z: 8.4, f: 1750, ty: 25}, {x: 0, y: 1.35, z: 8.9, f: 1800, ty: 25}, 'lin'],
    ['06-051', {x: 0, y: 1.35, z: 8.2, f: 1850, ty: 25}, {x: 0, y: 1.35, z: 8.6, f: 1900, ty: 25}, 'lin'],
    ['06-052', {x: 0, y: 1.25, z: 8.4, f: 1900, ty: 30}, {x: 0, y: 1.25, z: 8.9, f: 1950, ty: 30}, 'lin'],
    ['06-053', {x: -0.4, y: 1.4, z: 8.6, f: 2400, ty: 5}, {x: 0, y: 1.3, z: 7.0, f: 1700, ty: 25}, 'io'],
    ['06-054', {x: 0, y: 1.0, z: 11.2, f: 3200, ty: 40}, {x: 0, y: 1.0, z: 11.5, f: 3300, ty: 40}, 'lin'],
    ['06-055', {x: 0, y: 2.0, z: 3.0, f: 1100}, {x: 0, y: 2.0, z: 5.5, f: 1150}, 'lin'],
    ['06-056', {x: 0, y: 1.35, z: 25.0, f: 1800, ty: 20}, {x: 0, y: 1.35, z: 25.3, f: 1840, ty: 20}, 'lin'],
  ], 0.2);
  // breakers: galleries go dark in steps
  const clunk = [0.8, 2.0, 3.2, 4.4].map((d) => s0 + d); const bk = id === '06-055' ? clunk.filter((c) => ts > c).length : (ts < t0('06-055') ? 0 : 4);
  const dim = [1, 0.7, 0.45, 0.22, 0.08][bk]; const shelfLit = [1, 0.7, 0.45, 0.2, 0.05][bk];
  const doorOn = toDoor ? 1 : 0;
  const env = workshopEnv(cam, 1, dim, doorOn);
  const items: any[] = []; const Zs = 12.6;
  // benches, stool, rack
  items.push({z: 17.1, node: <Box key="bench" env={env} x0={-2.2} x1={2.2} y0={0} y1={1.0} z0={16.4} z1={17.8} base={[70, 54, 40]} top={[110, 86, 62]} />});
  items.push({z: 12.5, node: <Box key="rack" env={env} x0={2.0} x1={3.2} y0={0} y1={1.1} z0={12.2} z1={12.9} base={[60, 48, 38]} top={[90, 72, 54]} />});
  items.push({z: 12.4, node: <Box key="stool" env={env} x0={-1.9} x1={-1.4} y0={0} y1={0.62} z0={Zs - 0.25} z1={Zs + 0.25} base={[60, 50, 44]} top={[90, 76, 60]} />});
  // placed: NULL / EVA / VOID per shot
  let nPos: any = {x: -1.2, z: Zs}; let vSpot: any = null; let vPose: any = null; let ePos: any = null;
  const mir = (a: number) => ({...VOID_FORMS.blob, mirror: a});
  if (id === '06-044') nPos = {x: 0, z: lerp(7.0, 11.0, clamp((ts - s0) / 9))};
  if (id === '06-045') { vSpot = {x: 2.1, y: 1.1, z: 12.4, h: 0.95}; vPose = {...voidForm(frame, [[0, 'blob']]), lookX: -8, mouth: 0}; nPos = {x: -1.1, z: Zs}; }
  if (id === '06-046') nPos = {x: -1.6, z: 14.4};
  if (id === '06-048') { vSpot = {x: 1.9, y: 0, z: 13.0, h: 1.2}; vPose = voidForm(frame, [[0, 'blob']]); nPos = {x: -1.2, z: 13.0}; }
  if (id === '06-049') { nPos = toDoor ? {x: 0.6, z: 31.0} : {x: -1.3, z: 13.2}; if (toDoor) ePos = {x: 0, z: WK.len - 0.9}; }
  if (id === '06-050') { nPos = {x: -1.6, z: 13.0}; const m = clamp((ts - s0 - 0.8) / 6.5); vSpot = {x: 1.5, z: 13.0, h: lerp(1.4, 0.70, m)}; vPose = {...VOID_FORMS.blob, rx: lerp(60, 55, m), mirror: m * m, eye: 1, mouth: 0, lookX: -6, wob: 0.07 * (1 - m)}; }
  if (id === '06-051') { nPos = {x: -1.6, z: 13.0}; vSpot = {x: 1.6, z: 13.0, h: 0.70}; vPose = {...mir(1), lookX: 0}; }
  if (id === '06-052') { nPos = {x: -1.65, y: 0.62, z: Zs}; vSpot = {x: 1.6, z: 13.0, h: 0.70}; vPose = mir(1); }
  if (id === '06-053') { nPos = {x: -1.65, y: 0.62, z: Zs}; const k = clamp((ts - ln('D080')) / 6); const sh = ts < ln('D079') ? 0.70 : lerp(0.70, 0.40, clamp((ts - ln('D079')) / 2)) * (1 - 0.25 * k) ; const end = clamp((ts - (ln('D080') + 5.2)) / 0.8); vSpot = {x: 1.6, z: 13.0, h: lerp(sh, 1.0, end)}; vPose = {...VOID_FORMS.pebble, mirror: 1 - end}; if (end >= 1) vPose.rx = 36; }
  if (id === '06-054') {
    const u = clamp((ts - s0 - 1.6) / 1.2), pocket = clamp((ts - s0 - 4.0) / 0.7);
    nPos = {x: -1.35, z: 12.4}; const hx = -0.95, hy = 0.9;
    const jump = Math.sin(u * Math.PI) * 0.4; vSpot = {x: lerp(-0.3, hx, u), y: lerp(0.95, hy, u) + jump, z: 12.2, h: 0.9 * (1 - 0.7 * pocket)};
    vPose = {...VOID_FORMS.pebble, mirror: 0, lookX: -10}; if (pocket >= 1) vSpot = null;
  }
  if (id === '06-055') { nPos = {x: 0, z: 14.0}; }
  if (id === '06-056') { nPos = {x: -0.3, z: 33.0}; ePos = {x: 0.1, z: WK.len - 0.6}; }
  const np = nullPose(frame, id);
  if (id === '06-053' || id === '06-052') items.push(NullA(env, frame, nPos, np, {heldR: undefined}));
  else if (id !== '06-054' || true) items.push(NullA(env, frame, nPos, np));
  if (ePos) {
    const ep = id === '06-056' ? poseAt(frame, {...EVA_BASE, fore: 0, elb: 0.2, aR1: 12, aR2: 40, brow: 1}, [[ln('D083') - 0.2, {head: 4}, 'soft'], [ln('D085') - 0.2, {head: -3, brow: 2}, 'soft'], [ln('D088') - 0.4, {aL1: 168, aL2: 4, brow: 2, head: 3}, 'spring']]) : poseAt(frame, {...EVA_BASE, fore: 0, elb: 0.2, aR1: 12, aR2: 40}, [[ln('D068') - 0.1, {head: 3, brow: 2}, 'soft']]);
    items.push(EvaA(env, frame, ePos, ep));
  }
  if (vSpot && vPose) items.push(VoidA(env, frame, vSpot, vPose, {H0: 152}));
  // ticket on bench (06-052)
  const ticket = id === '06-052' ? <Quad cam={cam} p={[[-0.9, 1.005, 16.5], [-0.55, 1.005, 16.5], [-0.55, 1.005, 16.9], [-0.9, 1.005, 16.9]]} fill="#d8dee9" /> : null;
  return (<g>
    <Workshop env={env} ts={ts} frame={frame} items={items} shelfLit={shelfLit} doorLit={doorOn} dioArt={AptMiniArt} benchLit={bk < 3} over={ticket} />
    <FogBands frame={frame} k={0.05} col="170,150,120" />
  </g>);
}
