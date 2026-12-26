// Detailed cel-shaded redesign for "MONDAYS" (new file; earlier episodes untouched)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../Fonts';
import {rnd} from '../lib/math';

const K = '#1a1226';
const O = {stroke: K, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const T = {...O, strokeWidth: 3.5};
export const Tube = ({d, w, c, shade}: any) => (<g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={d} stroke={K} strokeWidth={w + 12} /><path d={d} stroke={c} strokeWidth={w} />
  {shade && <path d={d} stroke={shade} strokeWidth={w * 0.34} transform={`translate(0,${w * 0.24})`} />}</g>);
// four-finger hand, pointing along +x
export const Hand = ({x, y, r = 0, s = 1, c = '#f2f4fb', flip = 1}: any) => (<g transform={`translate(${x},${y}) rotate(${r}) scale(${s},${s * flip})`}>
  <path d="M -14 -22 C 8 -30 22 -28 28 -20 L 52 -26 C 66 -28 68 -10 54 -8 L 34 -5 L 60 -1 C 73 1 70 18 57 17 L 32 14 L 49 22 C 60 28 52 41 40 36 L 14 25 C 2 30 -10 26 -16 20 Z" fill={c} {...O} strokeWidth={5} />
  <path d="M 2 -24 C 6 -40 26 -46 30 -36 C 32 -28 22 -24 16 -18" fill={c} {...O} strokeWidth={5} />
  <rect x={-28} y={-24} width={18} height={48} rx={6} fill="#cfd5e6" {...O} strokeWidth={5} /></g>);

export type Mood = 'tired' | 'greedy' | 'shock' | 'smug';
export const NullHead = ({mood = 'tired'}: {mood?: Mood}) => {
  const shock = mood === 'shock', greedy = mood === 'greedy', tired = mood === 'tired', smug = mood === 'smug';
  const er = shock ? 50 : 40;
  return (<g>
    <circle r={128} fill="#2b2a48" {...O} strokeWidth={8} />
    <path d="M -112 40 C -80 120 50 140 104 60 C 80 110 20 126 -24 118 C -70 110 -100 80 -112 40 Z" fill="#1d1b36" />
    <circle r={116} fill="none" stroke="#f4f6ff" strokeWidth={15} />
    <path d="M -92 -62 C -70 -96 -34 -110 -6 -108" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.55} />
    <g><line x1={88} y1={-150} x2={-86} y2={152} stroke={K} strokeWidth={28} strokeLinecap="round" /><line x1={88} y1={-150} x2={-86} y2={152} stroke="#f4f6ff" strokeWidth={15} strokeLinecap="round" /></g>
    {[-46, 40].map((x, i) => (<g key={i} transform={`translate(${x},-14)`}>
      <circle r={er} fill="#fff" {...O} strokeWidth={5} />
      {greedy ? <text textAnchor="middle" y={17} fontFamily="Inter" fontWeight={900} fontSize={50} fill="#1f9b50">$</text>
        : <circle cx={shock ? 0 : i ? -6 : 9} cy={tired ? 12 : 2} r={shock ? 6 : 10} fill={K} />}
      {tired && <><path d={`M ${-er - 2} -2 A ${er + 2} ${er + 2} 0 0 1 ${er + 2} -2 Z`} fill="#4a4770" {...O} strokeWidth={5} /><path d={`M -30 ${er + 10} Q 0 ${er + 24} 30 ${er + 10}`} fill="none" stroke="#8b86bd" strokeWidth={5} strokeLinecap="round" /></>}
      {smug && <path d={`M ${-er - 2} -10 L ${er + 2} -2 A ${er + 2} ${er + 2} 0 0 0 ${-er - 2} -10 Z`} fill="#4a4770" {...O} strokeWidth={5} />}
    </g>))}
    {shock && <><path d="M -34 56 C -20 36 28 36 38 58 C 46 102 -40 108 -34 56 Z" fill="#4a0f22" {...O} strokeWidth={5} /><path d="M -22 84 C -6 68 18 72 26 86 C 12 100 -10 100 -22 84 Z" fill="#e8607a" /></>}
    {greedy && <><path d="M -54 46 Q 0 62 58 40 C 44 104 -34 108 -54 46 Z" fill="#4a0f22" {...O} strokeWidth={5} /><path d="M -46 52 Q 0 66 48 48 L 42 62 Q 0 76 -40 66 Z" fill="#fff" /><path d="M 30 74 C 36 98 52 96 48 70" fill="#9bd8ff" {...T} /></>}
    {tired && <path d="M -42 66 Q -22 52 -4 66 T 36 64" fill="none" stroke="#f4f6ff" strokeWidth={8} strokeLinecap="round" />}
    {smug && <path d="M -40 56 Q 6 92 48 44" fill="none" stroke="#f4f6ff" strokeWidth={8} strokeLinecap="round" />}
  </g>); };

