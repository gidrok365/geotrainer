import { db } from 'sdk';
import { visit } from '../lib/users.js';
import { loadTower, publicTower } from '../lib/towers.js';
import { hand, MAX_TRAPS, replay, towerCourse, validInputs } from '../lib/engine.js';
import { bump, fail, limit, newId, now, today } from '../lib/util.js';

/** Adds one trap. The builder has to prove the result can still be survived. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'build', 10);
  const parent = await loadTower(input.parent);
  if (!parent) fail('NOT_FOUND', 'This house is gone');
  const { f, s, t } = input.trap || {};
  if (parent.traps.length >= MAX_TRAPS) fail('FULL');
  if (!Number.isInteger(f) || f < 0 || f > 4 || !Number.isInteger(s) || s < 1 || s > 7) fail('BAD_TRAP');
  if (!hand(parent.id, me.ref).includes(t)) fail('BAD_TRAP');
  if (parent.traps.some((x) => x.f === f && x.s === s)) fail('TAKEN');
  if (!validInputs(input.proof) || input.proof.length > 400) fail('BAD_RUNS');
  const traps = [...parent.traps, { f, s, t, u: me.id, n: me.name }];
  if (!replay(towerCourse(traps), input.proof, 3600).won) fail('NOT_PROVEN');
  const row = {
    id: newId(8), root: parent.root, parent: parent.id, owner: me.id, traps, proof: input.proof.join(),
    theme: me.theme, plays: 0, deaths: 0, survivors: 0, house: false,
  };
  await db.run(`INSERT INTO towers (id, root, parent, owner, traps, proof, theme, at)
    VALUES (:i, :r, :p, :o, :t, :pr, :th, :at)`, {
    ':i': row.id, ':r': row.root, ':p': row.parent, ':o': me.id, ':t': JSON.stringify(traps), ':pr': row.proof, ':th': row.theme, ':at': now(),
  });
  await bump(today(), { builds: 1 });
  return { tower: await publicTower(row, me) };
}
