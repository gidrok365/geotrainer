import { db } from 'sdk';
import { joinChat, parseStart, publicMe, visit } from '../lib/users.js';
import { loadTower, publicTower } from '../lib/towers.js';
import { config, limit, today } from '../lib/util.js';
import { canPay } from '../lib/pay.js';

export default async function (input, ctx) {
  const init = ctx.initData;
  const me = await visit(init.user, init.start_param, true);
  await limit(me.id, 'boot', 20);
  await joinChat(me, init);
  const start = parseStart(init.start_param), day = today(), cfg = await config();
  let tower = null;
  if (start.kind === 'tower') {
    const t = await loadTower(start.tower);
    if (t) tower = await publicTower(t, me);
  }
  const mine = await db.get('SELECT score, floors FROM scores WHERE day = :d AND user = :u', { ':d': day, ':u': me.id });
  return {
    me: await publicMe(me), fresh: me.fresh, day, route: start.kind, tower, daily: mine || null,
    bot: cfg.bot, pay: await canPay(me.tg), owner: cfg.owner !== 0 && cfg.owner === me.tg,
    chat: ['group', 'supergroup', 'channel'].includes(init.chat_type) && !!init.chat_instance,
  };
}
