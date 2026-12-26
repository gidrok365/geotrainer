// NULL VIRAL EXPERIMENT — 9 vertical shorts (1080x1920, 30 fps). One data-driven composition per short.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Null, NULL_BASE} from '../characters/Null';
import {Eva, EVA_BASE} from '../characters/Eva';
import {Void, VOID_BASE, VOID_FORMS} from '../characters/Void';
import {Fonts} from '../Fonts';
import {clamp, lerp, sstep, rnd} from '../lib/math';
import LINES from './lines.json';
export const VFPS = 30; const W = 1080, H = 1920;
export const VIDS: Record<string, {dur: number; title: string; sub: string; at: number}> = {
  A1: {dur: 7, title: 'YOU MISS A LIFE', sub: 'YOU NEVER LIVED', at: 150}, A2: {dur: 7, title: 'ORDINARY', sub: 'BECAME A MEMORY', at: 120}, A3: {dur: 8, title: 'WHAT IF SILENCE', sub: 'IS THE ANSWER?', at: 100},
  B1: {dur: 26, title: 'THE PERSON YOU', sub: 'NEVER BECAME', at: 500}, B2: {dur: 28, title: 'THE LAST TIME', sub: 'YOU DIDN’T KNOW', at: 560}, B3: {dur: 26, title: 'YOU ARE NOT', sub: 'YOUR THOUGHTS', at: 640},
  D1: {dur: 60, title: 'THE VOICE', sub: 'AT 5 A.M.', at: 1500},
  C1: {dur: 38, title: 'THE MEMORY', sub: 'PARADOX', at: 880}, C2: {dur: 38, title: 'THE PARADOX', sub: 'OF HAPPINESS', at: 560}, C3: {dur: 40, title: 'THE DOOR TO YOUR', sub: 'UNLIVED LIFE', at: 800},
};
export const vFrames = (id: string) => Math.round(VIDS[id].dur * VFPS);
type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const hx = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sm = (t: number, a: number, b: number) => sstep(a, b, t);
const TAU = Math.PI * 2;
const ez = (u: number) => u * u * (3 - 2 * u);
// ---------------- primitives ----------------
const Grad = ({id, a, b, ang = 90}: {id: string; a: RGB; b: RGB; ang?: number}) => (<linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rgb(a)} /><stop offset="1" stopColor={rgb(b)} /></linearGradient>);
const Glow = ({id, c, a = 1}: {id: string; c: RGB; a?: number}) => (<radialGradient id={id}><stop offset="0" stopColor={rgb(c, a)} /><stop offset="1" stopColor={rgb(c, 0)} /></radialGradient>);
const Stars = ({t, n = 90, seed = 1, y1 = 0, y2 = 1100, drift = 0, per = 7}: any) => (<g>{Array.from({length: n}, (_, i) => { const x = (rnd(i + seed) * W + drift * (0.3 + rnd(i + seed * 3)) + W) % W; const y = y1 + rnd(i + seed + 40) * (y2 - y1); const tw = 0.45 + 0.55 * Math.sin(TAU * (t / per) * (1 + (i % 3)) + i); return <circle key={i} cx={x} cy={y} r={0.8 + rnd(i + 9) * 1.8} fill="#eaf0ff" opacity={0.25 + 0.5 * tw * rnd(i + 5)} />; })}</g>);
const Ridge = ({y, c, amp = 80, seed = 1, off = 0, f = 0.004}: any) => { let d = `M -50 ${H + 10} L -50 ${y}`; for (let x = -50; x <= W + 60; x += 30) d += ` L ${x} ${y + Math.sin((x + off) * f + seed) * amp + Math.sin((x + off) * f * 2.3 + seed * 2) * amp * 0.4}`; return <path d={d + ` L ${W + 60} ${H + 10} Z`} fill={c} />; };
const Txt = ({x, y, children, s = 56, c = '#fff', a = 1, w = 700, ls = 0.5, anchor = 'middle'}: any) => <text x={x} y={y} textAnchor={anchor} fontFamily="Inter" fontWeight={w} fontSize={s} fill={c} opacity={a} stroke="rgba(8,6,16,0.75)" strokeWidth={s / 6.5} paintOrder="stroke" style={{letterSpacing: ls}}>{children}</text>;
const NullF = ({x, y, s = 1, p = {}, f, tint, op = 1, flip = 1, talk = 0}: any) => <g transform={`translate(${x},${y}) scale(${s * flip},${s})`} opacity={op}><Null p={{...NULL_BASE, ...p}} frame={f} tint={tint || [1, 1, 1]} talk={talk} /></g>;
const EvaF = ({x, y, s = 1, p = {}, f, tint, op = 1, flip = 1, talk = 0}: any) => <g transform={`translate(${x},${y}) scale(${s * flip},${s})`} opacity={op}><Eva p={{...EVA_BASE, ...p}} frame={f} tint={tint || [1, 1, 1]} talk={talk} heldR="" /></g>;
const VoidF = ({x, y, s = 1, p = {}, f, op = 1, talk = 0, seed = 0}: any) => <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}><Void p={{...VOID_BASE, ...p}} frame={f} talk={talk} seed={seed} /></g>;
const Dust = ({t, n = 60, k = 1, c = '#ffe9c8', seed = 3, up = 1, y0 = 0, y1 = H}: any) => (<g opacity={k}>{Array.from({length: n}, (_, i) => { const ph = (t / (6 + rnd(i + seed) * 6) + rnd(i + seed + 8)) % 1; const x = rnd(i + seed + 1) * W + Math.sin(t * 0.6 + i) * 24; const y = up > 0 ? y1 - ph * (y1 - y0) : y0 + ph * (y1 - y0); return <circle key={i} cx={x} cy={y} r={1.5 + rnd(i + seed + 6) * 3} fill={c} opacity={0.7 * Math.sin(ph * Math.PI)} />; })}</g>);
const Rain = ({t, k}: any) => (<g opacity={k} stroke="rgba(190,205,230,0.35)" strokeWidth={2}>{Array.from({length: 90}, (_, i) => { const x = rnd(i) * (W + 200) - 100; const ph = (t * 1.4 + rnd(i + 3)) % 1; const y = ph * 2200 - 200; return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 90} />; })}</g>);
const Cloud = ({x, y, s = 1, c, a = 1}: any) => (<g transform={`translate(${x},${y}) scale(${s})`} opacity={a} fill={c}>{[[0, 0, 150, 60], [-120, 20, 110, 48], [120, 24, 120, 50], [-40, -34, 100, 50], [60, -30, 90, 44]].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} />)}</g>);
// ---------------- subtitles / cards ----------------
type Ln = {t: number; e: number; text: string; card?: boolean; who?: string};
const wrapTxt = (t: string, n: number) => { const w = t.split(' '); const o: string[] = []; let c = ''; w.forEach((x) => { if ((c + ' ' + x).trim().length > n) { o.push(c.trim()); c = x; } else c += ' ' + x; }); if (c.trim()) o.push(c.trim()); return o; };
const tk = (id: string, t: number, spk: string) => ((LINES as any)[id] || []).some((l: any) => !l.card && l.spk === spk && t >= l.t && t <= l.e) ? 1 : 0;
const Subs = ({id, t, cover}: any) => { if (cover) return null; const L: Ln[] = (LINES as any)[id] || []; return (<g>{L.map((l, i) => { if (t < l.t - 0.05 || t > l.e + 0.3) return null; const a = Math.min(clamp((t - l.t + 0.05) / 0.25), clamp((l.e + 0.3 - t) / 0.3)); const lines = wrapTxt(l.text.replace(/\n/g, ' '), l.card ? ((l as any).hook ? 20 : 22) : 26); const big = !!l.card; const cy = (l as any).hook || id[0] === 'A' ? 400 : 560; const fs = (l as any).hook ? 54 : 66;
  return <g key={i} opacity={a}>{lines.map((ln, j) => <Txt key={j} x={540} y={(big ? cy : 1640) + j * (big ? fs * 1.28 : 62) - (big ? 0 : (lines.length - 1) * 31)} s={big ? fs : 50} c={l.who === 'VOID' ? '#d8c8ff' : l.who === 'EVA' ? '#ffe2a0' : '#fff'}>{ln}</Txt>)}</g>; })}</g>); };
