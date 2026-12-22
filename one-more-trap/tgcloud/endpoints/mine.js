import { db } from 'sdk';
import { visit } from '../lib/users.js';
import { limit } from '../lib/util.js';

/** My houses and what they have done to people. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'mine', 30);
  const rows = await db.all(`SELECT id, traps, plays, deaths, survivors, theme, at FROM towers
    WHERE owner = :u AND hidden = 0 ORDER BY at DESC LIMIT 20`, { ':u': me.id });
  return { kills: me.kills, towers: rows.map((r) => ({ ...r, traps: JSON.parse(r.traps).length })) };
}
