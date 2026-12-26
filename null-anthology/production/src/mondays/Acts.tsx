// "MONDAYS" — acts 2-6, resolution and tag. Timing comes from episode.json (tools/episode.py).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {Bare} from './bare';
import {Room, Salesman, Void, Coat, Tube, Hand} from './Toon';
import {StickHead, M, mixP, spring} from './Stick';
import {Square, Crowd, Null, Eva, Goose} from './ColdOpen';
import D from './episode.json';

const K = '#1a1226';
const O = {stroke: K, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const T = {...O, strokeWidth: 3.5};
const cl = (v: number) => Math.max(0, Math.min(1, v));
const sm = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
const F = 30;
export const ACTS_FRAMES = Math.round(D.dur * F);
const txt = (size: number, fill = K, w = 900) => ({fontFamily: 'Inter', fontWeight: w, fontSize: size, fill, textAnchor: 'middle' as const});

// ---------- actors (origin = their own centre, feet about +350*s) ----------
const At = ({x, y, s = 1, ox = 0, oy = 0, flip = 1, op = 1, children}: any) => <g opacity={op} transform={`translate(${x},${y}) scale(${s * flip},${s}) translate(${-ox},${-oy})`}>{children}</g>;
const NullA = ({x, y, s = 1, c, flip = 1, sash = false, skate = false, op = 1}: any) => <At x={x} y={y} s={s} ox={960} oy={640} flip={flip} op={op}><Null t={c.t} f={c.f} talk={c.talk('NULL')} mood={c.mood} sash={sash} skate={skate} /></At>;
const EvaA = ({x, y, s = 1, c, flip = 1}: any) => <At x={x} y={y} s={s} ox={520} oy={660} flip={flip}><Eva t={c.t} f={c.f} talk={c.talk('EVA')} /></At>;
const VoidA = ({x, y, s = 1, c, look = 0}: any) => { const v = c.talk('VOID'); return <At x={x} y={y - v * 20} s={s} ox={300} oy={830}><Void chew={v > 0.02 ? 0.45 + v * 0.7 : 0.6 + 0.2 * Math.abs(Math.sin(c.t * 4))} look={look} /></At>; };
const Legs = ({c = '#2c3148'}: any) => (<g><Tube d="M -50 170 L -58 318" w={42} c={c} /><Tube d="M 52 180 L 62 318" w={42} c={c} /><path d="M -96 312 h 70 q 14 34 -8 40 h -90 q -12 -30 28 -40 Z M 40 312 h 64 q 46 6 42 40 h -108 Z" fill="#171020" {...O} /></g>);
const head = (mood: string, talk: number, f: number) => <StickHead p={M[mood]} m={mood} a={mood} k={1} talk={talk} frame={f} blink={(f % 89) < 4 ? 1 : 0} />;
const Accordion = ({open, bad = 0}: any) => { const w = 70 + open * 90; return (<g>
  <rect x={-w - 46} y={-70} width={50} height={150} rx={12} fill="#c9354a" {...O} /><rect x={w - 4} y={-70} width={50} height={150} rx={12} fill="#c9354a" {...O} />
  <path d={`M ${-w} -62 ` + Array.from({length: 9}, (_, i) => `L ${-w + (i * w) / 4} ${i % 2 ? -44 : -66}`).join(' ') + ` L ${w} -62 L ${w} 74 ` + Array.from({length: 9}, (_, i) => `L ${w - (i * w) / 4} ${i % 2 ? 58 : 80}`).join(' ') + ' Z'} fill="#f4ead6" {...O} />
  {[-40, -10, 20, 50].map((y) => <circle key={y} cx={w + 20} cy={y} r={8} fill="#fff" {...T} />)}
  {bad > 0 && [0, 1, 2].map((i) => <text key={i} x={-140 + i * 140} y={-120 - ((bad * 60 + i * 30) % 70)} {...txt(70, '#fff')} stroke={K} strokeWidth={8} paintOrder="stroke">{['♪', '♭', '♫'][i]}</text>)}
</g>); };
/** NULL playing the accordion, sitting or standing */
const Player = ({x, y, s = 1, c, mood = 'happy', who = 'MONDAY NULL', play = true}: any) => { const o = play ? 0.5 + 0.5 * Math.sin(c.t * 7) : 0.2; const tk = c.talk(who); return (<At x={x} y={y} s={s}>
  <Legs /><Coat c="#5b8f9a" s="#40707c" h="#86b7c0" />
  <g transform={`rotate(${Math.sin(c.t * 3.5) * (play ? 4 : 1)})`}><g transform={`translate(0,-10)`}><Accordion open={o} bad={play ? c.t : 0} /></g>
    <Tube d={`M -90 -160 Q -230 -80 ${-120 - o * 90} 0`} w={50} c="#5b8f9a" shade="#40707c" /><Hand x={-118 - o * 90} y={8} r={20} />
    <Tube d={`M 90 -160 Q 230 -80 ${120 + o * 90} 0`} w={50} c="#5b8f9a" shade="#40707c" /><Hand x={118 + o * 90} y={8} r={160} flip={-1} /></g>
  <g transform={`translate(0,${-322 - tk * 10}) rotate(${Math.sin(c.t * 3.5) * 8})`}>{head(mood, tk, c.f)}</g>
</At>); };
/** OLD NULL: the salesman without his hat */
const OldNull = ({x, y, s = 1, c, hat = 0, op = 1, mood = 'sad'}: any) => { const tk = c.talk('OLD NULL'); return (<At x={x} y={y} s={s} op={op}>
  <Legs c="#2d2440" /><Coat c="#8a5a34" s="#6b4127" h="#a9774a" />
  <Tube d="M -90 -160 Q -170 -40 -150 80" w={50} c="#8a5a34" shade="#6b4127" /><Hand x={-150} y={100} r={96} c="#cbb8e6" />
  <Tube d="M 90 -160 Q 176 -40 150 70" w={50} c="#8a5a34" shade="#6b4127" /><Hand x={150} y={92} r={84} c="#cbb8e6" />
  <g transform={`translate(${L(0, 176, hat)},${L(-420, 150, hat)}) rotate(${L(-6, 24, hat)}) scale(${L(1, 0.85, hat)})`}><ellipse rx={168} ry={34} fill="#5d3522" {...O} strokeWidth={8} /><path d="M -96 -6 C -100 -166 -30 -150 0 -126 C 40 -160 104 -146 96 -6 Q 0 22 -96 -6 Z" fill="#74442c" {...O} strokeWidth={8} /><path d="M -97 -44 Q 0 -14 97 -46 L 96 -8 Q 0 22 -96 -8 Z" fill="#c9354a" {...T} /></g>
  <g transform={`translate(0,${-312 - tk * 6}) rotate(${-5 + tk * 2})`}>
    {hat < 0.45 ? <g><circle r={120} fill="#1b1030" {...O} strokeWidth={8} />{[-40, 30].map((ex) => <path key={ex} d={`M ${ex - 28} -6 Q ${ex} -30 ${ex + 28} -12 Q ${ex} 8 ${ex - 28} -6 Z`} fill="#ffe36b" />)}<path d="M -64 40 Q -4 66 56 32 Q 30 86 -14 84 Q -50 78 -64 40 Z" fill="#fff" {...T} /></g>
      : <g><g style={{filter: 'brightness(0.72) sepia(0.25)'}}>{head(mood, tk, c.f)}</g><path d="M -108 -40 L -70 -22 L -84 8 L -46 34 M 62 96 L 48 62 L 80 44 M 20 -122 L 34 -92 L 16 -74" fill="none" stroke={K} strokeWidth={6} strokeLinejoin="round" /></g>}
  </g>
</At>); };
const Dog = ({x, y, c, growl}: any) => (<At x={x} y={y}>
  <Tube d={`M 96 -20 Q 150 -40 ${140 + Math.sin(c.t * 9) * (growl ? 2 : 16)} -96`} w={22} c="#c98d4a" />
  {[-60, -20, 40, 80].map((px) => <Tube key={px} d={`M ${px} 20 L ${px} 84`} w={26} c="#c98d4a" />)}
  <ellipse rx={118} ry={62} fill="#d99b55" {...O} />
  <g transform={`translate(${-116 + (growl ? Math.sin(c.t * 60) * 3 : 0)},-60)`}><circle r={66} fill="#d99b55" {...O} /><path d="M -50 -40 q -40 -20 -30 50 q 30 4 40 -20 Z M 40 -48 q 46 -14 34 50 q -30 0 -38 -22 Z" fill="#8a5a34" {...O} />
    <ellipse cx={-26} cy={24} rx={38} ry={28} fill="#f0d2a8" {...T} /><ellipse cx={-44} cy={8} rx={13} ry={10} fill={K} />{[-20, 22].map((ex) => <circle key={ex} cx={ex} cy={-14} r={7} fill={K} />)}
    {growl ? <g><path d="M -34 -36 L -6 -22 M 36 -36 L 8 -22" stroke={K} strokeWidth={8} strokeLinecap="round" /><path d="M -56 34 h 52 l -6 12 l -8 -9 l -8 9 l -8 -9 l -8 9 l -8 -9 Z" fill="#fff" {...T} /></g> : <path d="M -44 36 q 18 12 36 0" fill="none" stroke={K} strokeWidth={5} />}</g>
</At>);
/** a plain townsperson */
const Person = ({x, y, s = 1, shirt = '#4a6fb5', skin = '#f0c29a', hair = '#3a2418', talk = 0, smile = 1, flip = 1, arm = 0, rot = 0}: any) => (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * flip},${s})`}>
  <Legs c="#2d2440" /><path d="M -86 -180 C -126 -60 -122 110 -100 180 H 102 C 122 110 126 -60 88 -180 Z" fill={shirt} {...O} />
  <Tube d={`M -80 -130 Q -150 ${-30 - arm * 60} ${-130 - arm * 20} ${70 - arm * 260}`} w={42} c={shirt} /><Hand x={-130 - arm * 20} y={88 - arm * 272} r={96 - arm * 180} c={skin} s={0.85} />
  <Tube d="M 80 -130 Q 140 -30 122 70" w={42} c={shirt} /><Hand x={122} y={88} r={84} c={skin} s={0.85} />
  <g transform={`translate(0,${-262 - talk * 8})`}><circle r={86} fill={skin} {...O} /><path d="M -88 -8 q 4 -94 92 -84 q 82 4 84 84 q -48 -44 -88 -30 q -44 -22 -88 30 Z" fill={hair} {...O} />
    <circle cx={-28} cy={0} r={9} fill={K} /><circle cx={28} cy={0} r={9} fill={K} />{talk > 0.04 ? <ellipse cy={40} rx={20} ry={4 + talk * 22} fill="#7a2430" {...T} /> : <path d={`M -26 38 q 26 ${22 * smile} 52 0`} fill="none" stroke={K} strokeWidth={6} strokeLinecap="round" />}</g>
</g>);
const Pen = () => (<g><rect x={-9} y={-70} width={18} height={104} rx={8} fill="#d8323f" {...T} /><path d="M -9 34 L 0 56 L 9 34 Z" fill={K} /></g>);

// ---------- sets ----------
const Wall = ({a, b, floor, line = 800}: any) => (<g><rect x={-100} y={-100} width={2120} height={1280} fill={a} />{Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} width={34} height={line} fill={b} />)}<rect x={-100} y={line} width={2120} height={400} fill={floor} /><rect x={-100} y={line - 8} width={2120} height={16} fill="#33224a" /></g>);
type C = {t: number; f: number; id: string; e: (n: string) => number; talk: (w: string) => number; mood: any; shot: string};
type SetDef = {shots: Record<string, [number, number, number]>; draw: (c: C) => React.ReactNode};

const Office: SetDef = {shots: {wide: [960, 540, 1], two: [960, 560, 1.3], eva: [610, 440, 1.9], null: [1300, 440, 1.75], nullc: [1300, 340, 2.3], paper: [960, 800, 1.7], void: [1660, 800, 1.9], nullold: [1450, 500, 1.5], oldc: [1650, 420, 2.0]},
  draw: (c) => { const law = c.id === 'law', fine = c.id === 'fine', slam = law ? spring(c.t - c.e('slam')) : fine ? 1 : 0; return (<g>
    <Wall a="#3f6f78" b="#47808a" floor="#6b4a5c" />
    <rect x={120} y={110} width={380} height={330} fill="#bfe4f5" {...O} strokeWidth={10} />{Array.from({length: 7}, (_, i) => <line key={i} x1={130} x2={490} y1={140 + i * 42} y2={140 + i * 42} stroke="#f4f6ff" strokeWidth={14} />)}
    <g transform="translate(960,200)"><rect x={-200} y={-90} width={400} height={180} rx={10} fill="#d9b14a" {...O} /><rect x={-176} y={-68} width={352} height={136} fill="#fbf7ea" {...T} /><text y={-18} {...txt(34)}>EMPLOYEE OF</text><text y={34} {...txt(52, '#d8323f')}>MONDAY</text></g>
    <NullA x={1300} y={640} c={c} />
    <EvaA x={610} y={650} c={c} />
    <path d="M 700 800 H 1220 L 1260 850 H 660 Z" fill="#d99556" {...O} strokeWidth={8} /><rect x={680} y={850} width={560} height={190} fill="#a8642f" {...O} strokeWidth={8} />
    {(law || fine) && slam > 0 && <g transform={`translate(960,${L(560, 800, slam)}) rotate(-4) scale(${slam})`}><rect x={-130} y={-42} width={260} height={84} fill="#fffaf0" {...O} /><text y={-8} {...txt(26)}>CONTRACT p.{fine ? '40' : '39'}</text><path d="M -100 12 H 100" stroke="#8a849a" strokeWidth={6} /><ellipse cx={0} cy={14} rx={116} ry={22} fill="none" stroke="#d8323f" strokeWidth={7} /></g>}
    {fine && c.t > c.e('void') - 0.3 && <VoidA x={1660} y={860} s={0.85} c={c} look={-12} />}
    {fine && c.t > c.e('void') + 1.6 && <OldNull x={1660} y={640} s={0.92} c={c} hat={1} />}
  </g>); }};
const Bath: SetDef = {shots: {wide: [960, 540, 1], abs: [960, 640, 1.7], nullc: [960, 330, 2.1]},
  draw: (c) => { const poke = Math.max(0, Math.sin((c.t - c.e('poke')) * 9)) * (c.t > c.e('poke') && c.t < c.e('poke') + 2 ? 1 : 0); const tk = c.talk('NULL'); return (<g>
    <rect x={-100} y={-100} width={2120} height={1280} fill="#8fc4c9" />{Array.from({length: 22}, (_, i) => <line key={'v' + i} x1={i * 92} x2={i * 92} y1={0} y2={1080} stroke="#b9e0e3" strokeWidth={6} />)}{Array.from({length: 13}, (_, i) => <line key={'h' + i} y1={i * 92} y2={i * 92} x1={0} x2={1920} stroke="#b9e0e3" strokeWidth={6} />)}
    <rect x={560} y={70} width={800} height={940} rx={400} fill="#dff3ff" {...O} strokeWidth={22} /><path d="M 690 330 L 830 190 M 700 440 L 940 210" stroke="#fff" strokeWidth={24} strokeLinecap="round" />
    {/* bare torso, extremely organised */}
    <Tube d="M 790 620 Q 650 700 690 860" w={74} c="#2b2a48" /><Hand x={690} y={890} r={90} s={1.2} />
    <path d="M 780 590 C 860 560 1060 560 1140 590 C 1170 700 1100 800 1090 1010 H 830 C 820 800 750 700 780 590 Z" fill="#33325a" {...O} strokeWidth={8} />
    <path d="M 826 640 Q 890 700 955 648 M 1094 640 Q 1030 700 965 648 M 960 660 V 960" fill="none" stroke="#f4f6ff" strokeWidth={10} strokeLinecap="round" />
    {[0, 1, 2].map((r) => [-1, 1].map((sd) => <rect key={r + '' + sd} x={960 + sd * 50 - 36} y={720 + r * 78} width={72} height={62} rx={20} fill="#4a4975" stroke="#f4f6ff" strokeWidth={7} />))}
    <Tube d={`M 1130 620 Q 1290 ${720 - poke * 20} ${1140 - poke * 80} 800`} w={74} c="#2b2a48" /><Hand x={1120 - poke * 90} y={800} r={200} s={1.2} />
    <g transform={`translate(960,${400 - tk * 12}) rotate(${Math.sin(c.t * 2) * 3}) scale(1.35)`}><StickHead p={c.mood.p} m={c.mood.m} a={c.mood.a} k={c.mood.k} talk={tk} frame={c.f} /></g>
  </g>); }};
const Flat: SetDef = {shots: {wide: [960, 540, 1], machine: [420, 640, 2.0], nullc: [900, 360, 2.2], accordion: [1180, 860, 2.2], dog: [1340, 850, 2.1], void: [480, 830, 1.9], neighbor: [1690, 430, 1.9]},
  draw: (c) => { const mom = c.talk('MOM'), g = c.t > c.e('growl') && c.t < c.e('growl') + 2.4, w = c.t > c.e('wheeze'), nb = c.t > c.e('neighbor'); return (<g>
    <Wall a="#5b4a7a" b="#655386" floor="#8a6a58" />
    <rect x={760} y={120} width={360} height={300} fill="#bfe4f5" {...O} strokeWidth={10} /><circle cx={1040} cy={200} r={44} fill="#ffd25e" {...T} /><path d="M 940 130 V 420 M 760 270 H 1120" stroke={K} strokeWidth={8} />
    <g transform="translate(1680,0)"><rect x={-140} y={200} width={280} height={620} fill={nb ? '#cfe9ee' : '#7a4526'} {...O} strokeWidth={9} />{!nb && <circle cx={-96} cy={520} r={16} fill="#d9b14a" {...T} />}</g>
    {nb && <Person x={1690} y={640} s={0.95} shirt="#7a9a4a" hair="#a33b2b" talk={c.talk('NEIGHBOR')} smile={-0.3} />}
    <NullA x={900} y={660} c={c} />
    <rect x={260} y={760} width={320} height={220} fill="#a8642f" {...O} />
    <g transform={`translate(420,720) translate(0,${mom > 0.05 ? Math.sin(c.t * 40) * 2 : 0})`}><rect x={-130} y={-60} width={260} height={104} rx={18} fill="#d9d4e8" {...O} /><rect x={-108} y={-40} width={110} height={56} rx={8} fill="#24303a" {...T} />{Array.from({length: 9}, (_, i) => <rect key={i} x={-102 + i * 11} y={-12 - (mom * 22 * rnd(i + c.f % 7)) - 3} width={7} height={6 + mom * 44 * rnd(i + c.f % 7)} fill="#7be08a" />)}<circle cx={60} cy={-12} r={26} fill={c.f % 30 < 18 ? '#d8323f' : '#7a2430'} {...T} /><text x={-10} y={36} {...txt(22)}>MOM · 1 NEW</text></g>
    <VoidA x={480} y={880} s={0.72} c={c} look={8} />
    <At x={1180} y={950} s={w ? 0.9 : 1}><g transform={`scale(1,${w ? 0.8 : 1})`}><Accordion open={w ? Math.max(0, 0.6 - (c.t - c.e('wheeze')) * 0.5) : 0.15} /></g></At>
    <Dog x={1470} y={930} c={c} growl={g} />
  </g>); }};
const Billboard = ({x, y, w, lines, bg}: any) => (<g transform={`translate(${x},${y})`}><rect x={-12} y={0} width={24} height={420} fill="#4a4256" {...T} /><rect x={-w / 2} y={-90} width={w} height={180} rx={14} fill={bg} {...O} strokeWidth={9} />{lines.map((l: string, i: number) => <text key={l} y={-14 + i * 58} {...txt(i ? 40 : 46, i ? '#d8323f' : K)}>{l}</text>)}</g>);
const Street: SetDef = {shots: {wide: [960, 540, 1], screen: [960, 330, 1.75], bill: [1480, 420, 1.6]},
  draw: (c) => { const a = c.talk('ANCHOR'); return (<g>
    <rect x={-100} y={-100} width={2120} height={1280} fill="#8fd4f2" />
    {Array.from({length: 11}, (_, i) => { const h = 300 + rnd(i) * 330; return (<g key={i}><rect x={i * 185 - 40} y={820 - h} width={175} height={h} fill={['#d98a6a', '#b9a0d8', '#8fc4c9', '#e9c27a'][i % 4]} {...O} />{Array.from({length: 8}, (_, j) => <rect key={j} x={i * 185 - 16 + (j % 2) * 78} y={850 - h + Math.floor(j / 2) * 76} width={48} height={50} fill="#ffe9a8" {...T} />)}</g>); })}
    <Billboard x={420} y={420} w={600} bg="#7be08a" lines={['MONDAYS BOUGHT', 'FOR CASH']} /><Billboard x={1480} y={420} w={620} bg="#fffaf0" lines={['WHY SUFFER?', 'NOW BUYING DENTIST DAYS']} />
    {/* the news, on a giant screen */}
    <g transform="translate(960,330)"><rect x={-370} y={-220} width={740} height={440} rx={24} fill="#241a36" {...O} strokeWidth={12} /><rect x={-346} y={-196} width={692} height={392} fill="#3a5f9a" />
      <circle cx={180} cy={-60} r={96} fill="#2a4a7a" /><text x={180} y={-36} {...txt(68, '#ffd25e')}>90%</text>
      <g transform="translate(-150,70) scale(0.62)"><path d="M -150 190 C -140 0 140 0 150 190 Z" fill="#33405a" {...O} /><path d="M -34 40 L 0 120 L 34 40 Z" fill="#fff" {...T} /><g transform={`translate(0,${-90 - a * 8})`}><circle r={120} fill="#f0c29a" {...O} /><path d="M -122 -10 q 0 -136 130 -122 q 118 6 114 122 q -40 -66 -110 -62 q -70 -6 -134 62 Z" fill="#8a849a" {...O} /><circle cx={-38} cy={-4} r={11} fill={K} /><circle cx={38} cy={-4} r={11} fill={K} /><ellipse cy={56} rx={30} ry={5 + a * 30} fill="#7a2430" {...T} /></g></g>
      <rect x={-346} y={120} width={692} height={76} fill="#d8323f" /><text y={170} {...txt(40, '#fff')}>BREAKING: MONDAY SELL-OFF</text></g>
    <rect x={-100} y={820} width={2120} height={360} fill="#8a849a" /><rect x={-100} y={812} width={2120} height={18} fill="#c9bfae" {...T} />
    {Array.from({length: 7}, (_, i) => <Person key={i} x={((i * 330 + c.t * (60 + i * 8)) % 2300) - 190} y={900 + (i % 2) * 40} s={0.6} shirt={['#3f8c93', '#8a5a9c', '#c2763a', '#4a6fb5'][i % 4]} hair={['#3a2418', '#d9a441', '#1a1226'][i % 3]} smile={-1} />)}
  </g>); }};
const Cup = ({x, y, s = 1}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}><path d="M -34 -56 H 34 L 26 14 Q 0 26 -26 14 Z" fill="#f4f6ff" {...O} /><path d="M 32 -40 q 34 4 -4 40" fill="none" stroke={K} strokeWidth={9} /><ellipse cy={-56} rx={34} ry={9} fill="#5a3320" {...T} /></g>);
const Coffee: SetDef = {shots: {wide: [960, 540, 1], nullc: [830, 380, 2.0], clock: [720, 220, 2.6]},
  draw: (c) => { const mid = c.e('midnight'), tear = sm(c.t, c.e('tear'), c.e('tear') + 1.6); const j = Math.sin(c.t * 70) * 5; const tk = c.talk('NULL'); return (<g>
    <Room day="SUNDAY" date="31" min={L(-20, 0, cl(c.t / mid))} />
    <g transform={`translate(${j},0)`}><NullA x={830} y={660} c={c} />
      {/* VOID holds his eyelids open */}
      <Tube d={`M 400 790 Q 520 ${430 + j * 3} 772 292`} w={22} c="#171023" /><Tube d={`M 440 840 Q 1180 ${700 - j * 3} 892 292`} w={22} c="#171023" /><circle cx={774} cy={291} r={17} fill="#171023" stroke="#6a54a8" strokeWidth={5} /><circle cx={890} cy={291} r={17} fill="#171023" stroke="#6a54a8" strokeWidth={5} /></g>
    <VoidA x={330} y={860} c={c} look={12} />
    <path d="M 560 800 H 1330 L 1370 862 H 520 Z" fill="#d99556" {...O} strokeWidth={8} /><rect x={520} y={860} width={850} height={46} rx={8} fill="#a8642f" {...O} strokeWidth={8} /><rect x={600} y={906} width={44} height={180} fill="#7a4526" {...O} /><rect x={1240} y={906} width={44} height={180} fill="#7a4526" {...O} />
    {Array.from({length: 12}, (_, i) => <Cup key={i} x={1000 + (i % 6) * 66 - Math.floor(i / 6) * 20} y={806 - Math.floor(i / 6) * 84} s={0.9} />)}{[0, 1, 2].map((i) => <Cup key={i} x={580 + i * 70} y={810} />)}
    <g transform="translate(1500,420)"><text {...txt(90, '#ffd25e')} stroke={K} strokeWidth={10} paintOrder="stroke">×40</text></g>
    {tear > 0 && <g><path d={`M ${960 - 1200 * tear} -100 ` + Array.from({length: 14}, (_, i) => `L ${960 - 1200 * tear + (i % 2 ? 90 : -40)} ${i * 95}`).join(' ') + ` L ${960 - 1200 * tear} 1200 L ${960 + 1200 * tear} 1200 ` + Array.from({length: 14}, (_, i) => `L ${960 + 1200 * tear + (i % 2 ? -90 : 40)} ${(13 - i) * 95}`).join(' ') + ' Z'} fill="#ffe9c2" stroke="#fff" strokeWidth={26} strokeLinejoin="round" /></g>}
  </g>); }};
const Bench = ({x, y}: any) => (<g transform={`translate(${x},${y})`}><rect x={-260} y={-120} width={520} height={44} rx={10} fill="#a8642f" {...O} /><rect x={-270} y={40} width={540} height={48} rx={10} fill="#c2763a" {...O} />{[-230, 210].map((px) => <rect key={px} x={px} y={-80} width={22} height={260} fill="#33224a" {...T} />)}</g>);
const Monday: SetDef = {shots: {wide: [960, 540, 1], phones: [430, 650, 1.7], mail: [830, 690, 2.0], skater: [1160, 760, 1.9], bench: [1560, 560, 1.7], window: [1760, 280, 2.3], null: [1100, 560, 1.6], nullc: [1100, 380, 2.2]},
  draw: (c) => { const fall = c.t > c.e('fall') ? spring(c.t - c.e('fall')) : 0, crack = c.t > c.e('crack'), arrive = c.t > c.e('play'); return (<g>
    <rect x={-100} y={-100} width={2120} height={1280} fill="#ffd9a0" /><circle cx={960} cy={300} r={150} fill="#fff1c2" />
    {Array.from({length: 10}, (_, i) => { const h = 260 + rnd(i + 3) * 260; return (<g key={i}><rect x={i * 200 - 40} y={780 - h} width={188} height={h} fill={['#e9a38a', '#c9aed6', '#a8cfc4', '#efd08f'][i % 4]} {...O} />{Array.from({length: 6}, (_, j) => <rect key={j} x={i * 200 - 10 + (j % 2) * 80} y={810 - h + Math.floor(j / 2) * 82} width={52} height={54} fill="#fff6dc" {...T} />)}</g>); })}
    <g transform="translate(1780,270)"><rect x={-90} y={-100} width={180} height={200} fill="#bfe4f5" {...O} strokeWidth={10} />{crack && <path d="M 0 -96 L -14 -30 L 40 -4 L -6 20 L 22 96 M -14 -30 L -84 -12 M 40 -4 L 86 -40 M -6 20 L -80 70" fill="none" stroke={K} strokeWidth={7} strokeLinejoin="round" />}</g>
    <rect x={-100} y={780} width={2120} height={400} fill="#e6c9a0" /><rect x={-100} y={772} width={2120} height={18} fill="#c99d74" {...T} />
    <Person x={290} y={790} s={0.62} shirt="#8a5a9c" hair="#d9a441" arm={0.62} talk={0.1 + 0.1 * Math.abs(Math.sin(c.t * 7))} /><text x={250} y={480} {...txt(34)}>“hi, mom”</text>
    <Person x={560} y={800} s={0.62} shirt="#c2763a" skin="#8a5a3e" arm={0.62} flip={-1} /><text x={620} y={530} {...txt(34)}>“just calling”</text>
    <Person x={760} y={800} s={0.66} shirt="#4a6fb5" talk={c.talk('NEIGHBOR')} smile={-1} />
    <g transform="translate(910,860)"><rect x={-14} y={-20} width={28} height={110} fill="#4a4256" {...T} /><path d="M -60 -20 V -80 Q 0 -150 60 -80 V -20 Z" fill="#3a5f9a" {...O} /><rect x={28} y={-130} width={14} height={50} fill="#d8323f" {...T} /></g>
    <g transform={`translate(${L(1230, 1180, fall)},${L(830, 910, fall)})`}><Person x={0} y={0} s={0.6} shirt="#7a9a4a" hair="#a33b2b" rot={L(-8, 82, fall)} arm={0.8} talk={fall > 0.5 ? 0.3 + 0.3 * Math.abs(Math.sin(c.t * 11)) : 0} /></g>
    <Bench x={1560} y={760} /><Player x={1560} y={620} s={0.82} c={c} play={arrive} />
    {arrive && <NullA x={1100} y={660} c={c} />}
  </g>); }};
const Truth: SetDef = {shots: {wide: [960, 560, 1.05], oldc: [1260, 360, 2.2], nullc: [660, 340, 2.2], two: [960, 500, 1.35]},
  draw: (c) => { const hat = sm(c.t, c.e('hat') + 0.3, c.e('hat') + 1.5); return (<g>
    <rect x={-100} y={-100} width={2120} height={1280} fill="#171430" />{Array.from({length: 70}, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 7) * 620} r={2 + rnd(i + 2) * 3} fill="#fff" opacity={0.5} />)}
    <path d="M 900 -20 L 420 1000 H 1500 L 1020 -20 Z" fill="#ffe9a8" opacity={0.13} />
    <rect x={-100} y={850} width={2120} height={340} fill="#241f42" /><Bench x={960} y={830} />
    <NullA x={660} y={660} c={c} />
    <OldNull x={1260} y={660} c={c} hat={hat} mood={c.t > c.e('hat') + 8 ? 'sad' : 'neutral'} />
  </g>); }};
const Door2: SetDef = {shots: {wide: [960, 540, 1], two: [930, 520, 1.35], null: [1120, 440, 1.75], nullc: [1120, 340, 2.3], eva: [640, 420, 1.9], behind: [1420, 430, 1.7]},
  draw: (c) => { const open = sm(c.t, c.e('open'), c.e('open') + 0.5), fade = 1 - sm(c.t, c.e('fade') + 0.4, c.e('fade') + 2.2), play = c.t > c.e('play'), knock = c.t > c.e('knock') && c.t < c.e('open'); return (<g>
    <Wall a="#4b3f6e" b="#544779" floor="#7a5468" line={860} />
    <rect x={420} y={120} width={440} height={880} fill={open > 0 ? '#ffe9a8' : '#3f8c93'} {...O} strokeWidth={10} />
    {open > 0.1 && <EvaA x={640} y={660} c={c} />}
    <g transform={`translate(420,0) scale(${1 - open * 0.86},1)`}><rect x={0} y={120} width={440} height={880} fill="#3f8c93" {...O} strokeWidth={10} /><rect x={50} y={180} width={340} height={300} fill="#4ea3aa" {...T} /><rect x={50} y={540} width={340} height={380} fill="#4ea3aa" {...T} /><circle cx={390} cy={520} r={18} fill="#d9b14a" {...T} /></g>
    {fade > 0 && <OldNull x={1480} y={640} s={0.86} c={c} hat={1} op={0.85 * fade} mood="happy" />}
    {play ? <Player x={1120} y={650} c={c} who="NULL" /> : <NullA x={1120} y={650} c={c} />}
    {knock && [0, 1, 2].map((i) => <text key={i} x={960 + i * 36} y={420 - i * 60} {...txt(48, '#ffd25e')} stroke={K} strokeWidth={8} paintOrder="stroke" opacity={(c.t - c.e('knock')) * 3 > i ? 1 : 0}>knock</text>)}
  </g>); }};
const Hall: SetDef = {shots: {wide: [960, 560, 1], nullc: [960, 330, 2.3], null: [960, 500, 1.6], voidh: [480, 760, 1.8], fridge: [1570, 520, 1.6], black: [960, 540, 1]},
  draw: (c) => { const hand = c.t > c.e('hand') ? spring(c.t - c.e('hand') - 0.4) : 0; const fr = c.t > c.e('hand') - 0.3; return (<g>
    <Square />
    <NullA x={960} y={640} c={c} sash skate />
    <At x={1275} y={880} ox={1275} oy={880}><Goose t={c.t} honk={c.t - 0.3} /></At>
    <g transform="translate(560,900)"><rect x={-90} y={-60} width={200} height={130} rx={16} fill="#6b4127" {...O} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-70 + i * 40} y={-86 - (i % 2) * 14} width={44} height={40} fill="#7be08a" {...T} />)}<text x={10} y={36} {...txt(60, '#7be08a')}>$</text></g>
    <VoidA x={350} y={880} s={0.9} c={c} look={10} />
    {fr && <g transform="translate(1600,620)"><rect x={-150} y={-330} width={300} height={640} rx={26} fill="#a9d7da" {...O} strokeWidth={9} />{hand > 0 && <rect x={-124} y={-304} width={248} height={590} rx={10} fill="#fff6b0" {...O} />}
      {hand > 0 && <g transform={`translate(${L(60, -130, hand)},-40) rotate(${Math.sin(c.t * 4) * 5})`}><Tube d="M 200 80 Q 90 70 20 10" w={46} c="#8a5a34" shade="#6b4127" /><Hand x={0} y={0} r={200} c="#cbb8e6" s={1.2} /><g transform="translate(-30,-60) rotate(-12)"><path d="M -50 40 L 0 -90 L 50 40 Z" fill="#ff7ab0" {...O} /><path d="M -32 -6 L 32 -6 M -14 -52 L 14 -52" stroke="#ffd25e" strokeWidth={12} /><circle cy={-96} r={16} fill="#ffd25e" {...T} /></g></g>}
      {hand === 0 && <rect x={90} y={-60} width={20} height={200} rx={10} fill="#f4f6ff" {...O} />}</g>}
    <Crowd t={c.t} hype={0.25} />
  </g>); }};
const SETS: Record<string, SetDef> = {office: Office, bath: Bath, flat: Flat, street: Street, coffee: Coffee, monday: Monday, truth: Truth, door: Door2, hall: Hall};
const COL: Record<string, string> = {NULL: '#ffd25e', EVA: '#ffb27a', VOID: '#c6a6ff', 'OLD NULL': '#7be08a', MOM: '#ff9ec4', ANCHOR: '#9fd0ff', NEIGHBOR: '#b7e08a', 'MONDAY NULL': '#8fe3ea'};
const wrap = (s: string) => { if (s.length <= 62) return [s]; const w = s.split(' '); const out = ['']; w.forEach((x) => { if ((out[out.length - 1] + ' ' + x).length > 62) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); }); return out; };

export const ActsScene: React.FC = () => {
  const f = useCurrentFrame(), now = f / F;
  const sc: any = D.scenes.find((s) => now < s.b) || D.scenes[D.scenes.length - 1];
  const t = now - sc.a;
  const talk = (w: string) => (D.env as any)[w]?.[f] || 0;
  const e = (n: string) => (sc.events[n] ?? 1e9) as number;
  let p = M.neutral, em = 'neutral', ea = 'neutral', ek = 1;
  [[0, 'neutral'], ...sc.moods].forEach(([s, m]: any) => { if (t >= s) { const k = spring(t - s); p = mixP(p, M[m], k); ea = em; em = m; ek = k; } });
  let shot = 'wide', from = 0; sc.shots.forEach(([s, n]: any) => { if (t >= s) { shot = n; from = s; } });
  const set = SETS[sc.set]; const [x, y, zz] = set.shots[shot] || set.shots.wide;
  const z = zz * (1 + (t - from) * 0.012);
  const cx = Math.max(960 / z, Math.min(1920 - 960 / z, x)), cy = Math.max(540 / z, Math.min(1080 - 540 / z, y));
  const c: C = {t, f, id: sc.id, e, talk, mood: {p, m: em, a: ea, k: ek}, shot};
  const bare = React.useContext(Bare);
  const cur: any = bare ? null : D.cues.find((q) => now >= q.a - 0.05 && now <= q.b + 0.25);
  const card = sc.cards.find(([s, d]: any) => t >= s && t < s + d);
  const black = shot === 'black' ? sm(t, e('end'), e('end') + 0.25) : 0;
  const lines = cur ? wrap(cur.text) : [];
  return (<AbsoluteFill style={{background: K}}><Fonts />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`} style={sc.set === 'monday' ? {filter: 'saturate(1.08) brightness(1.03)'} : undefined}>{set.draw(c)}</g>
      {cur && !card && (() => { const n = lines.length, h = 44 + n * 52, top = 1044 - h; return <g><rect x={260} y={top} width={1400} height={h} rx={24} fill="rgba(16,8,30,0.9)" />{lines.map((l, i) => <text key={i} x={960} y={top + 62 + i * 52} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={n > 1 || l.length > 45 ? 36 : 44} fill="#fff">{i === 0 && <tspan fill={COL[cur.spk]}>{cur.spk}:  </tspan>}{l}</text>)}</g>; })()}
      {card && <g><rect width={1920} height={1080} fill="#2a2148" /><g transform={`translate(960,540) rotate(-2) scale(${spring(t - card[0])})`}><rect x={-600} y={-150} width={1200} height={300} rx={30} fill="#ffd25e" {...O} strokeWidth={10} /><text y={6} {...txt(120)}>{card[2]}</text><text y={94} {...txt(46, '#c9354a', 800)}>{card[3]}</text></g></g>}
      {black > 0 && <g opacity={black}><rect width={1920} height={1080} fill="#0b0814" /><text x={960} y={520} {...txt(170, '#ffd25e')}>MONDAYS</text><text x={960} y={620} {...txt(46, '#fff', 700)}>a NULL story</text><g transform="translate(960,790) scale(0.7)"><StickHead p={M.happy} m="happy" a="happy" k={1} talk={0} frame={f} /></g></g>}
    </svg>
  </AbsoluteFill>);
};