// ================= A1: You miss a life you never lived =================
const A1 = ({t, f}: any) => { const per = 7, cyc = Math.cos(TAU * t / per); const dx = (1 - cyc) * 7; const gl = 0.85 + 0.15 * Math.sin(TAU * t / per * 2);
  return (<g>
    <defs><Grad id="a1" a={hx('#0b1030')} b={hx('#1c1633')} /><Glow id="a1g" c={hx('#ffb35c')} a={0.9} /></defs>
    <rect width={W} height={H} fill="url(#a1)" /><Stars t={t} drift={dx * 0.4} y2={900} />
    {[[1000, '#141632', 0.3, 190], [1120, '#0f1128', 0.6, 130]].map(([y, c, par, hh]: any, k) => <g key={k} transform={`translate(${-dx * par * 3},0)`}>{Array.from({length: 14}, (_, i) => { const x = i * 100 - 40; const h = 160 + rnd(i * 3 + k) * hh * 2; return <g key={i}><rect x={x} y={y - h + 200} width={86} height={h + 800} fill={c} />{Array.from({length: 5}, (_, j) => rnd(i * 9 + j + k * 30) > 0.8 ? <rect key={j} x={x + 14 + (j % 2) * 38} y={y - h + 230 + j * 44} width={22} height={26} fill="rgba(255,200,120,0.55)" /> : null)}</g>; })}</g>)}
    <g transform={`translate(${-dx * 1.4},0)`}>
      <ellipse cx={720} cy={800} rx={430} ry={470} fill="url(#a1g)" opacity={0.42 * gl} />
      <rect x={520} y={590} width={400} height={500} rx={6} fill="#1a1426" stroke="#3a2c46" strokeWidth={10} />
      <clipPath id="a1w"><rect x={534} y={604} width={372} height={472} /></clipPath>
      <g clipPath="url(#a1w)"><rect x={534} y={604} width={372} height={472} fill={rgb(mix(hx('#ffcf86'), hx('#ff9a5c'), 0.4 + 0.1 * Math.sin(TAU * t / per)))} />
        <rect x={560} y={900} width={320} height={16} fill="#6b3b2a" /><rect x={585} y={915} width={12} height={160} fill="#4a2a20" /><rect x={843} y={915} width={12} height={160} fill="#4a2a20" />
        <EvaF x={650} y={1070} s={0.62} f={f} p={{sit: 0, breath: 0.2}} /><NullF x={800} y={1070} s={0.6} f={f} flip={-1} p={{breath: 0.2, head: 4}} /><ellipse cx={720} cy={890} rx={22} ry={8} fill="#fff4d8" opacity={0.7} /></g>
      <line x1={720} y1={590} x2={720} y2={1090} stroke="#3a2c46" strokeWidth={6} /><line x1={520} y1={840} x2={920} y2={840} stroke="#3a2c46" strokeWidth={6} />
    </g>
    <rect x={0} y={1500} width={W} height={420} fill="#07081a" /><rect x={0} y={1496} width={W} height={10} fill="#1d1c34" />
    <NullF x={300} y={1500} s={1.55} f={f} p={{back: 1, breath: 0.4, head: 4 + Math.sin(TAU * t / per) * 2, sway: Math.sin(TAU * t / per) * 2}} tint={[0.55, 0.6, 0.9]} />
    <Dust t={t} n={30} c="#ffd9a0" k={0.5} />
  </g>); };
