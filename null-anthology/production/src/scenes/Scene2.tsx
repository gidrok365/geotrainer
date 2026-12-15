import React from 'react';
import {proj, W, H, V3, illum} from '../engine/world';
import {Lobby, lobbyEnv, LB} from '../sets/Lobby';
import {Actor} from '../engine/Actor';
import {Null, NULL_BASE, NULL_H} from '../characters/Null';
import {Void, voidForm} from '../characters/Void';
import {Eva, EVA_BASE, EVA_H} from '../characters/Eva';
import {camSeq, sStart, sEnd, sec, inShot, talk, shot, line} from '../lib/stage';
import {T, poseAt, clamp, lerp, FPS, rnd} from '../lib/math';
import {FogBands} from '../engine/fx';
const t0 = (id: string) => sStart(id) / FPS;
const ln = (id: string) => line(id).start / FPS;     // seconds
export const ticketShown = (frame: number) => frame >= sStart('02-012');
// ------- Eva (bench, then standing) -------
export function evaPose(frame: number) {
  const ts = frame / FPS; const a = t0('02-014'); const b = t0('02-015'); const q = {...EVA_BASE, sit: 1, hide: 1, breath: 0.15, fore: 0, elb: 0.2};
  const lookNull = {head: 5, lookX: -3, brow: 1};
  if (frame < sStart('02-014')) return {...q, ikR: 1, tRx: 40, tRy: -150, aL1: 10, aL2: 30, head: -4, lookX: 5, lookY: -1};
  const d15 = ln('D015');
  const seated = poseAt(frame, {...q, ikR: 1, tRx: 44, tRy: -170, aL1: 14, aL2: 40}, [
    [ln('D011') - 0.2, {head: -6, lookX: 7, lookY: -3}, 'soft'], [ln('D012') + 0.2, {head: 4, lookX: -4, lookY: 0}, 'soft'], [ln('D013'), {head: 6, brow: 2, lean: -3}, 'soft'],
    [ln('D014') + 0.3, {head: 3, lookX: -4, lean: 1}, 'soft'], [d15 - 0.5, {tRx: 20, tRy: -230, aL1: 16}, 'io'], [d15 + 0.1, {head: 6, brow: 3, lean: -4, tRx: 16, tRy: -250}, 'spring'], [ln('D017') - 0.4, {lean: 6, head: 2, tRy: -170, tRx: 40}, 'io'],
  ]);
  if (frame < sStart('02-015') + 0.9 * FPS) return seated;
  const u = clamp((ts - (t0('02-015') + 0.9)) / 0.9);
  const walkStart = t0('02-015') + 3.0; const wt = Math.max(0, ts - walkStart);
  const base = {...EVA_BASE, back: wt > 0.4 ? 1 : 0, ikR: u < 1 ? 1 : 0, tRx: 40, tRy: -170, sit: u < 0.5 ? 1 : 0, hide: u < 0.5 ? 1 : 0};
  const p = poseAt(frame, base, [[t0('02-015') + 0.9, {lean: 4}, 'io'], [t0('02-015') + 1.9, {lean: 0}, 'io']]);
  if (wt > 0) { p.walk = wt * 6.2; p.walkAmp = 0.8; p.bob = Math.abs(Math.sin(wt * 6.2)) * -2; p.aL1 = 8 + Math.sin(wt * 6.2) * 10; p.aR1 = 8 - Math.sin(wt * 6.2) * 10; p.ikR = 0; p.lean = 2; }
  return p;
}
export function evaPos(frame: number): {x: number; y: number; z: number} {
  const ts = frame / FPS; const a = t0('02-015'); const stand = a + 0.9;
  if (frame < stand * FPS) return {x: -2.15, y: -0.38, z: 24.75};
  const u = clamp((ts - stand) / 0.9); const y = lerp(-0.38, 0, u * u * (3 - 2 * u));
  const wt = Math.max(0, ts - (a + 3.0)); const sp = wt * 0.9;
  return {x: lerp(-2.15, -5.7, clamp(wt / 5.2)), y, z: lerp(24.75, 27.0, clamp(wt / 5.2))};
}
export function nullLobbyPose(frame: number) {
  const ts = frame / FPS; let p: any = {...NULL_BASE, breath: 0.1};
  if (frame < sStart('02-011')) { const w = ts - t0('02-010'); return {...p, back: 1, walk: w * 6.6, walkAmp: 0.85, bob: Math.abs(Math.sin(w * 6.6)) * -2.2, lean: 2, aL1: 8 + Math.sin(w * 6.6) * 11, aR1: 8 - Math.sin(w * 6.6) * 11}; }
  if (frame < sStart('02-013')) {
    const a = t0('02-011');
    return poseAt(frame, {...p, slash: 30}, [[ln('D004') - 0.2, {lean: 2, head: -3, slash: 24, lookX: 4}, 'soft'], [ln('D005'), {slash: 34, head: 3, aL1: 18, aL2: 50, lean: -2}, 'spring'], [ln('D005') + 1.6, {aL1: 6, aL2: 3, slash: 28}, 'io'],
      [ln('D007'), {slash: 22, head: -6, lookY: 4, lean: 5}, 'soft'], [ln('D009'), {slash: 40, head: 5, lean: -2, aR1: 26, aR2: 100}, 'spring'], [ln('D010') + 0.4, {slash: 18, head: -3, aR1: 8, aR2: 4}, 'soft']]);
  }
  if (frame < sStart('02-014')) return {...p, back: 1};
  const f = poseAt(frame, {...p, slash: 30, head: 0}, [[ln('D012'), {slash: 36, head: 4, aR1: 12, aR2: 60}, 'spring'], [ln('D013') + 0.5, {slash: 26, aR1: 6, aR2: 3}, 'io'], [ln('D014'), {slash: 20, head: 6, lean: 3}, 'soft'], [ln('D015') + 0.5, {slash: 12, head: -5, lean: -2}, 'spring'], [ln('D016'), {slash: 24, head: 3, lean: 0}, 'soft'], [ln('D017') + 0.3, {slash: 38, head: 5, aL1: 10}, 'spring']]);
  const wt = ts - (t0('02-015') + 3.0);
  if (wt > 0) { return {...NULL_BASE, back: 1, walk: wt * 6.2, walkAmp: 0.85, bob: Math.abs(Math.sin(wt * 6.2)) * -2.2, aL1: 8 + Math.sin(wt * 6.2) * 11, aR1: 8 - Math.sin(wt * 6.2) * 11, lean: 2}; }
  return f;
}
export function nullLobbyPos(frame: number): V3 {
  const ts = frame / FPS; const a = t0('02-010');
  if (frame < sStart('02-011')) return [lerp(0, 2.0, clamp((ts - a) / 6)), 0, lerp(1.5, 9.8, clamp((ts - a) / 6))];
  if (frame < sStart('02-013')) return [2.15, 0, 11.4];
  if (frame < sStart('02-014')) return [2.15, 0, 11.4];
  const wt = Math.max(0, ts - (t0('02-015') + 3.0));
  return [lerp(-0.35, -5.3, clamp(wt / 5.5)), 0, lerp(23.9, 26.6, clamp(wt / 5.5))];
}
const Coat = ({cam, p, sc}: any) => (<g transform={`translate(${p.x},${p.y}) scale(${sc})`}><path d="M -36 -300 Q 0 -312 36 -300 C 42 -230 54 -150 54 -90 Q 0 -84 -54 -90 C -54 -150 -42 -230 -36 -300 Z" fill="#2E3440" stroke="#444c5e" strokeWidth={2} /><line x1={0} y1={-296} x2={0} y2={-92} stroke="#444c5e" strokeWidth={2} /></g>);
export function Scene2({frame}: {frame: number}) {
  const ts = frame / FPS;
  const cam = camSeq(frame, [
    ['02-010', {x: 0, y: 1.55, z: -0.9, f: 1500}, {x: 0.35, y: 1.5, z: 3.0, f: 1500}, 'io'],
    ['02-011', {x: 3.4, y: 1.5, z: 4.6, f: 1750, ty: 20}, {x: 3.4, y: 1.5, z: 5.4, f: 1800, ty: 20}, 'lin'],
    ['02-012', {x: 3.4, y: 1.5, z: 5.4, f: 1800, ty: 20}, {x: 3.4, y: 1.5, z: 6.0, f: 1850, ty: 20}, 'lin'],
    ['02-013', {x: -1.2, y: 1.15, z: 10.0, f: 1500, ty: 40}, {x: -1.0, y: 1.5, z: 17.2, f: 1500, ty: -10}, 'io'],
    ['02-014', {x: -1.25, y: 1.3, z: 18.6, f: 1850, ty: 30}, {x: -1.25, y: 1.3, z: 19.4, f: 1900, ty: 30}, 'lin'],
    ['02-015', {x: -1.8, y: 1.25, z: 17.5, f: 1800}, {x: -2.6, y: 1.3, z: 15.5, f: 1700}, 'io'],
  ], 0.35);
  const flick = frame > sStart('02-013') && frame < sStart('02-013') + 4 ? 1 : 0;
  const env = lobbyEnv(cam, flick);
  // 02-011 coat gag
  const np = nullLobbyPos(frame), ep = evaPos(frame);
  const vt = (id: string) => ts - ln(id);
  const vpose = voidForm(frame, [[0, 'attendant']], {bowSlide: 0});
  vpose.bowSlide = Math.sin(ts * 1.1) * 3 + (frame > sStart('02-015') + 11 * FPS ? Math.min(40, (frame - sStart('02-015') - 11 * FPS) * 3) : 0);
  const inCounter = frame >= sStart('02-011') && frame < sStart('02-013');
  const vp2 = poseAt(frame, {...vpose}, [[ln('D004') - 0.4, {squash: 0.0, lookX: -6}, 'soft'], [ln('D006'), {squash: 0.1, lookX: -8, mouth: 2}, 'soft'], [ln('D006') + 1.8, {squash: 0, mouth: 0}, 'io'], [ln('D008'), {lookX: -10, mouth: 2, squash: 0.15}, 'spring'], [ln('D010') + 0.5, {squash: 0, mouth: 2}, 'soft']]);
  const vtalk = talk(['VOID'], frame);
  const actors = [
    {z: 13.9, node: <Actor key="void" id="v" env={env} x={4.7} z={13.9} h={2.05} H0={152} frame={frame} reflect={0} cast={0.3} lag={4}
        render={(f, sh, tint) => <Void p={vp2} frame={f} shadow={sh} tint={tint} talk={vtalk} />} />},
    {z: np[2], node: <Actor key="null" id="n" env={env} x={np[0]} z={np[2]} h={1.85} H0={NULL_H} frame={frame} lag={10}
        render={(f, sh, tint, rim) => <Null p={nullLobbyPose(frame)} frame={f} shadow={sh} tint={tint} rim={rim} talk={talk(['NULL'], frame)} />} />},
    {z: ep.z, node: <Actor key="eva" id="e" env={env} x={ep.x} y={ep.y} z={ep.z} h={1.68} H0={EVA_H} frame={frame} lag={10} reflect={0.15}
        render={(f, sh, tint, rim) => <Eva p={evaPose(frame)} frame={f} shadow={sh} tint={sh ? tint : Object.assign(tint.map((v: number, i: number) => v * 0.4 + 0.46), {fog: tint.fog})} rim={rim} talk={talk(['EVA'], frame)} heldR={'pen'} />} />},
  ];
  // coat gag: the coat leaves NULL and slides to the counter
  let coatNode: React.ReactNode = null;
  if (frame >= sStart('02-011')) {
    const c0 = ln('D006') + 0.35; const u = clamp((ts - c0) / 1.3);
    if (ts > c0 - 0.05 && ts < c0 + 3.2) {
      const a = proj(cam, [2.15, 1.0, 11.4]), b = proj(cam, [4.2, 1.18, 12.1]); const sc = lerp(a.s, b.s, u) / 470 * 1.0;
      const arcY = -Math.sin(u * Math.PI) * 50;
      coatNode = <g opacity={ts > c0 + 1.8 ? clamp(1 - (ts - c0 - 1.8) / 0.4) : 1}><Coat cam={cam} p={{x: lerp(a.x, b.x, u), y: lerp(a.y + 60, b.y + 120, u) + arcY}} sc={sc * 1.0} /></g>;
    }
  }
  const ticketNode = (() => { // ticket slap on the counter: INSERT first half of 02-012
    if (!inShot(frame, '02-012')) return null; const s = sec(frame, '02-012'); if (s > 2.4) return null;
    const drop = T(frame, [[t0('02-012'), -700, 'lin'], [t0('02-012') + 0.35, 0, 'in'], [t0('02-012') + 0.5, -26, 'out'], [t0('02-012') + 0.65, 0, 'in']]);
    const k = clamp(s / 0.2) * clamp((2.4 - s) / 0.3);
    return (<g opacity={k}>
      <rect width={W} height={H} fill="#0a1018" opacity={0.0} />
      <g transform={`translate(960,${560 + drop}) rotate(-6)`}>
        <ellipse cx={20} cy={180} rx={380} ry={36} fill="rgba(0,0,0,0.55)" style={{filter: 'blur(18px)'}} />
        <path d="M -300 -210 H 300 V -50 a 36 36 0 0 0 0 100 V 210 H -300 V 50 a 36 36 0 0 0 0 -100 Z" fill="#D8DEE9" stroke="#4C566A" strokeWidth={4} transform="translate(0,0)" />
        <text x={0} y={-140} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} letterSpacing={14} fill="#3B4252">COAT CHECK</text>
        <text x={0} y={120} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={330} fill="#1F2430">0</text>
        <line x1={-250} y1={160} x2={250} y2={160} stroke="#8892a6" strokeWidth={3} strokeDasharray="10 12" />
      </g>
      {s > 0.35 && s < 0.7 && <ellipse cx={960} cy={760} rx={clamp((s - 0.35) / 0.2) * 520} ry={30} fill="rgba(180,210,235,0.18)" style={{filter: 'blur(10px)'}} />}
    </g>);
  })();
  const lift = frame < sStart('02-013') + 5.4 * FPS ? 1 : (ts - t0('02-013') > 5.4 && ts - t0('02-013') < 5.55 ? 0.5 : (ts - t0('02-013') > 5.55 ? 0 : 1));
  const flicker = ts - t0('02-013') > 5.15 && ts - t0('02-013') < 5.6 && Math.floor(frame / 2) % 2 === 0 ? 1 : lift;
  const finalLift = frame >= sStart('02-013') ? (ts - t0('02-013') < 5.3 ? 1 : (ts - t0('02-013') < 5.7 ? flicker * (Math.floor(frame / 2) % 2) : 0)) : 1;
  return (
    <g>
      <Lobby env={env} frame={frame} actors={actors} t={ts} lift={frame >= sStart('02-014') ? 0 : finalLift} />
      {coatNode}
      <FogBands frame={frame} k={0.07} />
      {ticketNode}
    </g>
  );
}
