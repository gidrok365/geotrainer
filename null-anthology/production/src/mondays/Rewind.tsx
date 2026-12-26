// "MONDAYS" — the jump back: the cold open rewinds while the hours count down
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {ColdOpenScene, COLD_FRAMES} from './ColdOpen';
import D from './cold.json';
import {AtFrame} from './AtFrame';

const K = '#1a1226', F = 30;
export const REWIND_FRAMES = Math.round(3.6 * F);
const cl = (v: number) => Math.max(0, Math.min(1, v));
const Shot = ({frame}: {frame: number}) => (<AtFrame frame={Math.max(0, Math.min(COLD_FRAMES - 1, Math.round(frame)))}><ColdOpenScene /></AtFrame>);

export const RewindScene: React.FC = () => {
  const f = useCurrentFrame(), t = f / F, u = cl(t / 3.0);
  const e = u * u * (3 - 2 * u);
  const back = (D.freeze * F - 2) * (1 - e);                       // the scene runs backwards
  const zoom = 1 - 0.28 * Math.sin(cl(t / 3.6) * Math.PI);
  const hours = Math.round(48 * e);
  const out = cl((t - 3.15) / 0.45);
  return (<AbsoluteFill style={{background: '#120d24'}}><Fonts />
    <AbsoluteFill style={{transform: `scale(${zoom}) rotate(${-3 * Math.sin(cl(t / 3.6) * Math.PI)}deg)`, filter: 'saturate(0.6)'}}><Shot frame={back} /></AbsoluteFill>
    {/* snapshots flying past */}
    {Array.from({length: 12}, (_, i) => { const k = (t - 0.15 - i * 0.2) / 0.85; if (k <= 0 || k >= 1) return null;
      const side = i % 2 ? 1 : -1, x = side * (1500 - k * 3000), y = ((i * 173) % 520) - 260, s = 0.2 + 0.16 * Math.sin(k * Math.PI);
      return (<AbsoluteFill key={i} style={{transform: `translate(${x}px,${y}px) scale(${s}) rotate(${side * (8 + i)}deg)`}}>
        <AbsoluteFill style={{border: '34px solid #fbf7ea', overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}><Shot frame={(i * 71 + 40) % (D.freeze * F - 10)} /></AbsoluteFill></AbsoluteFill>); })}
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
      {Array.from({length: 22}, (_, i) => <rect key={i} x={((i * 397 + f * 130) % 2500) - 300} y={(i * 211) % 1080} width={220} height={6} rx={3} fill="#fff" opacity={0.28} />)}
      <g transform="translate(120,110)"><path d="M 60 -40 L 0 0 L 60 40 Z M 130 -40 L 70 0 L 130 40 Z" fill="#fff" stroke={K} strokeWidth={8} strokeLinejoin="round" /><text x={160} y={22} fontFamily="Inter" fontWeight={900} fontSize={62} fill="#fff" stroke={K} strokeWidth={10} paintOrder="stroke">REWIND</text></g>
      <g transform={`translate(960,850) scale(${1 + 0.05 * Math.abs(Math.sin(t * 12)) * (1 - u)})`}>
        <rect x={-430} y={-130} width={860} height={250} rx={34} fill="#ffd25e" stroke={K} strokeWidth={10} />
        <text y={38} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill={K}>{hours === 0 ? '0' : '−' + hours} h</text>
        <text y={96} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#c9354a">{u < 1 ? 'going back…' : 'SUNDAY, 11:58 PM'}</text>
      </g>
      <rect width={1920} height={1080} fill="#120d24" opacity={out} />
    </svg>
  </AbsoluteFill>);
};