// ================= A2: One day, ordinary became a memory =================
const A2 = ({t, f}: any) => { const mem = ez(clamp(0.5 - 0.5 * Math.cos(TAU * t / 7))); const dissolve = sm(mem, 0.45, 0.95);
  const wall = mix(hx('#f0c48a'), hx('#8a8fa0'), mem), floor = mix(hx('#9a5f3c'), hx('#40445a'), mem);
  return (<g>
    <defs><Grad id="a2" a={wall} b={mix(wall, hx('#000000'), 0.25)} /><Glow id="a2g" c={mix(hx('#fff1c4'), hx('#bcc8e8'), mem)} a={0.9} /></defs>
    <rect width={W} height={H} fill="url(#a2)" /><rect y={1180} width={W} height={740} fill={rgb(floor)} />
    <polygon points="300,0 780,0 1080,1250 100,1250" fill="url(#a2g)" opacity={0.35 + 0.1 * (1 - mem)} />
    <rect x={320} y={300} width={440} height={560} fill={rgb(mix(hx('#fff6dc'), hx('#aeb8d8'), mem), 0.9)} stroke={rgb(mix(hx('#8a5a36'), hx('#3a3e56'), mem))} strokeWidth={16} /><line x1={540} y1={300} x2={540} y2={860} stroke={rgb(mix(hx('#8a5a36'), hx('#3a3e56'), mem))} strokeWidth={10} />
    <rect x={160} y={1180} width={760} height={34} rx={6} fill={rgb(mix(hx('#6e4228'), hx('#2c2f44'), mem))} /><rect x={220} y={1214} width={26} height={300} fill={rgb(mix(hx('#5a3620'), hx('#262a3c'), mem))} /><rect x={834} y={1214} width={26} height={300} fill={rgb(mix(hx('#5a3620'), hx('#262a3c'), mem))} />
    {[0, 1].map((i) => { const x = 420 + i * 240; const op = i === 1 ? 1 - dissolve : 1 - dissolve * 0.35; return (<g key={i} opacity={op}><path d={`M ${x - 54} 1100 L ${x + 54} 1100 L ${x + 42} 1180 L ${x - 42} 1180 Z`} fill={i ? '#e8e0d0' : '#d9b8a0'} /><path d={`M ${x + 54} 1118 Q ${x + 90} 1128 ${x + 52} 1156`} fill="none" stroke="#e8e0d0" strokeWidth={9} />
      {Array.from({length: 6}, (_, k) => { const ph = (t * 0.35 + k / 6 + i * 0.2) % 1; return <ellipse key={k} cx={x + Math.sin(ph * 9 + k) * 12} cy={1090 - ph * 130} rx={10 + ph * 10} ry={14 + ph * 6} fill="#fff" opacity={0.28 * (1 - ph) * (1 - mem)} />; })}</g>); })}
    <g opacity={1 - dissolve * 0.8}><path d="M 150 1500 L 340 1500 L 330 1180 L 160 1180 Z" fill="none" stroke={rgb(mix(hx('#7a4a2a'), hx('#303450'), mem))} strokeWidth={14} />
      <path d="M 170 1200 Q 250 1240 330 1200 L 360 1450 L 140 1450 Z" fill={rgb(mix(hx('#c8913a'), hx('#6a6e84'), mem))} /></g>
    <Dust t={t} n={70} k={dissolve} c="#d6dcf0" up={1} y0={900} y1={1500} />
    <rect width={W} height={H} fill={rgb(hx('#101428'), 0.35 * mem)} />
  </g>); };
// ================= A3: What if silence is the answer? =================
const A3 = ({t, f}: any) => { const per = 8; const q = 1 - sm(t, 1.5, 4.2) + sm(t, 6.8, 8.0) * (1 - (1 - sm(t, 1.5, 4.2))) ; const quiet = clamp(1 - q);
  const qq = t < 4.2 ? 1 - sm(t, 1.4, 4.2) : sm(t, 6.6, 8.0);
  return (<g>
    <defs><Grad id="a3" a={hx('#05061a')} b={hx('#160c2a')} /><Glow id="a3g" c={hx('#9ab4ff')} a={0.8} /></defs>
    <rect width={W} height={H} fill="url(#a3)" /><Stars t={t} n={130} seed={4} y2={1500} per={per} />
    <ellipse cx={540} cy={900} rx={380} ry={380} fill="url(#a3g)" opacity={0.18 + 0.1 * qq} />
    {Array.from({length: 7}, (_, i) => { const u = ((t / per * 1.0 * 3 + i / 7) % 1); const r = 30 + u * 900; return <circle key={i} cx={540} cy={900} r={r} fill="none" stroke="#b8c8ff" strokeWidth={5 * (1 - u) + 1} opacity={qq * 0.55 * (1 - u)} />; })}
    <circle cx={540} cy={900} r={7 + 3 * Math.sin(TAU * t / per * 4) * qq} fill="#eef2ff" opacity={0.95} />
    <rect y={1560} width={W} height={360} fill="#04040e" /><rect y={1556} width={W} height={5} fill="#262848" />
    <NullF x={540} y={1560} s={1.0} f={f} p={{back: 1, breath: 0.3, head: -6}} tint={[0.5, 0.55, 0.9]} />
  </g>); };
