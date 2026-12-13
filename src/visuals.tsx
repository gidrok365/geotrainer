import type { Visual } from './types'
import type { Lang } from './store'
import type { PlateSpec } from './facts'
import { BollardDrawing, HydrantDrawing, BlurPlate } from './drawings'

const SHOP_THEMES = [
  ['#b71c1c', '#fff8e1'], ['#0d47a1', '#ffffff'], ['#1b5e20', '#fffde7'],
  ['#fafafa', '#212121'], ['#4a148c', '#ffe082'], ['#e65100', '#ffffff'],
]

function SignView({ v }: { v: Extract<Visual, { type: 'sign' }> }) {
  const [bg, fg] = SHOP_THEMES[v.theme % SHOP_THEMES.length]
  const dir = v.lang === 'he' || v.lang === 'ar' ? 'rtl' : 'auto'
  if (v.kind === 'street') {
    return (
      <div class="scene scene-wall">
        <div class="sign-street" lang={v.lang} dir={dir}>
          {v.lines.map((l, i) => <div key={i} class={i === 0 ? 'big' : ''}>{l}</div>)}
        </div>
      </div>
    )
  }
  if (v.kind === 'road') {
    return (
      <div class="scene scene-road">
        <div class="sign-road" lang={v.lang} dir={dir}>
          {v.lines.map((l, i) => <div key={i} class={i === 0 ? 'big' : ''}>{l}</div>)}
        </div>
        <div class="sign-post" />
      </div>
    )
  }
  return (
    <div class="scene scene-shop">
      <div class="sign-shop" style={{ background: bg, color: fg }} lang={v.lang} dir={dir}>
        {v.lines.map((l, i) => <div key={i} class={i === 0 ? 'big' : 'small'}>{l}</div>)}
      </div>
      <div class="awning" style={{ ['--c' as any]: bg }} />
      <div class="shopfront"><div class="win" /><div class="door" /><div class="win" /></div>
    </div>
  )
}

function NameView({ v }: { v: Extract<Visual, { type: 'name' }> }) {
  return (
    <div class="scene scene-road">
      <div class="sign-town"><span>{v.text}</span></div>
      <div class="sign-post two" />
    </div>
  )
}

function SunTop({ v, lang }: { v: Extract<Visual, { type: 'sunTop' }>; lang: Lang }) {
  const a = (v.shadowAngle * Math.PI) / 180
  const L = 105
  const sx = 150 + Math.sin(a) * L, sy = 150 - Math.cos(a) * L
  const sunX = 150 - Math.sin(a) * 125, sunY = 150 + Math.cos(a) * 125
  const deg = v.shadowAngle % 360
  return (
    <div class="scene scene-sun">
      <div class="sun-label">{v.label[lang]}</div>
      <svg viewBox="0 0 300 300" class="sun-svg" role="img" aria-label="top view">
        <defs>
          <radialGradient id="g1" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#7cb342" /><stop offset="1" stop-color="#4e7d2a" /></radialGradient>
          <radialGradient id="sg"><stop offset="0" stop-color="#fff59d" /><stop offset="1" stop-color="#ffb300" stop-opacity="0" /></radialGradient>
        </defs>
        <rect width="300" height="300" rx="18" fill="url(#g1)" />
        <circle cx={sunX} cy={sunY} r="30" fill="url(#sg)" />
        <circle cx={sunX} cy={sunY} r="11" fill="#ffeb3b" />
        <g transform={`rotate(${deg} 150 150)`}>
          <path d={`M143 150 L157 150 L154 ${150 - L} L146 ${150 - L} Z`} fill="rgba(0,0,0,0.42)" />
        </g>
        <circle cx="150" cy="150" r="9" fill="#795548" stroke="#3e2723" stroke-width="2" />
        <circle cx={sx} cy={sy} r="0" />
      </svg>
      <div class="sun-hint">{lang === 'ru' ? 'Вид сверху: столб и его тень' : 'Top view: a pole and its shadow'}</div>
    </div>
  )
}

