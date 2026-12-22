// Everything on the canvas is drawn here, from code. Logical units match the engine:
// a floor is 360 long and 90 high, y grows downwards from the top of floor 0.
import { CLEAR, flamePhase, sawOffset, SLOT, stompHeight, TOWER_FLOORS, W } from '../tgcloud/lib/engine.js';

export const PITCH = CLEAR + 14;
export const HOUSE_H = TOWER_FLOORS * PITCH;
export const ROOF = 50;
export const INK = '#2a1838';
export const DANGER = '#f0432a';
const STEEL = '#e9e4f2', GOLD = '#ffc82e', WHITE = '#fff8f6';

type Ctx = CanvasRenderingContext2D;
interface Look { rooms: string[]; prints: number[]; slab: string; roof: string; wall: string; props: 'home' | 'motel' | 'sea' | 'crypt' }
const LOOKS: Record<string, { day: Look; night: Look }> = {
  house: {
    day: { rooms: ['#ffb8c9', '#ffd766', '#9be0bd', '#a3cdfa', '#cdb6f5'], prints: [0, 1, 2, 3, 4], slab: '#b9764c', roof: '#7b4bb0', wall: '#fff1ec', props: 'home' },
    night: { rooms: ['#8c4672', '#97692c', '#2f7a68', '#355f9d', '#614a9c'], prints: [0, 1, 2, 3, 4], slab: '#6e4433', roof: '#4a2f78', wall: '#c9b6d8', props: 'home' },
  },
  motel: {
    day: { rooms: ['#ff9eb5', '#7fd8d4', '#ffc58a', '#ff9eb5', '#7fd8d4'], prints: [1, 5, 1, 5, 1], slab: '#5b6b8c', roof: '#1f8f8a', wall: '#ffe9d6', props: 'motel' },
    night: { rooms: ['#7a2f63', '#20566b', '#7d4233', '#7a2f63', '#20566b'], prints: [1, 5, 1, 5, 1], slab: '#323b58', roof: '#125b66', wall: '#e6bfa8', props: 'motel' },
  },
  aquarium: {
    day: { rooms: ['#8fe3ea', '#74cdee', '#5fb3e6', '#5a9add', '#5f82cf'], prints: [3, 3, 3, 3, 3], slab: '#e5c07a', roof: '#ff9f6e', wall: '#eafaf7', props: 'sea' },
    night: { rooms: ['#2b7f93', '#256d8d', '#235a83', '#264a78', '#2a3c6b'], prints: [3, 3, 3, 3, 3], slab: '#87703f', roof: '#a85a42', wall: '#a9cfd2', props: 'sea' },
  },
  crypt: {
    day: { rooms: ['#b9c4a8', '#a9b7ab', '#b7b0c4', '#a9b7ab', '#b9c4a8'], prints: [6, 6, 6, 6, 6], slab: '#74727f', roof: '#4d4a5c', wall: '#dcdad0', props: 'crypt' },
    night: { rooms: ['#4d5b49', '#42544f', '#4c465f', '#42544f', '#4d5b49'], prints: [6, 6, 6, 6, 6], slab: '#45434f', roof: '#312e3f', wall: '#9a97a3', props: 'crypt' },
  },
};
export const lookOf = (theme: string, night: boolean): Look => (LOOKS[theme] || LOOKS.house)[night ? 'night' : 'day'];

function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function poly(c: Ctx, pts: number[]) { c.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[i], pts[i + 1]); c.closePath(); }
function ink(c: Ctx, fill: string, w = 2.4) { c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function dot(c: Ctx, x: number, y: number, r: number, fill: string) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }

/** Wallpaper, clipped to the room by the caller. */
function wallpaper(c: Ctx, kind: number, base: string, night: boolean) {
  c.fillStyle = base; c.fillRect(0, 0, W, CLEAR);
  const a = shade(base, night ? 0.1 : -0.075); c.fillStyle = a; c.strokeStyle = a;
  if (kind === 0) for (let x = 6; x < W; x += 24) c.fillRect(x, 0, 11, CLEAR);
  if (kind === 1) for (let y = 0; y < 6; y++) for (let x = 0; x < 20; x++) { poly(c, [x * 20 + (y % 2) * 10, y * 17 - 6, x * 20 + 6 + (y % 2) * 10, y * 17 + 2, x * 20 + (y % 2) * 10, y * 17 + 10, x * 20 - 6 + (y % 2) * 10, y * 17 + 2]); c.fill(); }
  if (kind === 2) for (let y = 0; y < 6; y++) for (let x = 0; x < 19; x++) dot(c, x * 20 + (y % 2) * 10, y * 16 + 6, 4, a);
  if (kind === 3) { c.lineWidth = 3; for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) { c.beginPath(); c.arc(x * 30 + (y % 2) * 15, y * 17 + 4, 13, 0.15, Math.PI - 0.15); c.stroke(); } }
  if (kind === 4) for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) { const X = x * 24 + (y % 2) * 12, Y = y * 20 + 8; c.beginPath(); c.ellipse(X - 3, Y, 2.6, 6, 0.6, 0, 7); c.ellipse(X + 3, Y, 2.6, 6, -0.6, 0, 7); c.fill(); }
  if (kind === 5) { c.lineWidth = 7; for (let x = -90; x < W + 20; x += 30) { c.beginPath(); c.moveTo(x, CLEAR); c.lineTo(x + 45, 0); c.lineTo(x + 90, CLEAR); c.stroke(); } }
  if (kind === 6) { c.lineWidth = 2; for (let y = 0; y < 5; y++) { c.strokeRect(-2, y * 18, W + 4, 18); for (let x = 0; x < 11; x++) { c.beginPath(); c.moveTo(x * 36 + (y % 2) * 18, y * 18); c.lineTo(x * 36 + (y % 2) * 18, y * 18 + 18); c.stroke(); } } }
}

/** Quiet furniture in the wallpaper's own hue, so that anything outlined in ink matters. */
function props(c: Ctx, look: Look, f: number, night: boolean) {
  const base = look.rooms[f % 5], d = shade(base, night ? -0.28 : -0.2), l = shade(base, night ? 0.24 : 0.5);
  const at = [[92, 250], [150, 292], [70, 210], [120, 262], [180, 84]][f % 5];
  c.lineWidth = 3; c.strokeStyle = d; c.fillStyle = l;
  const [p, q] = at;
  if (look.props === 'home') {
    if (f % 2 === 0) { // window
      rr(c, p - 22, 14, 44, 42, 3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(p, 14); c.lineTo(p, 56); c.moveTo(p - 22, 35); c.lineTo(p + 22, 35); c.stroke();
      if (night) { c.beginPath(); c.arc(p + 11, 24, 5, 0, 7); c.fillStyle = GOLD; c.fill(); }
    } else { rr(c, p - 16, 12, 32, 38, 2); c.fill(); c.stroke(); c.fillStyle = d; c.beginPath(); c.arc(p, 27, 6.5, 0, 7); c.fill(); c.beginPath(); c.arc(p, 45, 11, Math.PI, 0); c.fill(); }
    if (f % 3 === 0) { c.fillStyle = l; c.beginPath(); c.arc(q, 28, 13, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(q, 28); c.lineTo(q, 20); c.moveTo(q, 28); c.lineTo(q + 6, 31); c.stroke(); }
    else if (f % 3 === 1) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, 14); c.stroke(); poly(c, [q - 7, 14, q + 7, 14, q + 15, 28, q - 15, 28]); c.fillStyle = l; c.fill(); c.stroke(); }
    else { c.fillStyle = d; c.fillRect(q - 26, 38, 52, 4); [0, 1, 2, 3].forEach((i) => c.fillRect(q - 22 + i * 9, 20 + (i % 2) * 4, 6, 18 - (i % 2) * 4)); }
  } else if (look.props === 'motel') {
    rr(c, p - 16, 22, 32, 68, 2); c.fill(); c.stroke(); dot(c, p + 9, 58, 2.6, d); c.fillStyle = d; c.font = '700 13px sans-serif'; c.textAlign = 'center'; c.fillText(String(5 - (f % 5)) + '04', p, 40);
    rr(c, q - 30, 14, 60, 34, 3); c.fillStyle = l; c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(q - 30, 21 + i * 7); c.lineTo(q + 30, 21 + i * 7); c.stroke(); }
  } else if (look.props === 'sea') {
    for (const [X, s] of [[p, 1], [q, -1]] as const) { c.beginPath(); c.ellipse(X, 34, 15, 9, 0, 0, 7); c.fillStyle = l; c.fill(); poly(c, [X - 13 * s, 34, X - 25 * s, 25, X - 25 * s, 43]); c.fill(); dot(c, X + 8 * s, 32, 2, d); }
    c.strokeStyle = d; c.lineWidth = 5; c.lineCap = 'round'; for (const X of [p + 50, q + 40]) { c.beginPath(); c.moveTo(X, CLEAR); c.bezierCurveTo(X - 12, 74, X + 12, 62, X, 44); c.stroke(); }
    for (let i = 0; i < 5; i++) { c.beginPath(); c.lineWidth = 2; c.arc(30 + i * 71, 14 + ((i * 37 + f * 11) % 50), 3 + (i % 3), 0, 7); c.stroke(); }
  } else {
    c.beginPath(); c.arc(p, 34, 18, Math.PI, 0); c.lineTo(p + 18, 90); c.lineTo(p - 18, 90); c.closePath(); c.fillStyle = d; c.fill();
    c.fillStyle = l; c.beginPath(); c.arc(q, 30, 10, 0, 7); c.fill(); c.fillRect(q - 6, 36, 12, 8); dot(c, q - 4, 30, 2.8, d); dot(c, q + 4, 30, 2.8, d);
  }
}

