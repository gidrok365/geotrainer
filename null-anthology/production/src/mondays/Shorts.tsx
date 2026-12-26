// "MONDAYS" — vertical shorts and the episode thumbnail
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {Bare} from './bare';
import {ColdOpenScene} from './ColdOpen';
import {KitchenScene} from './Kitchen';
import {ActsScene} from './Acts';
import {Salesman} from './Toon';
import {StickHead, M} from './Stick';
import D from './shorts.json';
import {AtFrame} from './AtFrame';

const K = '#1a1226', F = 30;
const SRC: any = {cold: ColdOpenScene, kitchen: KitchenScene, acts: ActsScene};
const COL: any = {NULL: '#ffd25e', EVA: '#ffb27a', VOID: '#c6a6ff', SALESMAN: '#7be08a', LAWYER: '#9fd0ff', MOM: '#ff9ec4', NEIGHBOR: '#b7e08a'};
const spr = (t: number) => t <= 0 ? 0 : 1 - Math.exp(-t * 12) * Math.cos(t * 16);
export const shortFrames = (id: string) => Math.round((D as any)[id].dur * F);
const stroke = {stroke: K, strokeWidth: 16, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const};
/** groups of up to 3 words, timed by their share of the letters in the line */
const chunk = (c: any, t: number) => { const w: string[] = c.text.split(' '); const groups: string[][] = []; w.forEach((x) => { const g = groups[groups.length - 1]; if (g && g.length < 3 && (g.join(' ') + ' ' + x).length <= 17 && !/[.?!]$/.test(g[g.length - 1])) g.push(x); else groups.push([x]); });
  const total = c.text.length + 1; let at = c.a; for (let i = 0; i < groups.length; i++) { const d = ((groups[i].join(' ').length + 1) / total) * (c.b - c.a); if (t < at + d || i === groups.length - 1) return {words: groups[i], u: (t - at) / d, at}; at += d; } return null; };

export const Short: React.FC<{id: string}> = ({id}) => {
  const f = useCurrentFrame(), t = f / F; const d: any = (D as any)[id];
  let s = d.segs[0]; d.segs.forEach((x: any) => { if (t >= x.t) s = x; });
  const end = d.dur - 1.8, local = Math.min(t - s.t, s.d - 1 / F);
  const Scene = SRC[s.src];
  const cue = d.cues.find((c: any) => t >= c.a - 0.02 && t <= c.b + 0.15);
  const cut = Math.max(s.t, ...d.cues.filter((c: any) => c.a <= t).map((c: any) => c.a));
  const punch = 1 + 0.07 * Math.exp(-(t - cut) * 7) + 0.012 * Math.min(4, t - cut);   // punch in on every new line
  const W = 2300, H = (W * 9) / 16, x = Math.max(1080 - W, Math.min(0, 540 - (s.fx / 1920) * W));
  const words = cue ? chunk(cue, t) : null;
  return (<AbsoluteFill style={{background: '#1d1636'}}><Fonts />
    <div style={{position: 'absolute', left: 0, top: 330, width: 1080, height: H, overflow: 'hidden', borderTop: `10px solid ${K}`, borderBottom: `10px solid ${K}`}}>
      <div style={{position: 'absolute', left: x, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${W / 1920})`}}>
        <div style={{width: 1920, height: 1080, position: 'relative', transformOrigin: `${s.fx}px 540px`, transform: `scale(${punch})`}}>
          <Bare.Provider value={true}><AtFrame frame={Math.round((s.a + local) * F)}><Scene /></AtFrame></Bare.Provider></div></div></div>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
      <g transform={`translate(540,190) scale(${0.85 + 0.15 * spr(t)})`} fontFamily="Inter" fontWeight={900} textAnchor="middle">
        <text y={-30} fontSize={d.hook[0].length > 18 ? 74 : 86} fill="#fff" {...stroke}>{d.hook[0]}</text><text y={70} fontSize={d.hook[1].length > 15 ? 80 : 104} fill="#ffd25e" {...stroke}>{d.hook[1]}</text></g>
      {words && t < end && <g transform={`translate(540,1760) scale(${0.8 + 0.2 * spr(t - words.at)})`} fontFamily="Inter" fontWeight={900} textAnchor="middle">
        <text y={-86} fontSize={46} fill={COL[cue.spk] || '#fff'} {...stroke} strokeWidth={10}>{cue.spk}</text>
        <text y={20} fontSize={Math.min(94, 1620 / words.words.join(' ').length)} fill="#fff" {...stroke}>{words.words.map((w, i) => <tspan key={i} fill={i === Math.min(words.words.length - 1, Math.floor(words.u * words.words.length)) ? (COL[cue.spk] || '#ffd25e') : '#fff'}>{(i ? ' ' : '') + w.toUpperCase()}</tspan>)}</text></g>}
      <rect y={1906} width={(1080 * t) / d.dur} height={14} fill="#ffd25e" />
      {t >= end && <g transform={`translate(540,1730) scale(${spr(t - end)})`} fontFamily="Inter" fontWeight={900} textAnchor="middle"><rect x={-430} y={-110} width={860} height={220} rx={40} fill="#ffd25e" stroke={K} strokeWidth={10} /><text y={-10} fontSize={66} fill={K}>FULL EPISODE ▶</text><text y={70} fontSize={48} fill="#c9354a">“MONDAYS” — on the channel</text></g>}
    </svg>
  </AbsoluteFill>);
};

export const MondayThumb: React.FC = () => (<AbsoluteFill><Fonts /><svg width={1280} height={720} viewBox="0 0 1280 720">
  <rect width={1280} height={720} fill="#3a2c6b" />
  {Array.from({length: 18}, (_, i) => <path key={i} d="M 0 0 L 1500 -90 L 1500 90 Z" fill="#4a3884" transform={`translate(790,380) rotate(${i * 20})`} />)}
  <rect x={860} y={-20} width={380} height={760} rx={30} fill="#fff6b0" stroke={K} strokeWidth={12} />
  <g transform="translate(1070,470) scale(1.12) translate(-1500,-610)"><Salesman talk={0.5} /></g>
  <g transform="translate(320,500) rotate(-7) scale(1.95)"><StickHead p={M.shock} m="shock" a="shock" k={1} talk={0.25} frame={8} /></g>
  <g fontFamily="Inter" fontWeight={900} stroke={K} paintOrder="stroke" strokeLinejoin="round">
    <text x={34} y={116} fontSize={100} fill="#fff" strokeWidth={22}>HE SOLD ALL</text>
    <text x={34} y={232} fontSize={112} fill="#ffd25e" strokeWidth={24}>HIS MONDAYS</text></g>
  <g transform="translate(700,590) rotate(-9)"><rect x={-160} y={-86} width={320} height={172} rx={26} fill="#e0344a" stroke={K} strokeWidth={12} /><text textAnchor="middle" y={46} fontFamily="Inter" fontWeight={900} fontSize={132} fill="#fff">$50</text></g>
</svg></AbsoluteFill>);