function SunViewC({ v, lang }: { v: Extract<Visual, { type: 'sunView' }>; lang: Lang }) {
  const W = 340, H = 240
  const rel = v.sunRel
  const visible = !v.showShadow
  const sunX = W / 2 + (rel / 75) * (W / 2 - 30)
  const sunY = 58
  const sdir = ((rel + 180) * Math.PI) / 180
  const len = 130
  const bx = W / 2, by = H - 30
  const ex = bx + Math.sin(sdir) * len, ey = by - Math.cos(sdir) * len * 0.42
  // shadow polygon: wide at the car, narrow at the tip (perpendicular offsets)
  const px = Math.cos(sdir), py = Math.sin(sdir) * 0.42
  const shadow = `M${bx + px * 22} ${by + py * 22} L${bx - px * 22} ${by - py * 22} L${ex - px * 7} ${ey - py * 7} L${ex + px * 7} ${ey + py * 7} Z`
  const needle = -v.heading
  return (
    <div class="scene scene-sun">
      <div class="sun-label">{v.time[lang]}</div>
      <svg viewBox={`0 0 ${W} ${H}`} class="view-svg" role="img" aria-label="first-person view">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fa3e0" /><stop offset="1" stop-color="#cfe9fb" /></linearGradient>
          <radialGradient id="sg2"><stop offset="0" stop-color="#fffde7" /><stop offset="1" stop-color="#ffeb3b" stop-opacity="0" /></radialGradient>
        </defs>
        <rect width={W} height="130" fill="url(#sky)" />
        <path d={`M0 130 L${W} 130 L${W} ${H} L0 ${H} Z`} fill="#8bae5a" />
        <path d="M0 132 Q60 110 110 128 Q170 104 230 126 Q290 108 340 130 L340 134 L0 134 Z" fill="#6c8f45" />
        <path d={`M${W / 2 - 8} 130 L${W / 2 + 8} 130 L${W - 40} ${H} L40 ${H} Z`} fill="#5f6368" />
        <path d={`M${W / 2} 132 L${W / 2} ${H}`} stroke="#fff" stroke-width="3" stroke-dasharray="10 12" />
        {visible && <g><circle cx={sunX} cy={sunY} r="38" fill="url(#sg2)" /><circle cx={sunX} cy={sunY} r="14" fill="#fff9c4" /></g>}
        {!visible && <path d={shadow} fill="rgba(0,0,0,0.45)" />}
        <rect x={W / 2 - 46} y={H - 26} width="92" height="34" rx="14" fill="#263238" />
        <rect x={W / 2 - 30} y={H - 22} width="60" height="6" rx="3" fill="#455a64" />
        <g transform="translate(300 34)">
          <circle r="24" fill="rgba(20,20,30,0.75)" stroke="#fff" stroke-width="1.5" />
          <g transform={`rotate(${needle})`}>
            <path d="M0 -18 L5 0 L-5 0 Z" fill="#e53935" />
            <path d="M0 18 L5 0 L-5 0 Z" fill="#eceff1" />
            <text y="-25" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">N</text>
          </g>
        </g>
      </svg>
      <div class="sun-hint">{lang === 'ru'
        ? (visible ? 'Красная стрелка компаса указывает на север' : 'Солнце за кадром: смотри на тень машины')
        : (visible ? 'The red compass needle points north' : 'Sun is off-screen: look at the car’s shadow')}</div>
    </div>
  )
}

function PhotoView({ v }: { v: Extract<Visual, { type: 'photo' }> }) {
  return (
    <div class="scene scene-photo">
      <img src={v.src} alt="" decoding="async" fetchpriority="high" onClick={e => (e.currentTarget as HTMLImageElement).classList.toggle('zoom')} />
      <a class="credit" href={v.link} target="_blank" rel="noopener">© {v.credit} · Mapillary · CC BY-SA</a>
    </div>
  )
}

export function VisualView({ v, lang }: { v: Visual; lang: Lang }) {
  switch (v.type) {
    case 'sign': return <SignView v={v} />
    case 'name': return <NameView v={v} />
    case 'sunTop': return <SunTop v={v} lang={lang} />
    case 'sunView': return <SunViewC v={v} lang={lang} />
    case 'photo': return <PhotoView v={v} />
    case 'bollard': return <div class="scene scene-draw"><BollardDrawing s={v.spec} /></div>
    case 'hydrant': return <div class="scene scene-draw"><HydrantDrawing s={v.spec} /></div>
    case 'plate': return <BlurPlate p={v.spec} hint={lang === 'ru' ? 'Номер размыт, как в Street View: смотри на цвет, полосы и форму' : 'Blurred like on Street View: look at colour, strips and shape'} />
  }
}

export function Plate({ p }: { p: PlateSpec }) {
  return (
    <div class={'plate' + (p.small ? ' small' : '')} style={{ background: p.bg, color: p.fg, borderColor: p.border ?? '#333' }}>
      {p.top && <div class="pl-top" style={{ background: p.top.bg, color: p.top.fg }}>{p.top.text}</div>}
      <div class="pl-row">
        {p.left && <div class="pl-side" style={{ background: p.left.bg, color: p.left.fg }}><span class="stars">★</span>{p.left.text}</div>}
        <div class="pl-main">{p.text}</div>
        {p.right && <div class="pl-side r" style={{ background: p.right.bg, color: p.right.fg }}>{p.right.text}</div>}
      </div>
    </div>
  )
}