export const Coat = ({c, s, h}: any) => (<g>
  <path d="M -92 -200 C -130 -120 -150 40 -158 170 C -60 196 70 196 160 170 C 146 30 128 -130 90 -200 C 40 -224 -46 -224 -92 -200 Z" fill={c} {...O} strokeWidth={7} />
  <path d="M 90 -200 C 128 -130 146 30 160 170 C 130 178 104 182 78 184 C 96 60 80 -100 40 -190 Z" fill={s} />
  <path d="M -92 -200 C -120 -130 -134 -40 -140 30" fill="none" stroke={h} strokeWidth={9} strokeLinecap="round" />
  <path d="M -48 -214 L 0 -130 L 46 -214 Z" fill="#e9ecf6" {...O} />
  <path d="M -12 -176 L 12 -176 L 22 -96 L 2 -70 L -18 -98 Z" fill="#c9354a" {...T} />
  <path d="M -52 -216 L 0 -126 L -34 -108 L -46 -136 L -76 -130 Z" fill={c} {...O} />
  <path d="M 50 -216 L 0 -126 L 34 -108 L 46 -136 L 76 -130 Z" fill={s} {...O} />
  <line x1={0} y1={-124} x2={2} y2={184} stroke={K} strokeWidth={5} />
  {[-50, 10, 70].map((y) => <circle key={y} cx={24} cy={y} r={10} fill="#d9b14a" {...T} />)}
  <path d="M -106 60 L -44 66 M 58 66 L 114 58" fill="none" stroke={K} strokeWidth={5} strokeLinecap="round" /></g>);

