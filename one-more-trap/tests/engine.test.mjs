import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, hand, LETHAL, replay, SLOTS, step, towerCourse, TRAPS, validInputs } from '../tgcloud/lib/engine.js';
import { dailyCourse, dailyScore, dailySpeed, dailyTier, decode, houseTraps } from '../tgcloud/lib/courses.js';
import { LAYOUTS } from '../tgcloud/lib/floors.js';
import { solveFloor } from '../tgcloud/lib/solver.js';
import { play, solveTower } from './helpers.mjs';

test('an empty house is crossed without touching the screen, in under 20 seconds', () => {
  const s = replay(towerCourse([]), []);
  assert.ok(s.won); assert.ok(s.tick < 1200, String(s.tick));
});
test('each lethal trap kills a runner who never jumps, except the hanging blade', () => {
  for (const t of LETHAL) {
    const died = Array.from({ length: 7 }, (_, i) => replay(towerCourse([{ f: 0, s: i + 1, t }]), []).dead);
    if (t === 'blade') assert.ok(died.every((d) => !d)); else assert.ok(died.some(Boolean), t);
  }
});
test('the killer is reported by its index in the tower', () => {
  const s = replay(towerCourse([{ f: 0, s: 3, t: 'glue' }, { f: 1, s: 4, t: 'spikes' }]), []);
  assert.equal(s.killer.i, 1);
});
test('every single trap can be survived in at least one slot', () => {
  for (const t of TRAPS) assert.ok([1, 2, 3, 4, 5, 6, 7].some((s) => solveFloor([{ t, s }]) >= 0), t);
});
test('replay is deterministic and state stays integer', () => {
  const traps = houseTraps('h77'), inputs = solveTower(traps);
  const a = replay(towerCourse(traps), inputs), b = replay(towerCourse(traps), inputs);
  assert.deepEqual([a.tick, a.x, a.y, a.won], [b.tick, b.x, b.y, true]);
  const s = createSim(towerCourse(traps));
  for (let i = 0; i < 300; i++) { step(s); assert.ok(Number.isInteger(s.x) && Number.isInteger(s.y) && Number.isInteger(s.vy)); }
});
test('malformed input lists are rejected', () => {
  for (const bad of [null, {}, 'x', [1, 1], [3, 2], [-1], [1.5], [NaN], ['1'], [1e9], Array.from({ length: 1501 }, (_, i) => i)]) assert.equal(validInputs(bad), false);
  assert.ok(validInputs([])); assert.ok(validInputs([0, 5, 9]));
});
test('every baked layout is solvable with slack at every speed it can appear at', () => {
  for (let i = 0; i < 60; i++) {
    const tier = dailyTier(i), v = dailySpeed(i);
    for (const k of LAYOUTS[tier]) assert.ok(solveFloor(decode(k), v) >= 0, `tier ${tier} ${k} at ${v}`);
  }
});
test('two hundred generated houses can all be survived', () => {
  for (let i = 0; i < 200; i++) {
    const t = houseTraps(`h${i}`);
    assert.ok(t.length >= 2 && t.length <= 12, `h${i} ${t.length}`);
    assert.equal(new Set(t.map((x) => `${x.f}:${x.s}`)).size, t.length);
    assert.ok(solveTower(t), `h${i}`);
  }
});
test('the daily fall is the same for everyone, differs by day and goes at least 30 floors deep', () => {
  const a = dailyCourse(20000), b = dailyCourse(20000), c = dailyCourse(20001);
  const j = (x) => JSON.stringify(Array.from({ length: 30 }, (_, i) => x.floor(i)));
  assert.equal(j(a), j(b)); assert.notEqual(j(a), j(c));
  const r = play(dailyCourse(20000), { floors: 30 });
  assert.ok(r); const s = replay(dailyCourse(20000), r.inputs);
  assert.ok(s.dead); assert.ok(s.floors >= 30); assert.ok(dailyScore(s) >= 300);
});
test('gems never share a slot with a trap', () => {
  for (let d = 0; d < 20; d++) { const c = dailyCourse(d); for (let i = 0; i < 40; i++) { const f = c.floor(i); assert.equal(new Set(f.map((t) => t.s)).size, f.length); assert.ok(f.every((t) => t.s > 0 && t.s < SLOTS - 1)); } }
});
test('hands hold three different traps, at least one lethal, and are stable', () => {
  for (let i = 0; i < 300; i++) {
    const h = hand('t' + i, 'me'); assert.equal(new Set(h).size, 3); assert.ok(h.some((t) => LETHAL.includes(t))); assert.deepEqual(h, hand('t' + i, 'me'));
  }
});
