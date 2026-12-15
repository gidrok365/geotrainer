import React from 'react';
import {Pose} from '../lib/math';
import {fk, rad, Hand, Limb, tintc, Tint, Rim, solveArm} from './rig';
export const EVA_H = 380;
export const EVA_BASE: Pose = {lean: 0, head: 0, lookX: 0, lookY: 0, blink: 0, aL1: 6, aL2: 3, aR1: 6, aR2: 3, walk: 0, walkAmp: 0, bob: 0, sway: 0, sit: 0, mouth: 0, brow: 0, hide: 0, breath: 0, ikL: 0, ikR: 0, fore: 0, elb: 1, back: 0, tLx: 0, tLy: 0, tRx: 0, tRy: 0};
export function Eva({p, frame, talk = 0, shadow, tint = [1, 1, 1], rim, heldL, heldR, opacity = 1, flip = 1}: any) {
  const K = shadow ? () => '#000' : (c: string) => tintc(c, tint);
  const bob = p.bob + Math.sin(frame / 24 * 1.7 + 1) * (0.9 + p.breath);
  const ph = p.walk, hipY = -96, shY = -286;
  const fs_ = 1 - 0.58 * p.fore; const A1 = 76 * fs_, A2 = 72 * fs_;
  let aL1 = p.aL1, aL2 = p.aL2, aR1 = p.aR1, aR2 = p.aR2;
  if (p.ikL > 0) { const [a, b] = solveArm(-1, -30, shY, p.tLx, p.tLy, A1, A2, p.elb); aL1 += (a - aL1) * p.ikL; aL2 += (b - aL2) * p.ikL; }
  if (p.ikR > 0) { const [a, b] = solveArm(1, 30, shY, p.tRx, p.tRy, A1, A2, p.elb); aR1 += (a - aR1) * p.ikR; aR2 += (b - aR2) * p.ikR; }
  const L = fk(-30, shY, -1, aL1, aL2, A1, A2), R = fk(30, shY, 1, aR1, aR2, A1, A2);
  const sw = p.sway, hem = 86 + Math.abs(sw) * 0.2;
  const coat = `M -28 ${shY - 12} Q 0 ${shY - 22} 28 ${shY - 12} C 34 -230 ${hem - 14 + sw * 0.4} -150 ${hem + sw} -82 Q 0 ${-72 + Math.sin(ph * 2) * 3} ${-hem + sw} -82 C ${-hem + 14 + sw * 0.4} -150 -34 -230 -28 ${shY - 12} Z`;
  const mouth = Math.min(2, Math.round(p.mouth + (talk > 0.12 ? (talk > 0.5 ? 2 : 1) : 0)));
  const blinkY = p.blink > 0.5 ? 0.1 : 1; const skin = '#E9C9A6', hair = '#3A2A1E';
  const hy = -334;
  return (
    <g opacity={opacity} transform={`scale(${flip},1)`}>
      <g transform={`translate(0,${bob})`}>
        {!p.hide && !p.sit && (() => { const sw = Math.sin(ph) * p.walkAmp; const lL = 94 - 22 * Math.max(0, sw), lR = 94 - 22 * Math.max(0, -sw); const dx = 4 * sw;
          return (<g><Limb x1={-14} y1={hipY} x2={-14 - dx} y2={hipY + lL} w={8} fill={K('#2E3440')} /><Limb x1={14} y1={hipY} x2={14 - dx} y2={hipY + lR} w={8} fill={K('#2E3440')} />
            <ellipse cx={-14 - dx} cy={hipY + lL + 1} rx={10} ry={4.5} fill={K('#14171e')} /><ellipse cx={14 - dx} cy={hipY + lR + 1} rx={10} ry={4.5} fill={K('#14171e')} /></g>); })()}
        <g transform={`rotate(${p.lean} 0 ${hipY})`}>
          <Limb x1={-30} y1={shY} x2={L.ex} y2={L.ey} w={19} fill={K('#b98232')} />
          <Limb x1={L.ex} y1={L.ey} x2={L.hx} y2={L.hy} w={16} fill={K('#b98232')} />
          <path d={coat} fill={K('#C8913A')} stroke={K('#A8762C')} strokeWidth={2} />
          {!shadow && <line x1={0} y1={shY - 6} x2={0} y2={-84} stroke={K('#A8762C')} strokeWidth={2} />}
          <Limb x1={30} y1={shY} x2={R.ex} y2={R.ey} w={19} fill={K('#b98232')} />
          <Limb x1={R.ex} y1={R.ey} x2={R.hx} y2={R.hy} w={16} fill={K('#b98232')} />
          <Hand x={L.hx} y={L.hy} ang={aL2} fill={K(skin)} held={shadow ? undefined : heldL} />
          <Hand x={R.hx} y={R.hy} ang={aR2} fill={K(skin)} held={shadow ? undefined : heldR} />
          <g transform={`rotate(${p.head} 0 ${shY - 18})`}>
            <path d={`M -38 ${hy + 4} C -44 ${hy - 62} 42 ${hy - 66} 46 ${hy + 2} L 50 ${hy + 48} L 18 ${hy + 38} C 8 ${hy - 4} -18 ${hy - 20} -34 ${hy + 40} Z`} fill={K(hair)} />
            <circle cx={0} cy={hy} r={35} fill={K(p.back ? hair : skin)} />
            <path d={`M -39 ${hy - 4} C -35 ${hy - 46} 36 ${hy - 50} 44 ${hy - 2} C 18 ${hy - 28} -8 ${hy - 26} -39 ${hy - 4} Z`} fill={K(hair)} />
            {!shadow && !p.back && <g>
              <g fill="none" stroke="#2E3440" strokeWidth={2.4}><circle cx={-13 + p.lookX * 0.4} cy={hy + 3} r={10} /><circle cx={14 + p.lookX * 0.4} cy={hy + 3} r={10} /><line x1={-3} y1={hy + 3} x2={4} y2={hy + 3} /></g>
              <ellipse cx={-13 + p.lookX} cy={hy + 3 + p.lookY} rx={2.8} ry={2.8 * blinkY} fill="#2E3440" /><ellipse cx={14 + p.lookX} cy={hy + 3 + p.lookY} rx={2.8} ry={2.8 * blinkY} fill="#2E3440" />
              <line x1={-22} y1={hy - 10 - p.brow} x2={-6} y2={hy - 11 - p.brow * 1.6} stroke="#3A2A1E" strokeWidth={2.4} strokeLinecap="round" />
              <line x1={6} y1={hy - 11 - p.brow * 1.6} x2={22} y2={hy - 10 - p.brow} stroke="#3A2A1E" strokeWidth={2.4} strokeLinecap="round" />
              {mouth === 0 && <line x1={-7} y1={hy + 22} x2={8} y2={hy + 21} stroke="#7A4B3A" strokeWidth={3} strokeLinecap="round" />}
              {mouth === 1 && <ellipse cx={0} cy={hy + 22} rx={7} ry={3.6} fill="#7A4B3A" />}
              {mouth === 2 && <ellipse cx={0} cy={hy + 22} rx={5} ry={6} fill="#7A4B3A" />}
            </g>}
          </g>
        </g>
      </g>
    </g>
  );
}
