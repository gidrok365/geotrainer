import { db, kv } from 'sdk';
import { config, fail, limit, today } from '../lib/util.js';
import { reconcile, refund } from '../lib/pay.js';

/** The owner's panel. ctx.initData is verified by the platform, so the id check is the whole gate. */
export default async function (input, ctx) {
  const cfg = await config(), tg = ctx.initData.user?.id;
  if (!cfg.owner || cfg.owner !== tg) fail('FORBIDDEN');
  await limit(`o${tg}`, 'admin', 60);
  if (input.payments) {
    if (!['off', 'owner', 'on'].includes(input.payments)) fail('BAD_INPUT');
    cfg.payments = input.payments; await kv.set('config', cfg);
  }
  let note = '';
  if (input.refund) note = await refund(String(input.refund));
  if (input.reconcile) note = JSON.stringify(await reconcile(10));
  if (input.hide) { await db.run('UPDATE towers SET hidden = 1 WHERE id = :i', { ':i': String(input.hide) }); note = 'OK'; }
  const d = today();
  const rows = await db.all('SELECT day, k, v FROM metrics WHERE day = 0 OR (day > :a AND day <= :b)', { ':a': d - 45, ':b': d });
  const days = {};
  for (const r of rows) (days[r.day] ||= {})[r.k] = r.v;
  const pays = await db.all(`SELECT p.charge, p.sku, p.amount, p.status, p.at, u.name AS n FROM payments p JOIN users u ON u.id = p.user
    ORDER BY p.at DESC LIMIT 25`);
  return { day: d, days, pays, payments: cfg.payments, note };
}
