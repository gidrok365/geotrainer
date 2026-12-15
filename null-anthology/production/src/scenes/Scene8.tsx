import React from 'react';
import {W, H} from '../engine/world';
import {Lobby, lobbyEnv} from '../sets/Lobby';
import {camSeq, sStart, sec, shotAt, talk, line} from '../lib/stage';
import {NullA, EvaA} from '../engine/cast';
import {EVA_BASE} from '../characters/Eva';
import {poseAt, clamp, lerp, T, FPS, rnd} from '../lib/math';
import {t0, ln} from '../lib/dir';
import {Dust, FogBands} from '../engine/fx';
const dust = (n = 40, t = 0) => Array.from({length: n}, (_, i) => <circle key={i} cx={(rnd(i) * 2000 + t * (6 + rnd(i + 1) * 10)) % 2000 - 40} cy={((rnd(i + 3) * 1200 - t * (4 + rnd(i + 2) * 8)) % 1200 + 1200) % 1200 - 60} r={1.5 + rnd(i + 5) * 3.5} fill="rgba(255,235,200,0.25)" />);
// 08-067: empty box, emergency light
function EmptyBox({frame, start}: any) {
  const s = (frame - start) / FPS; const ts = frame / FPS; const flick = (Math.sin(ts * 41) > 0.93 && s > 2 && s < 3) ? 0.3 : 1;
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + s * 0.01}) translate(${-W / 2},${-H / 2})`}>
    <rect width={W} height={H} fill="#06080c" />
    <g style={{mixBlendMode: 'screen'}}><ellipse cx={1500} cy={90} rx={700} ry={500} fill={`rgba(190,60,56,${0.26 * flick})`} style={{filter: 'blur(60px)'}} /></g>
    <rect x={460} y={130} width={1000} height={500} fill="#0b0d12" stroke="#1d222c" strokeWidth={30} />
    <rect x={490} y={160} width={940} height={440} fill="#0f1218" /><rect x={490} y={500} width={940} height={100} fill="#161a22" />
    <ellipse cx={960} cy={510} rx={170} ry={14} fill="rgba(255,170,70,0.10)" />
    <path d="M 490 160 L 760 160 L 560 600 L 490 600 Z" fill="rgba(255,255,255,0.03)" />
    <g transform="translate(380,700)"><rect width={1160} height={260} fill="#8d7a48" stroke="#3d321a" strokeWidth={6} opacity={0.82 * flick + 0.18} />
      <text x={580} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={46} letterSpacing={8} fill="#2b2210">THE MAN WHO ANSWERED</text>
      <text x={580} y={150} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={40} letterSpacing={8} fill="#3d321a">DEACCESSIONED.</text>
      <text x={580} y={212} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={32} letterSpacing={5} fill="#3d321a">OWNER ACQUIRED A SIMILAR MODEL.</text></g>
    {dust(40, ts)}
  </g>);
}
// label maker on a workbench (shared by 09-068 / 09-069)
function Bench({s, text1, text2, drop, lampOn, dim}: any) {
  return (<g>
    <rect width={W} height={H} fill="#07080c" />
    <g opacity={lampOn}><ellipse cx={960} cy={620} rx={880} ry={520} fill="rgba(255,205,140,0.3)" style={{filter: 'blur(40px)'}} /></g>
    <rect y={420} width={W} height={660} fill="#2b2118" opacity={0.35 + 0.65 * lampOn} />
    {Array.from({length: 14}).map((_, i) => <path key={i} d={`M -50 ${440 + i * 52} C 600 ${440 + i * 52 + Math.sin(i) * 20} 1300 ${440 + i * 52 - 10} 2000 ${440 + i * 52 + 8}`} stroke="rgba(0,0,0,0.25)" strokeWidth={3} fill="none" opacity={lampOn} />)}
    {/* clean square in the dust */}
    <g opacity={lampOn}><rect x={520} y={460} width={520} height={340} fill="#3a2d20" /><rect x={520} y={460} width={520} height={340} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth={3} />
      {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(rnd(i) * 2000)} cy={420 + rnd(i + 4) * 660} r={1.5 + rnd(i + 2) * 2} fill="rgba(255,230,190,0.35)" />)}
      <rect x={380} y={420} width={800} height={20} fill="rgba(210,190,150,0.10)" /></g>
  </g>);
}
function LabelBench({frame, start, id}: {frame: number; start: number; id: string}) {
  const s = (frame - start) / FPS; const dur = 12;
  if (id === '09-068') {
    const l1 = 'THE MAN WHO DECIDED.', l2 = 'STATUS: IN USE. NOT FOR ACQUISITION.';
    const n1 = Math.floor(clamp((s - 0.4) / 2.6) * l1.length), n2 = Math.floor(clamp((s - 4.0) / 4.4) * l2.length); const drop = clamp((s - 9.4) / 1.8);
    const lamp = 1 - clamp((s - 10.8) / 1.0) * 0.0;
    return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + s * 0.006}) translate(${-W / 2},${-H / 2})`}><Bench lampOn={lamp} />
      <g transform="translate(1180,360)"><rect width={560} height={360} rx={40} fill="#2b5560" stroke="#08141a" strokeWidth={6} /><rect x={40} y={36} width={420} height={80} rx={8} fill="#0d1a14" /><text x={56} y={90} fontFamily="IBM Plex Mono" fontWeight={500} fontSize={30} fill="#8fe39a">{(s < 3.8 ? l1.slice(0, n1) : l2.slice(0, n2)).slice(-26)}</text>
        {Array.from({length: 3}, (_, r) => Array.from({length: 7}, (_, c) => <rect key={r + '_' + c} x={36 + c * 70} y={160 + r * 56} width={54} height={38} rx={7} fill="#1d3b45" />))}</g>
      <g transform={`translate(${620 + drop * 120},${890 + drop * 120}) rotate(${-4 + drop * 64})`} opacity={1 - clamp((drop - 0.9) / 0.1)}>
        <rect x={0} y={-130} width={1100} height={64} fill="#f2f0e6" stroke="#bdb9a8" strokeWidth={2} transform={`translate(0,${-clamp(s / 4) * 0})`} />
        <text x={16} y={-98} fontFamily="IBM Plex Mono" fontWeight={700} fontSize={26} fill="#111">{l1.slice(0, n1)}</text><text x={16} y={-72} fontFamily="IBM Plex Mono" fontWeight={700} fontSize={22} fill="#111">{l2.slice(0, n2)}</text></g></g>);
  }
  const l1 = 'EVA —', l2 = 'ACQUISITION: ANTICIPATED.'; const n1 = Math.floor(clamp((s - 1.4) / 2.2) * l1.length); const n2 = Math.floor(clamp((s - 6.2) / 4.6) * l2.length);
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + s * 0.006}) translate(${-W / 2},${-H / 2})`}>
    <rect width={W} height={H} fill="#030406" />
    <g transform="translate(620,300)"><rect x={-40} y={-40} width={780} height={500} rx={44} fill="rgba(140,230,160,0.05)" style={{filter: 'blur(30px)'}} />
      <rect width={700} height={420} rx={40} fill="#10242b" stroke="#050b0e" strokeWidth={6} /><rect x={50} y={44} width={600} height={110} rx={8} fill="#08100c" />
      <text x={66} y={118} fontFamily="IBM Plex Mono" fontWeight={500} fontSize={44} fill="#8fe39a">{(n2 > 0 ? l2.slice(0, n2) : l1.slice(0, n1)).slice(-18)}{Math.floor(s * 2) % 2 ? '_' : ''}</text></g>
    <g transform="translate(740,720)"><rect x={0} y={0} width={700} height={0} fill="#f2f0e6" /><rect x={0} y={-8} width={Math.min(1100, 120 + (n2 > 0 ? 40 * n2 : 40 * n1))} height={60} fill="#cfcdc2" opacity={0.9} />
      <text x={14} y={34} fontFamily="IBM Plex Mono" fontWeight={700} fontSize={30} fill="#111">{(n2 > 0 ? 'EVA — ' + l2.slice(0, n2) : l1.slice(0, n1))}</text></g>
  </g>);
}
export function Scene8({frame}: {frame: number}) {
  const ts = frame / FPS; const id: string = shotAt(frame).id;
  if (id === '08-067') return <EmptyBox frame={frame} start={sStart(id)} />;
  if (id === '09-068' || id === '09-069') return <LabelBench frame={frame} start={sStart(id)} id={id} />;
  // 10-070 lobby: Eva alone
  const s = (frame - sStart('10-070')) / FPS; const cam = camSeq(frame, [['10-070', {x: -1.1, y: 1.3, z: 17.0, f: 1500, ty: 30}, {x: -1.6, y: 1.25, z: 19.4, f: 1750, ty: 28}, 'io']], 0.15);
  const env = lobbyEnv(cam, 0);
  const click = 3.9; const look = clamp((s - (click - 0.3)) / 0.5); const uncap = clamp((s - 7.0) / 0.4);
  const p: any = poseAt(frame, {...EVA_BASE, sit: 1, hide: 1, breath: 0.15, fore: 0, elb: 0.2, ikR: 1, tRx: 44, tRy: -170, aL1: 14, aL2: 40, head: 6, lookX: 4, lookY: 5, brow: 0}, [[t0('10-070') + click - 0.2, {head: 2}, 'soft'], [t0('10-070') + click + 0.4, {head: -6, lookX: -6, lookY: -7, brow: 3}, 'soft'], [t0('10-070') + 7.0, {tRx: 30, tRy: -215}, 'io'], [t0('10-070') + 7.5, {tRx: 40, tRy: -196, head: -2, lookX: 0, lookY: 0, brow: 1}, 'io']]);
  const items = [EvaA(env, frame, {x: -2.15, y: -0.38, z: 24.75}, p, {reflect: 0.15})];
  const fade = clamp((s - 13.2) / 1.6);
  return (<g>
    <Lobby env={env} frame={frame} actors={items} t={ts} lift={0} />
    <FogBands frame={frame} k={0.07} />
    <rect width={W} height={H} fill="#000" opacity={fade} />
  </g>);
}
