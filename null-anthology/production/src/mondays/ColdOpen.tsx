// "MONDAYS" — cold open on the city hall steps
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {Bare} from './bare';
import {Coat, Tube, Hand} from './Toon';
import {StickHead, M, mixP, spring} from './Stick';
import D from './cold.json';

const K = '#1a1226';
const O = {stroke: K, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const T = {...O, strokeWidth: 3.5};
const cl = (v: number) => Math.max(0, Math.min(1, v));
const C = D.cues, F = 30;
export const COLD_FRAMES = Math.round(D.dur * F);
const rnd = (i: number) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };

export const Square = () => (<g>
  <rect x={-100} y={-100} width={2120} height={1280} fill="#8fd4f2" />
  {[[260, 120], [1500, 90], [1780, 220]].map(([x, y], i) => <path key={i} transform={`translate(${x},${y})`} d="M -90 30 q -10 -50 40 -46 q 20 -44 70 -12 q 52 -8 48 34 q 26 30 -20 34 h -120 q -30 0 -18 -10 Z" fill="#fff" {...T} />)}
  <path d="M 420 260 L 960 60 L 1500 260 Z" fill="#e9dcc3" {...O} strokeWidth={9} /><circle cx={960} cy={185} r={44} fill="#d9b14a" {...O} />
  <rect x={430} y={260} width={1060} height={90} fill="#f4ead6" {...O} /><text x={960} y={326} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} letterSpacing={10} fill={K}>CITY HALL</text>
  <rect x={470} y={350} width={980} height={360} fill="#b9a98f" {...O} />
  {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${520 + i * 176},350)`}><rect x={-34} width={68} height={360} fill="#f4ead6" {...O} /><path d="M -14 16 V 344 M 14 16 V 344" stroke="#cbbb9c" strokeWidth={6} /><rect x={-48} width={96} height={24} fill="#e9dcc3" {...T} /><rect x={-48} y={338} width={96} height={24} fill="#e9dcc3" {...T} /></g>)}
  <path d="M -100 470 H 470 V 710 H -100 Z M 1450 470 H 2020 V 710 H 1450 Z" fill="#d98a6a" {...O} />
  {Array.from({length: 16}, (_, i) => <rect key={i} x={(i < 8 ? 20 : 1490) + (i % 4) * 110} y={500 + (Math.floor(i / 4) % 2) * 100} width={60} height={70} fill="#ffe9a8" {...T} />)}
  <rect x={-100} y={710} width={2120} height={480} fill="#c9bfae" />
  {[0, 1, 2].map((i) => <rect key={i} x={380 - i * 70} y={710 + i * 44} width={1160 + i * 140} height={44} fill={i % 2 ? '#ded4c0' : '#efe6d2'} {...O} />)}
</g>);

export const Banner = () => (<g transform="translate(960,412)"><path d="M -520 -40 Q 0 -6 520 -40 L 500 40 Q 0 74 -500 40 Z" fill="#c9354a" {...O} /><text textAnchor="middle" y={38} fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff">CITY WEDDING  ·  2:00 PM  ·  NO REFUNDS</text></g>);

export const Crowd = ({t, hype}: any) => (<g>{Array.from({length: 13}, (_, i) => {
  const x = -20 + i * 165 + (i % 2) * 20, jump = Math.abs(Math.sin(t * (6 + rnd(i) * 3) + i)) * 34 * hype, c = ['#3f8c93', '#8a5a9c', '#c2763a', '#4a6fb5', '#7a9a4a'][i % 5];
  return (<g key={i} transform={`translate(${x},${1040 + (i % 2) * 34 - jump})`}>
    <path d="M -74 130 C -74 -10 74 -10 74 130 Z" fill={c} {...O} />
    <circle cy={-30} r={52} fill={['#f0c29a', '#c98d64', '#8a5a3e', '#f5d0b0'][i % 4]} {...O} />
    <path d="M -52 -40 q 6 -52 56 -44 q 46 4 48 46 q -30 -24 -52 -18 q -24 -14 -52 16 Z" fill={['#3a2418', '#1a1226', '#d9a441', '#a33b2b'][(i * 3) % 4]} {...T} />
    <circle cx={-17} cy={-28} r={6} fill={K} /><circle cx={17} cy={-28} r={6} fill={K} /><ellipse cy={-4} rx={13} ry={3 + 11 * hype} fill={K} />
    {i % 4 === 1 && <g transform={`translate(58,-40) rotate(${Math.sin(t * 5 + i) * 8})`}><line y2={-60} {...O} /><rect x={-64} y={-124} width={128} height={70} rx={8} fill="#fffaf0" {...O} /><text textAnchor="middle" y={-78} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#d8323f">MAYOR!</text></g>}
  </g>); })}</g>);

export const Null = ({t, f, talk, mood, sash = true, skate = true}: any) => (<g transform="translate(960,640)">
  <Tube d="M -50 170 L -58 318" w={42} c="#2c3148" /><Tube d="M 52 170 L 62 318" w={42} c="#2c3148" />
  <path d="M -96 312 h 70 q 14 34 -8 40 h -90 q -12 -30 28 -40 Z" fill="#171020" {...O} />
  {skate ? <g transform="translate(66,324)"><path d="M -30 -26 h 46 q 4 24 40 30 q 14 6 8 22 h -100 Z" fill="#ff7ab0" {...O} />{[-18, 14, 46].map((x) => <g key={x} transform={`translate(${x},40)`}><circle r={15} fill="#ffd25e" {...O} /><circle r={4} fill={K} /></g>)}</g> : <path d="M 40 312 h 64 q 46 6 42 40 h -108 Z" fill="#171020" {...O} />}
  <Coat c="#3d4560" s="#2c3148" h="#5b668a" />
  {sash && <g><path d="M -86 -186 L -44 -206 L 130 128 L 98 162 Z" fill="#ffd25e" {...O} /><text transform="translate(34,0) rotate(61)" textAnchor="middle" y={10} fontFamily="Inter" fontWeight={900} fontSize={38} fill={K}>MAYOR</text></g>}
  <Tube d="M -90 -160 Q -170 -40 -150 80" w={50} c="#3d4560" shade="#2c3148" /><Hand x={-150} y={100} r={96} />
  <Tube d="M 90 -160 Q 176 -40 156 80" w={50} c="#3d4560" shade="#2c3148" /><Hand x={156} y={100} r={84} />
  <g transform={`translate(4,${-322 - talk * 10}) rotate(${Math.sin(t * 2) * 2 + talk * 3}) scale(${1 + talk * 0.02},${1 - talk * 0.015})`}><StickHead p={mood.p} m={mood.m} a={mood.a} k={mood.k} talk={talk} frame={f} blink={(f % 89) < 4 && f > 30 ? 1 : 0} /></g>
</g>);

export const Eva = ({t, talk, f}: any) => (<g transform="translate(520,660)">
  <Tube d="M -34 170 L -40 320" w={32} c="#2d2440" /><Tube d="M 36 170 L 44 320" w={32} c="#2d2440" />
  <path d="M -78 312 h 56 q 12 30 -8 36 h -68 q -10 -26 20 -36 Z M 24 312 h 50 q 34 8 30 36 h -80 Z" fill="#171020" {...O} />
  <g transform="scale(0.9)"><Coat c="#d9a02c" s="#b07f1d" h="#f0c35a" /></g>
  <Tube d="M -80 -140 Q -150 -40 -110 60" w={42} c="#d9a02c" shade="#b07f1d" /><Hand x={-106} y={78} r={84} c="#f0c29a" s={0.9} />
  <Tube d="M 80 -140 Q 190 -70 172 -186" w={42} c="#d9a02c" shade="#b07f1d" />
  <g transform={`translate(176,-214) rotate(${28 + talk * 14 + Math.sin(t * 3) * 3})`}><rect x={-9} y={-70} width={18} height={104} rx={8} fill="#d8323f" {...T} /><path d="M -9 34 L 0 56 L 9 34 Z" fill={K} /></g><Hand x={172} y={-200} r={-60} c="#f0c29a" s={0.9} />
  <g transform={`translate(0,${-278 - talk * 6}) rotate(${talk * 3 - 3})`}>
    <path d="M -112 60 C -150 -150 150 -158 112 60 C 92 76 70 66 72 30 L -72 30 C -70 66 -92 76 -112 60 Z" fill="#5a2e22" {...O} />
    <ellipse rx={82} ry={94} fill="#f0c29a" {...O} />
    <path d="M -86 -30 C -80 -116 72 -122 88 -34 C 40 -40 20 -62 10 -84 C -10 -48 -40 -34 -86 -30 Z" fill="#6e3a2a" {...O} />
    {[-36, 36].map((x) => <g key={x}><circle cx={x} cy={-2} r={27} fill="#eaf6ff" {...O} /><circle cx={x + 3} cy={-1} r={(f % 101) < 4 ? 1 : 7} fill={K} /><path d={`M ${x - 27} -15 H ${x + 27}`} stroke={K} strokeWidth={9} /></g>)}
    <path d="M -9 -4 h 18 M -63 -6 L -82 -12 M 63 -6 L 82 -12" stroke={K} strokeWidth={5} />
    <ellipse cy={50} rx={22 - talk * 4} ry={2.5 + talk * 20} fill="#7a2430" {...T} />
  </g>
</g>);

export const Goose = ({t, honk}: any) => { const h = honk > 0 && honk < 0.5 ? Math.sin(cl(honk / 0.5) * Math.PI) : 0; return (<g transform="translate(1275,880)">
  <path d="M -30 70 v 66 l -26 8 M 34 70 v 66 l -26 8" fill="none" stroke="#f08a24" strokeWidth={13} strokeLinecap="round" />
  <path d="M -100 -10 C -110 90 90 120 130 20 L 176 -30 L 108 -22 C 60 -66 -60 -64 -100 -10 Z" fill="#fbfbff" {...O} />
  <path d="M -40 10 q 60 50 120 0 q -40 6 -60 -16 q -30 4 -60 16 Z" fill="#dfe2f0" {...T} />
  <Tube d={`M -66 -20 Q ${-116 - h * 20} -100 ${-82 - h * 30} ${-168 - h * 30}`} w={46} c="#fbfbff" />
  <g transform={`translate(${-86 - h * 34},${-186 - h * 34}) rotate(${h * 16 + Math.sin(t * 1.6) * 3})`}>
    <path d={`M -26 -4 L -96 ${6 - h * 20} L -30 ${12 - h * 4} Z`} fill="#f08a24" {...T} /><path d={`M -28 14 L -86 ${22 + h * 30} L -22 28 Z`} fill="#d9741a" {...T} />
    <circle r={38} fill="#fbfbff" {...O} /><circle cx={-6} cy={-8} r={7} fill={K} /><path d="M -22 -22 L 8 -24" stroke={K} strokeWidth={6} />
  </g>
  <path d="M -84 -54 L -62 -50 L -58 16 L -72 34 L -86 14 Z" fill="#c9354a" {...T} />
</g>); };

export const Lawyer = ({t, talk}: any) => (<g transform="translate(1520,730)">
  <Tube d="M -26 120 L -30 240" w={34} c="#232a3a" /><Tube d="M 30 120 L 36 240" w={34} c="#232a3a" />
  <path d="M -66 234 h 52 q 10 28 -8 32 h -64 q -8 -22 20 -32 Z M 18 234 h 48 q 32 8 28 32 h -76 Z" fill="#171020" {...O} />
  <path d="M -90 -110 C -130 0 -120 130 -90 150 H 96 C 126 130 132 0 92 -110 Z" fill="#5a6070" {...O} />
  {[-56, -22, 22, 56].map((x) => <line key={x} x1={x} y1={-80} x2={x * 1.15} y2={144} stroke="#7d8496" strokeWidth={5} />)}
  <path d="M -32 -112 L 0 -40 L 32 -112 Z" fill="#fff" {...T} /><path d="M -26 -96 L 0 -84 L 26 -96 L 26 -66 L 0 -80 L -26 -66 Z" fill="#c9354a" {...T} />
  <Tube d={`M 80 -80 Q 150 -30 ${130 - talk * 20} ${-60 - talk * 90}`} w={40} c="#5a6070" /><Hand x={132 - talk * 22} y={-78 - talk * 90} r={-80} c="#f5d0b0" s={0.85} />
  <Tube d="M -80 -80 Q -130 10 -116 70" w={40} c="#5a6070" /><g transform="translate(-118,128)"><rect x={-62} y={-42} width={124} height={92} rx={12} fill="#6b4127" {...O} /><path d="M -26 -42 v -18 h 52 v 18" fill="none" stroke={K} strokeWidth={12} /></g><Hand x={-116} y={78} r={90} c="#f5d0b0" s={0.85} />
  <g transform={`translate(0,${-190 - talk * 12}) rotate(${-talk * 6})`}>
    <ellipse rx={78} ry={84} fill="#f5d0b0" {...O} />
    <path d="M -78 -10 q -20 -40 12 -54 q 4 30 -12 54 Z M 78 -10 q 20 -40 -12 -54 q -4 30 12 54 Z" fill="#b9bccb" {...T} /><path d="M -20 -84 q 30 -26 62 2" fill="none" stroke={K} strokeWidth={5} />
    <path d="M -52 -30 L -14 -18 M 52 -30 L 14 -18" stroke={K} strokeWidth={9} strokeLinecap="round" /><circle cx={-28} cy={-4} r={7} fill={K} /><circle cx={28} cy={-4} r={7} fill={K} />
    <path d="M -44 26 q 22 -20 44 -4 q 22 -16 44 4 q -22 12 -44 2 q -22 10 -44 -2 Z" fill="#8a849a" {...T} />
    <ellipse cy={52} rx={20} ry={2 + talk * 22} fill="#7a2430" {...T} />
  </g>
</g>);

// camera: [start, centre x, centre y, zoom]
const CAM: [number, number, number, number][] = [[0, 960, 560, 1], [C[0].a - 0.15, 965, 320, 2.3], [C[1].a - 0.15, 560, 440, 1.9], [C[2].a - 0.75, 1190, 720, 2.0], [C[2].a - 0.1, 965, 320, 2.5], [C[3].a - 0.15, 1490, 600, 1.9], [D.honk - 0.1, 1195, 730, 2.4], [D.freeze - 0.35, 960, 560, 1]];

export const ColdOpenScene: React.FC = () => {
  const f = useCurrentFrame(), real = f / F, t = Math.min(real, D.freeze); const fr = Math.round(t * F);
  const talk = (who: 'NULL' | 'EVA' | 'LAWYER') => (D.env as any)[who][fr] || 0;
  const moods: [number, string][] = [[0, 'sleepy'], [C[0].a - 0.35, 'shock'], [C[0].b + 0.1, 'confused'], [C[2].a - 0.2, 'confused'], [C[2].b, 'shock'], [C[3].b, 'sad'], [D.honk + 0.1, 'shock']];
  let p = M.sleepy, em = 'sleepy', ea = 'sleepy', ek = 1;
  moods.forEach(([s, m]) => { if (t >= s) { const k = spring(t - s); p = mixP(p, M[m], k); ea = em; em = m; ek = k; } });
  let cam = CAM[0]; CAM.forEach((c) => { if (t >= c[0]) cam = c; });
  const z = cam[3] * (1 + (t - cam[0]) * 0.012);
  const cx = Math.max(960 / z, Math.min(1920 - 960 / z, cam[1])), cy = Math.max(540 / z, Math.min(1080 - 540 / z, cam[2]));
  const froze = real >= D.freeze, card = froze ? spring(real - D.freeze - 0.45) : 0;
  const bare = React.useContext(Bare);
  const cur = froze || bare ? null : C.find((c) => t >= c.a - 0.05 && t <= c.b + 0.3);
  const col: any = {NULL: '#ffd25e', EVA: '#ffb27a', LAWYER: '#9fd0ff'};
  const hype = t < C[0].a - 0.2 ? 1 : 0.18;
  return (<AbsoluteFill style={{background: K}}><Fonts />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`} style={froze ? {filter: 'saturate(0.35) brightness(0.8)'} : undefined}>
        <Square /><Banner />
        <Eva t={t} f={fr} talk={talk('EVA')} />
        <Null t={t} f={fr} talk={talk('NULL')} mood={{p, m: em, a: ea, k: ek}} />
        <Goose t={t} honk={t >= D.honk ? (froze ? 0.25 : t - D.honk) : t - D.goose} />
        <Lawyer t={t} talk={talk('LAWYER')} />
        <Crowd t={t} hype={hype} />
        {t < C[0].a - 0.2 && Array.from({length: 60}, (_, i) => <rect key={i} x={rnd(i) * 1920} y={((rnd(i + 5) * 900 + t * (130 + rnd(i + 2) * 120)) % 900) - 20} width={14} height={22} rx={4} fill={['#ffd25e', '#ff7ab0', '#7be08a', '#b58cff'][i % 4]} transform={`rotate(${t * 120 + i * 40} ${rnd(i) * 1920} ${((rnd(i + 5) * 900 + t * (130 + rnd(i + 2) * 120)) % 900) - 9})`} />)}
      </g>
      {t < C[0].a - 0.2 && <text x={960} y={140} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={110} fill="#fff" stroke={K} strokeWidth={14} paintOrder="stroke" transform={`translate(960,100) scale(${1 + Math.abs(Math.sin(t * 6)) * 0.06}) translate(-960,-100)`}>MAYOR! MAYOR!</text>}
      {cur && <g><rect x={260} y={944} width={1400} height={100} rx={24} fill="rgba(16,8,30,0.9)" /><text x={960} y={1009} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={cur.text.length > 45 ? 36 : 44} fill="#fff"><tspan fill={col[cur.spk]}>{cur.spk}:  </tspan>{cur.text}</text></g>}
      {card > 0 && <g transform={`translate(960,540) rotate(-2) scale(${card})`}><rect x={-660} y={-130} width={1320} height={260} rx={30} fill="#ffd25e" {...O} strokeWidth={10} /><text textAnchor="middle" y={-10} fontFamily="Inter" fontWeight={900} fontSize={96} fill={K}>48 HOURS EARLIER</text><text textAnchor="middle" y={84} fontFamily="Inter" fontWeight={800} fontSize={52} fill="#c9354a">A SUNDAY, OBVIOUSLY.</text></g>}
    </svg>
  </AbsoluteFill>);
};