// ================= B1: The Person You Never Became =================
const B1 = ({t, f}: any) => { const dur = 26; const dawn = sm(t, 14, 25); const skyT = mix(hx('#141235'), hx('#f2a266'), dawn), skyB = mix(hx('#38305a'), hx('#ffd9a8'), dawn);
  const scroll = t * 150; const walk = t < 24 ? 1 : 1 - sm(t, 24, 25.5);
  const ghosts = [{x: 900, c: [1.4, 0.8, 0.8], l: 'a'}, {x: 1750, c: [0.7, 1.2, 0.9], l: 'b'}, {x: 2600, c: [0.9, 0.9, 1.6], l: 'c'}, {x: 3500, c: [1.5, 1.3, 0.7], l: 'd'}];
  return (<g>
    <defs><Grad id="b1" a={skyT} b={skyB} /><Glow id="b1g" c={hx('#ffe2b0')} a={0.9} /></defs>
    <rect width={W} height={H} fill="url(#b1)" /><Stars t={t} n={70} y2={900} drift={0} />
    <circle cx={800} cy={1000} r={420} fill="url(#b1g)" opacity={0.15 + 0.6 * dawn} />
    <Ridge y={1050} c={rgb(mix(hx('#2a2450'), hx('#c98a6a'), dawn))} amp={90} seed={1} off={scroll * 0.15} />
    <Ridge y={1180} c={rgb(mix(hx('#1b1840'), hx('#8a5a56'), dawn))} amp={70} seed={3} off={scroll * 0.35} />
    <rect y={1430} width={W} height={490} fill={rgb(mix(hx('#0d0c22'), hx('#4a3032'), dawn))} />
    {ghosts.map((g, i) => { const sx = g.x - scroll; if (sx < -200 || sx > W + 200) return null; const near = clamp(1 - Math.abs(sx - 420) / 700); const post = sm(420 - sx, 0, 500); const a = clamp(0.55 * clamp((W - sx) / 500) * (1 - post * 0.9)); const look = clamp((420 - sx) / 300, -1, 1) * -1;
      return <NullF key={i} x={sx} y={1470} s={1.05} f={f} op={a} tint={g.c} p={{breath: 0.4, lookX: look * 3, head: look * 6, slash: 30 + i * 14}} />; })}
    {(() => { const fx = 780 + (1 - sm(t, 0, 24)) * 0; const ahead = sm(t, 4, 6); return <NullF x={fx + 120} y={1250} s={0.33} f={f} op={0.6 * ahead} tint={[2.2, 1.9, 1.2]} p={{walk: t * 5, walkAmp: 0.8 * walk, head: t > 21 ? 8 : 0}} flip={1} />; })()}
    <NullF x={420} y={1480} s={1.35} f={f} p={{walk: t * 6.2, walkAmp: 0.9 * walk, bob: Math.sin(t * 6.2 * 2) * 3 * walk, breath: 0.2}} tint={mix([0.9, 0.9, 1.1], [1.3, 1.1, 0.9], dawn) as any} />
    <Dust t={t} n={40} c="#ffe9c8" k={0.45} />
  </g>); };
