import React from 'react';
import {Null, NULL_BASE} from '../characters/Null';
import {Void, VOID_FORMS, VOID_BASE} from '../characters/Void';
import {rnd, clamp, lerp, T} from '../lib/math';
import {DIO_W as DW, DIO_H as DH, DioFn} from './Halls';
const Stars = ({n = 90, par = 0, seed = 1, h = 560}: any) => <g>{Array.from({length: n}, (_, i) => <circle key={i} cx={rnd(i + seed) * DW + par * 0.2} cy={rnd(i * 3 + seed) * h} r={0.8 + rnd(i * 5 + seed) * 1.8} fill="#e8eeff" opacity={0.35 + rnd(i * 7 + seed) * 0.6} />)}</g>;
// ---------- ASTRONAUT (lunar base; g = 1.62 m/s^2 -> a 1 m hop lasts ~2.2 s) ----------
export const HOP = 2.2;
export function AstroFig({x, y, s = 1, wave = 0, arms = 0, ts = 0, flipX = 1}: any) {
  const wv = Math.sin(ts * 9) * 14 * wave;
  return (<g transform={`translate(${x},${y}) scale(${s * flipX},${s})`}>
    <ellipse cx={0} cy={4} rx={60} ry={10} fill="rgba(0,0,0,0.45)" />
    <rect x={-78} y={-250} width={34} height={120} rx={12} fill="#9aa3b2" />
    <path d="M -46 -120 L -52 -4 L -14 -4 L -8 -100 Z M 46 -120 L 52 -4 L 14 -4 L 8 -100 Z" fill="#cfd6e0" stroke="#7d8798" strokeWidth={3} />
    <path d="M -56 -260 Q 0 -290 56 -260 L 50 -110 Q 0 -90 -50 -110 Z" fill="#e6ebf2" stroke="#8d97a8" strokeWidth={3} />
    <rect x={-26} y={-215} width={52} height={34} rx={6} fill="#394356" /><circle cx={-12} cy={-198} r={5} fill="#88C0D0" /><circle cx={4} cy={-198} r={5} fill="#BF616A" />
    <g transform={`rotate(${-18 + arms * 40} -52 -252)`}><line x1={-52} y1={-252} x2={-92} y2={-176} stroke="#dfe5ee" strokeWidth={26} strokeLinecap="round" /><circle cx={-94} cy={-172} r={15} fill="#9aa3b2" /></g>
    <g transform={`rotate(${wave ? -150 + wv : 18 - arms * 40} 52 -252)`}><line x1={52} y1={-252} x2={92} y2={-176} stroke="#dfe5ee" strokeWidth={26} strokeLinecap="round" /><circle cx={94} cy={-172} r={15} fill="#9aa3b2" /></g>
    <circle cx={0} cy={-312} r={58} fill="#0f131b" stroke="#e6ebf2" strokeWidth={11} />
    <circle cx={0} cy={-312} r={36} fill="none" stroke="#fff" strokeWidth={5} /><line x1={-26} y1={-290} x2={26} y2={-334} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    <path d="M -40 -340 Q -10 -366 30 -352" stroke="rgba(255,255,255,0.35)" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>);
}
export const Earth = ({x, y, r}: any) => (<g>
  <defs><radialGradient id="earthg" cx="0.35" cy="0.35" r="0.85"><stop offset="0" stopColor="#7fc4ff" /><stop offset="0.55" stopColor="#2b6fbf" /><stop offset="1" stopColor="#0b2349" /></radialGradient><clipPath id="earthc"><circle cx={x} cy={y} r={r} /></clipPath></defs>
  <circle cx={x} cy={y} r={r * 1.25} fill="rgba(110,170,255,0.12)" style={{filter: 'blur(26px)'}} />
  <circle cx={x} cy={y} r={r} fill="url(#earthg)" />
  <g clipPath="url(#earthc)"><path d={`M ${x - r * 0.7} ${y - r * 0.1} q ${r * 0.3} -${r * 0.35} ${r * 0.55} -${r * 0.1} q ${r * 0.2} ${r * 0.3} ${r * 0.05} ${r * 0.5} q -${r * 0.3} ${r * 0.1} -${r * 0.6} -${r * 0.4} Z`} fill="#4f9a62" opacity={0.8} />
    <path d={`M ${x - r * 0.1} ${y + r * 0.2} q ${r * 0.3} -${r * 0.1} ${r * 0.5} ${r * 0.2} q ${r * 0.1} ${r * 0.3} -${r * 0.1} ${r * 0.5} q -${r * 0.35} -${r * 0.1} -${r * 0.4} -${r * 0.7} Z`} fill="#4f9a62" opacity={0.75} />
    <path d={`M ${x - r} ${y - r * 0.3} q ${r * 0.8} -${r * 0.25} ${r * 1.9} ${r * 0.1}`} stroke="#fff" strokeWidth={r * 0.06} opacity={0.55} fill="none" /><path d={`M ${x - r} ${y + r * 0.45} q ${r * 0.9} -${r * 0.2} ${r * 2} ${r * 0.15}`} stroke="#fff" strokeWidth={r * 0.05} opacity={0.45} fill="none" />
    <circle cx={x + r * 0.55} cy={y + r * 0.35} r={r * 1.1} fill="rgba(2,6,16,0.55)" /></g></g>);
