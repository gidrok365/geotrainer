import React from 'react';
import {W, H, Env} from '../engine/world';
import {Gallery, GL, galleryEnv} from '../sets/Halls';
import {AstroArt, ProdigyArt, BelovedArt} from '../sets/Dioramas';
import {PlacardInsert, TabletECU} from '../engine/Inserts';
import {NullA, EvaA, VoidA} from '../engine/cast';
import {NULL_BASE} from '../characters/Null';
import {EVA_BASE} from '../characters/Eva';
import {Void, VOID_FORMS} from '../characters/Void';
import {camSeq, sStart, sec, inShot, shotAt, talk} from '../lib/stage';
import {poseAt, clamp, lerp, T, FPS, rnd, RGB} from '../lib/math';
import {t0, ln, lend, walkP} from '../lib/dir';
import {voidForm} from '../characters/Void';
import {FogBands} from '../engine/fx';
const Z = GL.len - 5.6;           // actors' stand line in front of the diorama
const COLS: Record<string, RGB> = {astro: [150, 200, 255], prodigy: [255, 190, 110], beloved: [255, 120, 170]};
const SIDE: Record<string, RGB[]> = {astro: [[255, 190, 90], [255, 110, 160], [100, 220, 190], [140, 160, 255]]};
function dioOf(id: string) { const n = +id.slice(3); return n <= 22 ? 'astro' : n <= 26 ? 'prodigy' : 'beloved'; }
const lookAt = (x: number) => ({head: x * 4, lookX: x * 3});
// ---------- NULL ----------
function nullPose(frame: number, id: string) {
  const b: any = {...NULL_BASE, breath: 0.15};
  switch (id) {
    case '03-016': { const w = frame / FPS - t0('03-016'); return {...b, back: 1, ...walkP(w), }; }
    case '03-017': return {...b, back: 1, lean: 1};
    case '03-018': return poseAt(frame, {...b, slash: 32, head: 0, lookX: 3}, [[ln('D018'), {slash: 26, head: -3, lean: 2}, 'soft'], [ln('D020'), {slash: 36, head: 4, lean: -1, aR1: 12, aR2: 40}, 'soft'], [ln('D020') + 1.5, {aR1: 5, aR2: 3}, 'io'], [ln('D022') - 0.2, {slash: 42, head: 5, lean: -2}, 'spring'], [ln('D022') + 1.2, {slash: 30, head: 0, lean: 0}, 'soft']]);
    case '03-019': return poseAt(frame, {...b, slash: 30, lookX: 4, head: 3, ikR: 0}, [[ln('D023') + 0.5, {lean: 5, slash: 20, aR1: 40, aR2: 10}, 'soft'], [ln('D024') - 0.35, {aR1: 78, aR2: 6, lean: 8, slash: 14}, 'io'], [ln('D024') + 0.05, {aR1: 38, aR2: 90, lean: 2, slash: 40, head: -4}, 'spring'], [ln('D024') + 1.2, {aR1: 6, aR2: 30, slash: 30, head: 4}, 'io']]);
    case '03-022': return poseAt(frame, {...b, slash: 34, head: 2}, [[ln('D025'), {slash: 24, head: 5}, 'soft'], [ln('D027'), {slash: 34, head: -3, lean: 2}, 'soft'], [ln('D028') + 0.8, {slash: 22, head: 4, lean: -2}, 'soft']]);
    case '03-023': return {...b, back: 1};
    case '03-024': return poseAt(frame, {...b, slash: 30}, [[ln('D029'), {slash: 22, head: -4, lean: 2, lookY: 3}, 'soft'], [ln('D031'), {slash: 40, head: 5, lean: -1}, 'spring']]);
    case '03-025': return poseAt(frame, {...b, slash: 30}, [[ln('D032'), {slash: 24, head: 3, lookX: 4}, 'soft']]);
    case '03-026': return poseAt(frame, {...b, slash: 30, lean: 3, head: -2}, [[ln('D033') - 0.3, {slash: 18, head: -6, lookY: 3, lean: 5}, 'soft'], [ln('D033') + 3, {slash: 14}, 'soft']]);
    case '03-027': return {...b, back: 1};
    case '03-028': return poseAt(frame, {...b, slash: 32}, [[ln('D036'), {slash: 22, head: -4, lean: 3}, 'soft']]);
    case '03-030': return poseAt(frame, {...b, slash: 20, lean: 5, head: -4, lookY: 3}, [[t0('03-030') + 5, {slash: 12, lean: 7}, 'soft']]);
    case '03-031': { const w = frame / FPS - (ln('D041') + 2.4); const p: any = poseAt(frame, {...b, slash: 28}, [[ln('D038'), {slash: 24, head: 4}, 'soft'], [ln('D040'), {slash: 38, head: -3, lean: 1}, 'soft'], [ln('D041') + 0.6, {slash: 14, head: 6, lean: -3}, 'spring']]); return w > 0 ? {...p, back: 1, ...walkP(w)} : p; }
  }
  return b;
}
function evaPose(frame: number, id: string) {
  const b: any = {...EVA_BASE, breath: 0.15, fore: 0, elb: 0.2, aR1: 14, aR2: 52, aL1: 8, aL2: 3};
  switch (id) {
    case '03-016': { const w = frame / FPS - t0('03-016'); return {...b, back: 1, ...walkP(w - 0.25, 6.3, 0.8), aR2: 52}; }
    case '03-017': return {...b, back: 1};
    case '03-018': return poseAt(frame, b, [[ln('D019'), {head: 5, brow: 2}, 'soft'], [ln('D021'), {head: -3, brow: 3, lean: 2}, 'soft'], [ln('D022'), {head: 4, brow: 1}, 'soft']]);
    case '03-019': { const s = ln('D024'); return poseAt(frame, b, [[s - 0.45, {aL1: 20, aL2: 40}, 'io'], [s - 0.05, {aL1: 128, aL2: 8, lean: -4, head: 2}, 'spring'], [s + 0.12, {aL1: 70, aL2: 20}, 'spring'], [s + 1.0, {aL1: 8, aL2: 3, brow: 0}, 'io']]); }
    case '03-022': return poseAt(frame, b, [[ln('D026'), {head: 5, brow: 2}, 'soft'], [ln('D028'), {head: -2, brow: 1, lean: 2}, 'soft']]);
    case '03-023': return {...b, back: 1};
    case '03-024': return poseAt(frame, b, [[ln('D030') - 0.4, {head: 8, lean: -3, brow: 4, mouth: 1}, 'spring'], [ln('D030') + 1.4, {head: 4, brow: 2}, 'soft']]);
    case '03-026': return poseAt(frame, b, [[ln('D033') + 1.2, {head: 6, lookX: -4, brow: 2}, 'soft'], [ln('D033') + 4, {head: 8, lookX: -4, lean: 2}, 'soft']]);
    case '03-028': return poseAt(frame, b, [[ln('D037') - 0.3, {head: 4, brow: 3, lookX: 3}, 'soft']]);
    case '03-030': return poseAt(frame, b, [[t0('03-030') + 5.2, {head: 5, lookX: -4, brow: 2}, 'soft']]);
    case '03-031': { const w = frame / FPS - (ln('D041') + 0.9); const p: any = poseAt(frame, b, [[ln('D039'), {head: 3, brow: 1}, 'soft'], [ln('D041'), {head: -3, brow: 2, lean: 2}, 'soft']]); return w > 0 ? {...p, back: 1, ...walkP(w, 6.0, 0.8)} : p; }
  }
  return b;
}
export function Scene3({frame}: {frame: number}) {
  const ts = frame / FPS; const sh = shotAt(frame); const id: string = sh.id; const dio = dioOf(id);
  const art = dio === 'astro' ? AstroArt : dio === 'prodigy' ? ProdigyArt : BelovedArt;
  // inserts
  if (id === '03-020' || id === '03-026' && sec(frame, id) < 6.2 || id === '03-030' && sec(frame, id) < 4.2) {
    if (id === '03-020') return <PlacardInsert frame={frame} start={sStart(id)} title="THE ASTRONAUT" chose="CHOSE: TO SIGN THE APPLICATION. AGE 19." cost={['ELEVEN BIRTHDAYS.', 'ONE FUNERAL, ATTENDED AT A DELAY OF 1.3 SECONDS.']} flapT={[1.2, 2.1, null, null]} />;
    if (id === '03-026') return <PlacardInsert frame={frame} start={sStart(id)} title="THE PRODIGY" chose="CHOSE: TO KEEP PRACTICING. AGE 14." cost={['EVERY EVENING FOR THIRTY-ONE YEARS.', 'HE HAS NOT STAYED UNTIL THE END OF A SINGLE DINNER.']} flapT={[0.6, 1.4, null, null]} tone={[200, 150, 90]} />;
    return <PlacardInsert frame={frame} start={sStart(id)} title="THE BELOVED" chose="CHOSE: TO SAY WHAT THEY WANTED TO HEAR. AGE 23." cost={['NO ONE HAS TOLD HIM THE TRUTH SINCE 2011.']} flapT={[0.8, 1.7, null, null]} tone={[210, 140, 150]} />;
  }
  if (id === '03-021') return <TabletECU frame={frame} start={sStart(id)} />;
  if (id === '03-029') return <CrowdECU frame={frame} ts={ts} />;
  const cam = camSeq(frame, [
    ['03-016', {x: 0, y: 1.75, z: 0.5, f: 1150}, {x: 0, y: 1.7, z: 5.5, f: 1250}, 'io'],
    ['03-017', {x: 0.2, y: 1.5, z: GL.len - 16.5, f: 1450}, {x: 0.1, y: 1.5, z: GL.len - 14.8, f: 1500}, 'lin'],
    ['03-018', {x: 0.1, y: 1.3, z: GL.len - 12.6, f: 1900, ty: 25}, {x: 0.2, y: 1.3, z: GL.len - 12.0, f: 1950, ty: 25}, 'lin'],
    ['03-019', {x: 0.9, y: 1.3, z: GL.len - 11.6, f: 2150, ty: 25}, {x: 1.0, y: 1.3, z: GL.len - 11.2, f: 2200, ty: 25}, 'lin'],
    ['03-022', {x: 0.0, y: 1.3, z: GL.len - 12.2, f: 1900, ty: 25}, {x: 0.0, y: 1.3, z: GL.len - 12.8, f: 1850, ty: 25}, 'lin'],
    ['03-023', {x: 0.3, y: 1.5, z: GL.len - 16.5, f: 1450}, {x: 0.2, y: 1.5, z: GL.len - 14.8, f: 1500}, 'lin'],
    ['03-024', {x: -0.2, y: 1.3, z: GL.len - 12.4, f: 1900, ty: 25}, {x: -0.1, y: 1.3, z: GL.len - 11.8, f: 1950, ty: 25}, 'lin'],
    ['03-025', {x: 0.2, y: 1.25, z: GL.len - 11.6, f: 2000, ty: 30}, {x: 0.3, y: 1.25, z: GL.len - 11.1, f: 2050, ty: 30}, 'lin'],
    ['03-026', {x: -0.5, y: 1.55, z: GL.len - 9.4, f: 2500, ty: -10}, {x: -0.5, y: 1.55, z: GL.len - 9.0, f: 2550, ty: -10}, 'lin'],
    ['03-027', {x: 0.2, y: 1.5, z: GL.len - 16.5, f: 1450}, {x: 0.1, y: 1.5, z: GL.len - 14.8, f: 1500}, 'lin'],
    ['03-028', {x: 0.4, y: 1.3, z: GL.len - 12.0, f: 1900, ty: 25}, {x: 0.4, y: 1.3, z: GL.len - 11.5, f: 1950, ty: 25}, 'lin'],
    ['03-030', {x: -0.5, y: 1.55, z: GL.len - 9.6, f: 2500, ty: -10}, {x: -0.5, y: 1.55, z: GL.len - 9.2, f: 2550, ty: -10}, 'lin'],
    ['03-031', {x: 0.0, y: 1.3, z: GL.len - 12.6, f: 1850, ty: 25}, {x: 0.6, y: 1.35, z: GL.len - 9.5, f: 1700, ty: 20}, 'io'],
  ], 0.3);
  const env: Env = galleryEnv(cam, COLS[dio], dio === 'astro' ? 2.3 : 2.0);
  const items: any[] = [];
  // positions
  let nx = -1.0, ex = 1.0, nz = Z, ez = Z;
  if (id === '03-017' || id === '03-023' || id === '03-027') { nx = -0.8; ex = 0.55; }
  if (id === '03-019') { nx = -0.5; ex = 1.2; }
  if (id === '03-025') { nx = -2.0; ex = -0.5; }
  if (id === '03-016') { const w = Math.max(0, ts - t0(id)); nx = -0.5; ex = 0.7; nz = lerp(8.0, 13.0, clamp(w / 6)); ez = nz - 0.8; }
  if (id === '03-031') { const w = Math.max(0, ts - (ln('D041') + 0.9)); ex = lerp(1.0, 4.8, clamp(w / 6)); ez = lerp(Z, Z + 1.5, clamp(w / 6)); const w2 = Math.max(0, ts - (ln('D041') + 2.4)); nx = lerp(-1.0, 3.8, clamp(w2 / 6)); nz = lerp(Z, Z + 1.4, clamp(w2 / 6)); }
  const hide = id === '03-027' || id === '03-028' ? false : false;
  items.push(NullA(env, frame, {x: nx, z: nz}, nullPose(frame, id)));
  items.push(EvaA(env, frame, {x: ex, z: ez}, evaPose(frame, id)));
  // VOID
  const vts = (k: string) => ln(k);
  if (id === '03-019') {
    const u = clamp((ts - t0(id)) / 1.4); const vp = voidForm(frame, [[0, {...VOID_FORMS.blob, rx: 30, ry: 12}], [t0(id) + 0.2, {...VOID_FORMS.blob, rx: 30, ry: 14}, 'lin'], [t0(id) + 1.6, 'astronaut', 'spring']], {squash: 0});
    items.push(VoidA(env, frame, {x: 2.9, z: Z - 0.1, h: 1.55}, {...vp, lookX: -10}));
  }
  if (id === '03-025') {
    const hop = Math.sin(ts * 14) * 0.5 + 0.5; const f = voidForm(frame, [[0, 'tailcoat']]); const th = t0('03-025') + 1.55;
    const stop = ts > t0('03-025') + 1.55 ? 0 : 1; const cur = {...f, squash: stop ? hop * 0.16 : 0, lookX: ts > t0('03-025') + 1.8 ? -8 : 4, lookY: ts > t0('03-025') + 1.8 ? 8 : 0, mouth: ts > ln('D032') ? 2 : 0};
    const spot = {x: 1.3, z: Z + 0.2, h: 1.55};
    items.push(VoidA(env, frame, spot, cur));
    // invisible-piano hands: gloves play, then one key lands dead
    const hands = ts < th ? Math.sin(ts * 14) : (ts < ln('D032') - 0.5 ? 0 : 0);
    items.push({z: Z + 0.1, node: <g key="vh">{null}</g>});
  }
  if (id === '03-027' || id === '03-028') {
    const split = clamp((ts - t0('03-027') - 3.0) / 2.0); const n = 9;
    const forms = Array.from({length: n}, (_, i) => i);
    forms.forEach((i) => {
      const tx = 0.4 + (i - (n - 1) / 2) * 0.8 + (i === 0 ? 0 : 0); const x = lerp(2.9, tx + 1.6, split); const zz = Z + 0.4 + (i % 3) * 0.5; const sc = lerp(1.2, 0.78 + (i % 3) * 0.06, split);
      const vp: any = {...VOID_FORMS.crowd, eye: 1, mouth: 2, lookX: 0, lookY: 0, mirror: 0, bowSlide: 0, squash: 0.1 * Math.sin(ts * 7 + i), blink: 0, glow: 1};
      const whisper = i === 3 && ts > ln('D035') - 0.3 && ts < ln('D035') + 1.2;
      const o = {talk: id === '03-028' && !whisper ? talk(['CROWD'], frame) * (0.6 + 0.4 * Math.sin(ts * 12 + i)) : (whisper ? talk(['CROWD'], frame) : 0), k: 'c' + i, seed: i};
      items.push(VoidA(env, frame, {x, z: zz, h: sc}, whisper ? {...vp, mouth: 3, lookX: 12, eye: 0.85} : vp, o));
    });
  }
  return (<g>
    <Gallery env={env} items={items} frame={frame} ts={ts} art={art} glow={COLS[dio]} artId={dio} />
    <FogBands frame={frame} k={0.05} />
  </g>);
}
function CrowdECU({frame, ts}: {frame: number; ts: number}) {
  const s = ts - t0('03-029'); const push = 1 + s * 0.015;
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${push}) translate(${-W / 2},${-H / 2})`}>
    <defs><radialGradient id="cecu" cx="0.5" cy="0.4" r="0.9"><stop offset="0" stopColor="#ff7aa8" /><stop offset="0.7" stopColor="#7a1f55" /><stop offset="1" stopColor="#240a28" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#cecu)" />
    {[0, 1, 2].map((r) => Array.from({length: 7 - r}, (_, i) => {
      const x = 140 + i * (1640 / (6 - r)) + (r % 2) * 70; const y = 330 + r * 250; const k = 1 + r * 0.25;
      return (<g key={r + '_' + i} transform={`translate(${x},${y}) scale(${k})`}>
        <circle r={78} fill="#e9c9b4" /><rect x={-92} y={70} width={184} height={170} rx={60} fill={['#2a1230', '#3a1636', '#1f0d2a'][(i + r) % 3]} />
        {[-30, 30].map((ox, j) => <g key={j} transform={`translate(${ox},-8)`}><ellipse rx={15} ry={19} fill="#fff" /><circle cx={11 + Math.sin(s * 0.6) * 2} cy={-1} r={8} fill="#1a0f1e" /></g>)}
        <path d={`M -34 34 Q 0 ${64 + Math.sin(s * 3 + i) * 5} 34 34`} stroke="#8a2a3a" strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>);
    }))}
    <g style={{filter: 'blur(14px)'}}><path d="M -100 1100 L -60 700 Q 60 560 300 600 Q 520 640 620 1100 Z" fill="#0b0d14" /><circle cx={140} cy={470} r={0} fill="#000" /></g>
  </g>);
}
