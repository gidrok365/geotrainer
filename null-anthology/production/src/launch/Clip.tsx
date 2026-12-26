import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Episode} from '../Episode';
import {TL} from '../lib/stage';
import {clamp, lerp, T, FPS} from '../lib/math';
import {VCLIPS, HOOKS, TRAILER, TRAILER_TITLE_LEN} from './plan';
const SPK: Record<string, string> = {NULL: '#ECEFF4', NULL_VO: '#ECEFF4', EVA: '#EBCB8B', MIRA: '#F2A93B', VOID: '#B48EAD', VOID_NULL: '#B48EAD', CROWD: '#B48EAD'};
function subs(frame: number) { const l = TL.lines.find((x: any) => x.cls !== 'SYSTEM' && frame >= x.start && frame <= x.end + 4); return l; }
function sysNow(frame: number) { return TL.lines.find((x: any) => x.cls === 'SYSTEM' && frame >= x.start && frame <= x.start + Math.round(x.dur * FPS) + 4); }
const Bug = () => (<g transform="translate(60,70)"><circle r={22} fill="none" stroke="#ECEFF4" strokeWidth={5} /><line x1={-17} y1={17} x2={17} y2={-17} stroke="#ECEFF4" strokeWidth={5} strokeLinecap="round" /><text x={44} y={9} fontFamily="Inter" fontWeight={700} fontSize={26} letterSpacing={8} fill="#ECEFF4">NULL · EP 1</text></g>);
// ----- vertical 1080x1920 crop of the 16:9 frame (vector: re-rendered at scale 1.78, no upscaling blur)
export const VClip: React.FC<{idx: number}> = ({idx}) => {
  const c = VCLIPS[idx]; const f = useCurrentFrame(); const ts = f / FPS; const gf = Math.round(c.start * FPS) + f; const k = 1920 / 1080;
  const fx = T(f, c.focus.map(([t, x]) => [t, x, 'io'] as any)); const left = clamp(fx * k - 540, 0, 1920 * k - 1080);
  const l = subs(gf); const sy = sysNow(gf); const dur = c.len;
  const fitNow = ((c as any).fit || []).some(([id, d]: [string, number]) => { const sh = TL.shots.find((x: any) => x.id === id); return !!sh && gf >= sh.start && gf < sh.start + (d ? d * FPS : sh.dur); }); const fadeOut = clamp((dur - ts) / 0.7);
  return (<AbsoluteFill style={{background: '#000'}}>
    {fitNow ? (<>
      <div style={{position: 'absolute', left: -(1920 * k - 1080) / 2, top: 0, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', filter: 'blur(38px) brightness(0.42)'}}><Episode gf={gf} bars={false} sys={false} fade={false} /></div>
      <div style={{position: 'absolute', left: 0, top: 860 - 304, width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: '0 0', boxShadow: '0 0 80px rgba(0,0,0,0.6)'}}><Episode gf={gf} bars={false} sys={false} fade={false} /></div>
    </>) : (
    <div style={{position: 'absolute', left: -left, top: 0, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0'}}><Episode gf={gf} bars={false} sys={false} fade={false} /></div>)}
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs><linearGradient id="vb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(0,0,0,0.0)" /><stop offset="1" stopColor="rgba(0,0,0,0.78)" /></linearGradient><linearGradient id="vt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="rgba(0,0,0,0.0)" /><stop offset="1" stopColor="rgba(0,0,0,0.65)" /></linearGradient></defs>
      <rect y={0} width={1080} height={340} fill="url(#vt)" /><rect y={1340} width={1080} height={580} fill="url(#vb)" />
      <g transform="translate(0,50)"><Bug /></g>
      {c.hook && ts < 3.2 && (() => { const ls = hookLines(c.hook); const n = Math.max(...ls.map((x: string) => x.length)); const fs = Math.min(62, (940 / n - 6) / 0.76); return (<text textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={fs} letterSpacing={6} fill="#ECEFF4" opacity={clamp(ts / 0.4) * clamp((3.2 - ts) / 0.5)}>{ls.map((t: string, k: number) => <tspan key={k} x={540} y={250 + k * fs * 1.25}>{t}</tspan>)}</text>); })()}
      {l && <g><text x={540} y={1620} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={50} fill={SPK[l.cls] || '#ECEFF4'} stroke="rgba(0,0,0,0.9)" strokeWidth={8} paintOrder="stroke" style={{whiteSpace: 'pre'}}>{wrap(l.text.replace(/\s+/g, ' '), 26).map((t, i, a) => <tspan key={i} x={540} dy={i === 0 ? -(a.length - 1) * 30 : 60}>{t}</tspan>)}</text></g>}
      {sy && <g><rect x={0} y={1560} width={1080} height={110} fill="rgba(10,13,20,0.72)" /><text x={540} y={1630} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={40} letterSpacing={5} fill="#ECEFF4"><tspan fill="#88C0D0">{sy.text.startsWith('CORRECTION:') ? 'CORRECTION: ' : ''}</tspan>{sy.text.replace(/^CORRECTION:\s*/, '')}</text></g>}
      <rect width={1080} height={1920} fill="#000" opacity={1 - fadeOut} />
    </svg>
  </AbsoluteFill>);
};
export function hookLines(t: string): string[] { if (t.length <= 24) return [t]; const w = t.split(' '); let best = 0, bd = 1e9; for (let k = 1; k < w.length; k++) { const d = Math.abs(w.slice(0, k).join(' ').length - w.slice(k).join(' ').length); if (d < bd) { bd = d; best = k; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; }
export function wrap(t: string, n: number): string[] { const w = t.split(' '); const out: string[] = []; let cur = ''; w.forEach((x) => { if ((cur + ' ' + x).trim().length > n) { out.push(cur.trim()); cur = x; } else cur = cur + ' ' + x; }); if (cur.trim()) out.push(cur.trim()); return out; }
// ----- horizontal hooks: concatenated segments, with 6-frame dips
export const Hook: React.FC<{idx: number}> = ({idx}) => {
  const h = HOOKS[idx]; const f = useCurrentFrame(); let acc = 0; let gf = 0; let local = 0; let segLen = 0;
  for (const [s, len] of h.segs) { if (f < (acc + len) * FPS || s === h.segs[h.segs.length - 1][0]) { local = f - acc * FPS; gf = Math.round(s * FPS) + local; segLen = len; break; } acc += len; }
  const dip = Math.min(clamp(local / 5), clamp((segLen * FPS - local) / 5));
  return (<AbsoluteFill style={{background: '#000'}}><Episode gf={gf} fade={false} /><AbsoluteFill style={{background: '#000', opacity: 1 - dip}} /></AbsoluteFill>);
};
export const hookFrames = (idx: number) => Math.round(HOOKS[idx].segs.reduce((a, [, l]) => a + l, 0) * FPS);
// ----- 30 s trailer
export const trailerFrames = () => Math.round((TRAILER.reduce((a, t) => a + t.len, 0) + TRAILER_TITLE_LEN) * FPS);
export const Trailer: React.FC = () => {
  const f = useCurrentFrame(); let acc = 0; let node: React.ReactNode = null; const ts = f / FPS;
  let found = false;
  for (const t of TRAILER) { if (ts < acc + t.len) { const local = ts - acc; const gf = Math.round((t.src + local) * FPS); const dip = Math.min(clamp(local / 0.15), clamp((t.len - local) / 0.2));
    node = (<AbsoluteFill style={{background: '#000'}}><Episode gf={gf} fade={false} sys={false} />
      {t.text && <svg width={1920} height={1080} style={{position: 'absolute'}}><text x={960} y={880} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={36} letterSpacing={9} fill="#ECEFF4" stroke="rgba(0,0,0,0.8)" strokeWidth={6} paintOrder="stroke" opacity={clamp(local / 0.4) * clamp((t.len - local) / 0.4)}>{t.text}</text></svg>}
      <AbsoluteFill style={{background: '#000', opacity: 1 - dip}} /></AbsoluteFill>); found = true; break; } acc += t.len; }
  if (!found) { const l = ts - acc; const circ = 2 * Math.PI * 70;
    node = (<AbsoluteFill style={{background: '#05070b'}}><svg width={1920} height={1080}>
      <g transform="translate(960,400)"><circle r={130} fill="rgba(160,200,235,0.08)" style={{filter: 'blur(26px)'}} /><circle r={70} fill="none" stroke="#ECEFF4" strokeWidth={9} strokeDasharray={circ} strokeDashoffset={circ * (1 - clamp(l / 0.8))} transform="rotate(-90)" strokeLinecap="round" /><line x1={0} y1={-84} x2={0} y2={84} stroke="#ECEFF4" strokeWidth={9} strokeLinecap="round" transform="rotate(30)" strokeDasharray={168} strokeDashoffset={168 * (1 - clamp((l - 0.5) / 0.6))} /></g>
      <text x={990} y={650} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={84} letterSpacing={60} fill="#ECEFF4" opacity={clamp((l - 1.0) / 0.7)}>NULL</text>
      <text x={960} y={730} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} letterSpacing={12} fill="#88C0D0" opacity={clamp((l - 1.7) / 0.7)}>EPISODE 1 · THE MUSEUM OF UNLIVED LIVES</text>
      <text x={960} y={800} textAnchor="middle" fontFamily="Inter" fontWeight={400} fontSize={26} letterSpacing={10} fill="#8892a6" opacity={clamp((l - 2.3) / 0.7)}>AN ORIGINAL ANIMATED ANTHOLOGY</text>
      <rect width={1920} height={1080} fill="#000" opacity={clamp((l - (TRAILER_TITLE_LEN - 0.6)) / 0.6)} /></svg></AbsoluteFill>); }
  return node as any;
};
