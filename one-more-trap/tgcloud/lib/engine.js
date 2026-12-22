// The game simulation. Shared verbatim by the Mini App and the server.
//
// Everything is integer math on a fixed 60 Hz tick, so a run is fully described
// by the ticks at which the finger went down and up. The client sends that list,
// the server replays it here and decides what really happened.
//
// Coordinates are local to a floor and always run "forward": x grows from the
// entry to the exit whichever way the floor is drawn; y is height above the floor.

export const U = 256;            // sub-units per logical unit
export const W = 360;            // floor length
export const CLEAR = 90;         // floor-to-ceiling clearance
export const SLOT = 40;
export const SLOTS = 9;          // 0 = entry, 8 = exit; traps go in 1..7
export const TOWER_FLOORS = 5;
export const MAX_TRAPS = 20;
export const RUN_H = 22;
export const RUN_HALF = 7;
export const MAX_TICKS = 60 * 60 * 5;
export const MAX_INPUTS = 1500;

const ENTRY_X = 20 * U;
const EXIT_X = 340 * U;
const G = 82, V0 = 1480, CUT = 922, SPRING_V = 1740, GLUE_V0 = 1080;
const GROUND = 563, AIR = 717, GLUE = 282;
const Y_MAX = (CLEAR - RUN_H) * U;
const BUFFER = 7;

/** Trap kinds. Order is part of saved data only through the letter, never the index. */
export const TRAPS = ['spikes', 'cactus', 'blade', 'saw', 'popper', 'stomper', 'flame', 'spring', 'glue'];
export const LETHAL = ['spikes', 'cactus', 'blade', 'saw', 'popper', 'stomper', 'flame'];

const STOMP = 88, FLAME = 92, SAW = 104;

export function cx(s) { return s * SLOT + SLOT / 2; }

/** Horizontal offset of a saw at floor time ft, in logical units. */
export function sawOffset(ft, s) {
  const p = (ft + s * 31) % SAW, h = SAW / 2;
  const v = p < h ? p : SAW - p;
  return -26 + Math.floor((52 * v) / h);
}
/** Height of the stomper's face above the floor. */
export function stompHeight(ft, s) {
  const p = (ft + s * 37) % STOMP;
  if (p < 42) return 62;
  if (p < 49) return 62 - Math.floor(((p - 41) * 62) / 8);
  if (p < 64) return 0;
  return Math.floor(((p - 64) * 62) / 24);
}
/** 0 = off, 1 = about to fire, 2 = burning. */
export function flamePhase(ft, s) {
  const p = (ft + s * 29) % FLAME;
  return p < 40 ? 0 : p < 54 ? 1 : 2;
}

/** Lethal box [x0, x1, y0, y1] in logical units, or null when harmless right now. */
export function hurtBox(t, s, ft, trig) {
  const c = cx(s);
  switch (t) {
    case 'spikes': return [c - 11, c + 11, 0, 12];
    case 'cactus': return [c - 6, c + 6, 0, 30];
    case 'blade': return [c - 11, c + 11, 30, CLEAR];
    case 'saw': { const o = c + sawOffset(ft, s); return [o - 9, o + 9, 0, 17]; }
    case 'popper': return trig >= 0 && ft - trig >= 5 ? [c - 12, c + 12, 0, 16] : null;
    case 'stomper': return [c - 13, c + 13, stompHeight(ft, s), CLEAR];
    case 'flame': return flamePhase(ft, s) === 2 ? [c - 7, c + 7, 0, 46] : null;
    default: return null;
  }
}

/**
 * @typedef {{t:string, s:number, f?:number, h?:number, n?:string, me?:boolean, i?:number}} Item
 * @typedef {{floors:number, floor:(i:number)=>Item[], speed:(i:number)=>number}} Course
 */

/** @param {Item[]} traps @returns {Course} */
export function towerCourse(traps) {
  /** @type {Item[][]} */
  const by = Array.from({ length: TOWER_FLOORS }, () => []);
  traps.forEach((t, i) => { const f = by[t.f ?? -1]; if (f) f.push({ ...t, i }); });
  return { floors: TOWER_FLOORS, floor: (i) => by[i] || [], speed: () => 100 };
}

/** @param {Course} course */
export function createSim(course) {
  const sim = {
    course, tick: 0, floor: 0, ft: 0,
    x: ENTRY_X, y: CLEAR * U, vy: 0, ground: false, moving: false,
    held: false, buf: 0, glued: false,
    /** @type {Item[]} */ items: course.floor(0),
    /** @type {number[]} */ trig: [],
    /** @type {boolean[]} */ got: [],
    gems: 0, floors: 0, dead: false, won: false,
    /** @type {Item|null} */ killer: null,
    /** @type {string[]} */ fx: [],
  };
  enter(sim, 0);
  return sim;
}

function enter(sim, f) {
  sim.floor = f; sim.ft = 0;
  sim.x = ENTRY_X; sim.y = CLEAR * U; sim.vy = 0;
  sim.ground = false; sim.moving = false; sim.buf = 0; sim.glued = false;
  sim.items = sim.course.floor(f);
  sim.trig = sim.items.map(() => -1);
  sim.got = sim.items.map(() => false);
}