/** One storey: room, slab with its exit gap, side walls. Static, so callers cache it. */
export function drawFloor(c: Ctx, theme: string, night: boolean, f: number, last: boolean, bare = false) {
  const look = lookOf(theme, night), flip = f % 2 === 1;
  c.save(); c.beginPath(); c.rect(0, 0, W, CLEAR); c.clip();
  wallpaper(c, look.prints[f % 5], look.rooms[f % 5], night); if (!bare) props(c, look, f, night);
  c.fillStyle = shade(look.rooms[f % 5], night ? -0.3 : -0.16); c.fillRect(0, CLEAR - 7, W, 7);
  c.fillStyle = 'rgba(42,24,56,.16)'; c.fillRect(0, 0, W, 5); c.restore();
  if (last) door(c, flip ? 20 : W - 20, night);
  const gapL = !last && flip ? SLOT : 0, gapR = !last && !flip ? SLOT : 0;
  if (!last) { // the shaft down
    c.fillStyle = shade(look.rooms[(f + 1) % 5], night ? -0.35 : -0.22); c.fillRect(flip ? 0 : W - SLOT, CLEAR, SLOT, 14);
  }
  c.beginPath(); c.rect(gapL, CLEAR, W - gapL - gapR, 14); ink(c, look.slab);
  c.fillStyle = shade(look.slab, 0.25); c.fillRect(gapL + 2, CLEAR + 1.5, W - gapL - gapR - 4, 3);
  c.beginPath(); c.rect(-9, 0, 9, PITCH); ink(c, look.wall); c.beginPath(); c.rect(W, 0, 9, PITCH); ink(c, look.wall);
}
function door(c: Ctx, x: number, night: boolean) {
  c.beginPath(); c.arc(x, 48, 17, Math.PI, 0); c.lineTo(x + 17, CLEAR); c.lineTo(x - 17, CLEAR); c.closePath(); ink(c, '#38b27a');
  c.beginPath(); c.arc(x, 49, 11, Math.PI, 0); c.lineTo(x + 11, 58); c.lineTo(x - 11, 58); c.closePath(); ink(c, night ? '#ffe28a' : '#d9fbe9', 2);
  dot(c, x + 10, 72, 2.6, GOLD);
}
export function drawRoof(c: Ctx, theme: string, night: boolean) {
  const look = lookOf(theme, night);
  c.beginPath(); c.rect(5, -46, 30, 40); ink(c, look.wall); c.beginPath(); c.rect(1, -50, 38, 8); ink(c, look.slab);
  poly(c, [-20, 0, 40, -34, W - 34, -34, W + 20, 0]); ink(c, look.roof);
  c.save(); c.clip(); c.strokeStyle = shade(look.roof, -0.22); c.lineWidth = 2.5;
  for (let y = 0; y < 4; y++) for (let x = -2; x < 26; x++) { c.beginPath(); c.arc(x * 16 + (y % 2) * 8, -34 + y * 10, 8, 0.2, Math.PI - 0.2); c.stroke(); }
  c.restore(); c.fillStyle = INK; c.fillRect(8, -35, 24, 35);
}
export function drawBase(c: Ctx, theme: string, night: boolean) { c.beginPath(); c.rect(-18, HOUSE_H, W + 36, 10); ink(c, lookOf(theme, night).slab); }

