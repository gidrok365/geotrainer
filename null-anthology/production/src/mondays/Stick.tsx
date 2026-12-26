// NULL face test: no eyes, no mouth. The stick does the acting.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {Coat} from './Toon';
import D from './stick.json';

const K = '#1a1226';
type P = {ang: number; len: number; bend: number; s: number; y: number; dot: number; jag: number};
export const M: Record<string, P> = {
  neutral: {ang: -60, len: 320, bend: 0, s: 0, y: 0, dot: 0, jag: 0},
  sleepy: {ang: 0, len: 180, bend: 16, s: 0, y: 42, dot: 0, jag: 0},
  shock: {ang: -90, len: 130, bend: 0, s: 0, y: -26, dot: 1, jag: 0},
  confused: {ang: -8, len: 190, bend: 0, s: 34, y: 8, dot: 0, jag: 0},
  happy: {ang: 0, len: 200, bend: 66, s: 0, y: 12, dot: 0, jag: 0},
  angry: {ang: -10, len: 210, bend: -20, s: 0, y: 8, dot: 0, jag: 26},
  sad: {ang: 0, len: 170, bend: -48, s: 0, y: 46, dot: 0, jag: 0},
};
export const mixP = (a: P, b: P, t: number): P => Object.fromEntries(Object.keys(a).map((k) => [k, (a as any)[k] + ((b as any)[k] - (a as any)[k]) * t])) as any;
export const spring = (t: number) => t <= 0 ? 0 : 1 - Math.exp(-t * 11) * Math.cos(t * 17);
const path = (p: P, talk: number, frame: number) => {
  const a = p.ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  return 'M ' + Array.from({length: 61}, (_, i) => { const u = i / 60, q = (u - 0.5) * p.len; const env = Math.sin(u * Math.PI);
    const d = p.bend * env + p.s * Math.sin(u * Math.PI * 2) + p.jag * env * (Math.floor(u * 8) % 2 ? 1 : -1) + talk * (46 - 30 * p.dot) * env * Math.sin(u * Math.PI * 7 - frame * 1.5);
    return `${(ux * q + nx * d).toFixed(1)} ${(p.y + uy * q + ny * d).toFixed(1)}`; }).join(' L ');
};

// eyes are dots that stretch into arcs and lines: w = half length, c = curve, r = tilt, th = thickness (L/R)
type Ey = {w: number; c: number; r: number; thL: number; thR: number; y: number; x: number; tear: number};
const E: Record<string, Ey> = {
  neutral: {w: 0, c: 0, r: 0, thL: 30, thR: 30, y: -42, x: 54, tear: 0},
  happy: {w: 20, c: -30, r: 0, thL: 15, thR: 15, y: -34, x: 48, tear: 0},
  sad: {w: 11, c: 0, r: -28, thL: 17, thR: 17, y: -38, x: 48, tear: 1},
  shock: {w: 0, c: 0, r: 0, thL: 46, thR: 46, y: -40, x: 56, tear: 0},
  confused: {w: 0, c: 0, r: 0, thL: 20, thR: 44, y: -62, x: 46, tear: 0},
  angry: {w: 18, c: 0, r: 26, thL: 17, thR: 17, y: -68, x: 46, tear: 0},
  sleepy: {w: 22, c: 6, r: 0, thL: 11, thR: 11, y: -30, x: 48, tear: 0},
};
const Eyes = ({m, a, k, talk, blink, frame}: {m: string; a: string; k: number; talk: number; blink: number; frame: number}) => {
  const A = E[a], B = E[m]; const e = Object.fromEntries(Object.keys(A).map((n) => [n, (A as any)[n] + ((B as any)[n] - (A as any)[n]) * k])) as unknown as Ey;
  return (<g>{[-1, 1].map((side) => { const th = Math.max(4, side < 0 ? e.thL : e.thR); const y = e.y - talk * 9;
    const d = `M ${-e.w - 0.01} 0 Q 0 ${e.c * (1 - blink)} ${e.w + 0.01} 0`;
    return (<g key={side} transform={`translate(${side * e.x},${y}) rotate(${-side * e.r}) scale(${1 + blink * 0.25},${1 - blink * 0.85})`}>
      <path d={d} fill="none" stroke={K} strokeWidth={th + 11} strokeLinecap="round" /><path d={d} fill="none" stroke="#f4f6ff" strokeWidth={th} strokeLinecap="round" />
    </g>); })}
    {e.tear > 0.3 && <path transform={`translate(${-e.x - 8},${e.y + 22 + ((frame % 36) / 36) * 34})`} d="M 0 -14 q -15 22 0 26 q 15 -4 0 -26 Z" fill="#9bd8ff" stroke={K} strokeWidth={4} opacity={e.tear} />}
  </g>); };
