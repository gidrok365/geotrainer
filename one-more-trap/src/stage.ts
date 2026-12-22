// The canvas: camera, fixed-step loop, input capture, particles.
import { createSim, cx, press, release, replay, step, towerCourse, TOWER_FLOORS, U, W } from '../tgcloud/lib/engine.js';
import { drawBase, drawFloor, drawGem, drawRoof, drawRunner, drawStone, drawTrap, HOUSE_H, INK, PITCH, ROOF } from './draw';

export interface Trap { f: number; s: number; t: string; n?: string; me?: boolean }
export type Course = ReturnType<typeof towerCourse>;
type Sim = ReturnType<typeof createSim>;
interface Bit { x: number; y: number; vx: number; vy: number; r: number; c: string; life: number }
export interface RunEnd { won: boolean; inputs: number[]; sim: Sim }

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export class Stage {
  private c: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 1;
  private cache = new Map<string, HTMLCanvasElement>();
  private view = { s: 0, x: 0, y: 0 }; private snap = true;
  private sim: Sim | null = null; private px = 0; private py = 0; private pf = 0;
  private acc = 0; private last = 0; private queue: boolean[] = []; private down = false; private log: number[] = [];
  private live = false; private ghost: number[] | null = null; private gk = 0;
  private bits: Bit[] = []; private shake = 0; private corpse: { x: number; y: number; vx: number; vy: number; a: number } | null = null;
  private overAt = 0; private t = 0; private loopEmpty = false; private slow = 0;
  stones: { f: number; x: number }[] = [];
  insets = { top: 56, bottom: 120 };
  night = false; theme = 'house'; runner = 'pip'; stone = 'cross'; endless = false;
  traps: Trap[] = []; pick: { t: string; f: number; s: number } | null = null; picking = false;
  paused = false;
  onEnd: (e: RunEnd) => void = () => {}; onTap: () => void = () => {}; onSlot: (f: number, s: number) => void = () => {};
  onFx: (name: string) => void = () => {}; onStart: () => void = () => {}; onLayout: () => void = () => {};

  constructor(readonly el: HTMLCanvasElement) {
    this.c = el.getContext('2d', { alpha: true })!;
    new ResizeObserver(() => this.resize()).observe(el); this.resize();
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.touch(e.clientX, e.clientY); });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => this.lift());
    window.addEventListener('blur', () => this.lift());
    window.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); this.touch(-1, -1); } });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') this.lift(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    requestAnimationFrame(this.frame);
  }

  // ---- public controls
  load(course: Course, opts: { theme?: string; endless?: boolean; traps?: Trap[] } = {}) {
    this.course = course; this.theme = opts.theme || 'house'; this.endless = !!opts.endless; this.traps = opts.traps || [];
    this.sim = createSim(course); this.sync(); this.live = false; this.ghost = null; this.loopEmpty = false; this.corpse = null; this.bits = [];
    this.pick = null; this.picking = false; this.overAt = 0; this.snap ||= this.endless; if (!this.endless) this.cam = 0;
  }
  course: Course = towerCourse([]); private cam = 0;
  /** Start a run now. */
  go(ghost?: number[]) {
    this.sim = createSim(this.course); this.sync(); this.queue = []; this.log = []; this.down = false; this.corpse = null; this.acc = 0; this.overAt = 0;
    this.live = true; this.ghost = ghost || null; this.gk = 0; if (!ghost) this.onStart();
  }
  /** The menu: the runner strolls through an empty house forever. */
  stroll(theme: string) { this.load(towerCourse([]), { theme }); this.stones = []; this.live = true; this.loopEmpty = true; this.ghost = []; }
  stop() { this.live = false; this.sim = null; }
  get running() { return this.live && !this.ghost; }
  get floors() { return this.sim?.floors || 0; }
  get gems() { return this.sim?.gems || 0; }

  /** Screen rectangle of a storey, for DOM laid over the menu house. */
  floorRect(f: number) { const v = this.target(); return { x: v.x, y: v.y + f * PITCH * v.s, w: W * v.s, h: 90 * v.s, s: v.s }; }

  // ---- input
  private touch(x: number, y: number) {
    if (this.paused) return;
    if (this.picking) {
      const v = this.view, f = Math.floor((y - v.y) / v.s / PITCH), lx = (x - v.x) / v.s;
      if (x >= 0 && f >= 0 && f < TOWER_FLOORS && lx >= 0 && lx < W) this.onSlot(f, Math.floor((f % 2 ? W - lx : lx) / 40));
      return;
    }
    if (this.ghost || !this.live) { if (performance.now() - this.overAt > 380) this.onTap(); return; }
    if (!this.down) { this.down = true; this.queue.push(true); }
  }
  private lift() { if (this.down) { this.down = false; this.queue.push(false); } }

  // ---- loop
  private sync() { const s = this.sim!; this.px = s.x; this.py = s.y; this.pf = s.floor; }
  private frame = (now: number) => {
    requestAnimationFrame(this.frame);
    const dt = Math.min(100, now - (this.last || now)); this.last = now;
    if (document.hidden) return;
    this.t += dt * 0.06;
    if (this.sim && this.live && !this.paused) {
      this.acc += dt * (this.slow > 0 ? 0.35 : 1); this.slow -= dt;
      while (this.acc >= 1000 / 60 && this.live) { this.acc -= 1000 / 60; this.tick(); }
    }
    this.physics(dt / 16.67); this.render();
  };
  private tick() {
    const s = this.sim!; this.sync();
    if (this.ghost) { if (this.gk < this.ghost.length && this.ghost[this.gk] === s.tick) { this.gk % 2 ? release(s) : press(s); this.gk++; } }
    else if (this.queue.length) { const d = this.queue.shift()!; this.log.push(s.tick); d ? press(s) : release(s); }
    step(s);
    for (const f of s.fx) this.effect(f, s);
    s.fx.length = 0;
    if (s.dead || s.won) {
      if (this.loopEmpty) { this.sim = createSim(this.course); this.sync(); return; }
      this.live = false; this.overAt = performance.now();
      const g = !!this.ghost; this.ghost = null;
      if (g) this.onTap(); else this.onEnd({ won: s.won, inputs: this.log, sim: s });
    }
  }
  private sx(f: number, x: number) { return f % 2 ? W - x : x; }
  private effect(n: string, s: Sim) {
    if (this.loopEmpty) return;
    const x = this.sx(s.floor, s.x / U), y = s.floor * PITCH + 90 - s.y / U;
    if (!this.ghost) this.onFx(n);
    if (n === 'land') this.burst(x, y, 3, ['#fff8f6'], 1.2);
    if (n === 'gem') this.burst(x, y - 12, 8, ['#ffc82e', '#fff8f6'], 2.4);
    if (n === 'win') this.burst(x, y - 14, 34, ['#ffc82e', '#38b27a', '#ff9eb5', '#4aa8ff'], 5);
    if (n === 'die') {
      this.stones.push({ f: s.floor, x: Math.max(12, Math.min(348, s.x / U)) }); if (this.stones.length > 14) this.stones.shift();
      this.corpse = { x, y, vx: (s.floor % 2 ? 1 : -1) * 1.6, vy: -6.5, a: 0 }; this.shake = calm ? 0 : 9; this.burst(x, y - 12, 14, ['#f0432a', '#fff8f6', INK], 3.6);
    }
  }
  private burst(x: number, y: number, n: number, cols: string[], v: number) {
    for (let i = 0; i < n; i++) this.bits.push({ x, y, vx: (Math.random() - 0.5) * v * 2, vy: -Math.random() * v * 1.4, r: 1.5 + Math.random() * 2.5, c: cols[i % cols.length], life: 40 + Math.random() * 25 });
  }
  private physics(k: number) {
    for (const b of this.bits) { b.x += b.vx * k; b.y += b.vy * k; b.vy += 0.22 * k; b.life -= k; }
    this.bits = this.bits.filter((b) => b.life > 0);
    if (this.corpse) { const p = this.corpse; p.x += p.vx * k; p.y += p.vy * k; p.vy += 0.36 * k; p.a += 0.16 * k; }
    this.shake = Math.max(0, this.shake - 0.7 * k);
  }

  // ---- drawing
  resize() {
    const r = this.el.getBoundingClientRect(); if (!r.width) return;
    this.w = r.width; this.h = r.height; this.dpr = Math.min(3, devicePixelRatio || 1);
    this.el.width = Math.round(this.w * this.dpr); this.el.height = Math.round(this.h * this.dpr); this.cache.clear(); this.snap = true; this.onLayout();
  }
  /** Drop cached storeys, e.g. after a theme change. */
  repaint() { this.cache.clear(); }
  relayout(now = false) { if (now) this.snap = true; this.onLayout(); }
  private target() {
    const full = ROOF + HOUSE_H + 12, room = this.h - this.insets.top - this.insets.bottom;
    const s = this.endless ? Math.min((this.w - 12) / (W + 18), 1.5) : Math.min((this.w - 16) / (W + 36), room / full);
    const x = (this.w - W * s) / 2;
    return { s, x, y: this.endless ? this.insets.top + 8 + ROOF * s * (this.live || this.overAt ? 0 : 1) : this.insets.top + (room - full * s) / 2 + ROOF * s };
  }
  private storey(f: number, last: boolean, s: number) {
    const key = `${this.loopEmpty}${f % 10}${last}${this.theme}${this.night}${s.toFixed(3)}`; let k = this.cache.get(key);
    if (!k) {
      if (this.cache.size > 24) this.cache.clear();
      const q = s * this.dpr; k = document.createElement('canvas'); k.width = Math.ceil((W + 24) * q); k.height = Math.ceil((PITCH + 4) * q);
      const c = k.getContext('2d')!; c.scale(q, q); c.translate(12, 2); drawFloor(c, this.theme, this.night, f % 10, last, this.loopEmpty); this.cache.set(key, k);
    }
    return k;
  }
  private render() {
    const c = this.c, tv = this.target(), k = this.snap || calm ? 1 : 0.2; this.snap = false;
    const v = this.view; const moving = Math.abs(tv.s - v.s) > 0.002; v.s = moving ? mix(v.s, tv.s, k) : tv.s; v.x = mix(v.x, tv.x, k); v.y = mix(v.y, tv.y, k);
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
    const s = this.sim, a = this.live && !this.paused ? Math.min(1, this.acc / (1000 / 60)) : 1;
    if (this.endless && s) { const want = Math.max(0, (s.floor - 1) * PITCH + (s.floor ? (90 - s.y / U) * 0.6 : 0)); this.cam = mix(this.cam, want, this.overAt || !s.tick ? 1 : 0.1); }
    const j = this.shake ? (Math.random() - 0.5) * this.shake : 0;
    c.translate(v.x + j, v.y + j - (this.endless ? this.cam * v.s : 0)); c.scale(v.s, v.s);
    const first = this.endless ? Math.max(0, Math.floor(this.cam / PITCH) - 1) : 0;
    const end = this.endless ? first + Math.ceil(this.h / v.s / PITCH) + 2 : TOWER_FLOORS;
    if (!first) drawRoof(c, this.theme, this.night);
    if (!this.endless) drawBase(c, this.theme, this.night);
    for (let f = first; f < end; f++) c.drawImage(this.storey(f, !this.endless && f === TOWER_FLOORS - 1, moving ? tv.s : v.s), -12, f * PITCH - 2, W + 24, PITCH + 4);
    for (const g of this.stones) { c.save(); c.translate(this.sx(g.f, g.x), g.f * PITCH + 90); c.globalAlpha = 0.85; c.scale(0.85, 0.85); drawStone(c, this.stone); c.restore(); }
    for (let f = first; f < end; f++) {
      const cur = s && s.floor === f, items = cur ? s!.items : this.course.floor(f), ft = cur ? s!.ft : 0;
      items.forEach((it: any, i: number) => {
        c.save(); c.translate(this.sx(f, cx(it.s)), f * PITCH + 90);
        if (it.t === 'gem') { if (!(cur && s!.got[i])) drawGem(c, it.h || 0, this.t); } else drawTrap(c, it.t, it.s, cur ? ft : 10 + (it.s * 13) % 30, cur ? s!.trig[i] : -1, f % 2 ? -1 : 1, this.picking);
        c.restore();
      });
    }
    if (this.picking) this.slots(c);
    if (s && !this.corpse && !(s.won && !this.loopEmpty) && !this.picking) {
      const same = this.pf === s.floor, x = same ? mix(this.px, s.x, a) : s.x, y = same ? mix(this.py, s.y, a) : s.y;
      const waiting = !s.tick, dir = s.floor % 2 ? -1 : 1;
      c.save(); c.translate(this.sx(s.floor, x / U), s.floor * PITCH + 90 - y / U + (waiting ? 2 : 0)); c.scale(dir, 1);
      drawRunner(c, this.runner, { run: s.ground ? s.x / U / 6 : 0.6, air: s.ground ? 0 : 1, blink: Math.floor(this.t / 9) % 17 === 0 }); c.restore();
    }
    if (this.corpse) { c.save(); c.translate(this.corpse.x, this.corpse.y - 14); c.rotate(this.corpse.a); c.translate(0, 14); drawRunner(c, this.runner, { run: 0.6, air: 1, x: true }); c.restore(); }
    for (const b of this.bits) { c.globalAlpha = Math.min(1, b.life / 15); c.fillStyle = b.c; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  private slots(c: CanvasRenderingContext2D) {
    for (let f = 0; f < TOWER_FLOORS; f++) for (let i = 1; i < 8; i++) {
      if (this.traps.some((t) => t.f === f && t.s === i)) continue;
      const x = this.sx(f, cx(i)), y = f * PITCH + 90, on = this.pick && this.pick.f === f && this.pick.s === i;
      if (on) { c.save(); c.translate(x, y); const z = 1 + Math.sin(this.t / 6) * 0.05; c.scale(z, z); drawTrap(c, this.pick!.t, i, 0, -1, 1, true); c.restore(); }
      c.beginPath(); c.roundRect(x - 15, y - 32, 30, 28, 7);
      if (on) { c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.stroke(); continue; }
      c.fillStyle = this.night ? 'rgba(255,248,246,.22)' : 'rgba(255,255,255,.5)'; c.fill();
      c.fillStyle = this.night ? '#fff8f6' : INK; c.fillRect(x - 5, y - 19.2, 10, 2.4); c.fillRect(x - 1.2, y - 23, 2.4, 10);
    }
  }
}

/** A finished house as a picture, for the result card. */
export function houseImage(c: CanvasRenderingContext2D, traps: Trap[], theme: string, night: boolean, runner: string) {
  drawRoof(c, theme, night); drawBase(c, theme, night);
  for (let f = 0; f < TOWER_FLOORS; f++) { c.save(); c.translate(0, f * PITCH); drawFloor(c, theme, night, f, f === TOWER_FLOORS - 1); c.restore(); }
  for (const t of traps) { c.save(); c.translate(t.f % 2 ? W - cx(t.s) : cx(t.s), t.f * PITCH + 90); drawTrap(c, t.t, t.s, 0, -1, 1, t.t !== 'popper'); c.restore(); }
  c.save(); c.translate(62, 90 - 34); drawRunner(c, runner, { run: 0.6, air: 1 }); c.restore();
}
export { replay };
