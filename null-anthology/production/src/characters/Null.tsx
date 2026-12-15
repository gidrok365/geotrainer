import React from 'react';
import {Pose, RGB, hex, css} from '../lib/math';
import {fk, rad, Hand, Limb, tintc, Tint, Rim, solveArm} from './rig';
export const NULL_H = 400;
export const NULL_BASE: Pose = {lean: 0, head: 0, slash: 30, lookX: 0, lookY: 0, blink: 0, aL1: 5, aL2: 3, aR1: 5, aR2: 3, walk: 0, walkAmp: 0, bob: 0, sway: 0, back: 0, sit: 0, hide: 0, breath: 0, shrink: 0, ikL: 0, ikR: 0, fore: 0, elb: 1, tLx: 0, tLy: 0, tRx: 0, tRy: 0};
export type NullProps = {p: Pose; frame: number; talk?: number; shadow?: boolean; tint?: Tint; rim?: Rim; heldL?: string; heldR?: string; mono?: boolean; opacity?: number; flip?: number};
export function Null({p, frame, talk = 0, shadow, tint = [1, 1, 1], rim, heldL, heldR, mono, opacity = 1, flip = 1}: NullProps) {
  const K = shadow ? () => '#000' : (c: string) => tintc(c, tint);
  const coatBase = mono ? '#0B0D12' : '#2E3440', sleeve = mono ? '#10131a' : '#3a4150', white = mono ? '#0B0D12' : '#ECEFF4';
  const ring = mono ? '#2a3140' : '#ECEFF4';
  const bob = p.bob + Math.sin(frame / 24 * 1.9) * (1.1 + p.breath);
  const swayX = p.sway; const ph = p.walk; 
  const hipY = -100, shY = -304;
  const fs_ = 1 - 0.58 * p.fore; const A1 = 82 * fs_, A2 = 76 * fs_;
  let aL1 = p.aL1, aL2 = p.aL2, aR1 = p.aR1, aR2 = p.aR2;
  if (p.ikL > 0) { const [a, b] = solveArm(-1, -38, shY, p.tLx, p.tLy, A1, A2, p.elb); aL1 += (a - aL1) * p.ikL; aL2 += (b - aL2) * p.ikL; }
  if (p.ikR > 0) { const [a, b] = solveArm(1, 38, shY, p.tRx, p.tRy, A1, A2, p.elb); aR1 += (a - aR1) * p.ikR; aR2 += (b - aR2) * p.ikR; }
  const L = fk(-38, shY, -1, aL1, aL2, A1, A2), R = fk(38, shY, 1, aR1, aR2, A1, A2);
  const hw = 36, hem = 52 + Math.abs(swayX) * 0.2;
  const coat = `M ${-hw} ${shY - 14} Q 0 ${shY - 26} ${hw} ${shY - 14} C ${hw + 6} ${-230} ${hem + 2 + swayX * 0.5} ${-150} ${hem + swayX} ${-92} Q 0 ${-84 + Math.sin(ph * 2) * 3} ${-hem + swayX} ${-92} C ${-hem - 2 + swayX * 0.5} ${-150} ${-hw - 6} ${-230} ${-hw} ${shY - 14} Z`;
  const slash = p.slash + (talk ? Math.sin(frame * 2.1) * 2.6 * talk : 0);
  const blinkY = p.blink > 0.5 ? 0.12 : 1;
  const eyes = !p.back;
  const gid = 'ng' + (rim ? 1 : 0);
  return (
    <g opacity={opacity} transform={`scale(${flip},1)`}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={rim && rim.side < 0 ? css(rim.col, rim.k) : 'rgba(0,0,0,0)'} />
          <stop offset="0.22" stopColor="rgba(0,0,0,0)" />
          <stop offset="0.78" stopColor="rgba(0,0,0,0)" />
          <stop offset="1" stopColor={rim && rim.side > 0 ? css(rim.col, rim.k) : 'rgba(0,0,0,0)'} />
        </linearGradient>
      </defs>
      <g transform={`translate(0,${bob})`}>
        {!p.hide && !p.sit && (() => { const sw = Math.sin(ph) * p.walkAmp; const lL = 100 - 24 * Math.max(0, sw), lR = 100 - 24 * Math.max(0, -sw); const dx = 5 * sw;
          return (<g>
            <Limb x1={-15} y1={hipY} x2={-15 - dx} y2={hipY + lL} w={9} fill={K(white)} /><Limb x1={15} y1={hipY} x2={15 - dx} y2={hipY + lR} w={9} fill={K(white)} />
            <ellipse cx={-15 - dx} cy={hipY + lL + 1} rx={11} ry={5} fill={shadow ? '#000' : K('#14171e')} /><ellipse cx={15 - dx} cy={hipY + lR + 1} rx={11} ry={5} fill={shadow ? '#000' : K('#14171e')} /></g>); })()}
        <g transform={`rotate(${p.lean} 0 ${hipY})`}>
          {/* back arm first when facing away? keep simple */}
          <Limb x1={-38} y1={shY} x2={L.ex} y2={L.ey} w={21} fill={K(sleeve)} />
          <Limb x1={L.ex} y1={L.ey} x2={L.hx} y2={L.hy} w={17} fill={K(sleeve)} />
          <path d={coat} fill={K(coatBase)} />
          {!shadow && <path d={coat} fill={`url(#${gid})`} />}
          {!shadow && !mono && <g stroke={K('#444c5e')} strokeWidth={2.2} fill="none" opacity={0.9}><path d={p.back ? `M 0 ${shY - 18} L 0 -94` : `M 0 ${shY - 10} L 0 -94`} /><path d={p.back ? `M -14 ${shY - 16} Q 0 ${shY - 6} 14 ${shY - 16}` : `M -14 ${shY - 18} L 0 ${shY + 8} L 14 ${shY - 18}`} /></g>}
          <Limb x1={38} y1={shY} x2={R.ex} y2={R.ey} w={21} fill={K(sleeve)} />
          <Limb x1={R.ex} y1={R.ey} x2={R.hx} y2={R.hy} w={17} fill={K(sleeve)} />
          <Hand x={L.hx} y={L.hy} ang={aL2} fill={K(white)} held={shadow ? undefined : heldL} />
          <Hand x={R.hx} y={R.hy} ang={aR2} fill={K(white)} held={shadow ? undefined : heldR} />
          {/* head */}
          <g transform={`rotate(${p.head} 0 ${shY - 22}) translate(0,${p.shrink})`}>
            {!shadow && <circle cx={0} cy={-362} r={36} fill="none" stroke="#cfe3f2" strokeWidth={14} opacity={mono ? 0.0 : 0.16} style={{filter: 'blur(7px)'}} />}
            <circle cx={0} cy={-362} r={36} fill={shadow ? '#000' : 'rgba(8,10,16,0.45)'} stroke={shadow ? '#000' : ring} strokeWidth={6} />
            <line x1={0} y1={-362 - 46} x2={0} y2={-362 + 46} stroke={shadow ? '#000' : ring} strokeWidth={6} strokeLinecap="round" transform={`rotate(${slash} 0 -362)`} />
            {eyes && !shadow && <g fill={mono ? '#F5F5F0' : '#ECEFF4'}>
              <ellipse cx={-12 + p.lookX} cy={-366 + p.lookY} rx={4.4} ry={4.4 * blinkY} /><ellipse cx={12 + p.lookX} cy={-366 + p.lookY} rx={4.4} ry={4.4 * blinkY} /></g>}
          </g>
        </g>
      </g>
    </g>
  );
}
