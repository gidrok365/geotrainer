import { visit } from '../lib/users.js';
import { loadTower, publicTower, towerPlayers } from '../lib/towers.js';
import { fail, limit } from '../lib/util.js';

/** One house, its scoreboard, and (after ten honest deaths) the builder's own run. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'tower', 60);
  const t = await loadTower(input.id);
  if (!t) fail('NOT_FOUND', 'This house is gone');
  const pub = await publicTower(t, me);
  const out = { tower: pub, players: t.house ? [] : await towerPlayers(t.id) };
  if (input.proof && t.proof && (pub.my.deaths >= 10 || pub.my.won || pub.mine)) out.proof = t.proof.split(',').map(Number);
  return out;
}
