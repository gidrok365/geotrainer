import React from 'react';
import {W, H} from './world';
import {clamp, lerp, T, rnd} from '../lib/math';
import {FPS} from '../lib/math';
import {AstroFig, Earth, TinyFuneral} from '../sets/Dioramas';
// brass placard close-up with a velvet cost flap. flap: [liftStart, liftEnd, lowerStart, lowerEnd] in seconds from insert start (null = stays open)
const fit = (n: number, ls: number, mx: number, Wd: number) => Math.max(18, Math.min(mx, (Wd / Math.max(1, n) - ls) / 0.64));
export function PlacardInsert({frame, start, title, chose, cost, flapT = [1.0, 1.9, null, null], flapKeys, tone = [190, 160, 100], hand = true, extraLine, shake = 0}: any) {
  const s = (frame - start) / FPS; const [a, b, c, d] = flapT;
  const open = c == null ? clamp((s - a) / (b - a)) : clamp((s - a) / (b - a)) * (1 - clamp((s - c) / (d - c)));
  const op2 = flapKeys ? T(frame, flapKeys.map(([t, v]: any) => [start / FPS + t, v, 'io'])) : open;
  const eo = flapKeys ? clamp(op2) : open * open * (3 - 2 * open); const push = clamp(s / 10) * 0.07;
  const brass = `rgb(${tone[0]},${tone[1]},${tone[2]})`;
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${1 + push}) translate(${-W / 2 + Math.sin(frame * 0.7) * shake},${-H / 2})`}>
    <defs><linearGradient id="brs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e5cf93" /><stop offset="0.5" stopColor={brass} /><stop offset="1" stopColor="#7d6a3c" /></linearGradient>
      <radialGradient id="pwall" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#3a4a66" /><stop offset="1" stopColor="#0b101a" /></radialGradient>
      <linearGradient id="velv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a2c3a" /><stop offset="1" stopColor="#4a1220" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#pwall)" />
    <g style={{mixBlendMode: 'screen'}}><path d={`M ${W * 0.3} 0 L ${W * 0.55} 0 L ${W * 0.8} ${H} L ${W * 0.1} ${H} Z`} fill="rgba(160,200,255,0.06)" /></g>
    <rect x={380} y={180} width={1160} height={720} rx={14} fill="url(#brs)" stroke="#4a3d1f" strokeWidth={6} />
    <rect x={410} y={210} width={1100} height={660} rx={8} fill="none" stroke="rgba(60,44,16,0.6)" strokeWidth={3} />
    {[[430, 230], [1490, 230], [430, 850], [1490, 850]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#4a3d1f" />)}
    <text x={W / 2} y={340} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={Math.max(34, Math.min(86, ((1000 / Math.max(1, title.length)) - (title.length > 14 ? 8 : 14)) / 0.78))} letterSpacing={title.length > 14 ? 8 : 14} fill="#2b2210">{title}</text>
    <text x={W / 2} y={420} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={fit(chose.length, 4, 36, 1020)} letterSpacing={4} fill="#3d321a">{chose}</text>
    <line x1={560} y1={470} x2={1360} y2={470} stroke="#4a3d1f" strokeWidth={3} />
    {/* cost cavity */}
    <rect x={460} y={500} width={1000} height={300} rx={6} fill="#1a150b" />
    <g opacity={eo}>{cost.map((t: string, i: number) => <text key={i} x={W / 2} y={i === 0 ? 610 : 610 + i * 70} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={fit(t.length + (i === 0 ? 6 : 0), 3, i === 0 ? 50 : 32, 940)} letterSpacing={3} fill={i === 0 ? '#e6cf93' : '#c9b57a'}>{i === 0 ? <tspan>COST: </tspan> : null}{t}</text>)}</g>
    {extraLine && <text x={W / 2} y={chose ? 458 : 440} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={32} letterSpacing={5} fill="#3d321a">{extraLine}</text>}
    {/* velvet flap hinged at its top edge (y=500) */}
    <g transform={`translate(460,500) scale(1,${lerp(1, 0.06, eo)})`}>
      <rect width={1000} height={300} rx={6} fill="url(#velv)" stroke="#2a0a12" strokeWidth={4} />
      <text x={500} y={170} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} letterSpacing={10} fill="rgba(230,200,150,0.75)">LIFT TO VIEW COST</text>
      <rect x={470} y={270} width={60} height={22} rx={8} fill="#c9b57a" />
    </g>
    {hand && eo > 0.02 && eo < 0.995 && <g transform={`translate(${W / 2},${500 + lerp(300, 0, eo) * 1.0 + 20})`} opacity={1}><ellipse rx={42} ry={30} fill="#9fb7d6" /><rect x={-14} y={20} width={28} height={300} fill="#1c2430" /></g>}
  </g>);
}
// 03-021: tablet inside the diorama. Light travel from Earth: 384,400 km / c = 1.282 s each way.
export const LIGHT_DELAY = 1.282;
export function TabletECU({frame, start}: {frame: number; start: number}) {
  const s = (frame - start) / FPS; const push = 1 + s * 0.012;
  const coffinEarth = 1.2;                       // moment the coffin passes on Earth (feed time)
  const coffinSeen = coffinEarth + LIGHT_DELAY;  // moment the tablet shows it (and astronaut sees it)
  const tau = clamp((s - (coffinSeen - 1.1)) / 2.2);
  const wave = clamp((s - (coffinSeen + 0.5)) / 0.2);   // the wave begins after he sees the coffin pass
  const earthPulse = clamp((s - coffinEarth) / LIGHT_DELAY);  // photon leaving Earth -> tablet
  const back = clamp((s - (coffinSeen + 0.5)) / LIGHT_DELAY);  // his wave's light heading back to Earth
  const ex = 1480, ey = 190, tx = 560, ty = 470;
  return (<g transform={`translate(${W / 2},${H / 2}) scale(${push}) translate(${-W / 2},${-H / 2})`}>
    <defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#02040a" /><stop offset="1" stopColor="#0d1424" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#tsky)" />
    {Array.from({length: 90}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i * 3) * H * 0.6} r={0.8 + rnd(i * 5) * 1.7} fill="#e8eeff" opacity={0.4 + rnd(i * 7) * 0.5} />)}
    <Earth x={ex} y={ey} r={150} />
    <rect y={800} width={W} height={280} fill="#3a3e4a" /><path d={`M 0 800 Q 900 770 ${W} 790 L ${W} 1080 L 0 1080 Z`} fill="#4a4f5c" />
    <g transform="translate(220,160)"><rect width={700} height={760} rx={10} fill="#a8afbd" stroke="#6b7384" strokeWidth={6} /><rect y={640} width={700} height={120} fill="#788094" /></g>
    <g transform={`translate(${tx - 160},${ty - 100})`}><rect x={-14} y={-14} width={618} height={398} rx={18} fill="#1a1e27" stroke="#5a6272" strokeWidth={5} /><g transform="scale(2)"><TinyFuneral w={300} h={190} tau={tau} /></g>
      <text x={10} y={420} fontFamily="IBM Plex Mono" fontSize={22} fill="#8892a6" letterSpacing={3}>LIVE · EARTH</text><circle cx={170} cy={414} r={6} fill="#BF616A" opacity={0.5 + 0.5 * Math.sin(s * 5)} /></g>
    <AstroFig x={1420} y={930} s={1.7} wave={wave} arms={0.3} ts={s} />
    {/* light pulses: Earth->tablet (1.28 s), then his wave -> Earth */}
    {earthPulse > 0 && earthPulse < 1 && <circle cx={lerp(ex, tx + 150, earthPulse)} cy={lerp(ey, ty - 40, earthPulse)} r={9} fill="#cfe8ff" style={{filter: 'drop-shadow(0 0 14px #9fd0ff)'}} />}
    {back > 0 && back < 1 && <circle cx={lerp(1420, ex, back)} cy={lerp(700, ey + 100, back)} r={9} fill="#ffe8b0" style={{filter: 'drop-shadow(0 0 14px #ffd27a)'}} />}
  </g>);
}
