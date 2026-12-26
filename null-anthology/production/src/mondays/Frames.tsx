// "MONDAYS" concept frames (16:9)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Null, NULL_BASE} from '../characters/Null';
import {Eva, EVA_BASE} from '../characters/Eva';
import {Void, VOID_BASE, VOID_FORMS} from '../characters/Void';
import {Fonts} from '../Fonts';
import {rnd} from '../lib/math';

const O = {stroke: '#14101f', strokeWidth: 7, strokeLinejoin: 'round' as const};
const N = ({x, y, s, p = {}, tint = [1, 1, 1], talk = 0, flip = 1}: any) => <g transform={`translate(${x},${y}) scale(${s * flip},${s})`}><Null p={{...NULL_BASE, ...p}} frame={20} tint={tint} talk={talk} /></g>;
const Ev = ({x, y, s, p = {}, flip = 1}: any) => <g transform={`translate(${x},${y}) scale(${s * flip},${s})`}><Eva p={{...EVA_BASE, ...p}} frame={20} heldR="" /></g>;
const Vd = ({x, y, s, p = {}}: any) => <g transform={`translate(${x},${y}) scale(${s})`}><Void p={{...VOID_BASE, ...VOID_FORMS.blob, ...p}} frame={20} seed={3} /></g>;
const Sub = ({who, text, c = '#ffd25e'}: any) => (<g>
  <rect x={160} y={926} width={1600} height={110} rx={22} fill="rgba(12,8,24,0.86)" />
  <text x={960} y={996} textAnchor="middle" fontFamily="Inter" fontSize={46} fontWeight={700} fill="#fff"><tspan fill={c}>{who}:  </tspan>{text}</text></g>);
const Tag = ({x, y, w, h, text, fill = '#fff', c = '#14101f', s = 44, rot = 0}: any) => (<g transform={`translate(${x},${y}) rotate(${rot})`}>
  <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={fill} {...O} />
  <text textAnchor="middle" y={s * 0.36} fontFamily="Inter" fontWeight={900} fontSize={s} fill={c}>{text}</text></g>);
const Goose = ({x, y, s = 1}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M -20 0 L -28 48 L -46 56 M 22 0 L 28 48 L 48 56" fill="none" stroke="#f39a2b" strokeWidth={11} strokeLinecap="round" />
  <ellipse cx={0} cy={-30} rx={84} ry={52} fill="#f7f5ee" {...O} />
  <path d="M 40 -50 C 70 -80 40 -130 66 -160 C 92 -182 122 -160 108 -136 C 92 -114 96 -70 68 -34 Z" fill="#f7f5ee" {...O} />
  <path d="M 112 -156 L 160 -140 L 112 -128 Z" fill="#f39a2b" {...O} />
  <circle cx={92} cy={-154} r={7} fill="#14101f" />
  <path d="M 62 -92 L 90 -90 L 84 -74 L 96 -26 L 76 -8 L 62 -30 L 72 -74 Z" fill="#d8323f" {...O} strokeWidth={5} /></g>);

