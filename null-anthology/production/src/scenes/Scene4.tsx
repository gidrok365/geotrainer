import React from 'react';
import {W, H, Env, proj, wallPt} from '../engine/world';
import {Corridor, CR, corridorEnv, Box2} from '../sets/Halls';
import {PlacardInsert} from '../engine/Inserts';
import {SysSign} from '../engine/System';
import {NullA, EvaA, VoidA} from '../engine/cast';
import {NULL_BASE, Null} from '../characters/Null';
import {EVA_BASE} from '../characters/Eva';
import {VOID_FORMS, voidForm} from '../characters/Void';
import {camSeq, sStart, sec, inShot, shotAt, talk, line} from '../lib/stage';
import {poseAt, clamp, lerp, T, FPS, RGB} from '../lib/math';
import {t0, ln, lend, walkP} from '../lib/dir';
import {FogBands} from '../engine/fx';
const BOXES: Box2[] = [
  {z: 6, side: 'L', col: [90, 170, 255]}, {z: 9.5, side: 'R', col: [255, 190, 100]}, {z: 13, side: 'L', col: [120, 210, 170]}, {z: 16.5, side: 'R', col: [200, 140, 255]},
  {z: 20, side: 'L', col: [255, 150, 120]}, {z: 23.5, side: 'R', col: [140, 190, 255]}, {z: 27, side: 'L', col: [255, 205, 110]},
];
const AMBER: RGB = [255, 170, 70];
// ---------- 2-D art for the smallest box: the man who answered (amber, mid-laugh) ----------
export function PhoneBoxArt({frame, ts}: {frame: number; ts: number}) {
  const laugh = Math.sin(ts * 9) * 0.5 + 0.5;
  return (<g>
    <defs><radialGradient id="pbg" cx="0.5" cy="0.3" r="0.9"><stop offset="0" stopColor="#ffcb7a" /><stop offset="0.6" stopColor="#c0742c" /><stop offset="1" stopColor="#3a1c10" /></radialGradient></defs>
    <rect width={W} height={H} fill="#07090e" />
    <rect x={260} y={90} width={1400} height={680} fill="url(#pbg)" stroke="#2a1c12" strokeWidth={26} />
    <rect x={286} y={640} width={1348} height={110} fill="#6b3d1f" />
    <path d="M 1000 520 q 300 -40 480 40 l 20 120 h -520 Z" fill="#7a4a2a" /><rect x={940} y={470} width={90} height={170} rx={30} fill="#7a4a2a" />
    <g transform="translate(1180,700) scale(1.0)"><Null p={{...NULL_BASE, sit: 1, hide: 1, lean: -2, head: -12 - laugh * 5, slash: 62, aR1: 150, aR2: 70, breath: 0.6 + laugh}} frame={frame} talk={0.35 * laugh} heldR="phoneDark" /></g>
    <rect x={420} y={180} width={190} height={300} fill="rgba(255,238,200,0.3)" stroke="#2a1c12" strokeWidth={10} />
    <rect x={1480} y={260} width={20} height={60} fill="#2a1c12" />
    <g transform="translate(300,800)"><rect width={1320} height={220} fill="#b59a5c" stroke="#4a3d1f" strokeWidth={6} />
      <text x={660} y={72} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={50} letterSpacing={9} fill="#2b2210">THE MAN WHO ANSWERED</text>
      <text x={660} y={130} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} letterSpacing={4} fill="#3d321a">CHOSE: TO ANSWER.</text>
      <text x={660} y={178} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} letterSpacing={4} fill="#3d321a">ACQUIRED: TODAY, 4:12 PM <tspan fontStyle="italic">(ANTICIPATED)</tspan></text></g>
  </g>);
}
function Clock412({x, y, r}: any) { const a = (412 / 60) % 12; const ma = 12 * 6; return (<g transform={`translate(${x},${y})`}><circle r={r} fill="#d8dee9" stroke="#2a2f3a" strokeWidth={r * 0.1} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.92} stroke="#2a2f3a" strokeWidth={r * 0.05} transform={`rotate(${i * 30})`} />)}<line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#1a1d26" strokeWidth={r * 0.08} strokeLinecap="round" transform={`rotate(${(4 + 12 / 60) * 30})`} /><line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#1a1d26" strokeWidth={r * 0.05} strokeLinecap="round" transform={`rotate(${12 * 6})`} /></g>); }
function nullPose(frame: number, id: string) {
  const b: any = {...NULL_BASE, breath: 0.15, slash: 30};
  switch (id) {
    case '04-032': return {...b, back: 1, ...walkP(frame / FPS - t0(id))};
    case '04-033': return poseAt(frame, b, [[ln('D042'), {slash: 36, head: 5}, 'soft']]);
    case '04-036': return poseAt(frame, b, [[ln('D044') - 0.1, {slash: 20, head: -3, lean: 2}, 'soft'], [ln('D045') + 0.2, {slash: 28, head: 3}, 'soft']]);
    case '04-037': return poseAt(frame, b, [[ln('D046') - 1.8, {head: -22, lookX: -6, slash: 36}, 'io'], [ln('D046') - 0.9, {head: 20, lookX: 6, slash: 38}, 'spring'], [ln('D046') - 0.1, {head: 0, slash: 26, lean: 2}, 'soft'], [ln('D047'), {head: 3, slash: 22}, 'soft']]);
    case '04-038': return poseAt(frame, b, [[ln('D048'), {slash: 36, head: 4, lean: 2}, 'soft'], [ln('D049') + 3, {slash: 20, head: -4, lean: 1}, 'soft']]);
    case '04-039': return poseAt(frame, {...b, lean: 2}, [[ln('D050'), {slash: 22, head: -3, lean: 2}, 'soft'], [ln('S003'), {slash: 10, head: 0, lean: 0}, 'soft'], [ln('D052') - 0.2, {slash: 22, head: 5, lean: -3, lookX: -4}, 'soft']]);
    case '04-040': return poseAt(frame, b, [[ln('D054'), {slash: 36, head: 4, lean: 3}, 'soft'], [ln('D055') + 0.2, {slash: 20, head: -5}, 'soft']]);
    case '04-041': return {...b, back: 1, ...walkP(frame / FPS - t0(id) - 0.4)};
    case '04-042': { const w = frame / FPS - (ln('D060') + 1.7); const p: any = poseAt(frame, b, [[ln('D057') - 0.1, {slash: 34, head: 4}, 'soft'], [ln('D059'), {slash: 36, head: -3}, 'soft'], [ln('D060') + 0.6, {slash: 20, head: 4}, 'soft']]); return w > 0 ? {...p, back: 1, ...walkP(w)} : p; }
  }
  return b;
}
function evaPose(frame: number, id: string) {
  const b: any = {...EVA_BASE, breath: 0.15, fore: 0, elb: 0.2, aR1: 14, aR2: 52};
  switch (id) {
    case '04-032': return {...b, back: 1, ...walkP(frame / FPS - t0(id) - 0.3, 6.1, 0.8)};
    case '04-033': return poseAt(frame, b, [[ln('D043') - 0.1, {head: 3, brow: 1}, 'soft']]);
    case '04-036': return poseAt(frame, b, [[ln('D045') - 0.1, {head: 3, brow: 1, lookX: -3}, 'soft']]);
    case '04-037': return poseAt(frame, b, [[ln('D047') - 0.1, {head: -3, brow: 1}, 'soft']]);
    case '04-038': return poseAt(frame, b, [[ln('D049') - 0.2, {head: 4, brow: 2}, 'soft'], [ln('D049') + 2.3, {head: -2, brow: 3, lookX: 3}, 'soft']]);
    case '04-039': return poseAt(frame, b, [[ln('D051') - 0.3, {head: 6, brow: 3, lookX: -4}, 'soft']]);
    case '04-040': return poseAt(frame, b, [[ln('D053') + 2, {brow: 2, head: -3}, 'soft']]);
    case '04-041': return {...b, back: 1, ...walkP(frame / FPS - t0(id) - 0.2, 6.1, 0.8)};
    case '04-042': { const w = frame / FPS - (ln('D060') + 2.6); const p: any = poseAt(frame, b, [[ln('D056'), {head: 3, brow: 1}, 'soft'], [ln('D058'), {head: -2, lookX: 3}, 'soft'], [ln('D060'), {head: 4, brow: 2, lookX: -4}, 'soft']]); return w > 0 ? {...p, back: 1, ...walkP(w, 5.6, 0.7)} : p; }
  }
  return b;
}
export function Scene4({frame}: {frame: number}) {
  const ts = frame / FPS; const sh = shotAt(frame); const id: string = sh.id;
  if (id === '04-034') { const u = sec(frame, id); return <g transform={`translate(${W / 2},${H / 2}) scale(${1 + u * 0.01}) translate(${-W / 2},${-H / 2})`}><PhoneBoxArt frame={frame} ts={ts} /></g>; }
  if (id === '04-035') return <PlacardInsert frame={frame} start={sStart(id)} title="THE MAN WHO ANSWERED" chose="CHOSE: TO ANSWER." extraLine="" cost={['NONE RECORDED.']} flapKeys={[[0, 0], [0.9, 0], [1.8, 1], [3.0, 1], [3.25, 0], [4.3, 0], [4.35, 0], [5.4, 1], [8, 1]]} tone={[205, 170, 100]} />;
  const cam = camSeq(frame, [
    ['04-032', {x: 0, y: 1.55, z: 0.5, f: 1250}, {x: 0, y: 1.55, z: 3.6, f: 1300}, 'io'],
    ['04-033', {x: 0, y: 1.35, z: 6.2, f: 1700, ty: 25}, {x: 0, y: 1.35, z: 6.6, f: 1740, ty: 25}, 'lin'],
    ['04-036', {x: 0, y: 1.35, z: 8.0, f: 1750, ty: 25}, {x: 0, y: 1.35, z: 8.4, f: 1780, ty: 25}, 'lin'],
    ['04-037', {x: -0.5, y: 1.4, z: 10.0, f: 1800, ty: 20}, {x: 0.3, y: 1.4, z: 10.4, f: 1800, ty: 20}, 'lin'],
    ['04-038', {x: 0, y: 1.35, z: 11.6, f: 1750, ty: 25}, {x: 0, y: 1.35, z: 12.0, f: 1780, ty: 25}, 'lin'],
    ['04-039', {x: 0, y: 1.45, z: 12.8, f: 2500, ty: -5}, {x: 0, y: 1.45, z: 13.8, f: 2650, ty: -5}, 'io'],
    ['04-040', {x: 0.2, y: 1.35, z: 14.0, f: 1800, ty: 25}, {x: 0.2, y: 1.35, z: 14.5, f: 1850, ty: 25}, 'lin'],
    ['04-041', {x: 0, y: 1.5, z: 16.0, f: 1300}, {x: 0, y: 1.5, z: 20.0, f: 1380}, 'io'],
    ['04-042', {x: 0, y: 1.35, z: 22.4, f: 1700, ty: 25}, {x: 0, y: 1.35, z: 22.8, f: 1700, ty: 25}, 'lin'],
  ], 0.25);
  const sysOn = (id === '04-039') ? clamp(1 - Math.abs(ts - ln('S003') - 1.2) / 1.6) : 0;
  const env = corridorEnv(cam, 1 - sysOn * 0.35);
  const items: any[] = []; const Zc = cam.z;
  const front = {nx: -0.75, ex: 0.75};
  let nz = Zc + 5.8, ez = Zc + 5.8, nx = front.nx, ex = front.ex;
  if (id === '04-032') { const w = Math.max(0, ts - t0(id)); nz = lerp(5, 14, clamp(w / 8)) - 0.0; ez = nz - 0.9; nx = -0.6; ex = 0.5; }
  if (id === '04-041') { const w = Math.max(0, ts - t0(id)); nz = lerp(Zc + 4, Zc + 8.5, clamp(w / 8)); ez = nz - 0.9; nx = -0.5; ex = 0.5; }
  if (id === '04-042') { const w = Math.max(0, ts - (ln('D060') + 1.7)); nz = Zc + 5.8 + w * 1.1; const w2 = Math.max(0, ts - (ln('D060') + 2.6)); ez = Zc + 5.8 + w2 * 0.9; }
  if (id === '04-039') { nx = -0.5; ex = 0.9; nz = Zc + 5.0; ez = Zc + 5.6; }
  if (id === '04-040') { nx = -1.0; ex = 0.0; }
  const mini = id === '04-039';
  items.push(NullA(env, frame, {x: nx, z: nz, h: mini ? 1.85 : 1.85}, nullPose(frame, id)));
  items.push(EvaA(env, frame, {x: ex, z: ez}, evaPose(frame, id)));
  if (id === '04-040') {
    const f = voidForm(frame, [[0, {...VOID_FORMS.blob, rx: 30, ry: 14}], [t0(id) + 0.4, {...VOID_FORMS.blob, rx: 30, ry: 14}], [t0(id) + 2.2, 'salesman', 'spring']], {squash: 0});
    const g = f as any; g.squash = Math.sin(ts * 5) * 0.06; g.lookX = -6; g.mouth = 0;
    items.push(VoidA(env, frame, {x: 1.45, z: Zc + 5.3, h: 1.55 + 0.4 * clamp((ts - t0(id) - 1.5) / 4)}, g));
  }
  const boxes = BOXES;
  // wall clocks for 04-037: 4:12 on both sides
  const clocks = id === '04-037' ? (() => { const wl = wallPt('L', CR.hw, CR.len), wr = wallPt('R', CR.hw, CR.len); const a = proj(cam, wl(13, 2.3)), b = proj(cam, wr(17, 2.3)); return <g>{<Clock412 x={a.x} y={a.y} r={a.s * 0.26} />}{<Clock412 x={b.x} y={b.y} r={b.s * 0.26} />}</g>; })() : null;
  const doorTxt = (id === '04-041' || id === '04-042' || id === '04-040') && false;
  const dpos = proj(cam, [0, 1.45, CR.len]);
  const sign = id === '04-041' || id === '04-042' ? (<g transform={`translate(${dpos.x},${dpos.y - dpos.s * 0.9})`}><rect x={-dpos.s * 0.7} y={-dpos.s * 0.28} width={dpos.s * 1.4} height={dpos.s * 0.56} fill="#e5e9f0" stroke="#4c566a" strokeWidth={2} /><text y={-dpos.s * 0.03} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={dpos.s * 0.17} letterSpacing={dpos.s * 0.02} fill="#1f2430">STAFF ONLY</text><text y={dpos.s * 0.17} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={dpos.s * 0.09} letterSpacing={dpos.s * 0.015} fill="#3b4252">FUTURE ACQUISITIONS</text></g>) : null;
  const whip = id === '04-037' && ts > ln('D046') - 1.1 && ts < ln('D046') - 0.75;
  return (<g style={whip ? {filter: 'blur(10px)'} : undefined}>
    <Corridor env={env} frame={frame} ts={ts} boxes={boxes} items={items} doorGlow={0.6} over={<g>{clocks}</g>} />
    {sign}
    <FogBands frame={frame} k={0.06} />
  </g>);
}
// ---------- scene 5: signs appear ----------
export function Scene5({frame}: {frame: number}) {
  const ts = frame / FPS; const id = '05-043'; const w = Math.max(0, ts - t0(id));
  const cam = camSeq(frame, [[id, {x: 0, y: 1.45, z: 23.0, f: 1500}, {x: 0, y: 1.45, z: 25.0, f: 1560}, 'io']], 0.2);
  const env = corridorEnv(cam, 0.9);
  const nz = lerp(27.0, 32.6, clamp(w / 13)); const ez = lerp(26.2, 29.6, clamp(w / 8.5)); const eStop = clamp((w - 8.5) / 1);
  const np: any = {...NULL_BASE, back: 1, ...(w < 13 ? walkP(w) : {}), ...(w >= 13 ? {head: 4} : {})};
  const ep: any = {...EVA_BASE, back: 1, fore: 0, elb: 0.2, aR1: 14, aR2: 52, ...(w < 8.5 ? walkP(w - 0.2, 6.1, 0.8) : {head: -3})};
  const items = [NullA(env, frame, {x: 0.0, z: nz}, np), EvaA(env, frame, {x: 0.5, z: ez}, ep)];
  const door = proj(cam, [0, 1.2, CR.len]);
  const S = (k: string, x: number, y: number, size: number, rot = 0) => <SysSign key={k} frame={frame} text={line(k).text.replace(/\.$/, '.')} start={line(k).start} x={x} y={y} size={size} rot={rot} />;
  return (<g>
    <Corridor env={env} frame={frame} ts={ts} boxes={[]} items={items} doorGlow={0.4 + 0.2 * Math.sin(ts)} over={<g>
      {S('S004', door.x, door.y - door.s * 1.15, door.s * 0.2)}
      {S('S005', door.x - door.s * 2.8, door.y - door.s * 0.2, door.s * 0.15, -4)}
      {S('S006', door.x + door.s * 2.8, door.y - door.s * 0.1, door.s * 0.15, 3)}
      {S('S007', door.x, door.y + door.s * 0.3, door.s * 0.2)}
    </g>} />
    <FogBands frame={frame} k={0.05} />
  </g>);
}