export const Room = ({day = 'SUNDAY', date = '31', min = 0, morning = 0}: any) => (<g>
  <rect width={1920} height={1080} fill="#4b3f6e" />
  {Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} width={34} height={760} fill="#544779" />)}
  {/* window */}
  <rect x={96} y={110} width={420} height={350} fill="#15204a" {...O} strokeWidth={10} />
  {Array.from({length: 26}, (_, i) => <circle key={i} cx={120 + rnd(i) * 370} cy={130 + rnd(i + 9) * 190} r={2 + rnd(i + 3) * 2} fill="#fff" />)}
  <circle cx={420} cy={200} r={50} fill="#fdf3c4" /><circle cx={402} cy={188} r={11} fill="#e6d99c" /><circle cx={436} cy={216} r={7} fill="#e6d99c" />
  {[[100, 330, 90], [190, 280, 74], [264, 350, 100], [364, 300, 70], [434, 360, 78]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={456 - y} fill="#0b1030" />{Array.from({length: 8}, (_, j) => rnd(i * 11 + j) > 0.45 ? <rect key={j} x={x + 12 + (j % 2) * 32} y={y + 14 + Math.floor(j / 2) * 30} width={16} height={18} fill="#ffd977" /> : null)}</g>)}
  <rect x={101} y={115} width={410} height={340} fill="#8fd0ff" opacity={morning * 0.85} /><circle cx={200} cy={420 - morning * 230} r={46} fill="#ffd25e" opacity={morning} />
  <path d="M 306 110 V 460 M 96 285 H 516" stroke={K} strokeWidth={10} /><rect x={74} y={456} width={464} height={30} rx={6} fill="#8a6bab" {...O} />
  <path d="M 70 84 C 150 140 130 330 72 470 L 58 470 L 58 84 Z M 542 84 C 462 140 482 330 540 470 L 554 470 L 554 84 Z" fill="#c2475a" {...O} /><rect x={46} y={74} width={520} height={22} rx={10} fill="#d9b14a" {...O} />
  {/* clock + calendar */}
  <g transform="translate(700,190)"><circle r={90} fill="#d9b14a" {...O} /><circle r={72} fill="#fbf7ea" {...T} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-64} x2={0} y2={-54} stroke={K} strokeWidth={5} transform={`rotate(${i * 30})`} />)}<line y2={-54} stroke={K} strokeWidth={8} strokeLinecap="round" transform={`rotate(${min / 12})`} /><line y2={-46} stroke="#d8323f" strokeWidth={10} strokeLinecap="round" transform={`rotate(${min})`} /><circle r={8} fill={K} /></g>
  <g transform="translate(1100,180) rotate(3)"><rect x={-80} y={-70} width={160} height={180} rx={8} fill="#fbf7ea" {...O} /><rect x={-80} y={-70} width={160} height={50} fill="#d8323f" {...O} /><text textAnchor="middle" y={-34} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">{day}</text><text textAnchor="middle" y={76} fontFamily="Inter" fontWeight={900} fontSize={84} fill={K}>{date}</text></g>
  {/* floor */}
  <rect y={760} width={1920} height={320} fill="#7a5468" />
  {Array.from({length: 4}, (_, r) => Array.from({length: 17}, (_, i) => (i + r) % 2 ? null : <path key={`${r}-${i}`} d={`M ${960 + (i - 8.5) * (130 + r * 34)} ${760 + r * 80} L ${960 + (i - 7.5) * (130 + r * 34)} ${760 + r * 80} L ${960 + (i - 7.5) * (164 + r * 34)} ${840 + r * 80} L ${960 + (i - 8.5) * (164 + r * 34)} ${840 + r * 80} Z`} fill="#92697c" />))}
  <rect y={752} width={1920} height={16} fill="#33224a" />
  {/* sink counter */}
  <rect x={0} y={640} width={320} height={300} fill="#3f8c93" {...O} /><rect x={-10} y={610} width={350} height={36} rx={8} fill="#d9d4e8" {...O} />
  <rect x={26} y={680} width={126} height={220} rx={8} fill="#4ea3aa" {...T} /><rect x={170} y={680} width={126} height={220} rx={8} fill="#4ea3aa" {...T} /><circle cx={132} cy={790} r={10} fill="#d9b14a" {...T} /><circle cx={190} cy={790} r={10} fill="#d9b14a" {...T} />
  <Tube d="M 80 610 V 540 Q 82 505 130 508 V 536" w={18} c="#b9c3d6" /><path d="M 130 556 q -12 18 0 24 q 12 -6 0 -24 Z" fill="#9bd8ff" {...T} />
  {[0, 1, 2].map((i) => <ellipse key={i} cx={232} cy={600 - i * 18} rx={62 - i * 5} ry={11} fill="#fbf7ea" {...T} />)}<path d="M 214 556 q 20 -26 46 -4" fill="none" stroke="#7fae3f" strokeWidth={12} strokeLinecap="round" />
</g>);

