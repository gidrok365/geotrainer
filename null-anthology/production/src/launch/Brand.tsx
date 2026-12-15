import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode} from '../Episode';
import {Null, NULL_BASE} from '../characters/Null';
import {Eva, EVA_BASE} from '../characters/Eva';
import {Fonts} from '../Fonts';
import {clamp, lerp, T, poseAt, FPS, rnd} from '../lib/math';
import {S} from './plan';
import {wrap} from './Clip';
// -------- cover-crop of an episode frame into any size --------
export const Framed: React.FC<{gf: number; w: number; h: number; fx?: number; fy?: number; zoom?: number}> = ({gf, w, h, fx = 960, fy = 540, zoom = 1}) => {
  const k = Math.max(w / 1920, h / 1080) * zoom; const left = clamp(w / 2 - fx * k, w - 1920 * k, 0); const top = clamp(h / 2 - fy * k, h - 1080 * k, 0);
  return (<div style={{position: 'absolute', left, top, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0'}}><Episode gf={gf} bars={false} sys={false} fade={false} grain={0.035} /></div>);
};
const Logo = ({x, y, s = 1, c = '#ECEFF4'}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}><circle r={70} fill="none" stroke={c} strokeWidth={10} /><line x1={0} y1={-86} x2={0} y2={86} stroke={c} strokeWidth={10} strokeLinecap="round" transform="rotate(30)" /></g>);
const TITLE = 'THE MUSEUM OF UNLIVED LIVES';
// -------- thumbnails 1280x720 --------
const THUMBS = [
  {gf: () => Math.round((S('02-010') + 4.2) * FPS), fx: 640, fy: 600, z: 1.35, l1: 'THE MUSEUM OF', l2: 'UNLIVED LIVES', sub: 'NULL · EPISODE 1', c: '#ECEFF4'},
  {gf: () => Math.round((S('03-021') + 5.2) * FPS), fx: 1050, fy: 560, z: 1.4, l1: 'ONE FUNERAL.', l2: '1.3 SECONDS LATE.', sub: 'THE MUSEUM OF UNLIVED LIVES', c: '#CFE3F2'},
  {gf: () => Math.round((S('06-051') + 3.5) * FPS), fx: 1100, fy: 560, z: 1.35, l1: '“YOU BROUGHT', l2: 'ME HERE.”', sub: 'NULL · EPISODE 1', c: '#EBCB8B'},
];
export const Thumb: React.FC<{n: number}> = ({n}) => { const t = THUMBS[n]; return (<AbsoluteFill style={{background: '#000'}}><Fonts /><Framed gf={t.gf()} w={1280} h={720} fx={t.fx} fy={t.fy} zoom={(t as any).z} />
  <svg width={1280} height={720} style={{position: 'absolute'}}><defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="rgba(0,0,0,0.78)" /><stop offset="0.65" stopColor="rgba(0,0,0,0)" /></linearGradient></defs>
    <rect width={1280} height={720} fill="url(#tg)" /><g transform="translate(70,0)"><text y={300} fontFamily="Inter" fontWeight={700} fontSize={76} letterSpacing={2} fill={t.c} stroke="rgba(0,0,0,0.6)" strokeWidth={10} paintOrder="stroke">{t.l1}</text><text y={395} fontFamily="Inter" fontWeight={700} fontSize={76} letterSpacing={2} fill={t.c} stroke="rgba(0,0,0,0.6)" strokeWidth={10} paintOrder="stroke">{t.l2}</text>
    <text y={470} fontFamily="Inter" fontWeight={700} fontSize={26} letterSpacing={10} fill="#88C0D0">{t.sub}</text></g><Logo x={1170} y={90} s={0.55} /></svg></AbsoluteFill>); };
// -------- posters 1600x2400 --------
const POSTERS = [
  {gf: () => Math.round((S('02-010') + 4.5) * FPS), fx: 1000, tag: 'TOUCH NOTHING YOU ARE NOT PREPARED TO LIVE.'},
  {gf: () => Math.round((S('02-014') + 4.0) * FPS), fx: 820, tag: 'RULE ONE.'},
  {gf: () => Math.round((S('06-046') + 6.0) * FPS), fx: 960, tag: 'I’M NOT VISITING. I’M STOCKING IT.'},
];
export const Poster: React.FC<{n: number}> = ({n}) => { const p = POSTERS[n]; return (<AbsoluteFill style={{background: '#000'}}><Fonts /><Framed gf={p.gf()} w={1600} h={2400} fx={p.fx} zoom={1.0} />
  <svg width={1600} height={2400} style={{position: 'absolute'}}><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(0,0,0,0.7)" /><stop offset="0.28" stopColor="rgba(0,0,0,0)" /><stop offset="0.66" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor="rgba(0,0,0,0.92)" /></linearGradient></defs>
    <rect width={1600} height={2400} fill="url(#pg)" />
    <text textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={44} letterSpacing={14} fill="#88C0D0">{wrap(p.tag, 26).map((l, i) => <tspan key={i} x={800} y={200 + i * 66}>{l}</tspan>)}</text>
    <Logo x={800} y={1840} s={1.2} /><text x={830} y={2040} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={150} letterSpacing={60} fill="#ECEFF4">NULL</text>
    <text x={800} y={2150} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={50} letterSpacing={16} fill="#ECEFF4">{TITLE}</text>
    <text x={800} y={2240} textAnchor="middle" fontFamily="Inter" fontWeight={400} fontSize={30} letterSpacing={14} fill="#8892a6">AN ORIGINAL ANIMATED ANTHOLOGY · EPISODE 1</text></svg></AbsoluteFill>); };
// -------- quotes 1080x1350 --------
const QUOTES = [
  {q: 'It’s cowardice with good posture.', who: 'EVA', gf: () => Math.round((S('03-031') + 6.0) * FPS), fx: 1200, col: '#EBCB8B', font: 'Inter'},
  {q: 'I’m not visiting. I’m stocking it.', who: 'NULL', gf: () => Math.round((S('06-049') + 11.5) * FPS), fx: 900, col: '#ECEFF4', font: 'Inter'},
  {q: 'I’m the part of you that wanted ten more seconds with that thought.', who: 'VOID', gf: () => Math.round((S('06-051') + 7.0) * FPS), fx: 1200, col: '#B48EAD', font: 'Inter'},
  {q: 'That’s not a life. That’s a phone call.\nMost lives are.', who: 'NULL & EVA', gf: () => Math.round((S('04-036') + 3.0) * FPS), fx: 960, col: '#88C0D0', font: 'Inter'},
  {q: 'We are not the choices we make. We are the ones we come back to.', who: 'THE NOTE', gf: () => Math.round((S('07-060') + 7.4) * FPS), fx: 960, col: '#2a1d10', font: 'Caveat'},
];
export const Quote: React.FC<{n: number}> = ({n}) => { const q = QUOTES[n]; const note = q.font === 'Caveat'; const lines = q.q.split('\n').flatMap((x) => wrap(x, note ? 22 : 24));
  return (<AbsoluteFill style={{background: '#000'}}><Fonts /><div style={{position: 'absolute', inset: 0, filter: note ? 'none' : 'blur(3px) brightness(0.55)'}}><Framed gf={q.gf()} w={1080} h={1350} fx={q.fx} zoom={note ? 1.0 : 1.1} /></div>
  <svg width={1080} height={1350} style={{position: 'absolute'}}>{!note && <rect width={1080} height={1350} fill="rgba(4,6,12,0.45)" />}{note && <rect width={1080} height={1350} fill="rgba(246,223,138,0.0)" />}
    <text x={90} y={300} fontFamily="Inter" fontWeight={700} fontSize={200} fill={q.col} opacity={0.5}>“</text>
    <text fontFamily={q.font} fontWeight={q.font === 'Caveat' ? 600 : 700} fontSize={note ? 98 : 74} fill={q.col} stroke={note ? 'none' : 'rgba(0,0,0,0.5)'} strokeWidth={8} paintOrder="stroke">{lines.map((l, i) => <tspan key={i} x={90} y={470 + i * (note ? 104 : 94)}>{l}</tspan>)}</text>
    <line x1={90} y1={1130} x2={250} y2={1130} stroke={q.col} strokeWidth={4} /><text x={90} y={1190} fontFamily="Inter" fontWeight={700} fontSize={32} letterSpacing={12} fill={q.col}>— {q.who}</text>
    <Logo x={940} y={1230} s={0.42} c={note ? '#2a1d10' : '#ECEFF4'} /><text x={90} y={1290} fontFamily="Inter" fontWeight={400} fontSize={22} letterSpacing={9} fill="#8892a6">NULL · THE MUSEUM OF UNLIVED LIVES</text></svg></AbsoluteFill>); };
// -------- avatars 1080x1080 and banners --------
export const Avatar: React.FC<{who: string}> = ({who}) => (<AbsoluteFill style={{background: '#05070b'}}><Fonts /><svg width={1080} height={1080}><defs><radialGradient id="av" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor={who === 'eva' ? '#6b4a1f' : '#233a5c'} /><stop offset="1" stopColor="#05070b" /></radialGradient></defs><rect width={1080} height={1080} fill="url(#av)" />
  {who === 'series' && <g><circle cx={540} cy={540} r={250} fill="rgba(160,200,235,0.1)" style={{filter: 'blur(40px)'}} /><Logo x={540} y={540} s={3.0} /></g>}
  {who === 'null' && <g transform="translate(540,590) scale(1.9)"><Null p={{...NULL_BASE, slash: 30}} frame={10} /></g>}
  {who === 'eva' && <g transform="translate(540,1000) scale(2.4)"><Eva p={{...EVA_BASE, mouth: 0}} frame={10} /></g>}</svg></AbsoluteFill>);
export const Banner: React.FC<{kind: string}> = ({kind}) => { const yt = kind === 'yt'; const w = yt ? 2560 : 1640, h = yt ? 1440 : 624;
  return (<AbsoluteFill style={{background: '#000'}}><Fonts /><Framed gf={Math.round((S('03-017') + 3) * FPS)} w={w} h={h} fx={1000} fy={yt ? 560 : 520} zoom={yt ? 1.0 : 1.25} />
    <svg width={w} height={h} style={{position: 'absolute'}}><defs><linearGradient id="bn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="rgba(0,0,0,0.85)" /><stop offset="0.55" stopColor="rgba(0,0,0,0.25)" /><stop offset="1" stopColor="rgba(0,0,0,0.55)" /></linearGradient></defs>
      <rect width={w} height={h} fill="url(#bn)" /><g transform={`translate(${w / 2},${h / 2})`}><Logo x={-(yt ? 620 : 430)} y={0} s={yt ? 1.1 : 0.8} />
        <text x={-(yt ? 500 : 340)} y={yt ? -10 : -6} fontFamily="Inter" fontWeight={700} fontSize={yt ? 150 : 110} letterSpacing={yt ? 50 : 36} fill="#ECEFF4">NULL</text>
        <text x={-(yt ? 500 : 340)} y={yt ? 70 : 52} fontFamily="Inter" fontWeight={700} fontSize={yt ? 38 : 28} letterSpacing={yt ? 14 : 10} fill="#88C0D0">AN ORIGINAL ANIMATED ANTHOLOGY</text>
        <text x={-(yt ? 500 : 340)} y={yt ? 128 : 94} fontFamily="Inter" fontWeight={400} fontSize={yt ? 28 : 21} letterSpacing={yt ? 10 : 8} fill="#8892a6">EPISODE 1 · THE MUSEUM OF UNLIVED LIVES</text></g></svg></AbsoluteFill>); };
// -------- character introductions (20 s, 16:9 cinematic) --------
const Stage: React.FC<{f: number; warm?: boolean; children: React.ReactNode}> = ({f, warm, children}) => { const ts = f / FPS; const on = clamp(ts / 2.2);
  return (<svg width={1920} height={1080}><defs><radialGradient id="stg" cx="0.5" cy="0.35" r="0.9"><stop offset="0" stopColor={warm ? '#3a2a1a' : '#16233a'} /><stop offset="1" stopColor="#04060a" /></radialGradient><radialGradient id="pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={warm ? 'rgba(255,205,140,0.55)' : 'rgba(160,205,255,0.5)'} /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient><filter id="bl30"><feGaussianBlur stdDeviation="20" /></filter></defs>
    <rect width={1920} height={1080} fill="url(#stg)" />
    <g opacity={on} style={{mixBlendMode: 'screen'}}><polygon points="840,0 1080,0 1480,1000 440,1000" fill={warm ? 'rgba(255,215,160,0.12)' : 'rgba(170,210,255,0.12)'} filter="url(#bl30)" /><ellipse cx={960} cy={940} rx={560} ry={110} fill="url(#pool)" /></g>
    <rect y={940} width={1920} height={140} fill="rgba(0,0,0,0.35)" />
    {Array.from({length: 60}, (_, i) => <circle key={i} cx={(rnd(i) * 1920 + ts * (6 + rnd(i + 2) * 10)) % 1920} cy={((rnd(i + 5) * 1100 - ts * (4 + rnd(i + 3) * 8)) % 1100 + 1100) % 1100} r={1 + rnd(i + 7) * 2.6} fill="rgba(220,235,255,0.35)" opacity={on} />)}
    <g opacity={on}>{children}</g></svg>); };
const Label = ({x, y, t, c = '#ECEFF4', size = 30, o = 1, ls = 10, anchor = 'start'}: any) => <text x={x} y={y} textAnchor={anchor} fontFamily="Inter" fontWeight={700} fontSize={size} letterSpacing={ls} fill={c} opacity={o}>{t}</text>;
export const CharIntro: React.FC<{who: 'null' | 'eva'}> = ({who}) => { const f = useCurrentFrame(); const ts = f / FPS; const lb = 2.2; const fadeOut = clamp((20 - ts) / 0.8);
  const bars = (1080 - 1920 / lb) / 2;
  if (who === 'null') {
    const beats: [number, string, any][] = [[3.4, 'NEUTRAL', {slash: 30, head: 0, lean: 0}], [6.0, 'CURIOUS', {slash: 18, head: 6, lean: 2, lookX: 4}], [8.4, 'AMUSED', {slash: 46, head: -4, lean: -1}], [10.8, 'WOUNDED', {slash: 8, head: -6, lean: 4, lookY: 4}], [13.2, 'RESOLVED', {slash: 36, head: 0, lean: 0, aL1: 10}]];
    const cur = [...beats].reverse().find((b) => ts >= b[0]);
    const base: any = {...NULL_BASE, breath: 0.2, back: ts < 2.9 ? 1 : 0}; const seq: any = beats.map(([t, , p]) => [t, p, 'soft']);
    let p: any = poseAt(f, {...base, slash: 30}, seq as any); p.back = base.back;
    const wk = ts - 15.6; let x = 960; if (wk > 0) { p = {...p, slash: 30, lean: 2, walk: wk * 6.3, walkAmp: 0.85, bob: -Math.abs(Math.sin(wk * 6.3)) * 3, aL1: 8 + Math.sin(wk * 6.3) * 11, aR1: 8 - Math.sin(wk * 6.3) * 11, back: 0}; x = lerp(960, 1500, clamp(wk / 3.6)) ; }
    return (<AbsoluteFill style={{background: '#000'}}><Fonts /><Stage f={f}>
      <g transform={`translate(${x},950) scale(1.95)`}><Null p={p} frame={f} talk={0} /></g>
      <g transform={`translate(${wk > 0 ? lerp(0, -300, clamp(wk / 3)) : 0},0)`} opacity={clamp((ts - 3.2) / 0.6) * (1 - clamp((ts - 17.8) / 0.6))}><Label x={160} y={470} t="NULL" size={150} ls={46} /><Label x={166} y={540} t="THE OBSERVER" c="#88C0D0" size={34} ls={16} />
        <Label x={166} y={610} t="No face. No mouth. One slash that tells the truth." c="#8892a6" size={26} ls={4} /></g>
      {cur && ts > 3.4 && ts < 15 && <g transform="translate(160,860)"><circle cx={0} cy={0} r={28} fill="none" stroke="#ECEFF4" strokeWidth={5} /><line x1={0} y1={-34} x2={0} y2={34} stroke="#ECEFF4" strokeWidth={5} strokeLinecap="round" transform={`rotate(${(cur[2].slash ?? 30) })`} /><Label x={66} y={12} t={cur[1]} size={34} ls={14} /></g>}
      <g opacity={clamp((ts - 18.2) / 0.6)}><Logo x={960} y={460} s={1.3} /><Label x={990} y={680} t="NULL" size={90} ls={50} anchor="middle" /><Label x={960} y={750} t="THE MUSEUM OF UNLIVED LIVES" c="#88C0D0" size={30} ls={14} anchor="middle" /></g>
    </Stage><svg width={1920} height={1080} style={{position: 'absolute'}}><rect width={1920} height={bars} fill="#000" /><rect y={1080 - bars} width={1920} height={bars} fill="#000" /><rect width={1920} height={1080} fill="#000" opacity={1 - fadeOut} /></svg></AbsoluteFill>);
  }
  const beats: [number, string, any][] = [[3.2, 'PATIENT', {head: 0, brow: 0, mouth: 0}], [6.0, 'AMUSED', {head: 4, brow: 1, mouth: 1}], [8.6, 'SKEPTICAL', {head: -5, brow: 3, lookX: 5}], [11.2, 'SHARP', {head: 6, brow: 2, mouth: 2, lean: -3}], [13.6, 'GENTLE', {head: 2, brow: 0, mouth: 0, lookY: 3}]];
  const cur = [...beats].reverse().find((b) => ts >= b[0]);
  const tap = ts > 16 ? Math.sin((ts - 16) * 9) * 8 : 0;
  const pe: any = poseAt(f, {...EVA_BASE, sit: 1, hide: 1, breath: 0.2, fore: 0, elb: 0.2, ikR: 1, tRx: 44, tRy: -170 + tap, aL1: 14, aL2: 40}, beats.map(([t, , p]) => [t, p, 'soft']) as any);
  return (<AbsoluteFill style={{background: '#000'}}><Fonts /><Stage f={f} warm>
    <g transform="translate(960,960)"><g transform="translate(0,6) scale(2.0)"><Eva p={pe} frame={f} talk={0} heldR="pen" /></g><rect x={-420} y={-120} width={840} height={140} fill="#1b2433" stroke="#33415a" strokeWidth={3} /><rect x={-420} y={-120} width={840} height={10} fill="#2c3a52" /></g>
    <g opacity={clamp((ts - 3.0) / 0.6) * (1 - clamp((ts - 17.8) / 0.6))}><Label x={1130} y={400} t="EVA" size={150} ls={46} /><Label x={1136} y={470} t="THE RED PEN" c="#EBCB8B" size={34} ls={16} /><Label x={1136} y={540} t="Knows the rules. Corrects what she can." c="#8892a6" size={26} ls={4} /></g>
    {cur && ts > 3.2 && ts < 15.5 && <Label x={1136} y={860} t={cur[1]} size={34} ls={14} c="#EBCB8B" />}
    <g opacity={clamp((ts - 18.2) / 0.6)}><Logo x={960} y={460} s={1.3} /><Label x={960} y={680} t="EVA" size={90} ls={50} anchor="middle" /><Label x={960} y={750} t="THE MUSEUM OF UNLIVED LIVES" c="#88C0D0" size={30} ls={14} anchor="middle" /></g>
  </Stage><svg width={1920} height={1080} style={{position: 'absolute'}}><rect width={1920} height={bars} fill="#000" /><rect y={1080 - bars} width={1920} height={bars} fill="#000" /><rect width={1920} height={1080} fill="#000" opacity={1 - fadeOut} /></svg></AbsoluteFill>);
};