// ================= B2: The Last Time =================
const B2 = ({t, f}: any) => { const zoom = lerp(0.62, 1.0, sm(t, 0, 9)) + 0.25 * sm(t, 19, 25.5); const cy = lerp(600, 1100, sm(t, 0, 9)); const fx = lerp(540, 700, sm(t, 19, 25.5)), fy = lerp(cy, 1480, sm(t, 19, 25.5));
  const cols = 4, rows = 8; const cw = 200, ch = 190; const ox = 540 - cols * cw / 2, oy = 300;
  const sched: Record<string, [number, number]> = {'0,1': [3.4, 7.6], '3,2': [6.4, 10.6], '1,4': [9.5, 13.6], '2,5': [13.2, 17.6]};
  const win = (c: number, r: number) => { const k = `${c},${r}`; const s = sched[k]; const x = ox + c * cw, y = oy + r * ch; let lit = 0; if (k === '1,7') lit = 1; else if (s) lit = sm(t, s[0] - 0.8, s[0]) * (1 - sm(t, s[1], s[1] + 1.4)); else lit = rnd(c * 7 + r * 3) > 0.72 ? 0.35 + 0.1 * Math.sin(t * 0.7 + r) : 0.08;
    return (<g key={k}><rect x={x + 10} y={y + 10} width={cw - 20} height={ch - 20} fill={rgb(mix(hx('#12142a'), hx('#ffc77a'), lit))} stroke="#2b2c4a" strokeWidth={4} />
      {s && lit > 0.05 && <g opacity={lit}>{k === '0,1' ? (<g><EvaF x={x + 70} y={y + 170} s={0.34} f={f} p={{ikR: 1, tRx: 40, tRy: -380}} /><NullF x={x + 134} y={y + 170} s={0.2} f={f} flip={-1} /></g>) : k === '3,2' ? (<g><rect x={x + 50} y={y + 40} width={90} height={130} fill="#6b3b2a" /><circle cx={x + 124} cy={y + 110} r={5} fill="#ffe9a0" /><EvaF x={x + 100} y={y + 170} s={0.3} f={f} /></g>) : k === '1,4' ? (<g><rect x={x + 62} y={y + 38} width={76} height={118} rx={12} fill="#10121c" /><rect x={x + 68} y={y + 48} width={64} height={96} rx={6} fill="#ffe8b0" /><text x={x + 100} y={y + 102} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#3a2a20">Mom</text></g>) : (<g><NullF x={x + 80} y={y + 172} s={0.3} f={f} /><rect x={x + 120} y={y + 126} width={26} height={22} fill="#e8e0d0" /></g>)}</g>}
      {k === '1,7' && <g><EvaF x={x + 70} y={y + 170} s={0.3} f={f} p={{breath: 0.3}} /><NullF x={x + 132} y={y + 170} s={0.3} f={f} flip={-1} p={{breath: 0.3}} /></g>}</g>); };
  return (<g>
    <defs><Grad id="b2" a={hx('#070818')} b={hx('#15112a')} /><Glow id="b2g" c={hx('#ffb866')} a={0.7} /></defs>
    <rect width={W} height={H} fill="url(#b2)" /><Stars t={t} n={60} y2={500} />
    <g transform={`translate(540,960) scale(${zoom}) translate(${-fx},${-fy})`}>
      <rect x={ox - 40} y={oy - 60} width={cols * cw + 80} height={rows * ch + 120} fill="#0d0e20" stroke="#242648" strokeWidth={8} />
      {Array.from({length: rows}, (_, r) => Array.from({length: cols}, (_, c) => win(c, r)))}
      <ellipse cx={ox + 1.5 * cw + 100} cy={oy + 7.5 * ch} rx={300} ry={220} fill="url(#b2g)" opacity={0.18 + 0.4 * sm(t, 19, 25)} />
    </g>
    <Dust t={t} n={28} c="#ffd9a0" k={0.35} />
  </g>); };
// ================= B3: You Are Not Your Thoughts =================
const THOUGHTS = ['I’m behind.', 'They left.', 'What if I fail?', 'Not enough.', 'Why did I say that?', 'It’s too late.'];
const B3 = ({t, f}: any) => { const storm = sm(t, 2, 8) * (1 - sm(t, 15, 19)); const clear = sm(t, 16, 21);
  const top = mix(mix(hx('#8fb6e8'), hx('#2a2f44'), storm), hx('#6fb2f0'), clear), bot = mix(mix(hx('#f3d9b8'), hx('#4a4e66'), storm), hx('#ffe6b8'), clear);
  return (<g>
    <defs><Grad id="b3" a={top} b={bot} /><Glow id="b3g" c={hx('#fff0c0')} a={0.95} /></defs>
    <rect width={W} height={H} fill="url(#b3)" />
    <circle cx={800} cy={760} r={360} fill="url(#b3g)" opacity={0.15 + 0.7 * clear} />
    {Array.from({length: 9}, (_, i) => { const sp = 20 + i * 6; const x = ((rnd(i) * 1800 - t * sp) % 1800 + 1800) % 1800 - 360; const y = 300 + rnd(i + 4) * 760; const away = clear * (rnd(i + 9) > 0.5 ? 1 : 0.7); const c = mix(mix(hx('#ffffff'), hx('#5a5f7a'), storm), hx('#ffffff'), clear * 0.7) as RGB; return <Cloud key={i} x={x} y={y - away * 400} s={1.1 + rnd(i + 2) * 0.9} c={rgb(c)} a={(0.3 + 0.7 * storm + 0.2) * (1 - away * 0.9)} />; })}
    {THOUGHTS.map((s, i) => { const t0 = 3 + i * 2.2; const u = (t - t0) / 6.5; if (u < 0 || u > 1) return null; const x = lerp(1180, -380, u), y = 600 + (i % 3) * 190 - Math.sin(u * 5 + i) * 18; return <text key={i} x={x} y={y} fontFamily="Inter" fontWeight={700} fontSize={52} fill="#fff" opacity={Math.sin(u * Math.PI) * 0.85 * (1 - clear * 0.8)} stroke="rgba(30,30,50,0.4)" strokeWidth={6} paintOrder="stroke">{s}</text>; })}
    <Rain t={t} k={storm * 0.7} />
    <Ridge y={1480} c={rgb(mix(mix(hx('#3a4a38'), hx('#1c2430'), storm), hx('#6a8a4a'), clear))} amp={50} seed={2} />
    <rect y={1620} width={W} height={300} fill={rgb(mix(hx('#2c3a2a'), hx('#12161e'), storm))} opacity={0.9} />
    <NullF x={540} y={1560} s={1.25} f={f} p={{back: 1, breath: 0.5, head: -4 + clear * -6, lean: -storm * 3, slash: 30 + storm * 25 * (1 - clear)}} tint={mix([0.7, 0.75, 0.9], [1.1, 1.05, 1], clear) as any} />
    {Array.from({length: 20}, (_, i) => { const u = ((t * 0.3 + rnd(i)) % 1); return <circle key={i} cx={540 + Math.sin(u * 6 + i) * 60} cy={1200 - u * 700} r={3 + rnd(i + 5) * 3} fill="#fff" opacity={0.5 * (1 - u) * storm} />; })}
  </g>); };
// ================= C1: The Memory Paradox =================
const Portrait = ({x, y, s = 1, k, t}: any) => { // k = embellishment 0..1 (scarf, blush, bird, vivid colours)
  const sat = 1 + k * 0.5; const skin = rgb(mix(hx('#e9c9a6'), hx('#f6cfb0'), k)); const hair = rgb(mix(hx('#3a2a1e'), hx('#4a2418'), k));
  return (<g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-210} width={340} height={420} rx={14} fill={rgb(mix(hx('#6a7084'), hx('#ffb08a'), k * 0.8))} />
    <path d="M -80 180 Q 0 80 80 180 Z" fill={rgb(mix(hx('#c8913a'), hx('#d6522a'), k))} />
    {k > 0.25 && <g opacity={sm(k, 0.25, 0.6)}><path d="M -60 110 Q 0 150 60 110 L 70 150 Q 0 190 -70 150 Z" fill="#d83a4a" /><path d="M 40 140 L 62 210 L 30 200 Z" fill="#d83a4a" /></g>}
    <path d="M -62 -20 C -76 -118 76 -122 70 -16 L 78 52 L 40 40 C 30 -10 -30 -28 -56 38 Z" fill={hair} />
    <circle cx={0} cy={-6} r={58} fill={skin} /><path d="M -64 -12 C -60 -100 64 -102 68 -10 C 30 -60 -20 -58 -64 -12 Z" fill={hair} />
    <g fill="none" stroke="#2E3440" strokeWidth={3.2} opacity={1 - sm(k, 0.35, 0.7) * 0.6}><circle cx={-22} cy={-2} r={16} /><circle cx={24} cy={-2} r={16} /><line x1={-6} y1={-2} x2={8} y2={-2} /></g>
    <ellipse cx={-22} cy={-2} rx={4} ry={4} fill="#2E3440" /><ellipse cx={24} cy={-2} rx={4} ry={4} fill="#2E3440" />
    <path d={`M -14 34 Q 0 ${34 + 6 + k * 14} 14 34`} fill="none" stroke="#7A4B3A" strokeWidth={4} strokeLinecap="round" />
    <circle cx={-36} cy={22} r={10} fill="#ff8a8a" opacity={k * 0.5} /><circle cx={36} cy={22} r={10} fill="#ff8a8a" opacity={k * 0.5} />
    {k > 0.55 && <g transform={`translate(${70 + Math.sin(t * 2) * 8},${-130 + Math.cos(t * 2.4) * 6})`} opacity={sm(k, 0.55, 0.85)}><ellipse rx={16} ry={11} fill="#ffcf4a" /><path d="M -4 -2 L -22 -16 L -2 -12 Z M 4 -2 L 22 -16 L 2 -12 Z" fill="#ffb02a" /></g>}
  </g>); };
const C1 = ({t, f}: any) => { const k = sm(t, 5, 22); const blank = 0; const realIn = sm(t, 21.5, 23.5); const dim = sm(t, 31, 34);
  return (<g>
    <defs><Grad id="c1" a={mix(hx('#17142a'), hx('#2a1a3a'), k)} b={hx('#0a0914')} /><Glow id="c1g" c={hx('#ffb88a')} a={0.8} /></defs>
    <rect width={W} height={H} fill="url(#c1)" /><Stars t={t} n={60} y2={800} per={9} />
    <ellipse cx={540} cy={780} rx={520} ry={520} fill="url(#c1g)" opacity={0.08 + 0.3 * k} />
    {[1, 2, 3].map((n) => <Portrait key={n} x={540 + (n % 2 ? -1 : 1) * (60 + n * 50) * k} y={780 - n * 40 * k} s={0.9 - n * 0.12} k={clamp(k - n * 0.12)} t={t} />).map((e, i) => <g key={i} opacity={0.22 * k} transform={`translate(0,${0})`}>{e}</g>)}
    <g transform={`translate(0,${Math.sin(t * 0.9) * 6})`}><Portrait x={540} y={780} s={1.15} k={k} t={t} /></g>
    <rect y={1480} width={W} height={440} fill="#0a0814" /><rect y={1476} width={W} height={6} fill="#2c2848" />
    <NullF x={280} y={1480} s={1.35} f={f} p={{ikR: 1, tRx: 70, tRy: -330, breath: 0.4, head: -4 + k * 4, lookX: 2}} talk={tk('C1', t, 'NULL')} />
    <VoidF x={800} y={1480} s={1.4} f={f} seed={2} p={{...(t > 21 ? VOID_FORMS.blob : VOID_FORMS.blob), mouth: 0, eye: 1}} talk={tk('C1', t, 'VOID')} />
    <g opacity={realIn * (1 - sm(t, 30.5, 33))}><g transform={`translate(${lerp(1250, 650, realIn)},1480)`}><EvaF x={0} y={0} s={1.25} f={f} flip={-1} talk={tk('C1', t, 'EVA')} p={{breath: 0.3}} /></g></g>
    <rect width={W} height={H} fill="#07060e" opacity={dim * 0.55} />
    <Dust t={t} n={36} c="#ffd0b0" k={0.4 * (0.5 + k)} />
  </g>); };
// ================= C2: The Paradox of Happiness =================
const C2 = ({t, f}: any) => { const run = t < 20 ? 1 : 1 - sm(t, 19.5, 21.5); const trav = t < 20 ? t : 20 + (t - 20) * (1 - sm(t, 19.5, 21.5)) * 0.2; const scroll = trav * 320; const orbBehind = sm(t, 21.5, 26);
  const Frame_ = ({i}: any) => { const z = ((i - scroll / 260) % 12 + 12) % 12; const s = Math.pow(0.78, z); const col = mix(hx('#9a78d8'), hx('#2a2150'), z / 12); return <rect x={-640} y={-1100} width={1280} height={2200} rx={90} transform={`translate(540,${900 - 20 * (1 - s)}) scale(${s})`} fill="none" stroke={rgb(col)} strokeWidth={22 * s + 1} opacity={clamp(1 - z / 12) * 0.9} />; };
  const ox = lerp(540, 330, orbBehind) + Math.sin(t * 1.3) * 14 * (1 - orbBehind), oy = lerp(900, 1220, orbBehind) + Math.cos(t * 1.7) * 10;
  const ohint = t > 31 ? 1 - sm(t, 31, 33) * 0.0 : 1; const looked = t > 33 ? 0.6 + 0.4 * Math.sin(t * 9) * 0 : 1;
  return (<g>
    <defs><Grad id="c2" a={hx('#140c2c')} b={hx('#06040f')} /><Glow id="c2g" c={hx('#ffe08a')} a={0.95} /></defs>
    <rect width={W} height={H} fill="url(#c2)" />{Array.from({length: 14}, (_, i) => <Frame_ key={i} i={i} />)}
    <ellipse cx={540} cy={1600} rx={600} ry={120} fill="rgba(120,90,220,0.18)" />
    <circle cx={ox} cy={oy} r={orbBehind > 0.5 ? 120 : 220} fill="url(#c2g)" opacity={0.9} /><circle cx={ox} cy={oy} r={orbBehind > 0.5 ? 20 : 34} fill="#fff6d0" opacity={0.95 * (orbBehind > 0.95 && t > 33 ? 0.55 + 0.35 * Math.sin(t * 7) : 1)} />
    <VoidF x={820 + (t < 5 ? (5 - t) * 150 : 0)} y={1500 - Math.sin(t * 1.4) * 14} s={0.9} f={f} seed={5} p={{rx: 62, ry: 58}} op={sm(t, 4.4, 5.6)} talk={tk('C2', t, 'VOID')} />
    <NullF x={t < 20 ? 540 : 540 - 130 * sm(t, 21, 23)} y={1500 + 0} s={1.45} f={f} tint={[1, 1, 1.15]} p={t < 20 ? {walk: t * 7.2, walkAmp: 1, lookX: 0, lean: 6, bob: Math.sin(t * 14) * 4, back: 1} : {sit: 0, lean: 6 + sm(t, 20.5, 22) * -6, head: sm(t, 20.5, 22) * 10, breath: 0.6, back: 0, slash: 30, lookX: sm(t, 24, 26) * -3}} talk={tk('C2', t, 'NULL')} />
    <Dust t={t} n={30} c="#cdb8ff" k={0.4} />
  </g>); };
// ================= C3: The Door to Your Unlived Life =================
const DoorFrame = ({x, y, s, open, lit, children, hue}: any) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-130} y={-440} width={260} height={440} fill="#120f1e" stroke="#4a3f66" strokeWidth={14} />
  <clipPath id={'dc' + hue}><rect x={-118} y={-428} width={236} height={428} /></clipPath>
  <g clipPath={`url(#dc${hue})`} opacity={open}><rect x={-118} y={-428} width={236} height={428} fill={rgb(mix(hx('#ffcf86'), hx('#ff9a6a'), lit))} />{children}</g>
  <path d={`M -130 0 L ${-130 + 260 * (1 - open) * 0.0} 0 Z`} /></g>);