const Fridge = () => (<g>
  <path d="M 1260 1010 L 1390 790 L 1690 790 L 1880 1070 L 1180 1070 Z" fill="#fff2a8" opacity={0.22} />
  <rect x={1330} y={96} width={400} height={800} rx={26} fill="#a9d7da" {...O} strokeWidth={9} />
  <rect x={1362} y={126} width={336} height={740} rx={10} fill="#fff6b0" {...O} />
  {[330, 520, 700].map((y) => <rect key={y} x={1362} y={y} width={336} height={16} fill="#cfe9ee" {...T} />)}
  <g {...T}><rect x={1388} y={226} width={60} height={104} rx={8} fill="#f4f6ff" /><path d="M 1388 232 L 1418 204 L 1448 232 Z" fill="#6fb6ff" /><rect x={1600} y={260} width={74} height={70} rx={14} fill="#c9354a" /><ellipse cx={1637} cy={260} rx={37} ry={10} fill="#d9b14a" />
    <path d="M 1590 520 C 1570 450 1640 440 1660 470 C 1700 470 1690 520 1660 520 Z" fill="#7fae3f" /><rect x={1390} y={630} width={110} height={70} rx={10} fill="#e79a54" /><rect x={1560} y={790} width={110} height={74} rx={12} fill="#b58cff" /></g>
  <path d="M 1730 96 L 1880 60 L 1880 930 L 1730 896 Z" fill="#8fc4c9" {...O} strokeWidth={9} />
  <rect x={1752} y={330} width={20} height={220} rx={10} fill="#f4f6ff" {...O} />
  <g transform="translate(1820,190) rotate(8)"><rect x={-44} y={-50} width={88} height={100} fill="#fff" {...T} /><text textAnchor="middle" y={-8} fontFamily="Caveat" fontSize={30} fill={K}>CALL</text><text textAnchor="middle" y={28} fontFamily="Caveat" fontSize={30} fill="#d8323f">MOM</text></g>
</g>);

export const Salesman = ({talk = 0}: any) => (<g transform="translate(1500,610)">
  <Tube d="M -46 180 L -54 330" w={38} c="#2d2440" /><Tube d="M 52 180 L 62 330" w={38} c="#2d2440" />
  <path d="M -96 312 h 70 q 14 34 -8 40 h -96 q -10 -30 34 -40 Z M 40 312 h 64 q 46 6 42 40 h -108 Z" fill="#171020" {...O} />
  <Coat c="#8a5a34" s="#6b4127" h="#a9774a" />
  <Tube d="M 96 -150 Q 176 -60 156 60" w={48} c="#8a5a34" shade="#6b4127" /><Hand x={156} y={82} r={90} s={0.9} c="#cbb8e6" />
  <g transform="translate(170,170)"><rect x={-84} y={-30} width={168} height={126} rx={16} fill="#3b2740" {...O} /><path d="M -34 -30 v -22 h 68 v 22" fill="none" stroke={K} strokeWidth={14} /><text textAnchor="middle" y={60} fontFamily="Inter" fontWeight={900} fontSize={68} fill="#7be08a">$</text></g>
  {/* head in shadow */}
  <g transform="translate(-4,-304)">
    <circle r={106} fill="#1b1030" {...O} strokeWidth={8} />
    {[-40, 30].map((x) => <path key={x} d={`M ${x - 28} -6 Q ${x} -30 ${x + 28} -12 Q ${x} 8 ${x - 28} -6 Z`} fill="#ffe36b" />)}
    <g transform={`translate(0,44) scale(1,${1 + talk * 0.75}) translate(0,-44)`}><path d="M -64 40 Q -4 66 56 32 Q 30 86 -14 84 Q -50 78 -64 40 Z" fill="#fff" {...T} />{[-36, -10, 16, 38].map((x) => <path key={x} d={`M ${x} 52 l 3 28`} stroke={K} strokeWidth={3} />)}</g>
    <g transform="translate(0,-74) rotate(-7)"><ellipse rx={168} ry={34} fill="#5d3522" {...O} strokeWidth={8} /><path d="M -96 -6 C -100 -166 -30 -150 0 -126 C 40 -160 104 -146 96 -6 Q 0 22 -96 -6 Z" fill="#74442c" {...O} strokeWidth={8} /><path d="M -97 -44 Q 0 -14 97 -46 L 96 -8 Q 0 22 -96 -8 Z" fill="#c9354a" {...T} /></g>
  </g>
  {/* arm with contract */}
  <Tube d="M -96 -150 Q -190 -60 -290 -96" w={48} c="#8a5a34" shade="#6b4127" />
  <g transform="translate(-384,-116) rotate(-9)"><rect x={-84} y={-116} width={168} height={232} rx={6} fill="#fffaf0" {...O} /><text textAnchor="middle" y={-78} fontFamily="Inter" fontWeight={900} fontSize={24} fill={K}>CONTRACT</text>{Array.from({length: 9}, (_, i) => <rect key={i} x={-62} y={-58 + i * 15} width={i % 3 === 2 ? 80 : 124} height={5} fill="#8a849a" />)}<text x={-62} y={98} fontFamily="Caveat" fontSize={32} fill="#d8323f">$50 for ALL</text></g>
  <Hand x={-300} y={-96} r={190} s={0.9} c="#cbb8e6" flip={-1} />
</g>);