// ---- traps. Origin: centre of the slot, floor level; dir = running direction on screen.
export function drawTrap(c: Ctx, t: string, s: number, ft: number, trig: number, dir: number, still = false) {
  c.lineCap = 'round';
  switch (t) {
    case 'spikes': for (const x of [-10, 0, 10]) { poly(c, [x - 6, 0, x, -15, x + 6, 0]); ink(c, DANGER, 2); } break;
    case 'cactus':
      rr(c, -6, -32, 12, 33, 6); ink(c, DANGER); rr(c, -14, -21, 6, 11, 3); ink(c, DANGER, 2); rr(c, 8, -26, 6, 12, 3); ink(c, DANGER, 2);
      c.strokeStyle = WHITE; c.lineWidth = 1.6; for (const y of [-26, -18, -10]) { c.beginPath(); c.moveTo(-2, y); c.lineTo(2, y - 2); c.stroke(); } break;
    case 'blade': c.beginPath(); c.moveTo(0, -CLEAR); c.lineTo(0, -58); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.moveTo(-13, -56); c.quadraticCurveTo(0, -66, 13, -56); c.quadraticCurveTo(11, -34, 0, -29); c.quadraticCurveTo(-11, -34, -13, -56); c.closePath(); ink(c, DANGER); break;
    case 'saw': {
      const o = still ? 0 : sawOffset(ft, s) * dir;
      c.beginPath(); c.moveTo(-28, 1); c.lineTo(28, 1); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      c.save(); c.translate(o, -8); c.rotate(ft * 0.3 * dir); c.beginPath();
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, r = i % 2 ? 8 : 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); ink(c, DANGER, 2); dot(c, 0, 0, 3, WHITE); c.restore(); break;
    }
    case 'popper': {
      const up = still ? 1 : trig < 0 ? 0 : Math.min(1, (ft - trig) / 5);
      if (up > 0) for (const x of [-9, 0, 9]) { poly(c, [x - 5, 0, x, -19 * up, x + 5, 0]); ink(c, DANGER, 2); }
      c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-13, 3); c.lineTo(-5, 5); c.lineTo(2, 3); c.lineTo(12, 5.5); c.stroke(); break;
    }
    case 'stomper': {
      const h = still ? 40 : stompHeight(ft, s), sh = !still && h === 62 && (ft + s * 37) % 88 > 30 ? Math.sin(ft * 2) * 1.2 : 0;
      c.beginPath(); c.rect(-4, -CLEAR, 8, CLEAR - h - 20); ink(c, STEEL, 2);
      rr(c, -15 + sh, -h - 24, 30, 24, 3); ink(c, DANGER); c.fillStyle = WHITE; dot(c, -6 + sh, -h - 14, 3, WHITE); dot(c, 6 + sh, -h - 14, 3, WHITE); dot(c, -6 + sh, -h - 13, 1.5, INK); dot(c, 6 + sh, -h - 13, 1.5, INK);
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-10 + sh, -h - 20); c.lineTo(-3 + sh, -h - 17.5); c.moveTo(10 + sh, -h - 20); c.lineTo(3 + sh, -h - 17.5); c.stroke(); break;
    }
    case 'flame': {
      const p = still ? 2 : flamePhase(ft, s);
      if (p === 2) { const w = still ? 0 : Math.sin(ft * 0.9) * 2; c.beginPath(); c.moveTo(-8, -3); c.quadraticCurveTo(-13 + w, -24, -3, -32); c.quadraticCurveTo(-3, -40, w, -49); c.quadraticCurveTo(12, -32, 9, -20); c.quadraticCurveTo(13, -12, 8, -3); c.closePath(); ink(c, DANGER, 2); c.beginPath(); c.moveTo(-4, -4); c.quadraticCurveTo(-5, -16, w, -26); c.quadraticCurveTo(6, -14, 4, -4); c.closePath(); c.fillStyle = GOLD; c.fill(); }
      if (p === 1) { dot(c, -2, -9 - (ft % 5), 2.4, GOLD); dot(c, 3, -7 - ((ft + 2) % 6), 1.8, DANGER); }
      rr(c, -11, -5, 22, 7, 2); ink(c, STEEL, 2); break;
    }
    case 'spring': {
      const k = trig >= 0 && ft - trig < 12 ? 9 : 0; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, 0); for (let i = 1; i < 4; i++) c.lineTo(i % 2 ? 6 : -6, -i * (2.2 + k / 3)); c.stroke();
      rr(c, -12, -11 - k, 24, 5, 2.5); ink(c, '#4aa8ff', 2); break;
    }
    case 'glue': c.beginPath(); c.moveTo(-19, 1); c.quadraticCurveTo(-17, -6, -8, -4); c.quadraticCurveTo(-3, -9, 4, -4); c.quadraticCurveTo(14, -7, 19, 1); c.closePath(); ink(c, '#8fdc4f', 2); dot(c, -5, -2, 1.6, WHITE); break;
    case 'gem': break;
  }
}
export function drawGem(c: Ctx, h: number, time: number) {
  const y = -h - 11 + Math.sin(time / 14) * 1.5; poly(c, [0, y - 9, 8, y - 1, 0, y + 9, -8, y - 1]); ink(c, GOLD, 2.2); poly(c, [0, y - 6, 3, y - 1, 0, y + 4, -3, y - 1]); c.fillStyle = WHITE; c.fill();
}

