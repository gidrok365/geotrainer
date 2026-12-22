// Courses built from the baked, solver-verified layouts.
import { TRAPS, TOWER_FLOORS, hash, rng, towerCourse } from './engine.js';
import { LAYOUTS } from './floors.js';

/** @param {string} key @returns {{t:string,s:number,f?:number,h?:number}[]} */
export function decode(key) {
  const out = [];
  for (let i = 0; i < key.length; i += 2) out.push({ t: TRAPS[+key[i]], s: +key[i + 1] });
  return out;
}

/** Speed in percent. Stays inside the range each tier was verified for. */
export function dailySpeed(i) { return Math.min(140, 100 + 2 * Math.floor(i / 2)); }
export function dailyTier(i) { return i < 3 ? 0 : i < 10 ? 1 : i < 22 ? 2 : 3; }

/** The same endless fall for everybody on a given UTC day. */
export function dailyCourse(day) {
  const memo = new Map();
  return {
    floors: 1e9,
    speed: dailySpeed,
    floor(i) {
      let f = memo.get(i);
      if (f) return f;
      const r = rng(hash(`fall:${day}:${i}`));
      const tier = LAYOUTS[dailyTier(i)];
      f = decode(tier[r(tier.length)]);
      const free = [2, 3, 4, 5, 6, 7].filter((s) => !f.some((t) => t.s === s));
      const gems = free.length ? 1 + (r(3) === 0 ? 1 : 0) : 0;
      for (let g = 0; g < gems && free.length; g++) {
        f.push({ t: 'gem', s: free.splice(r(free.length), 1)[0], h: r(2) ? 38 : 4 });
      }
      memo.set(i, f);
      return f;
    },
  };
}
export function dailyScore(sim) { return sim.floors * 10 + sim.gems * 5; }

/**
 * A starter tower nobody built: id "h<number>". Exists only as its seed, so an
 * empty server still has endless towers to play.
 */
export function houseTraps(id) {
  const r = rng(hash(`house:${id}`));
  const n = Number(id.slice(1));
  const out = [];
  // The very first towers are gentler; later ones carry a trap on most floors.
  const count = n < 3 ? 2 : 3 + r(2);
  const floors = [0, 1, 2, 3, 4];
  if (n < 3) floors.shift(); // nothing on the first floor while you learn to jump
  for (let k = 0; k < count; k++) {
    const f = floors.splice(r(floors.length), 1)[0];
    const hard = n >= 3 && r(3) === 0;
    const tier = LAYOUTS[hard ? 1 : 0];
    for (const t of decode(tier[r(tier.length)])) out.push({ f, s: t.s, t: t.t });
  }
  return out.sort((a, b) => a.f - b.f || a.s - b.s);
}
export function isHouse(id) { return /^h\d{1,6}$/.test(id); }
export { towerCourse, TOWER_FLOORS };