export const Cereal = () => (<g>
  <path d="M -70 -104 L -20 -92 L -10 -112 L 14 -90 L 40 -108 L 70 -96 L 66 108 L -66 108 Z" fill="#ff9d3d" {...O} />
  <path d="M 40 -100 L 70 -96 L 66 108 L 40 108 Z" fill="#d9761f" />
  <text textAnchor="middle" y={-36} fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff" stroke={K} strokeWidth={6} paintOrder="stroke">VOID-O's</text>
  {[[-26, 20], [18, 34], [-6, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill="none" stroke="#ffe36b" strokeWidth={11} />)}</g>);
export const Void = ({chew = 1, look = 0}: any) => (<g transform="translate(300,830)">
  <ellipse cy={176} rx={180} ry={26} fill="#000" opacity={0.3} />
  <path d="M -160 20 C -176 -110 -70 -170 20 -156 C 130 -150 182 -60 164 40 C 160 90 186 130 150 164 C 120 188 104 150 76 170 C 40 196 0 168 -30 176 C -70 190 -96 164 -120 170 C -184 178 -150 100 -160 20 Z" fill="#171023" {...O} strokeWidth={8} />
  <path d="M -126 -54 C -100 -116 -46 -138 4 -136" fill="none" stroke="#6a54a8" strokeWidth={14} strokeLinecap="round" />
  <ellipse cx={-48} cy={-48} rx={42} ry={50} fill="#fff" {...T} /><ellipse cx={52} cy={-56} rx={30} ry={36} fill="#fff" {...T} /><circle cx={-32 + look} cy={-40} r={10} fill={K} /><circle cx={44 + look * 0.7} cy={-60} r={7} fill={K} />
  <g transform={`translate(0,20) scale(1,${chew}) translate(0,-20)`}>
  <path d="M -84 28 Q 10 6 100 22 C 90 122 -60 132 -84 28 Z" fill="#6b1233" {...O} />
  <path d="M -78 30 l 20 30 l 18 -34 l 22 32 l 20 -34 l 22 32 l 22 -34 l 18 30 l 22 -28 Q 10 6 -78 30 Z" fill="#fff" {...T} />
  <path d="M -30 96 C 0 70 46 74 60 94 C 36 116 -4 118 -30 96 Z" fill="#e8607a" /></g>
  <g transform="translate(152,6) rotate(38)"><Cereal /></g>
  <Tube d="M 120 90 Q 190 90 186 40" w={30} c="#171023" />
  {Array.from({length: 9}, (_, i) => <circle key={i} cx={-60 + rnd(i) * 220} cy={110 + rnd(i + 5) * 90} r={8} fill="none" stroke="#ffc94d" strokeWidth={6} />)}
</g>);

const NullAtTable = ({mood}: {mood: Mood}) => (<g transform="translate(820,640)">
  <rect x={-150} y={-90} width={300} height={310} rx={30} fill="#9a5b36" {...O} />
  <Coat c="#3d4560" s="#2c3148" h="#5b668a" />
  <g transform="translate(6,-318) rotate(-6)"><NullHead mood={mood} /></g>
</g>);
const Table = () => (<g>
  <rect x={610} y={846} width={44} height={210} fill="#7a4526" {...O} /><rect x={1036} y={846} width={44} height={210} fill="#7a4526" {...O} />
  <path d="M 560 776 H 1130 L 1170 838 H 520 Z" fill="#d99556" {...O} strokeWidth={8} /><rect x={520} y={836} width={650} height={40} rx={8} fill="#a8642f" {...O} strokeWidth={8} />
  <path d="M 620 792 h 190 M 900 818 h 150" stroke="#b97a40" strokeWidth={6} strokeLinecap="round" />
  <g transform="translate(590,770)"><path d="M -40 -60 H 40 L 34 26 Q 0 40 -34 26 Z" fill="#f4f6ff" {...O} /><path d="M 40 -44 q 36 4 -2 46" fill="none" stroke={K} strokeWidth={10} /><ellipse cy={-60} rx={40} ry={11} fill="#5a3320" {...T} /><text textAnchor="middle" y={-6} fontFamily="Inter" fontWeight={900} fontSize={20} fill="#d8323f">NOPE</text><path d="M -12 -82 q -16 -22 2 -40 M 16 -82 q -14 -20 4 -36" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} /></g>
  <g transform="translate(1060,792)"><path d="M -70 -14 L 56 -24 L 78 22 L -54 34 Z" fill="#e8c9a0" {...T} /><path d="M -20 0 L 30 -6 L 6 18 Z" fill="#ffc94d" {...T} /><circle cx={6} cy={2} r={6} fill="#c9354a" /></g>
  {/* NULL's arms, resting + signing */}
  <Tube d="M 726 520 Q 620 690 724 770" w={56} c="#3d4560" shade="#2c3148" /><Hand x={746} y={778} r={14} s={1} />
  <Tube d="M 914 520 Q 1010 660 946 754" w={56} c="#3d4560" shade="#2c3148" />
  <g transform="translate(916,796)"><rect x={-86} y={-22} width={120} height={46} fill="#fffaf0" {...T} transform="rotate(-5)" /></g>
  <line x1={950} y1={702} x2={890} y2={796} stroke={K} strokeWidth={22} strokeLinecap="round" /><line x1={950} y1={702} x2={890} y2={796} stroke="#d8323f" strokeWidth={11} strokeLinecap="round" />
  <Hand x={934} y={756} r={126} s={1} />
</g>);
const Bubble = () => (<g>
  <path d="M 404 964 H 1516 Q 1540 964 1540 988 V 1032 Q 1540 1056 1516 1056 H 404 Q 380 1056 380 1032 V 988 Q 380 964 404 964 Z" fill="rgba(16,8,30,0.9)" />
  <text x={960} y={1024} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#fff"><tspan fill="#ffd25e">NULL:  </tspan>Do you have it in twenties?</text></g>);
const Scene = () => (<g>
  <Room /><Fridge /><Salesman /><NullAtTable mood="greedy" /><Table /><Void />
  <g transform="translate(1530,52) rotate(-2)"><rect x={-290} y={-36} width={580} height={72} rx={12} fill="#7be08a" {...O} /><text textAnchor="middle" y={13} fontFamily="Inter" fontWeight={900} fontSize={36} fill={K}>WE BUY MONDAYS · CASH</text></g>
  <Bubble />
</g>);
const Faces = () => (<g>
  <rect width={1920} height={1080} fill="#4b3f6e" />
  {(['tired', 'greedy', 'shock', 'smug'] as Mood[]).map((m, i) => (<g key={m} transform={`translate(${260 + i * 466},460)`}><circle r={215} fill="#5d4f86" /><g transform="translate(0,300) scale(0.9)"><Coat c="#3d4560" s="#2c3148" h="#5b668a" /></g><g transform="scale(1.45)"><NullHead mood={m} /></g>
    <text textAnchor="middle" y={560} fontFamily="Inter" fontWeight={900} fontSize={52} fill="#fff">{['MONDAY?', 'FIFTY BUCKS!', 'I AM MAYOR?!', 'NAILED IT.'][i]}</text></g>))}
</g>);
export const ToonFrame: React.FC<{id: string}> = ({id}) => (<AbsoluteFill><Fonts /><svg width={1920} height={1080} viewBox="0 0 1920 1080">{id === 'faces' ? <Faces /> : <Scene />}</svg></AbsoluteFill>);