// ---- runners. Origin: feet; faces right, callers flip.
export interface Pose { run: number; air: number; blink?: boolean; x?: boolean }
export function drawRunner(c: Ctx, id: string, p: Pose) {
  const swing = p.air ? 0.9 : Math.sin(p.run) * 1, bob = p.air ? 0 : Math.abs(Math.cos(p.run)) * 1.6;
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.2;
  if (id !== 'ghost') for (const k of [swing, -swing]) { c.beginPath(); c.moveTo(k * 1.5, -8); c.lineTo(k * 6, p.air ? -2.5 : -Math.max(0, -k) * 3); c.lineTo(k * 6 + 3, p.air ? -2.5 : -Math.max(0, -k) * 3); c.stroke(); }
  c.save(); c.translate(0, -bob);
  let ex = 3, ey = -17;
  switch (id) {
    case 'ghost': c.beginPath(); c.moveTo(-10, -1 - Math.sin(p.run) * 2); c.lineTo(-10, -16); c.arc(0, -16, 10, Math.PI, 0); c.lineTo(10, -1 + Math.sin(p.run) * 2); c.lineTo(5, -5); c.lineTo(0, -1); c.lineTo(-5, -5); c.closePath(); ink(c, '#fdfbff'); break;
    case 'moon': c.beginPath(); c.arc(0, -16, 11, 0, 7); ink(c, '#ffe58a'); dot(c, -5, -20, 2.3, '#e8c357'); dot(c, -4, -11, 1.7, '#e8c357'); dot(c, 5, -9, 1.5, '#e8c357'); break;
    case 'toast': c.beginPath(); c.moveTo(-9, -6); c.lineTo(-9, -18); c.bezierCurveTo(-14, -28, 14, -28, 9, -18); c.lineTo(9, -6); c.closePath(); ink(c, '#f6c98a'); rr(c, -4, -25, 8, 5, 1.5); ink(c, '#ffe45c', 1.6); ey = -15; break;
    case 'teapot': c.beginPath(); c.arc(-9, -15, 5, 0.6, 5.6); c.lineWidth = 4.6; c.stroke(); poly(c, [7, -12, 16, -21, 13, -10]); ink(c, '#6fc3f2', 2); c.beginPath(); c.ellipse(0, -14, 10, 9, 0, 0, 7); ink(c, '#6fc3f2'); rr(c, -6, -25, 12, 4, 2); ink(c, WHITE, 2); dot(c, 0, -27, 2.2, INK); ey = -15; break;
    case 'bomb': c.beginPath(); c.arc(0, -15, 10.5, 0, 7); ink(c, '#4b4660'); c.beginPath(); c.moveTo(2, -25); c.quadraticCurveTo(4, -32, -4, -31); c.lineWidth = 2.4; c.strokeStyle = '#b9764c'; c.stroke(); dot(c, -5, -31, 3 + Math.sin(p.run * 2), GOLD); break;
    case 'reaper': c.beginPath(); c.moveTo(-9, -3); c.quadraticCurveTo(-13, -27, 1, -30); c.quadraticCurveTo(13, -26, 9, -3); c.closePath(); ink(c, '#4a3a6b'); c.beginPath(); c.ellipse(3, -18, 6, 7, 0, 0, 7); ink(c, '#fdfbff', 1.8); c.beginPath(); c.moveTo(-10, -1); c.lineTo(-6, -32); c.lineWidth = 2.6; c.strokeStyle = '#b9764c'; c.stroke(); c.beginPath(); c.moveTo(-6, -32); c.quadraticCurveTo(-17, -33, -18, -24); c.quadraticCurveTo(-13, -29, -6, -29); c.closePath(); ink(c, STEEL, 1.8); ex = 3.5; ey = -18; break;
    default: c.beginPath(); c.moveTo(-9, -12); c.bezierCurveTo(-9, -32, 9, -32, 9, -12); c.bezierCurveTo(9, -2, -9, -2, -9, -12); c.closePath(); ink(c, '#fffaf3');
      c.beginPath(); c.moveTo(-9, -11); c.quadraticCurveTo(0, -6, 9, -11); c.lineWidth = 4.4; c.strokeStyle = GOLD; c.stroke(); poly(c, [-8, -12, -17, -15 + Math.sin(p.run) * 2, -15, -9 + Math.sin(p.run) * 2]); ink(c, GOLD, 1.6); ey = -18;
  }
  const w = id === 'bomb';
  if (p.x) { c.strokeStyle = w ? WHITE : INK; c.lineWidth = 1.9; for (const x of [ex - 4, ex + 3.4]) { c.beginPath(); c.moveTo(x - 2, ey - 2); c.lineTo(x + 2, ey + 2); c.moveTo(x + 2, ey - 2); c.lineTo(x - 2, ey + 2); c.stroke(); } }
  else for (const x of [ex - 3.6, ex + 3.6]) { c.beginPath(); c.ellipse(x, ey, 1.9, p.blink ? 0.5 : p.air ? 3.4 : 2.8, 0, 0, 7); c.fillStyle = w ? WHITE : INK; c.fill(); }
  c.restore();
}

