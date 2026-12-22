import { skusOf, visit } from '../lib/users.js';
import { canPay, createInvoice } from '../lib/pay.js';
import { product, redundant } from '../lib/shop.js';
import { tr } from '../lib/text.js';
import { bump, fail, limit, today } from '../lib/util.js';

export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'buy', 10);
  if (typeof input.sku !== 'string' || !product(input.sku)) fail('NOT_FOUND');
  if (!(await canPay(me.tg))) fail('CLOSED', 'Purchases are not open yet');
  if (redundant(input.sku, await skusOf(me.id))) fail('OWNED');
  // Telegram's live checklist: the buyer confirms the terms before any purchase.
  if (input.agree !== true) return { terms: tr(me.lang, 'terms').replace(/<[^>]+>/g, '') };
  await bump(today(), { invoices: 1 });
  return { url: await createInvoice(me, input.sku) };
}