export function TinyFuneral({w = 300, h = 190, tau = 0, dim = 1}: {w?: number; h?: number; tau?: number; dim?: number}) { // grey funeral feed; coffin crosses 0..1 across tau
  const cx = lerp(w * 0.12, w * 0.88, clamp(tau));
  return (<g opacity={dim}>
    <rect width={w} height={h} fill="#2a2f38" /><rect y={h * 0.62} width={w} height={h * 0.38} fill="#1c2027" />
    {[0.1, 0.22, 0.34, 0.66, 0.78, 0.9].map((u, i) => <g key={i}><circle cx={w * u} cy={h * 0.4} r={h * 0.05} fill="#98a0ad" /><rect x={w * u - h * 0.045} y={h * 0.45} width={h * 0.09} height={h * 0.25} rx={h * 0.03} fill="#5b6370" /></g>)}
    <g transform={`translate(${cx},${h * 0.58})`}><rect x={-w * 0.11} y={-h * 0.08} width={w * 0.22} height={h * 0.12} rx={4} fill="#6a5a49" /><rect x={-w * 0.11} y={-h * 0.08} width={w * 0.22} height={h * 0.03} fill="#8b7861" /></g>
    {[-0.12, 0.12].map((o, i) => <g key={i} transform={`translate(${cx + w * o},${h * 0.7})`}><circle cy={-h * 0.28} r={h * 0.05} fill="#aab2be" /><rect x={-h * 0.045} y={-h * 0.23} width={h * 0.09} height={h * 0.24} rx={h * 0.03} fill="#3c4350" /></g>)}
    <rect width={w} height={h} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={3} />
  </g>);
}
export const AstroArt: DioFn = ({frame, ts, par}) => {
  const hp = ts % HOP / HOP; const hy = -4 * hp * (1 - hp) * 230; const ax = 1180 + Math.sin(ts * 0.3) * 40 + par * 0.4; const gy = 700;
  return (<g>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#02040a" /><stop offset="1" stopColor="#0d1424" /></linearGradient><linearGradient id="reg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b808c" /><stop offset="0.5" stopColor="#4a4f5c" /><stop offset="1" stopColor="#1d212b" /></linearGradient></defs>
    <rect width={DW} height={DH} fill="url(#sky)" /><Stars par={par} />
    <Earth x={1560 + par * 0.3} y={240} r={200} />
    <path d={`M 0 ${gy - 30} Q 500 ${gy - 70} 1000 ${gy - 40} T 2000 ${gy - 60} L 2000 940 L 0 940 Z`} fill="url(#reg)" />
    {[[420, 780, 120, 22], [900, 850, 190, 30], [1500, 790, 140, 26], [1780, 880, 110, 20]].map(([x, y, rx, ry], i) => <g key={i}><ellipse cx={x + par * 0.6} cy={y} rx={rx} ry={ry} fill="#2b303c" /><ellipse cx={x + par * 0.6 - 6} cy={y - 4} rx={rx * 0.9} ry={ry * 0.8} fill="#585d6a" /></g>)}
    {/* base wall + window */}
    <g transform={`translate(${par * 0.9},0)`}>
      <path d="M 0 250 L 560 250 L 640 330 L 640 760 L 0 760 Z" fill="#a8afbd" stroke="#6b7384" strokeWidth={5} /><rect x={0} y={680} width={640} height={110} fill="#788094" />
      <rect x={90} y={330} width={260} height={190} rx={16} fill="#0c1220" stroke="#d7dde8" strokeWidth={12} /><rect x={102} y={342} width={236} height={166} fill="#e8b563" opacity={0.55} />
      <line x1={90} y1={425} x2={350} y2={425} stroke="#d7dde8" strokeWidth={6} />
      <g transform="translate(405,585)"><rect x={-4} y={-4} width={188} height={124} rx={8} fill="#1a1e27" /><g transform="scale(0.6)"><TinyFuneral w={300} h={190} tau={clamp(((ts - 2.2) % 9) / 3.2)} /></g><circle cx={-12} cy={8} r={4} fill="#c0c7d4" /></g>
      <line x1={560} y1={250} x2={560} y2={90} stroke="#c9d0dc" strokeWidth={6} /><circle cx={560} cy={84} r={14} fill="#c9d0dc" /><path d="M 520 120 Q 560 60 600 120" stroke="#c9d0dc" strokeWidth={5} fill="none" />
    </g>
    <AstroFig x={ax} y={gy + hy} s={1.05 - hp * 0 } arms={Math.sin(ts * 2.1) * 0.5} ts={ts} />
    <ellipse cx={ax} cy={gy + 52} rx={80 * (1 - Math.abs(hy) / 460)} ry={12} fill="rgba(0,0,0,0.5)" />
    {hp < 0.08 && <g opacity={1 - hp / 0.08}>{Array.from({length: 9}, (_, i) => <circle key={i} cx={ax + (i - 4) * 28 * (1 + hp * 6)} cy={gy + 48 - Math.sin(i + 1) * 22 * hp * 8} r={6 + rnd(i) * 7} fill="#8a8f9c" opacity={0.7} />)}</g>}
  </g>);
};
// ---------- PRODIGY ----------
export const ProdigyArt: DioFn = ({frame, ts, par}) => (<g>
  <defs><radialGradient id="hallg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#5b2a1e" /><stop offset="1" stopColor="#1a0a0c" /></radialGradient><linearGradient id="stg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a34" /><stop offset="1" stopColor="#3a2112" /></linearGradient></defs>
  <rect width={DW} height={DH} fill="url(#hallg)" />
  <path d={`M 0 0 L 360 0 Q 300 400 380 ${DH} L 0 ${DH} Z`} fill="#7a1f2a" /><path d={`M ${DW} 0 L ${DW - 360} 0 Q ${DW - 300} 400 ${DW - 380} ${DH} L ${DW} ${DH} Z`} fill="#7a1f2a" />
  {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${i * 52} 0 Q ${i * 48 + 40} 400 ${i * 50 + 20} ${DH}`} stroke="rgba(0,0,0,0.25)" strokeWidth={6} fill="none" />)}
  <path d={`M 700 0 L 1000 330 L 1300 0 Z`} fill="rgba(255,226,170,0.14)" style={{filter: 'blur(10px)'}} />
  <path d="M 380 640 L 1620 640 L 1760 780 L 240 780 Z" fill="url(#stg)" />
  {/* piano */}
  <g transform={`translate(${1000 + par * 0.5},650)`}>
    <path d="M -300 -140 Q -330 -260 -80 -300 L 330 -250 L 330 -140 Z" fill="#0b0b10" stroke="#3b3f4c" strokeWidth={4} /><path d="M -300 -140 L 330 -140 L 330 -110 L -300 -110 Z" fill="#14151c" />
    <rect x={-250} y={-132} width={500} height={22} fill="#e8e4da" />{Array.from({length: 24}, (_, i) => <rect key={i} x={-250 + i * 21 + 14} y={-132} width={9} height={13} fill="#111" />)}
    <rect x={-250} y={-110} width={14} height={110} fill="#0b0b10" /><rect x={240} y={-110} width={14} height={110} fill="#0b0b10" />
    <g transform={`translate(-30,-10) scale(0.5)`}><Null p={{...NULL_BASE, sit: 1, hide: 1, lean: 6 + Math.sin(ts * 3.3) * 2, head: -4, slash: 36, aL1: 40 + Math.sin(ts * 7) * 8, aL2: 70, aR1: 40 + Math.cos(ts * 7) * 8, aR2: 70, breath: 0.5}} frame={frame} /></g>
  </g>
  {/* paper-cut audience, mid-ovation */}
  {[0, 1, 2].map((r) => <g key={r} transform={`translate(${par * (0.4 + r * 0.4)},${r * 46})`}>{Array.from({length: 14 - r * 2}, (_, i) => {
    const x = 100 + i * (1800 / (13 - r * 2)) + (r % 2) * 40; const y = 830 + r * 40; const k = Math.sin(ts * 6 + i * 1.7 + r) * 0.5 + 0.5; const sc = 1 + r * 0.22;
    return (<g key={i} transform={`translate(${x},${y}) scale(${sc})`}>
      <g transform="translate(5,6)" opacity={0.4}><circle cy={-120} r={30} fill="#000" /><rect x={-38} y={-86} width={76} height={110} rx={24} fill="#000" /></g>
      <rect x={-38} y={-86} width={76} height={110} rx={24} fill="#d9c9a6" /><circle cy={-120} r={30} fill="#e3d4b2" />
      <g transform={`rotate(${-140 + k * 25} -34 -70)`}><rect x={-44} y={-72} width={14} height={78} rx={7} fill="#d9c9a6" /></g><g transform={`rotate(${140 - k * 25} 34 -70)`}><rect x={30} y={-72} width={14} height={78} rx={7} fill="#d9c9a6" /></g>
    </g>);
  })}</g>)}
  {Array.from({length: 26}, (_, i) => <path key={i} d={`M ${rnd(i) * DW} ${((ts * 80 * (0.6 + rnd(i + 2)) + rnd(i + 9) * 900) % 1100) - 80} l 14 6 l -6 14 Z`} fill={['#e6c36b', '#c9504f', '#f2e7c8'][i % 3]} opacity={0.8} />)}
</g>);
// ---------- BELOVED ----------
export const BelovedArt: DioFn = ({frame, ts, par}) => (<g>
  <defs><radialGradient id="bg2" cx="0.5" cy="0.35" r="0.85"><stop offset="0" stopColor="#ff7aa8" /><stop offset="0.6" stopColor="#b02a6b" /><stop offset="1" stopColor="#2a0a2e" /></radialGradient></defs>
  <rect width={DW} height={DH} fill="url(#bg2)" />
  {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${1000 + (i - 4) * 30} -20 L ${(i - 4) * 340 + 1000} ${DH}`} stroke="rgba(255,230,240,0.07)" strokeWidth={34} />)}
  <rect x={780} y={620} width={440} height={50} fill="#3a1030" /><rect x={820} y={670} width={360} height={150} fill="#240a22" />
  <g transform={`translate(${1000 + par * 0.4},620) scale(0.52)`}><Null p={{...NULL_BASE, aL1: 150 + Math.sin(ts * 3) * 10, aL2: 8, aR1: 150 - Math.sin(ts * 3) * 10, aR2: 8, slash: 56, head: Math.sin(ts * 1.4) * 4}} frame={frame} talk={0.6 * (0.5 + 0.5 * Math.sin(ts * 7))} /></g>
  {[0, 1, 2].map((r) => <g key={r} transform={`translate(${par * (0.4 + r * 0.4)},${r * 38})`}>{Array.from({length: 15 - r * 2}, (_, i) => {
    const x = 70 + i * (1860 / (14 - r * 2)) + (r % 2) * 36; const y = 850 + r * 36; const k = Math.sin(ts * 7 + i * 1.3 + r) * 0.5 + 0.5; const sc = 1 + r * 0.2;
    return (<g key={i} transform={`translate(${x},${y - k * 10}) scale(${sc})`}>
      <rect x={-36} y={-84} width={72} height={110} rx={22} fill={['#2a1230', '#3a1636', '#1f0d2a'][(i + r) % 3]} /><circle cy={-118} r={30} fill="#e9c9b4" />
      <path d="M -14 -122 q -8 -10 0 -16 q 8 6 0 16 Z M 14 -122 q -8 -10 0 -16 q 8 6 0 16 Z" fill="#ff3d7a" transform="translate(0,6)" />
      <path d="M -14 -104 Q 0 -88 14 -104" stroke="#2a1230" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>);
  })}</g>)}
  {Array.from({length: 22}, (_, i) => { const y = 980 - ((ts * 60 * (0.5 + rnd(i)) + rnd(i + 4) * 1000) % 1100); return <path key={i} transform={`translate(${rnd(i + 8) * DW},${y}) scale(${0.7 + rnd(i) * 0.9})`} d="M 0 12 C -30 -16 -12 -34 0 -16 C 12 -34 30 -16 0 12 Z" fill="#ff5c93" opacity={0.75} />; })}
  {Array.from({length: 60}, (_, i) => <rect key={'c' + i} x={0} y={0} width={10} height={20} fill={['#ffe28a', '#7fe0ff', '#ffffff', '#ff9ec2'][i % 4]} opacity={0.85} transform={`translate(${rnd(i * 2) * DW},${((ts * 140 * (0.5 + rnd(i)) + rnd(i + 31) * 1200) % 1200) - 100}) rotate(${(ts * 200 + i * 40) % 360})`} />)}
</g>);
