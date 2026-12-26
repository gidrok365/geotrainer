import React from 'react';
import {Pose} from '../lib/math';
export const MIRA_BASE: Pose = {lean: 0, head: 0, nod: 0, sway: 0, glow: 1, aL: 0};
// MIRA is never fully seen on screen in Season 1 until the finale: an amber-lit silhouette, backlit by her phone.
export function Mira({p, frame, talk = 0, opacity = 1}: any) {
  const bob = Math.sin(frame / 24 * 1.5) * 1.2; const nod = p.nod + talk * Math.sin(frame * 0.9) * 2.5;
  const rim = '#F2A93B', fill = '#3a2410';
  return (
    <g opacity={opacity} transform={`translate(0,${bob})`}>
      <defs><radialGradient id="mglow" cx="0.78" cy="0.22" r="0.8"><stop offset="0" stopColor="#F2A93B" stopOpacity={0.55 * p.glow} /><stop offset="1" stopColor="#F2A93B" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={30} cy={-300} rx={190} ry={230} fill="url(#mglow)" />
      <g transform={`rotate(${p.lean} 0 -100)`}>
        <path d={`M -34 -286 Q 0 -300 34 -286 C 44 -220 66 -140 ${70 + p.sway} -86 Q 0 -74 ${-70 + p.sway} -86 C -66 -140 -44 -220 -34 -286 Z`} fill={fill} stroke={rim} strokeWidth={2.4} />
        <line x1={-10} y1={-100} x2={-10} y2={0} stroke={fill} strokeWidth={10} strokeLinecap="round" /><line x1={14} y1={-100} x2={14} y2={0} stroke={fill} strokeWidth={10} strokeLinecap="round" />
        <path d="M -34 -278 Q -52 -220 -44 -170" stroke={fill} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d="M 34 -278 Q 70 -250 52 -332" stroke={fill} strokeWidth={17} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${p.head + nod} 0 -300)`}>
          <circle cx={0} cy={-334} r={33} fill={fill} stroke={rim} strokeWidth={2.4} />
          <circle cx={-14} cy={-372} r={16} fill={fill} stroke={rim} strokeWidth={2.4} />
          <g transform="translate(52,-336) rotate(8)"><rect x={-9} y={-20} width={18} height={38} rx={4} fill="#1a1006" stroke={rim} strokeWidth={1.6} /><rect x={-6.5} y={-17} width={13} height={32} rx={2.5} fill="#F2A93B" opacity={0.9} /></g>
        </g>
      </g>
    </g>
  );
}