const F1 = () => (<g>
  <rect width={1920} height={1080} fill="#6fc3f2" />
  <circle cx={1640} cy={170} r={90} fill="#ffe36b" />
  <path d="M 330 330 L 960 80 L 1590 330 Z" fill="#e9dcc0" {...O} />
  <rect x={360} y={330} width={1200} height={420} fill="#f4e9d0" {...O} />
  {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={430 + i * 202} y={370} width={76} height={380} fill="#d9c9a6" {...O} />)}
  <Tag x={960} y={255} w={460} h={84} text="CITY HALL" fill="#f4e9d0" s={50} />
  {[0, 1, 2].map((i) => <rect key={i} x={260 - i * 70} y={750 + i * 60} width={1400 + i * 140} height={62} fill={['#c9b994', '#b5a47f', '#a3926d'][i]} {...O} />)}
  <rect y={930} width={1920} height={150} fill="#8a7a5c" />
  <N x={600} y={800} s={1.55} p={{lean: -6, head: -10, ikL: 1, tLx: -130, tLy: -330, ikR: 1, tRx: 130, tRy: -340}} talk={1} />
  <g transform="translate(-220,0)"><path d="M 770 352 L 815 340 L 900 570 L 850 590 Z" fill="#e8384a" {...O} />
  <text transform="translate(842,478) rotate(68)" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#fff">MAYOR</text></g>
  <g transform="translate(622,806)"><rect x={-46} y={-12} width={84} height={26} rx={10} fill="#ff6ab0" {...O} strokeWidth={5} /><circle cx={-28} cy={24} r={13} fill="#14101f" /><circle cx={20} cy={24} r={13} fill="#14101f" /></g>
  <Goose x={1120} y={790} s={1.25} />
  <Ev x={1420} y={810} s={1.4} flip={-1} />
  <Tag x={270} y={560} w={380} h={96} text="MAYOR!!!" fill="#ffd25e" s={58} rot={-9} />
  <line x1={270} y1={606} x2={290} y2={900} stroke="#5b4330" strokeWidth={14} />
  <Tag x={1690} y={600} w={380} h={96} text="MARRY IT!" fill="#ff8ac0" s={54} rot={8} />
  <line x1={1690} y1={646} x2={1670} y2={900} stroke="#5b4330" strokeWidth={14} />
  {Array.from({length: 17}, (_, i) => <g key={i} transform={`translate(${i * 125},${930 + rnd(i) * 30})`}><circle r={52} fill={['#4b3b63', '#3d5a6c', '#6c3d4a'][i % 3]} {...O} /><rect x={-70} y={45} width={140} height={100} rx={40} fill={['#3a2d4e', '#2f4757', '#552f3a'][i % 3]} /></g>)}
  <g opacity={0.95}>{Array.from({length: 70}, (_, i) => <rect key={i} x={rnd(i + 1) * 1920} y={rnd(i + 7) * 700} width={18} height={9} fill={['#ff5a5a', '#ffd25e', '#7be08a', '#b58cff'][i % 4]} transform={`rotate(${rnd(i + 3) * 180} ${rnd(i + 1) * 1920} ${rnd(i + 7) * 700})`} />)}</g>
  <Tag x={1220} y={880} w={600} h={54} text="THE GOOSE'S LAWYER IS ALSO A GOOSE" s={27} fill="#fff" />
</g>);

const F2 = () => (<g>
  <rect width={1920} height={1080} fill="#2b2650" />
  <rect x={110} y={110} width={400} height={330} fill="#101a3a" {...O} /><circle cx={410} cy={200} r={46} fill="#f6f1d0" />
  <g transform="translate(720,210)"><circle r={88} fill="#f4f0e4" {...O} /><line x2={0} y2={-64} stroke="#14101f" strokeWidth={8} /><line x2={-8} y2={-50} stroke="#d8323f" strokeWidth={11} /></g>
  <rect y={830} width={1920} height={250} fill="#4a3a55" />
  <path d="M 1300 180 L 1640 180 L 1640 860 L 1300 860 Z" fill="#fff6b8" {...O} />
  <ellipse cx={1420} cy={560} rx={520} ry={430} fill="#fff6b8" opacity={0.16} />
  <path d="M 1640 180 L 1800 130 L 1800 900 L 1640 860 Z" fill="#cfe0ea" {...O} />
  <N x={1350} y={870} s={1.55} tint={[1.55, 1.05, 0.65]} p={{lean: -7, ikL: 1, tLx: -170, tLy: -250}} flip={1} />
  <g transform="translate(1304,316)"><circle r={68} fill="#1a1020" {...O} /><ellipse cx={-24} cy={-4} rx={9} ry={5} fill="#ffd25e" /><ellipse cx={12} cy={-7} rx={9} ry={5} fill="#ffd25e" /></g>
  <g transform="translate(1310,260) rotate(-6)"><ellipse rx={108} ry={24} fill="#5a3b2a" {...O} /><path d="M -64 -4 C -62 -110 62 -110 64 -4 Z" fill="#5a3b2a" {...O} /><rect x={-64} y={-30} width={128} height={20} fill="#d8323f" /></g>
  <g transform="translate(1085,525) rotate(-12)"><rect x={-70} y={-85} width={140} height={170} fill="#fffdf2" {...O} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-52} y={-60 + i * 20} width={104} height={7} fill="#8a849a" />)}<text y={74} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#d8323f">$50</text></g>
  <N x={720} y={890} s={1.5} p={{lean: 15, head: 14, ikR: 1, tRx: 170, tRy: -250}} />
  <rect x={470} y={720} width={620} height={44} rx={10} fill="#b98052" {...O} /><rect x={510} y={764} width={40} height={200} fill="#8c5c3a" {...O} /><rect x={1010} y={764} width={40} height={200} fill="#8c5c3a" {...O} />
  <g transform="translate(640,686)"><rect x={-42} y={-36} width={84} height={68} rx={10} fill="#e8e4f4" {...O} /><text y={10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={17} fill="#14101f">UGH</text></g>
  <Vd x={285} y={835} s={1.7} p={{mouth: 1}} />
  <g transform="translate(385,720) rotate(34)"><rect x={-52} y={-78} width={104} height={156} fill="#ff9d3d" {...O} /><text textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={25} fill="#14101f">CEREAL</text></g>
  <Tag x={1470} y={118} w={520} h={70} text="WE BUY MONDAYS · CASH" fill="#7be08a" s={34} rot={-3} />
</g>);