const C3 = ({t, f}: any) => { const appr = sm(t, 0.5, 6); const open = sm(t, 11, 14); const sx = lerp(0.55, 1.05, appr); const out2 = sm(t, 24, 27);
  const fog = (y: number, a: number, k: number) => <ellipse cx={540 + Math.sin(t * 0.3 + k) * 60} cy={y} rx={700} ry={90} fill="rgba(200,190,230,0.55)" opacity={a} />;
  return (<g>
    <defs><Grad id="c3" a={hx('#262048')} b={hx('#0d0a1a')} /><Glow id="c3g" c={hx('#ffc684')} a={0.9} /></defs>
    <rect width={W} height={H} fill="url(#c3)" /><Stars t={t} n={90} y2={900} per={11} />
    <ellipse cx={540} cy={1080} rx={500} ry={420} fill="url(#c3g)" opacity={0.5 * open} />
    {fog(1180, 0.14, 0)}{fog(1320, 0.12, 2)}
    <rect y={1330} width={W} height={590} fill="#0d0a18" />
    <DoorFrame x={540} y={1250} s={sx * 1.7} open={open} lit={0.3} hue="a">
      <rect x={-118} y={-120} width={236} height={14} fill="#6b3b2a" />
      <EvaF x={-60} y={-8} s={0.34} f={f} p={{breath: 0.3}} /><NullF x={labelX(t)} y={-8} s={0.34} f={f} flip={-1} talk={tk('C3', t, 'OTHER')} p={{breath: 0.3, ikR: t > 14 ? 1 : 0, tRx: 70, tRy: -300 - Math.sin(t * 6) * 40 * sm(t, 15, 16)}} />
    </DoorFrame>
    <NullF x={lerp(150, 330, appr) + (t > 24 ? -220 * out2 : 0)} y={1560 + 0} s={1.3} f={f} p={{back: t < 24 ? 1 : 0, walk: t < 6.5 ? t * 6 : 0, walkAmp: t < 6.5 ? 1 : 0, breath: 0.4, head: sm(t, 21, 24) * 8}} talk={tk('C3', t, 'NULL')} />
    <VoidF x={860} y={1560} s={1.3} f={f} seed={7} talk={tk('C3', t, 'VOID')} />
    <g opacity={out2}><DoorFrame x={190} y={1480} s={1.3} open={1} lit={0.8} hue="b"><rect x={-118} y={-428} width={236} height={428} fill="#ffd9a0" /><rect x={-80} y={-250} width={160} height={110} fill="#8a5a36" /><text x={0} y={-60} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={26} fill="#5a3620">HOME</text></DoorFrame></g>
    <Dust t={t} n={40} c="#ffe0b0" k={0.4 * open} />
  </g>); };

