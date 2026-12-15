import React from 'react';
import {noise2D} from '@remotion/noise';
import {Pose, poseAt, lerp} from '../lib/math';
import {Null, NULL_BASE} from './Null';
import {tintc, Tint} from './rig';
export const VOID_FORMS: Record<string, Pose> = {
  blob: {rx: 62, ry: 58, flat: 0.12, wob: 0.07, bow: 0, cap: 0, helmet: 0, tails: 0},
  attendant: {rx: 54, ry: 76, flat: 0.18, wob: 0.05, bow: 1, cap: 0, helmet: 0, tails: 0},
  salesman: {rx: 62, ry: 62, flat: 0.12, wob: 0.07, bow: 0, cap: 1, helmet: 0, tails: 0},
  astronaut: {rx: 60, ry: 62, flat: 0.05, wob: 0.03, bow: 0, cap: 0, helmet: 1, tails: 0},
  tailcoat: {rx: 46, ry: 88, flat: 0.25, wob: 0.04, bow: 1, cap: 0, helmet: 0, tails: 1},
  pebble: {rx: 36, ry: 31, flat: 0.3, wob: 0.015, bow: 0, cap: 0, helmet: 0, tails: 0},
  crowd: {rx: 40, ry: 38, flat: 0.12, wob: 0.09, bow: 0, cap: 0, helmet: 0, tails: 0},
};
export const VOID_BASE: Pose = {...VOID_FORMS.blob, eye: 1, mouth: 0, lookX: 0, lookY: 0, mirror: 0, bowSlide: 0, squash: 0, blink: 0, glow: 1};
export const voidForm = (frame: number, seq: [number, string | Pose, string?][], extra: Pose = {}) =>
  poseAt(frame, {...VOID_BASE, ...extra}, seq.map(([t, f, e]) => [t, typeof f === 'string' ? VOID_FORMS[f] : f, e] as [number, Pose, string?]));
function smooth(pts: [number, number][]) {
  const n = pts.length; let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
}
export function Void({p, frame, talk = 0, shadow, tint = [1, 1, 1], opacity = 1, seed = 0, flip = 1}: any) {
  const N = 22, step = Math.floor(frame / 3); const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2; const m = 1 + p.wob * noise2D('v' + seed, i * 0.55, step * 0.3);
    const s = Math.sin(th); const x = p.rx * Math.cos(th) * m; const y = -p.ry - p.ry * (s > 0 ? s * (1 - p.flat) : s) * m * (1 - p.squash * 0.3) + p.flat * p.ry * Math.max(0, s) * 0.2;
    pts.push([x, y]);
  }
  const body = smooth(pts); const cy = -p.ry * 1.18; const ex = p.rx * 0.36; const er = p.eye;
  const talkOpen = talk > 0.12 ? (talk > 0.5 ? 1 : 0.55) : 0; const mo = p.mouth;
  const mouthY = cy + p.ry * 0.46;
  const ms = p.mirror;
  return (
    <g opacity={opacity} transform={`scale(${flip},1)`}>
      {ms < 1 && <g opacity={1 - ms} transform={`scale(${lerp(1, 3.1, ms)})`}>
        {!shadow && <path d={body} fill="none" stroke="#6b7a99" strokeWidth={10} opacity={0.22 * p.glow} style={{filter: 'blur(8px)'}} />}
        {p.tails > 0.02 && <g opacity={p.tails}><path d={`M -${p.rx * 0.5} -${p.ry * 0.35} L -${p.rx * 0.8} 4 L -${p.rx * 0.1} -${p.ry * 0.3} Z M ${p.rx * 0.5} -${p.ry * 0.35} L ${p.rx * 0.8} 4 L ${p.rx * 0.1} -${p.ry * 0.3} Z`} fill={shadow ? '#000' : '#0B0D12'} /></g>}
        <path d={body} fill={shadow ? '#000' : '#0B0D12'} stroke={shadow ? '#000' : '#3B4252'} strokeWidth={2.4} />
        {!shadow && <g>
          <g transform={`translate(${p.lookX},${p.lookY})`}>
            <ellipse cx={-ex} cy={cy} rx={11 * er} ry={15 * er * (p.blink > 0.5 ? 0.1 : 1)} fill="#F5F5F0" />
            <ellipse cx={ex} cy={cy} rx={11 * er} ry={15 * er * (p.blink > 0.5 ? 0.1 : 1)} fill="#F5F5F0" />
          </g>
          {talkOpen === 0 && mo === 0 && <path d={`M ${-ex} ${mouthY} Q 0 ${mouthY + 24} ${ex} ${mouthY} Q 0 ${mouthY + 11} ${-ex} ${mouthY} Z`} fill="#F5F5F0" />}
          {talkOpen === 0 && mo === 2 && <path d={`M ${-ex * 1.3} ${mouthY - 2} Q 0 ${mouthY + 34} ${ex * 1.3} ${mouthY - 2} Q 0 ${mouthY + 8} ${-ex * 1.3} ${mouthY - 2} Z`} fill="#F5F5F0" />}
          {talkOpen === 0 && mo === 3 && <line x1={-ex * 0.8} y1={mouthY + 6} x2={ex * 0.8} y2={mouthY + 6} stroke="#F5F5F0" strokeWidth={4} strokeLinecap="round" />}
          {talkOpen > 0 && <ellipse cx={0} cy={mouthY + 8} rx={ex * 0.8} ry={6 + 12 * talkOpen} fill="#F5F5F0" />}
          {p.bow > 0.02 && <g opacity={p.bow} transform={`translate(${p.bowSlide},0)`}><path d={`M -2 ${-p.ry * 0.5} L -26 ${-p.ry * 0.5 - 13} L -26 ${-p.ry * 0.5 + 13} Z M 2 ${-p.ry * 0.5} L 26 ${-p.ry * 0.5 - 13} L 26 ${-p.ry * 0.5 + 13} Z`} fill="#BF616A" /><circle cx={0} cy={-p.ry * 0.5} r={5} fill="#8f3f48" /></g>}
          {p.cap > 0.02 && <g opacity={p.cap}><path d={`M ${-p.rx * 0.8} ${-p.ry * 1.72} Q 0 ${-p.ry * 2.5} ${p.rx * 0.8} ${-p.ry * 1.72} Z`} fill="#4C566A" /><ellipse cx={p.rx * 0.45} cy={-p.ry * 1.72} rx={p.rx * 0.65} ry={5} fill="#3B4252" /></g>}
          {p.helmet > 0.02 && <circle cx={0} cy={-p.ry} r={Math.max(p.rx, p.ry) * 1.38} fill="rgba(207,227,242,0.1)" stroke="#CFE3F2" strokeWidth={5} opacity={p.helmet} />}
        </g>}
      </g>}
      {ms > 0 && <g opacity={ms}><Null p={{...NULL_BASE, slash: 0}} frame={frame} mono shadow={shadow} tint={tint} /></g>}
    </g>
  );
}
