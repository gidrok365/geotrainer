// SVG schematics for street furniture. Everything is drawn by the app.
import type { BollardSpec, HydrantSpec, CarDetail, Reflector } from './objects'
import type { PlateSpec } from './facts'
import { Plate } from './visuals'

let uid = 0
const nextId = () => `d${++uid}`

function Backdrop({ w = 300, h = 240 }: { w?: number; h?: number }) {
  return (
    <g>
      <rect width={w} height={h * 0.55} fill="#9cc9ea" />
      <rect y={h * 0.55} width={w} height={h * 0.45} fill="#7fa452" />
      <path d={`M0 ${h * 0.55} Q${w * 0.3} ${h * 0.47} ${w * 0.55} ${h * 0.55} Q${w * 0.8} ${h * 0.49} ${w} ${h * 0.55} Z`} fill="#6c8f45" />
      <path d={`M0 ${h} L0 ${h * 0.8} L${w * 0.35} ${h * 0.6} L${w * 0.42} ${h * 0.6} L${w * 0.22} ${h} Z`} fill="#5f6368" />
      <path d={`M${w * 0.05} ${h} L${w * 0.37} ${h * 0.61}`} stroke="#eee" stroke-width="2" />
    </g>
  )
}

function bodyPath(top: BollardSpec['top'], x: number, y: number, w: number, h: number): string {
  const b = y + h
  if (top === 'slant') return `M${x} ${y} L${x + w} ${y + 10} L${x + w} ${b} L${x} ${b} Z`
  if (top === 'point') return `M${x} ${y + 16} L${x + w / 2} ${y} L${x + w} ${y + 16} L${x + w} ${b} L${x} ${b} Z`
  if (top === 'round') return `M${x} ${y + 10} Q${x} ${y} ${x + 10} ${y} L${x + w - 10} ${y} Q${x + w} ${y} ${x + w} ${y + 10} L${x + w} ${b} L${x} ${b} Z`
  return `M${x} ${y} L${x + w} ${y} L${x + w} ${b} L${x} ${b} Z`
}

function ReflectorView({ r, cx, y0, outside }: { r: Reflector; cx: number; y0: number; outside?: boolean }) {
  const y = y0 + r.y
  const stroke = outside ? '#555' : 'none'
  const sw = outside ? 2 : 0
  switch (r.shape) {
    case 'circle': return <circle cx={cx} cy={y + 7} r="7" fill={r.color} stroke={stroke} stroke-width={sw} />
    case 'dots2': return <g><circle cx={cx} cy={y + 6} r="6" fill={r.color} /><circle cx={cx} cy={y + 22} r="6" fill={r.color} /></g>
    case 'square': return <rect x={cx - 10} y={y} width="20" height="20" rx="1" fill={r.color} stroke={stroke} stroke-width={sw} />
    case 'strip': return <rect x={cx - 3} y={y} width="6" height={r.h ?? 20} rx="2" fill={r.color} stroke="#999" stroke-width="1" />
    default: return <rect x={cx - (outside ? 12 : 10)} y={y} width={outside ? 24 : 20} height={r.h ?? 18} rx="2" fill={r.color} stroke={stroke} stroke-width={sw} />
  }
}

export function BollardDrawing({ s, size = 'big' }: { s: BollardSpec; size?: 'big' | 'small' }) {
  const id = nextId()
  const w = s.w ?? (s.profile === 'square' ? 50 : s.profile === 'round' ? 40 : 44)
  const h = 150, x = 150 - w / 2, y = 62
  const d = bodyPath(s.top, x, y, w, h)
  const stripes = s.stripes ? Array.from({ length: Math.ceil(h / 22) }, (_, i) => i).filter(i => i % 2 === 0) : []
  return (
    <svg viewBox="0 0 300 240" class={size === 'big' ? 'draw-svg' : 'draw-svg small'} role="img" aria-label="bollard">
      <defs>
        <clipPath id={`c${id}`}><path d={d} /></clipPath>
        <linearGradient id={`g${id}`} x1="0" x2="1">
          <stop offset="0" stop-color="#000" stop-opacity={s.profile === 'round' ? 0.28 : 0.1} />
          <stop offset=".45" stop-color="#000" stop-opacity="0" />
          <stop offset="1" stop-color="#000" stop-opacity={s.profile === 'round' ? 0.35 : 0.18} />
        </linearGradient>
      </defs>
      <Backdrop />
      <ellipse cx="150" cy={y + h + 2} rx={w * 0.8} ry="6" fill="rgba(0,0,0,.25)" />
      <path d={d} fill={s.body} stroke="#2a2a2a" stroke-width="1.5" />
      <g clip-path={`url(#c${id})`}>
        {stripes.map(i => <rect key={i} x={x} y={y + i * 22} width={w} height="22" fill={s.stripes} />)}
        {s.cap && <rect x={x} y={y - 2} width={w} height="26" fill={s.cap} />}
        {s.band && (s.band.slant
          ? <path d={`M${x} ${y + s.band.y} L${x + w} ${y + s.band.y + 10} L${x + w} ${y + s.band.y + s.band.h + 10} L${x} ${y + s.band.y + s.band.h} Z`} fill={s.band.color} />
          : <rect x={x} y={y + s.band.y} width={w} height={s.band.h} fill={s.band.color} />)}
        {s.profile === 'tri' && <path d={`M150 ${y} L150 ${y + h}`} stroke="rgba(0,0,0,.25)" stroke-width="2" />}
        <rect x={x} y={y - 20} width={w} height={h + 20} fill={`url(#g${id})`} />
      </g>
      {s.reflectors.map((r, i) => <ReflectorView key={i} r={r} cx={150} y0={y} outside={s.outside} />)}
    </svg>
  )
}

