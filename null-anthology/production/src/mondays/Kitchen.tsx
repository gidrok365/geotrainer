// "MONDAYS" — animated kitchen scene
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {Bare} from './bare';
import {Room, Salesman, Void, Coat, Tube, Hand} from './Toon';
import {StickHead, M, mixP, spring} from './Stick';
import D from './kitchen.json';

const K = '#1a1226';
const O = {stroke: K, strokeWidth: 6, strokeLinejoin: 'round' as const};
const T = {...O, strokeWidth: 3.5};
const cl = (v: number) => Math.max(0, Math.min(1, v));
const sm = (t: number, a: number, b: number) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const L = (a: number, b: number, k: number) => a + (b - a) * k;
const C = D.cues, door = D.door, mid = D.midnight, F = 30;
export const KITCHEN_FRAMES = Math.round(D.dur * F);

// NULL's mood over time: [start, mood]
const MOODS: [number, string][] = [[0, 'sleepy'], [C[1].a, 'sad'], [door + 0.15, 'shock'], [C[2].a + 0.6, 'neutral'], [C[4].a - 0.2, 'confused'], [C[5].a + 2.4, 'sleepy'], [C[6].a - 0.2, 'neutral'],
  [C[7].b, 'shock'], [C[8].a - 0.1, 'confused'], [C[9].b - 0.1, 'shock'], [C[10].a - 0.3, 'happy'], [mid + 1.4, 'shock'], [C[11].a - 0.2, 'happy'], [C[12].b + 0.1, 'angry']];
// camera: [start, centre x, centre y, zoom]; hard cuts with a slow push
const CAM: [number, number, number, number][] = [[0, 850, 620, 1.45], [door - 0.15, 960, 540, 1], [C[2].a, 1420, 440, 1.55], [C[4].a - 0.2, 830, 460, 1.75], [C[5].a - 0.15, 1400, 450, 1.45], [C[6].a - 0.15, 830, 440, 1.9],
  [C[7].a - 0.15, 1490, 350, 2.0], [C[8].a - 0.15, 830, 370, 2.1], [C[9].a - 0.45, 1500, 340, 2.3], [C[10].a - 0.35, 960, 570, 1.15], [mid - 0.45, 960, 360, 1.45], [mid + 1.35, 960, 540, 1], [C[11].a - 0.15, 830, 450, 1.6], [C[12].a - 0.15, 360, 760, 1.9], [C[12].b + 0.15, 830, 370, 2.1]];

const Fridge = ({o}: {o: number}) => { const P = (a: number[], b: number[]) => `${L(a[0], b[0], o)} ${L(a[1], b[1], o)}`;
  return (<g>
    <path d="M 1260 1010 L 1390 790 L 1690 790 L 1880 1070 L 1180 1070 Z" fill="#fff2a8" opacity={0.22 * o} />
    <rect x={1330} y={96} width={400} height={800} rx={26} fill="#a9d7da" {...O} strokeWidth={9} />
    <rect x={1362} y={126} width={336} height={740} rx={10} fill="#fff6b0" {...O} />
    {[330, 520, 700].map((y) => <rect key={y} x={1362} y={y} width={336} height={16} fill="#cfe9ee" {...T} />)}
    <g {...T}><rect x={1388} y={226} width={60} height={104} rx={8} fill="#f4f6ff" /><rect x={1600} y={260} width={74} height={70} rx={14} fill="#c9354a" /><rect x={1390} y={630} width={110} height={70} rx={10} fill="#e79a54" /><rect x={1560} y={790} width={110} height={74} rx={12} fill="#b58cff" /></g>
  </g>); };
const Door = ({o}: {o: number}) => { const P = (a: number[], b: number[]) => `${L(a[0], b[0], o)} ${L(a[1], b[1], o)}`;
  return (<g>
    <path d={`M ${P([1330, 96], [1730, 96])} L ${P([1730, 96], [1880, 60])} L ${P([1730, 896], [1880, 930])} L ${P([1330, 896], [1730, 896])} Z`} fill={o < 0.02 ? '#a9d7da' : '#8fc4c9'} {...O} strokeWidth={9} />
    <rect x={L(1360, 1752, o)} y={330} width={20} height={220} rx={10} fill="#f4f6ff" {...O} />
    <g transform={`translate(${L(1560, 1820, o)},190) rotate(${L(-4, 8, o)}) scale(${1 - 0.45 * Math.sin(o * Math.PI)},1)`}><rect x={-44} y={-50} width={88} height={100} fill="#fff" {...T} /><text textAnchor="middle" y={-8} fontFamily="Caveat" fontSize={30} fill={K}>CALL</text><text textAnchor="middle" y={28} fontFamily="Caveat" fontSize={30} fill="#d8323f">MOM</text></g>
  </g>); };

