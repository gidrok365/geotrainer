import { db } from 'sdk';
import { visit } from '../lib/users.js';
import { loadTower } from '../lib/towers.js';
import { botName, dailyCard, prepare, towerCard } from '../lib/share.js';
import { bump, fail, limit, today } from '../lib/util.js';

export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'share', 20);
  if (input.sent) { await bump(today(), { shares: 1 }); return {}; }
  const bot = await botName();
  let card;
  if (input.kind === 'daily') {
    const s = await db.get('SELECT floors FROM scores WHERE day = :d AND user = :u', { ':d': today(), ':u': me.id });
    card = dailyCard(bot, me, s?.floors || 0);
  } else {
    const t = await loadTower(input.id);
    if (!t) fail('NOT_FOUND', 'This house is gone');
    card = towerCard(bot, me, t);
  }
  return { msg: await prepare(me, card), url: card.url, text: card.plain };
}