const F3 = () => (<g>
  <rect width={1920} height={1080} fill="#ffc48a" />
  <circle cx={960} cy={600} r={330} fill="#ffe8b0" />
  {Array.from({length: 11}, (_, i) => <rect key={i} x={i * 190 - 30} y={380 + rnd(i + 4) * 200} width={160} height={600} fill="#c4729a" opacity={0.75} />)}
  <rect y={800} width={1920} height={280} fill="#5d4b72" />
  <rect x={880} y={690} width={640} height={36} rx={12} fill="#9a5b36" {...O} /><rect x={880} y={590} width={640} height={34} rx={12} fill="#9a5b36" {...O} />
  {[920, 1460].map((x) => <rect key={x} x={x} y={590} width={24} height={240} fill="#33283f" {...O} strokeWidth={4} />)}
  <N x={1200} y={835} s={1.55} p={{sit: 0, head: 10, lean: -5, ikL: 1, tLx: -105, tLy: -225, ikR: 1, tRx: 105, tRy: -225}} />
  <g transform="translate(1200,490)">{Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-108 + i * 24} -62 L ${-84 + i * 24} -62 L ${-96 + i * 24} 62 L ${-120 + i * 24} 62 Z`} fill={i % 2 ? '#d8323f' : '#a51f2d'} {...O} strokeWidth={4} />)}
    <rect x={-176} y={-78} width={66} height={156} rx={12} fill="#2b1d1d" {...O} /><rect x={110} y={-78} width={66} height={156} rx={12} fill="#2b1d1d" {...O} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={143} cy={-52 + i * 26} r={9} fill="#fff" />)}</g>
  {['♪', '♫', '♯', '♪', '♭'].map((c, i) => <text key={i} x={1430 + i * 80} y={420 - i * 55 + (i % 2) * 60} fontSize={90 + i * 8} fill="#14101f" transform={`rotate(${(i % 2 ? 1 : -1) * 18} ${1430 + i * 80} ${420 - i * 55})`}>{c}</text>)}
  <rect x={1620} y={480} width={240} height={300} fill="#bfe6f5" {...O} />
  <path d="M 1740 620 L 1660 500 M 1740 620 L 1850 540 M 1740 620 L 1700 765 M 1740 620 L 1845 735 M 1740 620 L 1630 640" stroke="#14101f" strokeWidth={6} fill="none" />
  <N x={420} y={870} s={1.6} p={{lean: 12, ikR: 1, tRx: 210, tRy: -330, head: 6}} talk={1} />
  <Vd x={175} y={840} s={1.0} p={{mouth: 1}} />
  <Tag x={420} y={130} w={460} h={110} text="MONDAY" fill="#fff" s={74} rot={-4} />
  <Tag x={1060} y={890} w={420} h={52} text="NOW: ONE (1) CHORUS" s={27} />
</g>);

const F: any = {f1: [F1, 'GOOSE\'S LAWYER', 'My client is the other city.'], f2: [F2, 'NULL', 'Do you have it in twenties?'], f3: [F3, 'NULL', 'Get out of my body!']};
export const MondayFrame: React.FC<{id: string}> = ({id}) => { const [S, who, text] = F[id]; return (<AbsoluteFill><Fonts /><svg width={1920} height={1080} viewBox="0 0 1920 1080"><S /><Sub who={who} text={text} /></svg></AbsoluteFill>); };