// ================= D1: The Voice at 5 A.M. (60 s short film) =================
const Bldgs = ({off, y, c, seed, n = 9, win = 0}: any) => (<g>{Array.from({length: n}, (_, i) => { const w = 150 + rnd(i + seed) * 120; const h = 260 + rnd(i + seed + 7) * 520; const x = ((i * 230 - off) % (n * 230) + n * 230) % (n * 230) - 200; return (<g key={i}><rect x={x} y={y - h} width={w} height={h + 800} fill={c} />{win > 0 && Array.from({length: 7}, (_, j) => rnd(i * 9 + j + seed) > 0.62 ? <rect key={j} x={x + 22 + (j % 3) * 40} y={y - h + 40 + Math.floor(j / 3) * 70} width={20} height={32} fill="#ffd9a0" opacity={win * 0.8} /> : null)}</g>); })}</g>);
const D1 = ({t, f}: any) => {
  const p1 = 1 - sm(t, 15, 17); const p2 = sm(t, 15.5, 17.5) * (1 - sm(t, 38.5, 41)); const p3 = sm(t, 38.5, 41); const dawn = sm(t, 17, 40);
  const vs = t < 16 ? 1.7 + 0.12 * Math.sin(t * 1.3) : lerp(1.7, 0.6, sm(t, 18, 38)); const alarm = t > 1 && t < 5 ? 1 : 0;
  const day = t < 16.5 ? 0 : t < 20.5 ? 1 : t < 24.5 ? 9 : t < 28.5 ? 20 : t < 33 ? 30 : 0; const dayT = t < 20.5 ? 16.5 : t < 24.5 ? 20.5 : t < 28.5 ? 24.5 : 28.5; const dayA = day ? Math.min(sm(t, dayT, dayT + 0.8), 1 - sm(t, dayT + 2.7 + (day === 30 ? 1 : 0), dayT + 3.5 + (day === 30 ? 1 : 0))) : 0;
  const stand = sm(t, 13.2, 15);
  return (<g>
    <defs><Grad id="d1a" a={mix(hx('#0b0f24'), hx('#f0a070'), dawn * dawn)} b={mix(hx('#1a1830'), hx('#ffd9a8'), dawn)} /><Grad id="d1r" a={hx('#14132a')} b={hx('#06050e')} /><Glow id="d1s" c={hx('#ffd08a')} a={0.95} /></defs>
    <rect width={W} height={H} fill="url(#d1a)" />
    {/* ---- bedroom ---- */}
    <g opacity={p1}>
      <rect width={W} height={H} fill="url(#d1r)" />
      <rect x={640} y={420} width={300} height={420} fill="#101a3a" stroke="#2a3460" strokeWidth={10} /><line x1={790} y1={420} x2={790} y2={840} stroke="#2a3460" strokeWidth={6} />
      <Bldgs off={0} y={840} c="#0a0e22" seed={4} n={4} win={0.9} />
      <rect y={1480} width={W} height={440} fill="#0a0814" />
      {!stand && <g><NullF x={320} y={1340} s={1.4} f={f} p={{sit: 1, lean: 8 - sm(t, 4, 6) * 10, head: 6, breath: 0.6, lookX: -2}} talk={tk('D1', t, 'NULL')} /></g>}
      {stand > 0 && <NullF x={320 + stand * 120} y={1490} s={1.4} f={f} p={{lean: 4, breath: 0.6, lookX: 2}} talk={tk('D1', t, 'NULL')} />}
      <rect x={60} y={1290} width={540} height={200} rx={14} fill="#26305a" /><rect x={60} y={1250} width={140} height={240} rx={10} fill="#323d70" /><rect x={90} y={1300} width={330} height={36} rx={18} fill="#3b4780" opacity={0.7} />
      <rect x={640} y={1360} width={260} height={120} fill="#1a1a34" /><rect x={660} y={1270} width={220} height={92} rx={10} fill="#0e0c18" stroke="#2a2848" strokeWidth={5} />
      <text x={770} y={1342} textAnchor="middle" fontFamily="Plex Mono" fontWeight={700} fontSize={64} fill="#ff4a4a" opacity={0.6 + 0.3 * (alarm ? 0.5 + 0.5 * Math.sin(t * 6) : 0.4)}>5:00</text>
      {alarm ? [1, 2, 3].map((n) => <circle key={n} cx={770} cy={1316} r={70 + n * 36 + ((t * 40) % 36)} fill="none" stroke="#ff6a5a" strokeWidth={4} opacity={0.35 / n} />) : null}
      <VoidF x={t < 13 ? 760 : 760 + (t - 13) * 40} y={1000 + Math.sin(t * 1.3) * 18} s={vs} f={f} seed={6} p={{rx: 62, ry: 58}} op={1 - stand * 0.0} talk={tk('D1', t, 'VOID')} />
    </g>
    {/* ---- street at dawn ---- */}
    <g opacity={p2}>
      <ellipse cx={780} cy={1050 - dawn * 120} rx={520} ry={520} fill="url(#d1s)" opacity={0.15 + 0.6 * dawn} />
      <Bldgs off={t * 50} y={1260} c={rgb(mix(hx('#12142c'), hx('#3a2e48'), dawn))} seed={11} n={9} win={1 - dawn} />
      <Bldgs off={t * 110} y={1400} c={rgb(mix(hx('#0a0b1c'), hx('#241c30'), dawn))} seed={3} n={8} />
      <rect y={1480} width={W} height={440} fill={rgb(mix(hx('#080810'), hx('#2a2030'), dawn))} />
      {Array.from({length: 8}, (_, i) => <rect key={i} x={((i * 220 - t * 300) % 1760 + 1760) % 1760 - 200} y={1700} width={120} height={10} fill="#ffffff" opacity={0.12} />)}
      {day ? <Txt x={540} y={320} s={120} a={dayA} ls={8} c="#ffd0b0">{`DAY ${day}`}</Txt> : null}
      <NullF x={330} y={1480} s={1.5} f={f} tint={[1, 1, 1.1]} p={{walk: t * 7.2, walkAmp: 1, lean: 6, bob: Math.sin(t * 14) * 4, lookX: 1}} talk={tk('D1', t, 'NULL')} />
      <VoidF x={lerp(760, 640, sm(t, 18, 38))} y={1470 - 40 - Math.sin(t * 1.6) * 16} s={vs} f={f} seed={6} p={{rx: 62, ry: 58}} talk={tk('D1', t, 'VOID')} />
    </g>
    {/* ---- sunrise ---- */}
    <g opacity={p3}>
      <ellipse cx={540} cy={1100 - sm(t, 40, 58) * 80} rx={700} ry={700} fill="url(#d1s)" opacity={0.7} />
      <Ridge y={1300} c={rgb(hx('#3b2a42'))} amp={60} seed={2} f={0.003} /><Ridge y={1480} c="#1c1424" amp={40} seed={5} f={0.004} />
      <g opacity={sm(t, 36, 41)}><NullF x={830} y={1300} s={0.42} f={f} tint={[1.3, 1.2, 1]} p={{back: 1, breath: 0.4}} /><ellipse cx={830} cy={1230} rx={80} ry={110} fill="url(#d1s)" opacity={0.7} /></g>
      <NullF x={400} y={1480} s={1.55} f={f} tint={[1.15, 1.05, 1]} p={{back: 1, breath: 0.6, lookX: 2}} talk={0} />
      <VoidF x={600 + Math.sin(t * 0.8) * 6} y={1450 - Math.sin(t * 1.5) * 10} s={0.55} f={f} seed={6} p={{rx: 62, ry: 58}} talk={tk('D1', t, 'VOID')} />
      <Dust t={t} n={40} c="#ffe2b8" k={0.7} />
    </g>
  </g>); };
