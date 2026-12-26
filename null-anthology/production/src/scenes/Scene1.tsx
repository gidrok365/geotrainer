import React from 'react';
import {W, H, Cam, proj, Quad} from '../engine/world';
import {Apartment, apartmentEnv, AP, DoorGlow, DOOR} from '../sets/Apartment';
import {Actor} from '../engine/Actor';
import {Null, NULL_BASE, NULL_H} from '../characters/Null';
import {Dust, Bloom} from '../engine/fx';
import {TL, shot, sStart, sec, inShot, camSeq, talk} from '../lib/stage';
import {T, poseAt, clamp, lerp, sstep, FPS, rnd, css} from '../lib/math';
import {noise2D} from '@remotion/noise';
const t0 = (id: string) => sStart(id) / FPS;
export const FREEZE_T = () => t0('01-005');
const BUZZ = [[0.3, '01-003'], [1.25, '01-003'], [2.2, '01-003'], [3.1, '01-003'], [0.0, '01-004'], [0.95, '01-004']] as [number, string][];
export function buzzAmt(frame: number) { // 0..1 square-ish pulses with 0.5s length
  let a = 0; for (const [o, id] of BUZZ) { const s = (frame - sStart(id)) / FPS - o; if (s >= 0 && s < 0.5) a = Math.max(a, 1); } return a;
}
const writing = (t: number) => ({ikR: 1, fore: 1, elb: -0.2, tRx: 30 + Math.sin(t * 8.5) * 7 + Math.sin(t * 2.2) * 10, tRy: -251 + Math.sin(t * 15) * 2});
function nullPose(frame: number) {
  const ts = frame / FPS; const base = {...NULL_BASE, sit: 1, hide: 1, breath: 0.2, fore: 1, elb: -0.2};
  let p: any = {...base};
  if (frame < sStart('01-003')) { // writing
    Object.assign(p, {lean: 9, head: -7, lookY: 5, lookX: 3, ikL: 1, tLx: -62, tLy: -250, slash: 28}, writing(ts));
  } else if (frame < sStart('01-005')) { // pen stops; left hand drifts toward the phone; eyes stay on the note
    const u = sec(frame, '01-003');
    p = poseAt(frame, {...base, lean: 9, head: -7, lookY: 5, lookX: 3, ikL: 1, tLx: -62, tLy: -250, ikR: 1, tRx: 40, tRy: -262, slash: 28}, [[t0('01-003'), {tRx: 44, tRy: -266, tLx: -66, tLy: -251}, 'io'], [t0('01-004') + 3.5, {tLx: -128, tLy: -262}, 'lin']]);
  } else { // freeze: he can move. looks at his hand, confused
    const f0 = t0('01-005');
    p = poseAt(frame, {...base, lean: 9, head: -7, lookY: 5, lookX: 3, ikL: 1, tLx: -128, tLy: -262, ikR: 1, tRx: 44, tRy: -266, slash: 28}, [
      [f0 + 0.4, {head: 10, lookX: -4, lookY: 5, slash: 20}, 'soft'], [f0 + 1.0, {tLx: -110, tLy: -300}, 'soft'], [f0 + 1.9, {tLx: -96, tLy: -338, head: 4, slash: 14, lean: 3}, 'soft'], [f0 + 3.6, {head: 0, lookX: 0, lookY: 0, slash: 30, tLx: -78, tLy: -280}, 'io']]);
    const stand = t0('01-006') + 1.2; // stands as the notes peel
    const su = clamp((ts - stand) / 1.1); const seated = 1 - su;
    p.sit = seated > 0.5 ? 1 : 0; p.hide = seated > 0.45 ? 1 : 0;
  }
  return p;
}
export function Scene1({frame}: {frame: number}) {
  const ts = frame / FPS; const fz = FREEZE_T(); const frozen = ts >= fz;
  const mood = frozen ? clamp((ts - fz) / 2.2) : 0;
  const dustT = frozen ? fz : ts; const buzz = buzzAmt(frame);
  const phone = inShot(frame, '01-003') || inShot(frame, '01-004') ? 0.35 + 0.65 * buzz : (frame < sStart('01-003') ? 0 : T(frame, [[fz - 0.01, 0.4], [fz + 1.2, 0]]) * (1 - mood));
  // ---- non-3D shots
  if (inShot(frame, '01-002')) return <Insert1 frame={frame} />;
  if (inShot(frame, '01-004')) return <ThumbECU frame={frame} />;
  if (inShot(frame, '01-009')) return <Title frame={frame} />;
  const cam = camSeq(frame, [
    ['01-001', {x: -0.5, y: 1.95, z: 3.3, f: 2800, ty: -150}, {x: 0.1, y: 1.42, z: 1.9, f: 1750, ty: 25}, 'io'],
    ['01-003', {x: 0.5, y: 1.22, z: 2.5, f: 2200, ty: 10}, {x: 0.42, y: 1.22, z: 3.1, f: 2350, ty: 10}, 'lin'],
    ['01-005', {x: -0.2, y: 1.45, z: 0.8, f: 1500}, {x: 0.05, y: 1.45, z: 1.5, f: 1620}, 'lin'],
    ['01-006', {x: 0.0, y: 1.45, z: 0.3, f: 1400}, {x: 0.0, y: 1.5, z: 1.4, f: 1500}, 'io'],
    ['01-007', {x: 0.25, y: 1.55, z: 2.9, f: 2100}, {x: 0.15, y: 1.55, z: 3.3, f: 2160}, 'lin'],
    ['01-008', {x: 0.9, y: 1.25, z: 1.5, f: 1450}, {x: 0.25, y: 1.35, z: 3.6, f: 1750}, 'io'],
  ], 0.9);
  const env = apartmentEnv(cam, mood, phone);
  const stand = t0('01-006') + 1.2; const su = clamp((ts - stand) / 1.1);
  const walkT = ts - sStart('01-008') / FPS; const walking = frame >= sStart('01-008');
  const wu = clamp(walkT / 3.1);
  const nz = walking ? lerp(5.95, 7.28, T(frame, [[t0('01-008'), 0], [t0('01-008') + 3.2, 1, 'io']])) : 5.95;
  let p: any = nullPose(frame);
  if (frame >= sStart('01-006') && !walking) {
    const q = {...NULL_BASE, breath: 0.1};
    if (su < 1) { p = {...p, fore: 1 - su, lean: lerp(p.lean, 14, Math.sin(su * Math.PI)), ikL: 1, ikR: 1, tLx: lerp(p.tLx, -70, su), tRx: lerp(p.tRx, 70, su), tLy: lerp(p.tLy, -255, su), tRy: lerp(p.tRy, -255, su), sit: su > 0.35 ? 0 : 1, hide: su > 0.3 ? 0 : 1}; }
    else {
      const f7 = t0('01-007');
      p = poseAt(frame, {...q, slash: 30}, [[f7 - 0.2, {lean: 0, head: 0, slash: 30, aL1: 8, aL2: 4}, 'io'], [f7 + 0.6, {slash: 38, head: 6, aL1: 28, aL2: 118, aR1: 8, lean: -2}, 'spring'], [f7 + 2.6, {aL1: 10, aL2: 8, slash: 30, head: 0}, 'io']]);
      p.slash += talk(['NULL'], frame) * Math.sin(frame * 2.1) * 2.6;
    }
  }
  if (walking) { p = {...NULL_BASE, back: 1, walk: walkT * 7.2, walkAmp: 0.9, bob: Math.abs(Math.sin(walkT * 7.2)) * -2, lean: 3, slash: 30, aL1: 10 + Math.sin(walkT * 7.2) * 12, aR1: 10 - Math.sin(walkT * 7.2) * 12}; }
  const standY = (frame >= sStart('01-006') ? T(frame, [[stand, -0.42], [stand + 1.1, 0, 'spring']]) : -0.42);
  const ny = walking ? 0 : standY;
  const doorOpen = clamp((ts - (t0('01-006') + 5.2)) / 1.6);
  const fl = (i: number) => { if (ts < t0('01-006') + 0.4) return 0; const st = 0.4 + rnd(i + 11) * 3.4; return clamp((ts - t0('01-006') - st) / 1.6); };
  const actors = [{z: 5.95, node: <Actor key="null" id="n" env={env} x={0} y={ny} z={nz} h={1.85} H0={NULL_H} frame={frame} reflect={0.05} cast={0.5} lag={walking ? 8 : 10}
      render={(f, sh, tint, rim) => <Null p={f === frame || sh ? p : p} frame={f} shadow={sh} tint={tint} rim={rim} talk={talk(['NULL'], frame)} heldR={frame < sStart('01-006') && !sh ? 'pen' : undefined} heldL={undefined} />} />}];
  const wallPlaqueT = ts - (t0('01-006') + 6.3);
  const extra = (<g>
    <DoorGlow cam={cam} open={doorOpen} t={ts} />
  </g>);
  const plaque = (() => {
    if (wallPlaqueT < 0 && !(frame >= sStart('01-007'))) return null; const c = proj(cam, [0, 2.62, DOOR.z - 0.05]); const k = frame >= sStart('01-007') ? 1 : T(frame, [[t0('01-006') + 6.3, 0], [t0('01-006') + 7.25, 1, 'in']]);
    const s = c.s * 1.25 / 760; const dy = (1 - k) * -260; const w = 760;
    return (<g transform={`translate(${c.x - (w * s) / 2},${c.y - 80 * s + dy}) scale(${s})`}>
      <rect x={5} y={7} width={w} height={150} fill="rgba(0,0,0,0.35)" /><rect width={w} height={150} fill="#8a7a4a" stroke="#c8b680" strokeWidth={5} /><rect x={12} y={12} width={w - 24} height={126} fill="none" stroke="#4d4326" strokeWidth={2} />
      <text x={w / 2} y={72} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} letterSpacing={6} fill="#2b2410">THE MUSEUM OF UNLIVED LIVES</text>
      <text x={w / 2} y={118} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} letterSpacing={9} fill="#3d3418">ADMISSION FREE</text></g>);
  })();
  // steam from the mug (freezes with everything else)
  const mug = proj(cam, [0.6, 0.9, 4.85]);
  const steam = Array.from({length: 7}).map((_, i) => { const tt = (dustT * 0.7 + i / 7) % 1; return <circle key={i} cx={mug.x + Math.sin(tt * 6 + i) * 6 * mug.s / 400 * 3} cy={mug.y - tt * mug.s * 0.38} r={(4 + tt * 14) * mug.s / 1000 * 1.2} fill={`rgba(255,235,210,${0.16 * (1 - tt)})`} />; });
  return (
    <g>
      <Apartment env={env} frame={frame} actors={actors} t={ts} dustT={dustT} noteFlight={fl} mood={mood} extra={extra} />
      {plaque}
      {steam}
      <Dust cam={cam} t={dustT} count={210} box={[-2.8, 2.8, 0.1, 2.6, 1.0, 7.2]} seed={11} base={0.9} size={1.3} shafts={[{x: -0.6, z: 4.4, top: 3.2, r: 3.8}, {x: 0.8, z: 5.0, top: 3.2, r: 3.4}]} />
      {phone > 0.01 && (() => { const c = proj(cam, [-0.62, 0.8, 4.85]); return <Bloom x={c.x} y={c.y} r={c.s * 0.55} col={[255, 170, 60]} a={0.5 * phone} />; })()}
      {/* phone screen + name on the desk */}
      {(() => { if (frame >= sStart('01-006')) return null; const c = proj(cam, [-0.62, 0.8, 4.85]); const s = c.s / 1000; if (c.dz < 0.5 || phone < 0.01) return null; return (
        <g transform={`translate(${c.x},${c.y}) scale(${s})`} opacity={0.4 + 0.6 * phone}><rect x={-80} y={-17} width={160} height={36} rx={4} fill="rgba(255,176,70,0.92)" />
          <text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} letterSpacing={3} fill="#3a1f05">MIRA</text></g>); })()}
    </g>
  );
}
// ---- INSERT: the note being written
function Insert1({frame}: {frame: number}) {
  const s = sec(frame, '01-002'); const ts = frame / FPS; const txt = 'WE ARE NOT THE CHOICES WE MAKE. WE ARE THE—';
  const dur = shot('01-002').dur / FPS; const wr = clamp(s / (dur - 0.9)); const prog = Math.pow(wr, 0.9);
  const fs = 74, cw = fs * 0.405; const full = txt.length * cw; const tipX = 260 + full * prog; const tw = full * prog;
  const jitter = s > dur - 0.8 ? Math.sin(s * 50) * 0.8 : Math.sin(s * 14) * 2;
  const zoom = lerp(1.0, 1.06, clamp(s / dur));
  return (
    <g transform={`translate(960,540) scale(${zoom}) translate(-960,-540)`}>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6e4a2e" /><stop offset="1" stopColor="#3b2414" /></linearGradient>
        <clipPath id="wr"><rect x={240} y={300} width={tw + 14} height={400} /></clipPath>
        <filter id="blr6"><feGaussianBlur stdDeviation="9" /></filter><filter id="blr2"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#wood)" />
      {Array.from({length: 26}).map((_, i) => <path key={i} d={`M -50 ${i * 46 + 10} C 500 ${i * 46 - 20 + Math.sin(i) * 14} 1300 ${i * 46 + 30} 2000 ${i * 46 - 8}`} stroke={`rgba(20,8,0,${0.1 + (i % 3) * 0.04})`} strokeWidth={2 + (i % 4)} fill="none" />)}
      <g transform="rotate(-2.2 960 560)">
        <rect x={190} y={252} width={1540} height={552} fill="rgba(0,0,0,0.45)" filter="url(#blr6)" transform="translate(14,22)" />
        <rect x={190} y={252} width={1540} height={552} fill="#f6df8a" /><rect x={190} y={760} width={1540} height={44} fill="rgba(120,80,20,0.15)" />
        <rect x={190} y={252} width={1540} height={54} fill="rgba(255,255,255,0.18)" />
        <g clipPath="url(#wr)"><text x={260} y={540} fontFamily="Caveat" fontWeight={600} fontSize={fs} fill="#2a1d10" letterSpacing={1}>{txt}</text></g>
        {/* pen + hand */}
        <g transform={`translate(${tipX + jitter},${562 + jitter * 0.5})`}>
          <ellipse cx={170} cy={-70} rx={240} ry={16} fill="rgba(0,0,0,0.28)" filter="url(#blr2)" transform="translate(-60,86) rotate(-26)" />
          <g transform="rotate(64)"><rect x={-7} y={-470} width={14} height={470} rx={7} fill="#BF616A" /><rect x={-7} y={-120} width={14} height={120} rx={5} fill="#7a343c" /><path d="M -7 0 L 0 28 L 7 0 Z" fill="#e8dcc8" /></g>
          <g transform="translate(372,-190) rotate(64)"><rect x={-44} y={-70} width={88} height={190} rx={44} fill="#ECEFF4" /><ellipse cx={0} cy={-90} rx={70} ry={92} fill="#dfe6ee" /><rect x={-44} y={20} width={88} height={30} rx={14} fill="rgba(0,0,0,0.08)" /></g>
        </g>
      </g>
      {/* blind light bars crossing the frame */}
      <g style={{mixBlendMode: 'screen'}} filter="url(#blr2)">{Array.from({length: 7}).map((_, i) => <polygon key={i} points={`${-100 + ((ts * 6 + i * 330) % 2400) - 200},0 ${-100 + ((ts * 6 + i * 330) % 2400) - 40},0 ${-100 + ((ts * 6 + i * 330) % 2400) + 640},1080 ${-100 + ((ts * 6 + i * 330) % 2400) + 480},1080`} fill="rgba(255,180,80,0.16)" />)}</g>
      <Dust cam={{x: 0, y: 1, z: 0, f: 1500, ty: 0, roll: 0}} t={ts} count={0} box={[0, 1, 0, 1, 1, 2]} />
      {Array.from({length: 26}).map((_, i) => { const x = (rnd(i) * 2200 + ts * (10 + rnd(i + 3) * 18)) % 2100 - 100, y = ((rnd(i + 8) * 1300 - ts * (8 + rnd(i + 4) * 14)) % 1300 + 1300) % 1300 - 100, r = 3 + rnd(i + 5) * 12;
        return <circle key={i} cx={x} cy={y} r={r} fill={`rgba(255,220,150,${0.1 + rnd(i + 2) * 0.22})`} style={{filter: r > 8 ? 'blur(5px)' : undefined}} />; })}
    </g>
  );
}
// ---- ECU: thumb drifting toward DECLINE
function ThumbECU({frame}: {frame: number}) {
  const s = sec(frame, '01-004'); const d = shot('01-004').dur / FPS; const ts = frame / FPS;
  const slow = s < 1.6 ? 1 : clamp(1 - (s - 1.6) / 1.4); const buzz = s < 1.0 || (s > 0.95 && s < 1.45) ? Math.sin(s * 160) * 3.5 : (s < 2.3 ? Math.sin(s * 60) * 2.0 * slow : 0);
  const approach = T(frame, [[sStart('01-004') / FPS, 0], [sStart('01-004') / FPS + 3.0, 0.82, 'io'], [sStart('01-004') / FPS + d, 0.86, 'out']]);
  const tx = lerp(-300, 482, approach), ty = lerp(560, 468, approach); const fr = frame >= sStart('01-005') - 1;
  const fade = 1;
  return (
    <g>
      <defs>
        <linearGradient id="wd2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5a3b22" /><stop offset="1" stopColor="#2c1a0e" /></linearGradient>
        <radialGradient id="scr" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#ffc873" /><stop offset="1" stopColor="#c46a14" /></radialGradient>
        <filter id="b14"><feGaussianBlur stdDeviation="14" /></filter><filter id="b5"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#wd2)" />
      {Array.from({length: 20}).map((_, i) => <path key={i} d={`M -50 ${i * 60} C 600 ${i * 60 + Math.sin(i) * 30} 1300 ${i * 60 - 20} 2000 ${i * 60 + 12}`} stroke="rgba(10,4,0,0.18)" strokeWidth={3 + (i % 3)} fill="none" />)}
      <ellipse cx={980} cy={560} rx={780} ry={520} fill="rgba(255,150,40,0.28)" filter="url(#b14)" />
      <g transform={`translate(${900 + buzz},${540 + buzz * 0.6}) rotate(-9)`}>
        <rect x={-300} y={-470} width={600} height={940} rx={64} fill="rgba(0,0,0,0.5)" filter="url(#b14)" transform="translate(22,30)" />
        <rect x={-300} y={-470} width={600} height={940} rx={64} fill="#10131a" /><rect x={-278} y={-448} width={556} height={896} rx={46} fill="url(#scr)" />
        <text x={0} y={-320} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={500} fontSize={64} fill="#3a1d05" opacity={0.85}>4:12</text>
        <text x={0} y={-140} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={104} letterSpacing={10} fill="#2c1503">MIRA</text>
        <text x={0} y={-72} textAnchor="middle" fontFamily="Inter" fontWeight={400} fontSize={34} letterSpacing={6} fill="#5a300a">INCOMING CALL</text>
        <circle cx={-130} cy={300} r={86} fill="#2f7d4f" opacity={0.9} /><circle cx={130} cy={300} r={86} fill="#bf3b3b" />
        <rect x={100} y={298} width={60} height={8} rx={4} fill="#fff" opacity={0.95} transform="rotate(135 130 302)" /><text x={130} y={420} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={26} letterSpacing={4} fill="#3a1d05">DECLINE</text>
      </g>
      {/* thumb shadow on the glass, then the thumb */}
      <g transform={`translate(${tx + 40 - approach * 30},${ty + 70})`} opacity={0.35 * approach}><ellipse cx={0} cy={0} rx={170} ry={78} fill="#000" filter="url(#b14)" transform="rotate(-28)" /></g>
      <g transform={`translate(${tx},${ty}) rotate(-28)`}>
        <rect x={-700} y={-64} width={760} height={128} rx={64} fill="#dfe6ee" /><rect x={-700} y={-64} width={760} height={50} rx={30} fill="rgba(255,255,255,0.45)" />
        <ellipse cx={30} cy={-10} rx={74} ry={66} fill="#ECEFF4" /><rect x={-30} y={-40} width={90} height={46} rx={20} fill="rgba(60,40,30,0.12)" />
      </g>
      <rect width={W} height={H} fill="rgba(255,160,60,0.04)" />
    </g>
  );
}
function Title({frame}: {frame: number}) {
  const s = sec(frame, '01-009'); const ts = clamp(s / 1.2); const circ = 2 * Math.PI * 70;
  return (
    <g>
      <rect width={W} height={H} fill="#05070b" />
      <g transform="translate(960,470)">
        <circle r={110} fill="rgba(160,200,235,0.08)" filter="blur(20px)" style={{filter: 'blur(26px)'}} />
        <circle r={70} fill="none" stroke="#ECEFF4" strokeWidth={9} strokeDasharray={circ} strokeDashoffset={circ * (1 - ts)} transform="rotate(-90)" strokeLinecap="round" />
        <line x1={0} y1={-84} x2={0} y2={84} stroke="#ECEFF4" strokeWidth={9} strokeLinecap="round" transform="rotate(30)" strokeDasharray={168} strokeDashoffset={168 * (1 - clamp((s - 0.8) / 0.7))} />
      </g>
      <text x={990} y={690} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={84} letterSpacing={60} fill="#ECEFF4" opacity={clamp((s - 1.5) / 0.9)} style={{textIndent: 0}}>NULL</text>
      <text x={960} y={750} textAnchor="middle" fontFamily="Inter" fontWeight={400} fontSize={24} letterSpacing={14} fill="#88C0D0" opacity={0.8 * clamp((s - 2.2) / 0.8)}>101 · THE MUSEUM OF UNLIVED LIVES</text>
      <rect width={W} height={H} fill="#000" opacity={clamp((s - 3.4) / 0.6)} />
    </g>
  );
}
