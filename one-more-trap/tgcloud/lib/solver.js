// Proves that a floor can be crossed by a human: every jump in the found path
// also survives when made two ticks early or late. Used by the floor generator
// and by the tests; the server never needs it at runtime.
import { createSim, press, release, step } from './engine.js';

const HOLDS = [2, 9, 26];

function clone(s) { return { ...s, trig: s.trig.slice(), got: s.got.slice(), fx: [] }; }

function doJump(s, hold) {
  const c = clone(s);
  press(c);
  for (let i = 0; i < 90; i++) {
    if (i === hold) release(c);
    step(c);
    if (c.dead || c.won || (c.ground && i > 0)) break;
  }
  if (c.held) release(c);
  return c;
}

/** @returns {number} number of jumps in a robust solution, or -1 */
export function solveFloor(items, speed = 100, slack = 2, budget = 6000) {
  const course = { floors: 1, floor: () => items, speed: () => speed };
  let s = createSim(course);
  while (!s.moving) step(s);
  const seen = new Set();
  let n = 0;
  const dfs = (s, jumps) => {
    // Walk forward collecting every grounded state, then try jumps latest-first.
    const line = [];
    let c = clone(s);
    while (c.ground && !c.dead && !c.won) { line.push(c); const d = clone(c); step(d); c = d; }
    if (c.won) return jumps;
    if (!c.dead && !c.ground) { // a spring took over
      while (!c.dead && !c.won && !c.ground) step(c);
      if (c.won) return jumps;
      if (!c.dead) { const r = visit(c, jumps); if (r >= 0) return r; }
    }
    for (let i = line.length - 1 - slack; i >= slack; i -= 2) {
      for (const h of HOLDS) {
        if (++n > budget) return -1;
        const a = doJump(line[i], h);
        if (a.dead) continue;
        if (slack && (doJump(line[i - slack], h).dead || doJump(line[i + slack], h).dead)) continue;
        if (a.won) return jumps + 1;
        const r = visit(a, jumps + 1);
        if (r >= 0) return r;
      }
    }
    return -1;
  };
  const visit = (c, j) => {
    const k = `${c.ft}:${c.x >> 8}`;
    if (seen.has(k)) return -1;
    seen.add(k);
    return dfs(c, j);
  };
  return dfs(s, 0);
}