const labelX = (t: number) => 70 - 25 * sm(t, 14.5, 17);
const SCENES: Record<string, any> = {A1, A2, A3, B1, B2, B3, C1, C2, C3, D1};
export const ViralShort: React.FC<{id: string; cover?: boolean; at?: number}> = ({id, cover, at = 0}) => {
  const fr = useCurrentFrame() + at; const t = fr / VFPS; const S = SCENES[id]; const info = VIDS[id]; const dur = info.dur;
  const fadeIn = 1; const fadeOut = id[0] === 'A' ? 1 : 1 - sm(t, dur - 0.7, dur);
  return (<AbsoluteFill style={{background: '#000'}}><Fonts />
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <defs><radialGradient id="vg" cx="0.5" cy="0.5" r="0.8"><stop offset="0.55" stopColor="rgba(4,2,10,0)" /><stop offset="1" stopColor="rgba(4,2,10,0.65)" /></radialGradient><linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(4,2,10,0)" /><stop offset="1" stopColor="rgba(4,2,10,0.62)" /></linearGradient><linearGradient id="cvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(8,4,16,0)" /><stop offset="0.5" stopColor="rgba(8,4,16,0.8)" /><stop offset="1" stopColor="rgba(8,4,16,0.95)" /></linearGradient></defs>
      <g opacity={fadeIn * fadeOut}><S t={t} f={fr} /></g>
      <rect width={W} height={H} fill="url(#vg)" />
      {id[0] !== 'A' && !cover && <rect y={1380} width={W} height={540} fill="url(#scr)" />}
      <Subs id={id} t={t} cover={cover} />
      {cover && <g><rect y={1250} width={W} height={670} fill="url(#cvg)" /><Txt x={540} y={1530} s={info.title.length > 14 ? 92 : 112} ls={5}>{info.title}</Txt><Txt x={540} y={1650} s={info.sub.length > 14 ? 92 : 112} c="#ffc9a8" ls={5}>{info.sub}</Txt><Txt x={540} y={1790} s={28} c="#d9c8e8" ls={10}>NULL · MICRO STORIES</Txt></g>}
    </svg>
  </AbsoluteFill>);
};
