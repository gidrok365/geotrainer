// NULL face test: no eyes, no mouth. The stick does the acting.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {Coat} from './Toon';
import D from './stick.json';

const K = '#1a1226';
type P = {ang: number; len: number; bend: number; s: number; y: number; dot: number; jag: number};
const M: Record<string, P> = {
  neutral: {ang: -60, len: 320, bend: 0, s: 0, y: 0, dot: 0, jag: 0},
  sleepy: {ang: 0, len: 180, bend: 16, s: 0, y: 42, dot: 0, jag: 0},
  shock: {ang: -90, len: 130, bend: 0, s: 0, y: -26, dot: 1, jag: 0},
  confused: {ang: -8, len: 190, bend: 0, s: 34, y: 8, dot: 0, jag: 0},
  happy: {ang: 0, len: 200, bend: 66, s: 0, y: 12, dot: 0, jag: 0},
  angry: {ang: -10, len: 210, bend: -20, s: 0, y: 8, dot: 0, jag: 26},
  sad: {ang: 0, len: 170, bend: -48, s: 0, y: 46, dot: 0, jag: 0},
};
const mixP = (a: P, b: P, t: number): P => Object.fromEntries(Object.keys(a).map((k) => [k, (a as any)[k] + ((b as any)[k] - (a as any)[k]) * t])) as any;
const spring = (t: number) => t <= 0 ? 0 : 1 - Math.exp(-t * 11) * Math.cos(t * 17);
const path = (p: P, talk: number, frame: number) => {
  const a = p.ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  return 'M ' + Array.from({length: 61}, (_, i) => { const u = i / 60, q = (u - 0.5) * p.len; const env = Math.sin(u * Math.PI);
    const d = p.bend * env + p.s * Math.sin(u * Math.PI * 2) + p.jag * env * (Math.floor(u * 8) % 2 ? 1 : -1) + talk * 46 * env * Math.sin(u * Math.PI * 7 - frame * 1.5);
    return `${(ux * q + nx * d).toFixed(1)} ${(p.y + uy * q + ny * d).toFixed(1)}`; }).join(' L ');
};
export const StickHead = ({p, talk = 0, frame = 0}: {p: P; talk?: number; frame?: number}) => { const d = path(p, talk, frame); return (<g>
  <circle r={128} fill="#2b2a48" stroke={K} strokeWidth={8} />
  <circle r={116} fill="none" stroke="#f4f6ff" strokeWidth={15} />
  <path d="M -92 -62 C -70 -96 -34 -110 -6 -108" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
  <path d={d} fill="none" stroke={K} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
  <path d={d} fill="none" stroke="#f4f6ff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
  {p.dot > 0.05 && <circle cx={0} cy={72} r={14 * p.dot} fill="#f4f6ff" stroke={K} strokeWidth={6} />}
</g>); };

export const STICK_FRAMES = D.env.length;
export const StickTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30; const C = D.cues;
  let p = M.neutral, cur = -1;
  C.forEach((c, i) => { if (t >= c.a - 0.25) { p = mixP(p, M[c.m], spring(t - (c.a - 0.25))); cur = i; } });
  const talk = D.env[f] || 0; const c = C[cur];
  const hit = c ? Math.exp(-(t - c.a + 0.25) * 9) : 0;
  return (<AbsoluteFill><Fonts /><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <rect width={1920} height={1080} fill="#4b3f6e" />
    {Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} width={34} height={1080} fill="#544779" />)}
    <g transform="translate(960,830) scale(1.15)"><Coat c="#3d4560" s="#2c3148" h="#5b668a" /></g>
    <g transform={`translate(960,${400 - talk * 14}) rotate(${Math.sin(t * 2) * 2 + talk * 3}) scale(${1.9 * (1 + hit * 0.08)},${1.9 * (1 - hit * 0.08 + talk * 0.025)})`}><StickHead p={p} talk={talk} frame={f} /></g>
    {c && t < c.b + 0.5 && <g><rect x={460} y={940} width={1000} height={100} rx={24} fill="rgba(16,8,30,0.9)" /><text x={960} y={1006} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={48} fill="#fff">{c.text}</text></g>}
  </svg></AbsoluteFill>);
};
export const StickSheet: React.FC = () => (<AbsoluteFill><Fonts /><svg width={1920} height={1080} viewBox="0 0 1920 1080">
  <rect width={1920} height={1080} fill="#4b3f6e" />
  {[['neutral', 'СПОКОЕН'], ['happy', 'РАД'], ['sad', 'ГРУСТИТ'], ['shock', 'ШОК'], ['confused', 'НЕ ПОНЯЛ'], ['angry', 'ЗЛИТСЯ'], ['sleepy', 'СОННЫЙ'], ['neutral', 'ГОВОРИТ']].map(([m, l], i) => (<g key={l} transform={`translate(${270 + (i % 4) * 460},${260 + Math.floor(i / 4) * 500})`}>
    <g transform="scale(1.35)"><StickHead p={M[m]} talk={l === 'ГОВОРИТ' ? 0.9 : 0} frame={3} /></g>
    <text textAnchor="middle" y={240} fontFamily="Inter" fontWeight={900} fontSize={42} fill="#fff">{l}</text></g>))}
</svg></AbsoluteFill>);