export const StickHead = ({p, talk = 0, frame = 0, m = 'neutral', a = 'neutral', k = 1, blink = 0}: {p: P; talk?: number; frame?: number; m?: string; a?: string; k?: number; blink?: number}) => { const d = path(p, talk, frame); return (<g>
  <circle r={128} fill="#2b2a48" stroke={K} strokeWidth={8} />
  <circle r={116} fill="none" stroke="#f4f6ff" strokeWidth={15} />
  <path d="M -92 -62 C -70 -96 -34 -110 -6 -108" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
  <path d={d} fill="none" stroke={K} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
  <path d={d} fill="none" stroke="#f4f6ff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
  {p.dot > 0.05 && <circle cx={0} cy={72} r={14 * p.dot} fill="#f4f6ff" stroke={K} strokeWidth={6} />}
  <Eyes m={m} a={a} k={k} talk={talk} blink={blink} frame={frame} />
</g>); };

export const STICK_FRAMES = D.env.length;
export const StickTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30; const C = D.cues;
  let p = M.neutral, cur = -1, em = 'neutral', ea = 'neutral', ek = 1;
  C.forEach((c, i) => { if (t >= c.a - 0.25) { const k = spring(t - (c.a - 0.25)); p = mixP(p, M[c.m], k); cur = i; ea = em; em = c.m; ek = k; } });
  const blink = [2.3, 5.7, 9.9].some((b) => Math.abs(t - b) < 0.07) ? 1 : 0;
  const talk = D.env[f] || 0; const c = C[cur];
  const hit = c ? Math.exp(-(t - c.a + 0.25) * 9) : 0;
  return (<AbsoluteFill><Fonts /><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <rect width={1920} height={1080} fill="#4b3f6e" />
    {Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} width={34} height={1080} fill="#544779" />)}
    <g transform="translate(960,830) scale(1.15)"><Coat c="#3d4560" s="#2c3148" h="#5b668a" /></g>
    <g transform={`translate(960,${400 - talk * 14}) rotate(${Math.sin(t * 2) * 2 + talk * 3}) scale(${1.9 * (1 + hit * 0.08)},${1.9 * (1 - hit * 0.08 + talk * 0.025)})`}><StickHead p={p} talk={talk} frame={f} m={em} a={ea} k={ek} blink={blink} /></g>
    {c && t < c.b + 0.5 && <g><rect x={460} y={940} width={1000} height={100} rx={24} fill="rgba(16,8,30,0.9)" /><text x={960} y={1006} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={48} fill="#fff">{c.text}</text></g>}
  </svg></AbsoluteFill>);
};
export const StickSheet: React.FC = () => (<AbsoluteFill><Fonts /><svg width={1920} height={1080} viewBox="0 0 1920 1080">
  <rect width={1920} height={1080} fill="#4b3f6e" />
  {[['neutral', 'СПОКОЕН'], ['happy', 'РАД'], ['sad', 'ГРУСТИТ'], ['shock', 'ШОК'], ['confused', 'НЕ ПОНЯЛ'], ['angry', 'ЗЛИТСЯ'], ['sleepy', 'СОННЫЙ'], ['neutral', 'ГОВОРИТ']].map(([m, l], i) => (<g key={l} transform={`translate(${270 + (i % 4) * 460},${260 + Math.floor(i / 4) * 500})`}>
    <g transform="scale(1.35)"><StickHead p={M[m]} m={m} talk={l === 'ГОВОРИТ' ? 0.9 : 0} frame={14} /></g>
    <text textAnchor="middle" y={240} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={42} fill="#fff">{l}</text></g>))}
</svg></AbsoluteFill>);
