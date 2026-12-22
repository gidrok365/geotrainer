import { visit } from '../lib/users.js';
import { countRuns, loadTower, reportRuns } from '../lib/towers.js';
import { hand } from '../lib/engine.js';
import { fail, limit, today } from '../lib/util.js';

export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'report', 40);
  const t = await loadTower(input.id);
  if (!t) fail('NOT_FOUND', 'This house is gone');
  const r = await reportRuns(me, t, input.runs);
  await countRuns(me, today(), input.runs.length, me.runs === 0);
  return { ...r, kills: me.kills, survived: me.survived, hand: r.won ? hand(t.id, me.ref) : null };
}
