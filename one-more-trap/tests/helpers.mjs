import * as schema from '../tgcloud/schema.js';
import { emulator, kv } from '../dev/sdk.mjs';
import { callEndpoint, signInitData } from '../dev/platform.mjs';
import { createSim, press, release, step, towerCourse } from '../tgcloud/lib/engine.js';

export { emulator, kv };
export const OWNER = 900;
export async function fresh(payments = 'on') {
  await emulator.reset(schema);
  await kv.set('config', { owner: OWNER, bot: 'testbot', payments });
}
export const person = (id, name = `P${id}`, extra = {}) => ({ id, first_name: name, language_code: 'en', ...extra });
export async function call(user, name, input = {}, init = {}) {
  const r = await callEndpoint(name, input, signInitData({ user, ...init }));
  if (r.status !== 200) throw Object.assign(new Error(r.body.description), { status: r.status, code: r.body.parameters?.code });
  return r.body.result;
}
export async function update(type, payload) {
  await (await import(`../tgcloud/handlers/${type}.js`)).default(payload, { update: { [type]: payload } });
}

/** A bot that finds an input list winning (or, for falls, getting far on) a course. */
export function play(course, { floors = course.floors } = {}) {
  const inputs = [];
  let sim = createSim(course);
  const HOLDS = [2, 9, 26];
  for (let f = 0; f < floors; f++) {
    const base = snap(sim);
    const found = crossFloor(base, f + 1);
    if (!found) return null;
    for (const v of found.log) inputs.push(v);
    sim = found.sim;
    if (sim.won) break;
  }
  return { inputs, sim };
  function snap(s) { return { ...s, trig: s.trig.slice(), got: s.got.slice(), fx: [] }; }
  function crossFloor(start, target) {
    const seen = new Set(); let budget = 20000;
    const go = (s, log) => {
      const line = []; let c = snap(s);
      while (!c.dead && !c.won && c.floors < target) { if (c.ground && c.moving) line.push(snap(c)); step(c); }
      if (!c.dead) return { sim: c, log };
      for (let i = line.length - 1; i >= 0; i--) for (const h of HOLDS) {
        if (--budget < 0) return null;
        const a = snap(line[i]), l = [...log, a.tick];
        press(a);
        let k = 0;
        for (; k < 90 && !a.dead && !a.won && a.floors < target; k++) {
          if (k === h) { l.push(a.tick); release(a); }
          step(a);
          if (k > h && a.ground) break;
        }
        if (a.dead) continue;
        if (a.held) { l.push(a.tick); release(a); }
        if (a.won || a.floors >= target) { if (l.at(-1) >= a.tick) { /* release lands on the next floor's first tick */ } return { sim: a, log: l }; }
        const key = `${a.ft}:${a.x >> 8}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const r = go(a, l);
        if (r) return r;
      }
      return null;
    };
    return go(start, []);
  }
}
export const solveTower = (traps) => play(towerCourse(traps))?.inputs;
