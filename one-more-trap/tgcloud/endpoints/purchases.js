import { db } from 'sdk';
import { publicMe, visit } from '../lib/users.js';
import { reconcile } from '../lib/pay.js';
import { limit } from '../lib/util.js';

/** Purchase history. With restore: true, first re-reads Telegram's own ledger. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'purchases', 20);
  if (input.restore) {
    await limit(me.id, 'restore', 2);
    try { await reconcile(2); } catch (e) { console.error('restore', e.description || e.message); }
  }
  const items = await db.all('SELECT sku, amount, status, at, charge FROM payments WHERE user = :u ORDER BY at DESC LIMIT 50', { ':u': me.id });
  return { items, me: await publicMe(me) };
}