export const KitchenScene: React.FC = () => {
  const f = useCurrentFrame(), t = f / F;
  let p = M.sleepy, em = 'sleepy', ea = 'sleepy', ek = 1;
  MOODS.forEach(([s, m]) => { if (t >= s) { const k = spring(t - s); p = mixP(p, M[m], k); ea = em; em = m; ek = k; } });
  const talk = (who: 'NULL' | 'SALESMAN' | 'VOID') => (D.env as any)[who][f] || 0;
  const nt = talk('NULL'), st = talk('SALESMAN'), vt = talk('VOID');
  const up = spring(t - (door + 0.12));                       // NULL jolts upright when the fridge opens
  const open = sm(t, door, door + 0.45) * (1 - sm(t, mid + 1.05, mid + 1.4));
  const inK = t > door + 0.2 ? spring(t - door - 0.2) : 0;
  const gone = sm(t, mid + 0.75, mid + 1.15);                 // salesman leaves at midnight
  const sign = t > C[3].a ? spring(t - C[3].a) * (1 - gone) : 0;
  const morning = sm(t, mid + 1.4, mid + 2.6);
  const signing = t > C[10].a - 0.1 && t < mid - 0.2 ? 1 : 0;
  const hy = L(350, 0, up) - nt * 10, hr = L(24, -6, up) + Math.sin(t * 1.7) * 1.5 + nt * 3;
  const shrug = sm(t, C[8].a - 0.2, C[8].a + 0.1) * (1 - sm(t, C[8].b + 0.3, C[8].b + 0.6));
  const cheer = sm(t, C[11].a, C[11].a + 0.25) * (1 - sm(t, C[12].a - 0.1, C[12].a + 0.2));
  const lift = Math.max(shrug, cheer);
  const lh = {x: L(746, 600, lift), y: L(778, 470 - cheer * 130, lift), r: L(14, 200, lift)};
  const rh = {x: L(934, 1055, lift) + signing * Math.sin(t * 34) * 16, y: L(756, 470 - cheer * 130, lift) + signing * Math.cos(t * 27) * 5, r: L(126, -20, lift)};
  const jolt = t > door ? Math.exp(-(t - door) * 8) * Math.sin((t - door) * 50) * 10 : 0;
  let cam = CAM[0]; CAM.forEach((c) => { if (t >= c[0]) cam = c; });
  const z = cam[3] * (1 + (t - cam[0]) * 0.012);
  const cx = Math.max(960 / z, Math.min(1920 - 960 / z, cam[1])), cy = Math.max(540 / z, Math.min(1080 - 540 / z, cam[2]));
  const bare = React.useContext(Bare);
  const cur = bare ? undefined : C.find((c) => t >= c.a - 0.05 && t <= c.b + 0.3);
  const col: any = {NULL: '#ffd25e', SALESMAN: '#7be08a', VOID: '#c6a6ff'};
  const card = t > mid + 1.45 && t < C[11].a - 0.1 ? spring(t - mid - 1.45) : 0;
  return (<AbsoluteFill style={{background: K}}><Fonts />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${960 + jolt},540) scale(${z}) translate(${-cx},${-cy})`}>
        <Room day={t < mid + 0.45 ? 'SUNDAY' : 'TUESDAY'} date={t < mid + 0.45 ? '31' : '2'} min={t < mid ? L(-14, 0, cl(t / mid)) : 0} morning={morning} />
        <Fridge o={open} />
        {inK > 0 && gone < 1 && <g opacity={1 - gone} transform={`translate(${1500 + (1 - inK) * 40 + gone * 30},${610 + Math.sin(t * 2.2) * 5 - st * 8}) scale(${L(0.55, 1, inK) * (1 - gone * 0.7)},${L(0.55, 1, inK) * (1 + gone * 0.3)}) rotate(${st * 2.5}) translate(-1500,-610)`}><Salesman talk={st} /></g>}
        <Door o={open} />
        {/* NULL: chair, body, then table, head and arms on top */}
        <g transform="translate(820,640)"><rect x={-150} y={-90} width={300} height={310} rx={30} fill="#9a5b36" {...O} /><g transform={`translate(0,${L(70, 0, up)}) scale(1,${L(0.86, 1, up) + nt * 0.015})`}><Coat c="#3d4560" s="#2c3148" h="#5b668a" /></g></g>
        <rect x={610} y={846} width={44} height={210} fill="#7a4526" {...O} /><rect x={1036} y={846} width={44} height={210} fill="#7a4526" {...O} />
        <path d="M 560 776 H 1130 L 1170 838 H 520 Z" fill="#d99556" {...O} strokeWidth={8} /><rect x={520} y={836} width={650} height={40} rx={8} fill="#a8642f" {...O} strokeWidth={8} />
        <g transform="translate(590,770)"><path d="M -40 -60 H 40 L 34 26 Q 0 40 -34 26 Z" fill="#f4f6ff" {...O} /><path d="M 40 -44 q 36 4 -2 46" fill="none" stroke={K} strokeWidth={10} /><ellipse cy={-60} rx={40} ry={11} fill="#5a3320" {...T} /><text textAnchor="middle" y={-6} fontFamily="Inter" fontWeight={900} fontSize={20} fill="#d8323f">NOPE</text></g>
        {t > C[5].a && t < mid + 0.8 && <g transform={`translate(${L(1210, 920, spring(t - C[5].a))},${L(520, 800, spring(t - C[5].a))}) rotate(${L(30, -5, spring(t - C[5].a))})`}>{[2, 1, 0].map((i) => <rect key={i} x={-80 + i * 7} y={-26 - i * 6} width={150} height={52} fill="#fffaf0" {...T} />)}<text textAnchor="middle" y={8} fontFamily="Inter" fontWeight={900} fontSize={20} fill={K}>SMALL PRINT</text></g>}
        {t > mid + 0.9 && <g transform={`translate(1040,800) scale(${spring(t - mid - 0.9)})`}><rect x={-60} y={-22} width={120} height={50} rx={6} fill="#7be08a" {...T} transform="rotate(-8)" /><rect x={-50} y={-16} width={120} height={50} rx={6} fill="#63c874" {...T} /><text x={10} y={20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill={K}>$50</text></g>}
        <Tube d={`M 726 520 Q ${L(620, 610, lift)} ${L(690, 600, lift)} ${lh.x - 22} ${lh.y - 8 + lift * 20}`} w={56} c="#3d4560" shade="#2c3148" /><Hand x={lh.x} y={lh.y} r={lh.r} />
        <Tube d={`M 914 520 Q ${L(1010, 1040, lift)} ${L(660, 600, lift)} ${rh.x + L(12, -12, lift)} ${rh.y - 2 + lift * 22}`} w={56} c="#3d4560" shade="#2c3148" />
        {signing ? <g><line x1={rh.x + 16} y1={rh.y - 54} x2={rh.x - 44} y2={rh.y + 40} stroke={K} strokeWidth={22} strokeLinecap="round" /><line x1={rh.x + 16} y1={rh.y - 54} x2={rh.x - 44} y2={rh.y + 40} stroke="#d8323f" strokeWidth={11} strokeLinecap="round" /></g> : null}
        <Hand x={rh.x} y={rh.y} r={rh.r} />
        <g transform={`translate(826,${322 + hy}) rotate(${hr}) scale(${1 + nt * 0.02},${1 - nt * 0.015})`}><StickHead p={p} m={em} a={ea} k={ek} talk={nt} frame={f} blink={(f % 97) < 4 && f > 30 ? 1 : 0} /></g>
        <g transform={`translate(0,${-vt * 26})`}><Void chew={vt > 0.02 ? 0.45 + vt * 0.7 : 0.55 + 0.35 * Math.abs(Math.sin(t * 5.5)) * (t < door || t > C[10].b ? 1 : 0.25)} look={t > door && t < mid ? 9 : t > C[11].a ? 6 : -3} /></g>
        {sign > 0 && <g transform={`translate(1530,52) rotate(-2) scale(${sign})`}><rect x={-290} y={-36} width={580} height={72} rx={12} fill="#7be08a" {...O} /><text textAnchor="middle" y={13} fontFamily="Inter" fontWeight={900} fontSize={36} fill={K}>WE BUY MONDAYS · CASH</text></g>}
        {gone > 0 && gone < 1 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={1500 + Math.cos(i * 1.05) * 190 * gone} cy={520 + Math.sin(i * 1.05) * 230 * gone} r={90 * (1 - gone)} fill="#e9e4ff" {...T} />)}
      </g>
      {card > 0 && <g transform={`translate(960,930) scale(${card})`}><rect x={-330} y={-56} width={660} height={112} rx={20} fill="#ffd25e" {...O} strokeWidth={8} /><text textAnchor="middle" y={22} fontFamily="Inter" fontWeight={900} fontSize={60} fill={K}>TUESDAY. ALREADY.</text></g>}
      {cur && <g><rect x={260} y={944} width={1400} height={100} rx={24} fill="rgba(16,8,30,0.9)" /><text x={960} y={1009} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={cur.text.length > 45 ? 36 : 44} fill="#fff"><tspan fill={col[cur.spk]}>{cur.spk}:  </tspan>{cur.text}</text></g>}
    </svg>
  </AbsoluteFill>);
};