function jump(sim) {
  sim.vy = sim.glued ? GLUE_V0 : V0;
  if (!sim.held && sim.vy > CUT) sim.vy = CUT;
  sim.ground = false; sim.buf = 0;
  sim.fx.push('jump');
}

/** Finger down / up. Call before step() for the tick it happens on. */
export function press(sim) {
  sim.held = true;
  if (sim.ground && sim.moving) jump(sim); else sim.buf = BUFFER;
}
export function release(sim) {
  sim.held = false;
  if (!sim.ground && sim.moving && sim.vy > CUT) sim.vy = CUT;
}

/** Advance one tick. */
export function step(sim) {
  if (sim.dead || sim.won) return;
  sim.tick++; sim.ft++;
  const m = sim.course.speed(sim.floor);

  if (!sim.ground) {
    sim.y += sim.vy; sim.vy -= G;
    if (sim.y > Y_MAX && sim.moving) { sim.y = Y_MAX; if (sim.vy > 0) sim.vy = 0; }
    if (sim.y <= 0) {
      sim.y = 0; sim.vy = 0; sim.ground = true;
      if (!sim.moving) { sim.moving = true; }
      sim.fx.push('land');
      if (sim.buf > 0) jump(sim);
    }
  }
  if (sim.buf > 0) sim.buf--;

  if (sim.moving) {
    const v = sim.ground ? (sim.glued ? GLUE : GROUND) : AIR;
    sim.x += Math.floor((v * m) / 100);
    if (sim.x > EXIT_X) sim.x = EXIT_X;
  }

  sim.glued = false;
  const px = sim.x, py = sim.y;
  const l = px - RUN_HALF * U, r = px + RUN_HALF * U, b = py + U, t = py + RUN_H * U;
  for (let i = 0; i < sim.items.length; i++) {
    const it = sim.items[i], c = cx(it.s) * U;
    if (it.t === 'gem') {
      const h = (it.h || 0) * U;
      if (!sim.got[i] && r > c - 8 * U && l < c + 8 * U && t > h + 2 * U && b < h + 20 * U) {
        sim.got[i] = true; sim.gems++; sim.fx.push('gem');
      }
      continue;
    }
    if (it.t === 'glue') {
      if (sim.ground && px > c - 18 * U && px < c + 18 * U) sim.glued = true;
      continue;
    }
    if (it.t === 'spring') {
      if (sim.ground && px > c - 7 * U && px < c + 7 * U) {
        sim.vy = SPRING_V; sim.ground = false; sim.trig[i] = sim.ft; sim.fx.push('spring');
      }
      continue;
    }
    if (it.t === 'popper' && sim.trig[i] < 0 && sim.moving && px > c - 34 * U) {
      sim.trig[i] = sim.ft; sim.fx.push('pop');
    }
    const box = hurtBox(it.t, it.s, sim.ft, sim.trig[i]);
    if (box && r > box[0] * U && l < box[1] * U && t > box[2] * U && b < box[3] * U) {
      sim.dead = true; sim.killer = it; sim.fx.push('die');
      return;
    }
  }

  if (sim.x >= EXIT_X && sim.ground) {
    sim.floors++;
    if (sim.floor + 1 >= sim.course.floors) { sim.won = true; sim.fx.push('win'); }
    else { sim.fx.push('floor'); enter(sim, sim.floor + 1); }
  }
}

/** Shape check for a run coming over the wire: strictly increasing tick numbers. */
export function validInputs(a) {
  if (!Array.isArray(a) || a.length > MAX_INPUTS) return false;
  let p = -1;
  for (const v of a) {
    if (!Number.isInteger(v) || v <= p || v > MAX_TICKS) return false;
    p = v;
  }
  return true;
}

/**
 * Replay a run: inputs alternate finger-down, finger-up tick numbers.
 * @param {Course} course @param {number[]} inputs
 */
export function replay(course, inputs, maxTicks = MAX_TICKS) {
  const sim = createSim(course);
  let k = 0;
  while (!sim.dead && !sim.won && sim.tick < maxTicks) {
    if (k < inputs.length && inputs[k] === sim.tick) { if (k % 2 === 0) press(sim); else release(sim); k++; }
    step(sim);
    sim.fx.length = 0;
  }
  return sim;
}

// ---- Deterministic randomness -------------------------------------------------

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return h >>> 0;
}
export function rng(seed) {
  let a = seed >>> 0;
  return (n) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

/** The three traps a survivor may choose from. Same tower + same player = same hand. */
export function hand(towerId, ref) {
  const r = rng(hash(`hand:${towerId}:${ref}`));
  const pool = TRAPS.slice(), out = [];
  while (out.length < 3) out.push(pool.splice(r(pool.length), 1)[0]);
  if (!out.some((t) => LETHAL.includes(t))) out[2] = LETHAL[r(LETHAL.length)];
  return out;
}
