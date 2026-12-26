// "NULL AND VOID" (Ep105). Timing comes from nv.json (tools/nv.py).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from '../Fonts';
import {M, mixP, spring} from '../mondays/Stick';
import {K, O, C, sm, txt, Face} from './cast';
import {PARTS1} from './sets';
import {PARTS2} from './sets2';
import D from './nv.json';

const F = 30, SETS = {...PARTS1, ...PARTS2};
export const NV_FRAMES = Math.round(D.dur * F);
const COL: Record<string, string> = {NULL: '#ffd25e', THOUGHT: '#9be7ff', EVA: '#ffb27a', 'EVA THINKS': '#9be7ff', VOID: '#c6a6ff', NEIGHBOR: '#7fe3d6', DANA: '#7fe3d6', EXECUTIVE: '#8fe0ee', 'BIG VOICE': '#ffcf6b', MIRA: '#ffb347', BOSS: '#f0b89a'};
const NAME: Record<string, string> = {THOUGHT: 'NULL (thinking)', 'EVA THINKS': 'EVA (thinking)'};
const fill = (s: string, m: number) => { const out = ['']; s.split(' ').forEach((x) => { if ((out[out.length - 1] + ' ' + x).trim().length > m) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); }); return out; };
// the narrowest width that keeps the line count, so no word is left alone on the last line
const wrap = (s: string) => { const n = fill(s, 56).length; let m = 56; while (n > 1 && m > 20 && fill(s, m - 1).length === n) m--; return fill(s, m); };

export const NullVoidEpisode: React.FC = () => {
  const f = useCurrentFrame(), now = f / F;
  const sc: any = D.scenes.find((s) => now < s.b - 1e-6) || D.scenes[D.scenes.length - 1]; const t = now - sc.a;
  const talk = (w: string) => (D.env as any)[w]?.[f] || 0, e = (n: string) => (sc.events[n] ?? 1e9) as number;
  let p = M.neutral, em = 'neutral', ea = 'neutral', ek = 1;
  [[-9, 'neutral'], ...sc.moods].forEach(([s, m]: any) => { if (t >= s) { const k = spring(t - s); p = mixP(p, M[m], k); ea = em; em = m; ek = k; } });
  let shot = 'wide', from = 0; [...sc.shots].sort((a: any, b: any) => a[0] - b[0]).forEach(([s, n]: any) => { if (t >= s) { if (n !== shot) from = s; shot = n; } });
  const [a, b] = shot.includes('/') ? shot.split('/') : [sc.set, shot]; const set = SETS[a]; if (!set.shots[b]) throw new Error(`no shot ${a}/${b}`);
  const [x, y, zz] = set.shots[b]; const z = zz * (1 + Math.min(6, t - from) * (zz > 1 ? 0.012 : 0.006));
  const cx = Math.max(960 / z, Math.min(1920 - 960 / z, x)), cy = Math.max(540 / z, Math.min(1080 - 540 / z, y));
  const c: C = {t, f, id: sc.id, e, talk, mood: {p, m: em, a: ea, k: ek}, shot: b};
  const cur: any = D.cues.find((q) => now >= q.a - 0.05 && now <= q.b + 0.25 && q.a < sc.b);
  const card = sc.cards.find(([s, d]: any) => t >= s && t < s + d);
  const black = shot === 'black' ? sm(t, e('end'), e('end') + 0.2) : 0;
  const lines = cur ? wrap(cur.text) : [], think = cur && NAME[cur.spk];
  const pip = sc.id === 'call' ? undefined : sc.pips.find((s: number) => t >= s && t < s + 4);
  const bars = D.cues.reduce((v: number, q: any) => q.spk === 'BIG VOICE' ? Math.max(v, sm(now, q.a - 0.25, q.a) * (1 - sm(now, q.b, q.b + 0.25))) : v, 0);
  const rule = t - e('rule');
  return (<AbsoluteFill style={{background: K}}><Fonts />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>{set.draw(c)}</g>
      {bars > 0 && <g><rect width={1920} height={110 * bars} fill="#000" /><rect y={1080 - 130 * bars} width={1920} height={140} fill="#000" /></g>}
      {rule > 0 && rule < 5.2 && <g transform={`translate(960,${-140 + 270 * spring(rule) - 300 * sm(rule, 4.9, 5.2)}) rotate(-1)`}><rect x={-800} y={-92} width={1600} height={184} rx={26} fill="#ffd25e" {...O} strokeWidth={10} /><text y={-16} {...txt(56)}>IF NULL THINKS IT AND DOESN'T SAY IT, IT AIRS.</text><text y={58} {...txt(60, '#c9354a')}>FOUR SECONDS LATER.</text></g>}
      {pip !== undefined && !card && <g transform="translate(960,990)"><rect x={-160} y={-44} width={320} height={88} rx={44} fill="rgba(18,40,66,0.93)" stroke="#9be7ff" strokeWidth={4} />{[0, 1, 2, 3].map((i) => { const k = spring(t - pip - i); return <circle key={i} cx={-105 + i * 70} r={t - pip > i ? 13 + 9 * k : 11} fill={t - pip > i ? '#9be7ff' : '#0d1a2c'} stroke={K} strokeWidth={5} />; })}</g>}
      {cur && !card && (() => { const n = lines.length, h = 44 + n * 52, top = 1050 - h; return <g><rect x={260} y={top} width={1400} height={h} rx={think ? h / 2.4 : 24} fill={think ? 'rgba(18,40,66,0.93)' : 'rgba(16,8,30,0.9)'} stroke={think ? '#9be7ff' : 'none'} strokeWidth={4} strokeDasharray="14 10" />{lines.map((l, i) => <text key={i} x={960} y={top + 62 + i * 52} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontStyle={think ? 'italic' : 'normal'} fontSize={n > 1 || l.length > 42 ? 36 : 42} fill={think ? '#dff6ff' : '#fff'}>{i === 0 && <tspan fill={COL[cur.spk] || '#c9d2f0'}>{NAME[cur.spk] || cur.spk}:  </tspan>}{l}</text>)}</g>; })()}
      {card && <g><rect width={1920} height={1080} fill="#2a2148" /><g transform={`translate(960,540) rotate(-2) scale(${spring(t - card[0])})`}><rect x={-600} y={-150} width={1200} height={300} rx={30} fill="#ffd25e" {...O} strokeWidth={10} /><text y={6} {...txt(120)}>{card[2]}</text><text y={94} {...txt(46, '#c9354a', 800)}>{card[3]}</text></g></g>}
      {black > 0 && <g opacity={black}><rect width={1920} height={1080} fill="#0b0814" /><text x={960} y={500} {...txt(170, '#ffd25e')}>NULL AND VOID</text><text x={960} y={590} {...txt(46, '#fff', 700)}>a NULL story</text><g transform="translate(960,780) scale(0.7)"><Face mood="happy" f={f} blink={(f % 80) < 4 ? 1 : 0} /></g></g>}
    </svg>
  </AbsoluteFill>);
};
