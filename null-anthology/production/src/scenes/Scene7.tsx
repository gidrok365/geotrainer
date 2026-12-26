import React from 'react';
import {W, H, proj} from '../engine/world';
import {Apartment, apartmentEnv, AP} from '../sets/Apartment';
import {Actor} from '../engine/Actor';
import {NullA} from '../engine/cast';
import {Null, NULL_BASE, NULL_H} from '../characters/Null';
import {Mira, MIRA_BASE} from '../characters/Mira';
import {Void, VOID_FORMS} from '../characters/Void';
import {camSeq, sStart, sec, inShot, shotAt, talk, shot} from '../lib/stage';
import {poseAt, clamp, lerp, T, FPS, rnd} from '../lib/math';
import {t0, ln, lend} from '../lib/dir';
import {Dust, Bloom} from '../engine/fx';
const NOTE_TXT1 = 'WE ARE NOT THE CHOICES WE MAKE.';
const NOTE_TXT2 = 'WE ARE THE ONES WE COME BACK TO.';
// ---------- 07-058: thumb lands on DECLINE; the phone goes dark ----------
function PhoneECU({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const land = clamp((s - 0.55) / 0.35); const press = clamp((s - 0.9) / 0.1) * (1 - clamp((s - 1.05) / 0.2)); const dark = clamp((s - 1.35) / 0.18);
  const tx = lerp(-100, 1022, land * land * (3 - 2 * land)) , ty = lerp(560, 842, land);
  return (<g>
    <defs><linearGradient id="wd7" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5a3b22" /><stop offset="1" stopColor="#2c1a0e" /></linearGradient><radialGradient id="scr7" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#ffc873" /><stop offset="1" stopColor="#c46a14" /></radialGradient><filter id="b147"><feGaussianBlur stdDeviation="14" /></filter></defs>
    <rect width={W} height={H} fill="url(#wd7)" />
    <g transform={`translate(900,540) rotate(-9) scale(${1 + press * 0.015})`}><rect x={-300} y={-470} width={600} height={940} rx={64} fill="#10131a" />
      <rect x={-278} y={-448} width={556} height={896} rx={46} fill="url(#scr7)" opacity={1 - dark * 0.97} /><rect x={-278} y={-448} width={556} height={896} rx={46} fill="#05060a" opacity={dark} />
      <g opacity={1 - dark}><text x={0} y={-320} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={64} fill="#3a1d05" opacity={0.85}>4:12</text><text x={0} y={-140} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={104} letterSpacing={10} fill="#2c1503">MIRA</text>
        <circle cx={-130} cy={300} r={86} fill="#2f7d4f" opacity={0.9} /><circle cx={130} cy={300} r={86} fill={press > 0 ? '#ff5a5a' : '#bf3b3b'} /></g></g>
    <g transform={`translate(${tx},${ty + press * 8}) rotate(-28)`}><rect x={-700} y={-64} width={760} height={128} rx={64} fill="#dfe6ee" /><ellipse cx={30} cy={-10} rx={74} ry={66} fill="#ECEFF4" /></g>
  </g>);
}
// ---------- 07-060: he finishes the note ----------
function NoteInsert({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const dur = shot('07-060').dur / FPS; const ts = frame / FPS;
  const l2 = NOTE_TXT2; const wr = clamp((s - 0.6) / (dur - 4.2)); const n2 = Math.floor(l2.length * wr); const fs = 84, cw = fs * 0.405;
  const tipX = 260 + n2 * cw; const press = clamp((s - (dur - 2.4)) / 0.6); const lift = clamp((s - (dur - 3.0)) / 0.5);
  const jitter = Math.sin(s * 14) * 2 * (wr < 1 ? 1 : 0);
  return (<g transform={`translate(960,540) scale(${1.0 + s * 0.006}) translate(-960,-540)`}>
    <defs><linearGradient id="wood7" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6e4a2e" /><stop offset="1" stopColor="#3b2414" /></linearGradient><filter id="blr67"><feGaussianBlur stdDeviation="9" /></filter><clipPath id="wr7"><rect x={240} y={560} width={n2 * cw + 20} height={170} /></clipPath></defs>
    <rect width={W} height={H} fill="url(#wood7)" />
    {Array.from({length: 26}).map((_, i) => <path key={i} d={`M -50 ${i * 46 + 10} C 500 ${i * 46 - 20} 1300 ${i * 46 + 30} 2000 ${i * 46 - 8}`} stroke={`rgba(20,8,0,${0.1 + (i % 3) * 0.04})`} strokeWidth={2 + (i % 4)} fill="none" />)}
    <g transform={`rotate(-2.2 960 560) translate(${press * 0},${-press * 40}) scale(${1 - press * 0.04})`} style={{transformOrigin: '960px 540px'}}>
      <rect x={190} y={200} width={1560} height={640} fill="rgba(0,0,0,0.45)" filter="url(#blr67)" transform="translate(14,22)" />
      <rect x={190} y={200} width={1560} height={640} fill="#f6df8a" /><rect x={190} y={200} width={1560} height={54} fill="rgba(255,255,255,0.18)" />
      <text x={260} y={420} fontFamily="Caveat" fontWeight={600} fontSize={fs} fill="#2a1d10" letterSpacing={1}>{NOTE_TXT1}</text>
      <g clipPath="url(#wr7)"><text x={260} y={640} fontFamily="Caveat" fontWeight={600} fontSize={fs} fill="#2a1d10" letterSpacing={1}>{l2}</text></g>
      {lift < 1 && <g transform={`translate(${tipX + jitter},${660 - lift * 120})`} opacity={1 - lift}><g transform="rotate(64)"><rect x={-7} y={-470} width={14} height={470} rx={7} fill="#BF616A" /><path d="M -7 0 L 0 28 L 7 0 Z" fill="#e8dcc8" /></g>
        <g transform="translate(372,-190) rotate(64)"><rect x={-44} y={-70} width={88} height={190} rx={44} fill="#ECEFF4" /><ellipse cx={0} cy={-90} rx={70} ry={92} fill="#dfe6ee" /></g></g>}
    </g>
    {press > 0 && <g opacity={press}><rect width={W} height={H} fill="#1a0f08" opacity={0.0} /></g>}
    <g style={{mixBlendMode: 'screen'}}>{Array.from({length: 7}).map((_, i) => <polygon key={i} points={`${((ts * 6 + i * 330) % 2400) - 300},0 ${((ts * 6 + i * 330) % 2400) - 140},0 ${((ts * 6 + i * 330) % 2400) + 540},1080 ${((ts * 6 + i * 330) % 2400) + 380},1080`} fill="rgba(255,200,120,0.06)" />)}</g>
  </g>);
}
// ---------- Mira: a silhouette in a garage, keyboard missing middle C ----------
function GarageMira({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const ts = frame / FPS; const keys = 21; const gap = 10;
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + s * 0.008}) translate(${-W / 2},${-H / 2})`}>
    <defs><radialGradient id="gar" cx="0.62" cy="0.35" r="0.9"><stop offset="0" stopColor="#f2a93b" stopOpacity={0.9} /><stop offset="0.5" stopColor="#7a3f12" /><stop offset="1" stopColor="#0c0806" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#gar)" />
    {[0, 1, 2].map((i) => <rect key={i} x={80 + i * 340} y={160 + i * 30} width={300} height={22} fill="#1a0f08" />)}
    {[[160, 140, 90, 120], [260, 90, 130, 80], [560, 200, 110, 70], [1560, 120, 120, 160]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#120a05" opacity={0.85} />)}
    <rect y={820} width={W} height={260} fill="#150c06" />
    <g transform="translate(560,640)"><rect x={-20} y={0} width={900} height={30} fill="#0f0a06" /><rect x={20} y={30} width={26} height={190} fill="#0f0a06" /><rect x={780} y={30} width={26} height={190} fill="#0f0a06" />
      <rect x={0} y={-90} width={860} height={90} rx={8} fill="#1a1410" stroke="#3a2a1c" strokeWidth={4} />
      {Array.from({length: keys}, (_, i) => i === gap ? <rect key={i} x={14 + i * 39} y={-72} width={36} height={60} fill="#050302" /> : <rect key={i} x={14 + i * 39} y={-72} width={36} height={60} fill="#e9dfc6" />)}
      <g transform={`translate(${14 + gap * 39 + 18},-96)`} opacity={0.5 + 0.5 * Math.sin(ts * 2)}><path d="M 0 0 L -12 -22 L 12 -22 Z" fill="#f2a93b" /></g></g>
    <g transform="translate(1250,880) scale(1.55)"><Mira p={{...MIRA_BASE, lean: -3, head: -4, nod: 0}} frame={frame} talk={talk(['MIRA'], frame)} /></g>
  </g>);
}
function nullDesk(frame: number, id: string) {
  const b: any = {...NULL_BASE, sit: 1, hide: 1, breath: 0.25, fore: 1, elb: -0.2, ikR: 1, tRx: 40, tRy: -255, ikL: 1, tLx: -50, tLy: -252, lean: 4, head: -3, slash: 26};
  switch (id) {
    case '07-059': return poseAt(frame, {...b, ikR: 0, ikL: 0, aR1: 12, aR2: 20, aL1: 12, aL2: 20, lookY: 4, lookX: -5, head: -6, slash: 18}, [[t0(id) + 2.4, {head: -2, lookX: -2, slash: 22}, 'soft']]);
    case '07-061': return poseAt(frame, {...b, ikR: 0, ikL: 0, aR1: 12, aR2: 20, aL1: 12, aL2: 20, slash: 22}, [[t0(id) + 0.6, {aR1: 140, aR2: 100, head: 4, slash: 28}, 'io']]);
    case '07-062': return poseAt(frame, {...b, ikR: 0, ikL: 0, aR1: 142, aR2: 100, aL1: 8, aL2: 8, head: 3, slash: 26}, [[ln('D090'), {slash: 32, head: 5}, 'soft'], [ln('D092'), {slash: 26, head: 3}, 'soft'], [ln('D094') - 0.7, {head: -9, lookX: 8, lookY: -2, slash: 18}, 'io'], [ln('D094') + 0.2, {head: 2, lookX: -8, slash: 32}, 'soft']]);
    case '07-063': return poseAt(frame, {...b, ikR: 0, ikL: 0, aR1: 142, aR2: 100, aL1: 8, aL2: 8, head: 3, slash: 26}, [[ln('D096'), {slash: 34, head: 4}, 'soft'], [ln('D098') - 0.2, {slash: 24, head: -2, lean: 2}, 'soft'], [ln('D100'), {slash: 40, head: 5, lean: 0}, 'spring']]);
    case '07-064': { const u = ln('D101') + 1.6; return poseAt(frame, {...b, ikR: 0, ikL: 0, aR1: 142, aR2: 100, slash: 30, head: 3}, [[u, {head: -22, lean: -6, slash: 68}, 'spring'], [u + 2.4, {head: -18, lean: -4, slash: 66}, 'soft']]); }
    case '07-066': return {...b, ikR: 0, ikL: 0, aR1: 12, aR2: 18, aL1: 12, aL2: 18, lean: 3, head: 0, slash: 24};
  }
  return b;
}
export function Scene7({frame}: {frame: number}) {
  const ts = frame / FPS; const id: string = shotAt(frame).id; const s0 = t0(id);
  if (id === '07-058') return <PhoneECU frame={frame} start={sStart(id)} />;
  if (id === '07-060') return <NoteInsert frame={frame} start={sStart(id)} />;
  if (id === '07-063' && ts < ln('D096') - 0.25) return <GarageMira frame={frame} start={sStart(id)} />;
  if (id === '07-065') return <DeskInsert frame={frame} start={sStart(id)} />;
  const cam = camSeq(frame, [
    ['07-059', {x: 0.15, y: 1.38, z: 2.0, f: 1750, ty: 15}, {x: 0.15, y: 1.4, z: 2.5, f: 1800, ty: 15}, 'lin'],
    ['07-061', {x: 0.9, y: 1.25, z: 2.2, f: 1900, ty: 20}, {x: 0.7, y: 1.28, z: 2.6, f: 1950, ty: 20}, 'lin'],
    ['07-062', {x: 0.7, y: 1.3, z: 2.6, f: 2500, ty: 0}, {x: 0.45, y: 1.3, z: 3.2, f: 2700, ty: 0}, 'io'],
    ['07-063', {x: 0.5, y: 1.3, z: 2.9, f: 2500}, {x: 0.3, y: 1.3, z: 3.2, f: 2600}, 'lin'],
    ['07-064', {x: 0.5, y: 1.3, z: 2.4, f: 1900, ty: 20}, {x: 0.3, y: 1.3, z: 2.9, f: 1950, ty: 20}, 'lin'],
    ['07-066', {x: 0.9, y: 1.4, z: 1.5, f: 1450}, {x: 0.0, y: 1.6, z: -0.8, f: 1300}, 'io'],
  ], 0.3);
  const calm = clamp((ts - t0('07-059')) / 6);
  const env = apartmentEnv(cam, Math.max(0.3, 0.55 * (1 - calm) * (id === '07-059' ? 1 : 0)), id === '07-061' || id === '07-062' || id === '07-063' || id === '07-064' ? 0.5 : 0.1);
  const p = nullDesk(frame, id);
  const held = (['07-061', '07-062', '07-063', '07-064'].includes(id)) ? 'phone' : undefined;
  const actors = [{z: AP.seatZ, node: <Actor key="n" id="n" env={env} x={0} y={-0.42} z={AP.seatZ} h={1.85} H0={NULL_H} frame={frame} reflect={0.05} lag={10}
      render={(f, sh, tint, rim) => <Null p={p} frame={f} shadow={sh} tint={tint} rim={rim} talk={talk(['NULL', 'NULL_VO'], frame)} heldR={held} />} />}];
  const noteOn = frame >= sStart('07-060') + 7.0 * FPS; const nc = proj(cam, [-1.5, 1.75, AP.wallZ - 0.02]); const ns = nc.s / 1000;
  const noteFall = noteOn ? clamp((ts - (t0('07-060') + 7.0)) / 0.2) : 0;
  return (<g>
    <Apartment env={env} frame={frame} actors={actors} t={ts} dustT={ts} noteFlight={() => 1} mood={0.55 * (1 - calm) * (id === '07-059' ? 1 : 0)} />
    {noteOn && <g transform={`translate(${nc.x},${nc.y}) scale(${ns}) rotate(-2)`}><rect x={-230} y={-130} width={460} height={260} fill="rgba(0,0,0,0.3)" transform="translate(10,12)" /><rect x={-230} y={-130} width={460} height={260} fill="#f6df8a" />
      <text x={-210} y={-20} fontFamily="Caveat" fontWeight={600} fontSize={42} fill="#2a1d10">{NOTE_TXT1}</text><text x={-210} y={46} fontFamily="Caveat" fontWeight={600} fontSize={42} fill="#2a1d10">{NOTE_TXT2}</text></g>}
    <Dust cam={cam} t={ts} count={150} box={[-2.8, 2.8, 0.1, 2.6, 1.0, 7.2]} seed={11} base={0.9} size={1.3} shafts={[{x: -0.6, z: 4.4, top: 3.2, r: 3.8}]} />
  </g>);
}
// ---------- 07-065: the pebble on the ticket ----------
function DeskInsert({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const shrug = clamp((s - 2.0) / 0.25) * (1 - clamp((s - 2.5) / 0.4)); const look = clamp((s - 1.2) / 0.5);
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + s * 0.01}) translate(${-W / 2},${-H / 2})`}>
    <defs><linearGradient id="wd8" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6e4a2e" /><stop offset="1" stopColor="#3b2414" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#wd8)" />{Array.from({length: 20}).map((_, i) => <path key={i} d={`M -50 ${i * 60} C 600 ${i * 60 + Math.sin(i) * 30} 1300 ${i * 60 - 20} 2000 ${i * 60 + 12}`} stroke="rgba(10,4,0,0.18)" strokeWidth={3 + (i % 3)} fill="none" />)}
    <ellipse cx={960} cy={600} rx={800} ry={420} fill="rgba(255,170,70,0.2)" style={{filter: 'blur(30px)'}} />
    <g transform="translate(960,600) rotate(-4)"><rect x={-480} y={-250} width={960} height={460} fill="rgba(0,0,0,0.4)" transform="translate(16,24)" style={{filter: 'blur(14px)'}} />
      <path d="M -460 -240 H 460 V -60 a 44 44 0 0 0 0 120 V 240 H -460 V 60 a 44 44 0 0 0 0 -120 Z" fill="#D8DEE9" stroke="#4C566A" strokeWidth={5} />
      <text x={0} y={-150} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={38} letterSpacing={14} fill="#3B4252">COAT CHECK</text>
      <text x={0} y={80} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={300} fill="#1F2430">0</text>
      <text x={0} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} letterSpacing={6} fill="#3B4252">ONE EXCHANGE REMAINING</text></g>
    <g transform={`translate(1130,${470 + shrug * 10}) scale(${1.7},${1.7 * (1 - shrug * 0.12)})`}><Void p={{...VOID_FORMS.pebble, eye: 1, mouth: 3, lookX: lerp(-8, 5, look), lookY: lerp(2, 0, look), mirror: 0, bowSlide: 0, squash: shrug * 0.4, blink: 0, glow: 1}} frame={frame} /></g>
  </g>);
}
