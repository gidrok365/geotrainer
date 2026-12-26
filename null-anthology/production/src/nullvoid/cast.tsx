// "NULL AND VOID" (Ep105) — the cast. NULL's stick moves only when he speaks; when he thinks, it is dead still.
import React from 'react';
import {Coat, Tube, Hand} from '../mondays/Toon';
import {StickHead, M} from '../mondays/Stick';
import {Eva} from '../mondays/ColdOpen';

export const K = '#1a1226';
export const O = {stroke: K, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const T = {...O, strokeWidth: 3.5};
export const cl = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const L = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (i: number) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
export const txt = (size: number, fill = K, w = 900) => ({fontFamily: 'Inter', fontWeight: w, fontSize: size, fill, textAnchor: 'middle' as const});
export type C = {t: number; f: number; id: string; e: (n: string) => number; talk: (w: string) => number; mood: any; shot: string};
type P2 = [number, number];

export const Arm = ({a, b, side, c, shade, w = 48, skin = '#f2f4fb', hs = 0.95, k = 70, dy = 34}: {a: P2; b: P2; side: number; c: string; shade?: string; w?: number; skin?: string; hs?: number; k?: number; dy?: number}) => {
  const q: P2 = [(a[0] + b[0]) / 2 + side * k, (a[1] + b[1]) / 2 + dy]; const r = Math.atan2(b[1] - q[1], b[0] - q[0]);
  return (<g><Tube d={`M ${a[0]} ${a[1]} Q ${q[0]} ${q[1]} ${b[0]} ${b[1]}`} w={w} c={c} shade={shade} /><Hand x={b[0] + Math.cos(r) * 20} y={b[1] + Math.sin(r) * 20} r={r * 180 / Math.PI} c={skin} s={hs} flip={side} /></g>); };
export const Shoes = () => <path d="M -96 312 h 70 q 14 34 -8 40 h -90 q -12 -30 28 -40 Z M 40 312 h 64 q 46 6 42 40 h -108 Z" fill="#171020" {...O} />;
export const Buds = ({n = 2, y = 8, x = 88}: any) => (<g>{(n === 1 ? [1] : [-1, 1]).map((s) => <g key={s} transform={`translate(${s * x},${y})`}><rect x={-6} y={0} width={12} height={40} rx={6} fill="#fff" {...T} /><circle r={14} fill="#fff" {...T} /></g>)}</g>);

/** NULL with posable arms */
export const NullP = ({x, y, s = 1, c, lh = [-150, 84], rh = [154, 84], foot = 0, flip = 1, bud = 0, hold, holdL, sit = 0, arms = true}: any) => { const k = c.talk('NULL'); return (<g transform={`translate(${x},${y}) scale(${s * flip},${s})`}>
  {!sit && <g><Tube d="M -50 170 L -58 318" w={42} c="#2c3148" /><path d="M -96 312 h 70 q 14 34 -8 40 h -90 q -12 -30 28 -40 Z" fill="#171020" {...O} />
    <g transform={`rotate(${-foot * 34} 52 170)`}><Tube d="M 52 170 L 62 318" w={42} c="#2c3148" /><path d="M 40 312 h 64 q 46 6 42 40 h -108 Z" fill="#171020" {...O} /></g></g>}
  <Coat c="#3d4560" s="#2c3148" h="#5b668a" />
  {arms && <><Arm a={[-90, -160]} b={lh} side={-1} c="#3d4560" shade="#2c3148" />{holdL && <g transform={`translate(${lh[0]},${lh[1]})`}>{holdL}</g>}</>}
  <g transform={`translate(4,${-322 - k * 10}) rotate(${Math.sin(c.t * 2) * (k > 0.02 ? 2 : 0.6) + k * 3}) scale(${1 + k * 0.02},${1 - k * 0.015})`}><StickHead p={c.mood.p} m={c.mood.m} a={c.mood.a} k={c.mood.k} talk={k} frame={c.f} blink={(c.f % 89) < 4 && c.f > 30 ? 1 : 0} />{bud > 0 && <Buds n={1} x={128} y={6} />}</g>
  {arms && <><Arm a={[90, -160]} b={rh} side={1} c="#3d4560" shade="#2c3148" />{hold && <g transform={`translate(${rh[0]},${rh[1]})`}>{hold}</g>}</>}
</g>); };
export const EvaP = ({x, y, s = 1, c, flip = 1}: any) => <g transform={`translate(${x},${y}) scale(${s * flip},${s}) translate(-520,-660)`}><Eva t={c.t} f={c.f} talk={c.talk('EVA')} /></g>;

const BODY = 'M -160 20 C -176 -110 -70 -170 20 -156 C 130 -150 182 -60 164 40 C 160 90 186 130 150 164 C 120 188 104 150 76 170 C 40 196 0 168 -30 176 C -70 190 -96 164 -120 170 C -184 178 -150 100 -160 20 Z';
export const Ladle = ({r = 0, s = 1}: any) => (<g transform={`rotate(${r}) scale(${s})`}><line y1={150} y2={20} stroke={K} strokeWidth={26} strokeLinecap="round" /><line y1={150} y2={20} stroke="#cfd5e6" strokeWidth={14} strokeLinecap="round" /><path d="M -46 -30 H 46 Q 44 30 0 32 Q -44 30 -46 -30 Z" fill="#b9c3d6" {...O} /><ellipse cy={-30} rx={46} ry={13} fill="#8b95ad" {...T} /></g>);
export const VoidP = ({x, y, s = 1, c, look = 0, phones = 0, shirt, stache = 0, tied = 0, sad = 0, hand, hold, rot = 0, flip = 1}: any) => { const v = c.talk('VOID'), id = 'vb' + Math.round(x) + '_' + Math.round(y) + (shirt ? 's' : ''); return (<g transform={`translate(${x},${y - v * (sad ? 4 : 14)}) rotate(${rot}) scale(${s * flip},${s * (1 + v * 0.03)})`}>
  <defs><clipPath id={id}><path d={BODY} /></clipPath></defs>
  <ellipse cy={176} rx={180} ry={24} fill="#000" opacity={0.28} />
  {hand && <g>{hold && <g transform={`translate(${hand[0]},${hand[1]})`}>{hold}</g>}<Tube d={`M 130 60 Q ${(hand[0] + 130) / 2 + 40} ${(hand[1] + 60) / 2 + 40} ${hand[0]} ${hand[1]}`} w={28} c="#171023" /><circle cx={hand[0]} cy={hand[1]} r={22} fill="#171023" stroke="#6a54a8" strokeWidth={5} /></g>}
  <path d={BODY} fill="#171023" {...O} strokeWidth={8} />
  <path d="M -126 -54 C -100 -116 -46 -138 4 -136" fill="none" stroke="#6a54a8" strokeWidth={14} strokeLinecap="round" />
  {shirt && <g><g clipPath={`url(#${id})`}><path d="M -200 58 Q 0 84 200 58 V 220 H -200 Z" fill="#fffaf0" stroke={K} strokeWidth={7} /></g>{shirt.map((l: string, i: number) => <g key={l} transform={flip < 0 ? 'scale(-1,1)' : undefined}><text y={(shirt.length > 1 ? 108 : 124) + i * 36} {...txt(shirt.length > 1 ? 29 : 32, '#d8323f')}>{l}</text></g>)}</g>}
  <g transform={`translate(${look * 0.4},${shirt ? -34 : -6}) scale(${shirt ? 0.86 : 0.95})`}>
    <ellipse cx={-48} cy={-42} rx={42} ry={50} fill="#fff" {...T} /><ellipse cx={52} cy={-50} rx={30} ry={36} fill="#fff" {...T} /><circle cx={-42 + look} cy={sad ? -22 : -36} r={10} fill={K} /><circle cx={50 + look * 0.7} cy={sad ? -36 : -48} r={7} fill={K} />
    {sad > 0 && <><path d="M -94 -46 A 44 52 0 0 1 -4 -46 Z" fill="#33244f" {...T} transform="rotate(-8 -48 -46)" /><path d="M 20 -52 A 32 38 0 0 1 84 -52 Z" fill="#33244f" {...T} transform="rotate(8 52 -52)" /></>}
    {sad ? <ellipse cx={4} cy={54} rx={34 - v * 6} ry={4 + v * 26} fill="#6b1233" {...O} />
      : <g transform={`translate(0,20) scale(1,${0.34 + v * 0.9}) translate(0,-20)`}><path d="M -84 28 Q 10 6 100 22 C 90 122 -60 132 -84 28 Z" fill="#6b1233" {...O} /><path d="M -78 30 l 20 30 l 18 -34 l 22 32 l 20 -34 l 22 32 l 22 -34 l 18 30 l 22 -28 Q 10 6 -78 30 Z" fill="#fff" {...T} /></g>}
    {stache > 0 && <path d="M 4 14 q -22 -14 -44 6 q 26 14 44 0 q 18 14 44 0 q -22 -20 -44 -6 Z" fill="#6e3a2a" {...T} />}
  </g>
  {phones > 0 && <g><path d="M -152 -50 C -160 -236 172 -236 160 -60" fill="none" stroke={K} strokeWidth={30} /><path d="M -152 -50 C -160 -236 172 -236 160 -60" fill="none" stroke="#d8323f" strokeWidth={17} />{[-158, 162].map((q) => <rect key={q} x={q - 30} y={-76} width={60} height={96} rx={26} fill="#d8323f" {...O} />)}</g>}
  {tied > 0 && <g fill="none">{[70, 104, 138].map((q) => <g key={q}><path d={`M -166 ${q} Q 0 ${q + 24} 168 ${q}`} stroke={K} strokeWidth={22} /><path d={`M -166 ${q} Q 0 ${q + 24} 168 ${q}`} stroke="#d9b14a" strokeWidth={11} /></g>)}</g>}
</g>); };

/** any human: hands go to lh/rh (local coords, shoulders at ±80,-130; head centre 0,-262) */
export const Folk = ({x = 0, y = 0, s = 1, shirt = '#4a6fb5', skin = '#f0c29a', hair = '#3a2418', long = 0, bald = 0, legs = '#2d2440', talk = 0, smile = 1, flip = 1, rot = 0, lh = [-130, 80], rh = [126, 80], buds = 0, look = 0, up = 0, eyes = 'dot', laugh = 0, t = 0, hat, mus, tie, pj, sit = 0, wide = 1, behind, hold, holdL, collar, brow = 0, tilt = 0}: any) => {
  const ph = x * 0.37 + y, bob = laugh ? Math.abs(Math.sin(t * 8 + ph)) * 14 : 0, open = laugh ? 0.55 + 0.35 * Math.sin(t * 16 + ph) : talk; const e = laugh ? 'arc' : eyes;
  return (<g transform={`translate(${x},${y - bob}) rotate(${rot}) scale(${s * flip},${s})`}>
    {!sit && <g><Tube d="M -50 170 L -58 318" w={42} c={legs} /><Tube d="M 52 180 L 62 318" w={42} c={legs} /><Shoes /></g>}
    {long > 0 && <path d={`M -96 -250 C -130 -400 130 -400 98 -250 C 120 -180 ${112} ${-170 + long * 60} 84 ${-130 + long * 60} L -84 ${-130 + long * 60} C -118 -170 -118 -200 -96 -250 Z`} fill={hair} {...O} />}
    <g transform={`scale(${wide},1)`}><path d="M -86 -180 C -126 -60 -122 110 -100 180 H 102 C 122 110 126 -60 88 -180 Z" fill={shirt} {...O} />
      {pj && [-60, -20, 20, 60].map((q) => <path key={q} d={`M ${q} -170 L ${q * 1.2} 172`} stroke="#fff" strokeWidth={8} opacity={0.55} />)}
      {collar && <path d="M -44 -184 L 0 -110 L 44 -184 Z" fill={collar} {...T} />}{tie && <path d="M -13 -160 h 26 l 14 170 l -27 30 l -27 -30 Z" fill={tie} {...T} />}</g>
    {holdL && <g transform={`translate(${lh[0]},${lh[1]})`}>{holdL}</g>}<Arm a={[-80 * wide, -130]} b={lh} side={-1} c={shirt} skin={skin} w={42} hs={0.82} k={54} />
    <g transform={`translate(0,${-262 - open * 8}) rotate(${tilt})`}><circle r={86} fill={skin} {...O} />
      {!bald && <path d="M -88 -8 q 4 -94 92 -84 q 82 4 84 84 q -48 -44 -88 -30 q -44 -22 -88 30 Z" fill={hair} {...O} />}
      <g transform={`translate(${look},${-up * 14})`}>
        {[-30, 30].map((q) => <g key={q} transform={`translate(${q},0)`}>
          {e === 'dot' && <circle r={9} fill={K} />}{e === 'arc' && <path d="M -15 5 Q 0 -16 15 5" fill="none" stroke={K} strokeWidth={7} strokeLinecap="round" />}
          {e === 'wide' && <><circle r={23} fill="#fff" {...T} /><circle r={7} fill={K} /></>}
          {e === 'flat' && <><path d="M -18 0 A 18 18 0 0 0 18 0 Z" fill="#fff" {...T} /><path d="M -21 0 H 21" stroke={K} strokeWidth={8} strokeLinecap="round" /><circle cy={6} r={5} fill={K} /></>}
          {e === 'tired' && <><circle r={26} fill="#ffe3e0" {...T} /><path d="M -22 -6 l 12 4 M 22 6 l -12 -2 M -4 -24 l 4 12 M 4 24 l -4 -12 M 20 -12 l -10 6" stroke="#d8323f" strokeWidth={3.5} /><circle r={6} fill={K} /><path d="M -22 34 Q 0 46 22 34" fill="none" stroke="#a37a88" strokeWidth={6} strokeLinecap="round" /></>}
          {brow !== 0 && <path d={`M -20 ${-30 + brow * 9 * Math.sign(q)} L 20 ${-30 - brow * 9 * Math.sign(q)}`} stroke={K} strokeWidth={9} strokeLinecap="round" />}
        </g>)}
        {open > 0.04 ? <ellipse cy={44} rx={22 + (laugh ? 8 : 0)} ry={4 + open * 22} fill="#7a2430" {...T} /> : <path d={`M -26 40 q 26 ${22 * smile} 52 0`} fill="none" stroke={K} strokeWidth={6} strokeLinecap="round" />}
        {mus && <path d="M 0 18 q -24 -14 -50 10 q 30 14 50 0 q 20 14 50 0 q -26 -24 -50 -10 Z" fill={mus} {...T} />}</g>
      {laugh > 0 && ph % 3 < 1.4 && <path d="M -52 10 q -14 18 0 24 q 12 -6 0 -24 Z" fill="#9bd8ff" {...T} />}
      {buds > 0 && <Buds n={buds} />}{hat}</g>
    {behind}<Arm a={[80 * wide, -130]} b={rh} side={1} c={shirt} skin={skin} w={42} hs={0.82} k={54} />{hold && <g transform={`translate(${rh[0]},${rh[1]})`}>{hold}</g>}
  </g>); };
const SH = ['#3f8c93', '#8a5a9c', '#c2763a', '#4a6fb5', '#7a9a4a', '#c9354a'], SK = ['#f0c29a', '#c98d64', '#8a5a3e', '#f5d0b0'], HR = ['#3a2418', '#1a1226', '#d9a441', '#a33b2b', '#8a849a'];
export const any = (i: number) => ({shirt: SH[i % 6], skin: SK[(i * 3) % 4], hair: HR[(i * 7) % 5], long: i % 3 === 1 ? 1 : 0, bald: i % 7 === 4});
export const Dana = (p: any) => <Folk shirt="#2fa39a" skin="#c98d64" hair="#7a2f5a" long={1} legs="#33407a" {...p} />;
export const Boss = (p: any) => <Folk shirt="#e9ecf6" skin="#f0b89a" bald={1} mus="#8a5a34" tie="#3f6f78" wide={1.2} legs="#4a4256" {...p} />;
export const Man11 = ({old, ...p}: any) => <Folk shirt="#c9354a" hair={old ? '#c9ccd8' : '#d9a441'} legs="#4a6fb5" {...p} />;
export const Phone = ({r = 0, s = 1}: any) => <g transform={`rotate(${r}) scale(${s})`}><rect x={-26} y={-48} width={52} height={92} rx={10} fill="#241a36" {...O} /><rect x={-18} y={-38} width={36} height={68} rx={4} fill="#9fd0ff" /></g>;
export const Can = ({s = 1}: any) => (<g transform={`scale(${s})`}><rect x={-34} y={-62} width={68} height={118} rx={12} fill="#7be08a" {...O} /><path d="M -34 -34 H 34 M -34 34 H 34" stroke={K} strokeWidth={4} /><ellipse cy={-62} rx={30} ry={8} fill="#cfd5e6" {...T} /><text transform="rotate(-90)" y={9} {...txt(26, '#c9354a')}>GLORP</text></g>);
export const Pen = ({r = 0, s = 1}: any) => <g transform={`rotate(${r}) scale(${s})`}><rect x={-9} y={-70} width={18} height={104} rx={8} fill="#d8323f" {...T} /><path d="M -9 34 L 0 56 L 9 34 Z" fill={K} /></g>;
/** the Executive: very good suit, frost on the shoulders, forty teeth */
export const Exec = ({x, y, s = 1, c, lh = [-150, 84], rh = [154, 84], holdL}: any) => { const k = c.talk('EXECUTIVE'); return (<g transform={`translate(${x},${y}) scale(${s})`}>
  <Tube d="M -50 170 L -58 318" w={42} c="#12343c" /><Tube d="M 52 170 L 62 318" w={42} c="#12343c" /><Shoes />
  <Coat c="#1d5561" s="#143f49" h="#4fb3bf" />
  <path d="M -104 -186 q 10 -26 40 -26 q 14 8 6 22 q -8 -8 -14 6 q -12 -8 -32 -2 Z M 104 -186 q -10 -26 -40 -26 q -14 8 -6 22 q 8 -8 14 6 q 12 -8 32 -2 Z" fill="#eafaff" {...T} />
  {holdL && <g transform={`translate(${lh[0]},${lh[1]})`}>{holdL}</g>}<Arm a={[-90, -160]} b={lh} side={-1} c="#1d5561" shade="#143f49" skin="#f5d0b0" />
  <g transform={`translate(0,${-306 - k * 8}) rotate(${k * 4 - 2})`}><ellipse rx={84} ry={98} fill="#f5d0b0" {...O} /><path d="M -88 -24 C -96 -140 96 -146 90 -22 C 70 -60 40 -78 -20 -74 C -56 -70 -76 -54 -88 -24 Z" fill="#c9ccd8" {...O} /><path d="M -60 -84 C -20 -112 40 -108 66 -76" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    {[-32, 32].map((q) => <g key={q}><path d={`M ${q - 20} -8 Q ${q} -22 ${q + 20} -8`} fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" /><circle cx={q} cy={-4} r={6} fill={K} /></g>)}
    <g transform={`translate(0,26) scale(1,${1 + k * 0.7})`}><path d="M -50 0 Q 0 18 50 0 Q 40 44 0 46 Q -40 44 -50 0 Z" fill="#fff" {...T} />{[-30, -15, 0, 15, 30].map((q) => <path key={q} d={`M ${q} 8 V 38`} stroke={K} strokeWidth={2.5} />)}</g></g>
  <Arm a={[90, -160]} b={rh} side={1} c="#1d5561" shade="#143f49" skin="#f5d0b0" />
</g>); };
export const Face = ({mood, talk = 0, f = 0, blink = 0}: any) => <StickHead p={M[mood]} m={mood} a={mood} k={1} talk={talk} frame={f} blink={blink} />;