export function HydrantDrawing({ s, size = 'big' }: { s: HydrantSpec; size?: 'big' | 'small' }) {
  const cls = size === 'big' ? 'draw-svg' : 'draw-svg small'
  if (s.kind === 'sign' && s.sign) {
    const g = s.sign
    return (
      <svg viewBox="0 0 300 240" class={cls} role="img" aria-label="hydrant sign">
        <rect width="300" height="240" fill="#c9b39a" />
        {Array.from({ length: 11 }, (_, i) => <rect key={i} y={i * 22} width="300" height="2" fill="#b29a80" />)}
        <rect x="0" y="200" width="300" height="40" fill="#6d6d6d" />
        <rect x="95" y="55" width="110" height="100" rx="6" fill={g.bg} stroke={g.border ?? '#333'} stroke-width={g.border ? 7 : 2} />
        <text x="150" y={g.text.length > 1 ? 112 : 118} text-anchor="middle" font-size={g.text.length > 2 ? 30 : g.text.length > 1 ? 40 : 58} font-weight="800" fill={g.fg}>{g.text}</text>
        {g.sub && <text x="150" y="142" text-anchor="middle" font-size="13" font-weight="700" fill={g.fg}>{g.sub}</text>}
        <rect x="128" y="206" width="44" height="22" rx="3" fill="#4a4a4a" stroke="#333" />
      </svg>
    )
  }
  const body = s.body ?? '#d32f2f', cap = s.cap ?? body
  const dims = s.kind === 'slim' ? { w: 30, h: 130 } : s.kind === 'squat' ? { w: 56, h: 78 } : { w: 46, h: 112 }
  const x = 150 - dims.w / 2, base = 212, y = base - dims.h
  const outlets = s.outlets ?? 2
  return (
    <svg viewBox="0 0 300 240" class={cls} role="img" aria-label="hydrant">
      <Backdrop />
      <ellipse cx="150" cy={base + 3} rx={dims.w} ry="6" fill="rgba(0,0,0,.25)" />
      <rect x={x - 6} y={base - 10} width={dims.w + 12} height="12" rx="2" fill={body} stroke="#333" />
      <rect x={x} y={y + 14} width={dims.w} height={dims.h - 22} rx="4" fill={body} stroke="#333" stroke-width="1.5" />
      <path d={`M${x - 3} ${y + 18} Q150 ${y - 14} ${x + dims.w + 3} ${y + 18} Z`} fill={cap} stroke="#333" stroke-width="1.5" />
      {s.kind === 'squat' && <path d={`M144 ${y - 4} L156 ${y - 4} L159 ${y + 4} L150 ${y + 9} L141 ${y + 4} Z`} fill="#999" stroke="#333" />}
      {s.kind !== 'squat' && <rect x={146} y={y - 6} width="8" height="8" fill="#888" stroke="#333" />}
      {outlets >= 2 && <g>
        <rect x={x - 14} y={y + 34} width="16" height="14" rx="3" fill={body} stroke="#333" />
        <rect x={x + dims.w - 2} y={y + 34} width="16" height="14" rx="3" fill={body} stroke="#333" />
      </g>}
      {outlets >= 3 && <circle cx="150" cy={y + 44} r="11" fill={body} stroke="#333" stroke-width="1.5" />}
      <rect x={x + 3} y={y + 20} width="5" height={dims.h - 34} fill="rgba(255,255,255,.25)" />
    </svg>
  )
}

export function BlurPlate({ p, hint }: { p: PlateSpec; hint: string }) {
  return (
    <div class="scene scene-car">
      <div class="car-rear">
        <div class="car-glass" />
        <div class="car-lights"><i /><i /></div>
        <div class="plate-blur"><Plate p={p} /></div>
      </div>
      <div class="sun-hint">{hint}</div>
    </div>
  )
}

/** Street View car seen from the camera: bottom of the frame. */
export function CarDrawing({ d }: { d: CarDetail }) {
  return (
    <svg viewBox="0 0 300 200" class="draw-svg small" role="img" aria-label="street view car">
      <rect width="300" height="110" fill="#9cc9ea" />
      <rect y="110" width="300" height="90" fill="#7fa452" />
      <path d="M95 200 L140 110 L160 110 L205 200 Z" fill="#5f6368" />
      {d === 'follow' && <g>
        <rect x="132" y="128" width="36" height="22" rx="5" fill="#f5f5f5" stroke="#333" />
        <rect x="137" y="131" width="26" height="8" rx="2" fill="#90a4ae" />
        <rect x="140" y="124" width="20" height="5" rx="2" fill="#1e63c8" />
      </g>}
      <path d="M40 200 Q60 160 150 156 Q240 160 260 200 Z" fill={d === 'flush' ? '#e8e8e8' : '#f2f2f2'} stroke="#555" />
      {d === 'rack' && <g stroke="#1b1b1b" stroke-width="6">
        <path d="M70 186 L230 186" /><path d="M85 172 L215 172" />
        <path d="M95 170 L85 196" stroke-width="4" /><path d="M205 170 L215 196" stroke-width="4" />
      </g>}
      {d === 'snorkel' && <g>
        <path d="M236 200 L236 150 Q236 140 228 138 L214 138" stroke="#1b1b1b" stroke-width="9" fill="none" stroke-linecap="round" />
        <rect x="204" y="132" width="16" height="12" rx="2" fill="#1b1b1b" />
      </g>}
      <rect x="146" y="160" width="8" height="40" fill="#444" />
    </svg>
  )
}