/** What is left where you died. */
export function drawStone(c: Ctx, id: string) {
  switch (id) {
    case 'skull': c.beginPath(); c.arc(0, -10, 7.5, 0, 7); ink(c, WHITE, 2); rr(c, -4, -5, 8, 5, 1.5); ink(c, WHITE, 1.8); dot(c, -3, -10, 2, INK); dot(c, 3, -10, 2, INK); break;
    case 'duck': c.beginPath(); c.ellipse(-1, -6, 9, 6, 0, 0, 7); ink(c, GOLD, 2); c.beginPath(); c.arc(4, -14, 5, 0, 7); ink(c, GOLD, 2); poly(c, [8, -15, 13, -13, 8, -11]); ink(c, '#ff8b3d', 1.5); dot(c, 5, -15, 1.2, INK); break;
    case 'wetfloor': poly(c, [-8, 0, -3, -20, 3, -20, 8, 0]); ink(c, '#ffe45c', 2); c.fillStyle = INK; c.fillRect(-1.3, -15, 2.6, 7); dot(c, 0, -4.4, 1.6, INK); break;
    case 'flowers': c.strokeStyle = '#38b27a'; c.lineWidth = 2; for (const [x, y] of [[-6, -13], [0, -17], [6, -13]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(x, y); c.stroke(); } dot(c, -6, -14, 4, '#ff9eb5'); dot(c, 0, -18, 4.4, '#cdb6f5'); dot(c, 6, -14, 4, '#a3cdfa'); for (const [x, y] of [[-6, -14], [0, -18], [6, -14]]) dot(c, x, y, 1.6, GOLD); break;
    default: c.beginPath(); c.moveTo(-7, 0); c.lineTo(-7, -10); c.arc(0, -10, 7, Math.PI, 0); c.lineTo(7, 0); c.closePath(); ink(c, '#cfc8dc', 2); c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -13); c.lineTo(0, -5); c.moveTo(-3, -10); c.lineTo(3, -10); c.stroke();
  }
}
