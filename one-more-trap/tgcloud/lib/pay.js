import { db, api, kv } from 'sdk';
import { bump, config, newId, now, today } from './util.js';
import { DEFAULTS, product, redundant, unlocked } from './shop.js';
import { skusOf, byTg } from './users.js';
import { ITEM_NAMES, tr } from './text.js';

/** 'off' | 'owner' (only the owner can buy, for the live test) | 'on' */
export async function canPay(tg) {
  const c = await config();
  return c.payments === 'on' || (c.payments === 'owner' && c.owner === tg);
}

export async function createInvoice(user, sku) {
  const p = product(sku);
  const id = newId(16);
  await db.run('INSERT INTO orders (id, user, sku, amount, at) VALUES (:i, :u, :s, :a, :t)',
    { ':i': id, ':u': user.id, ':s': sku, ':a': p.price, ':t': now() });
  return api.createInvoiceLink({
    title: ITEM_NAMES[sku], description: tr(user.lang, 'invoice'), payload: id,
    provider_token: '', currency: 'XTR', prices: [{ label: ITEM_NAMES[sku], amount: p.price }],
  });
}

/** Everything that must hold before Telegram takes the money. Returns an error key or ''. */
export async function checkOrder(q) {
  const user = await byTg(q.from.id);
  const o = await db.get('SELECT * FROM orders WHERE id = :i', { ':i': q.invoice_payload });
  if (!user || !o || o.user !== user.id || q.currency !== 'XTR' || o.amount !== q.total_amount
    || product(o.sku)?.price !== o.amount || now() - o.at > 86400) return 'stale';
  if (!(await canPay(q.from.id))) return 'off';
  if (redundant(o.sku, await skusOf(user.id))) return 'owned';
  return '';
}

/**
 * Records a completed payment. The charge id is the primary key, so any number
 * of redeliveries of the same event grants the item exactly once. Ownership is
 * derived from this table alone: there is no second write that could be lost.
 */
export async function recordPayment(tg, sp, at) {
  if (sp.currency !== 'XTR') return null;
  const o = await db.get('SELECT * FROM orders WHERE id = :i', { ':i': sp.invoice_payload });
  if (!o) { console.error('payment without order', sp.telegram_payment_charge_id); return null; }
  const user = await db.get('SELECT * FROM users WHERE id = :i', { ':i': o.user });
  if (!user || user.tg !== tg || o.amount !== sp.total_amount) {
    console.error('payment mismatch', sp.telegram_payment_charge_id); return null;
  }
  const r = await db.run(`INSERT INTO payments (charge, order_id, user, sku, amount, status, at)
    VALUES (:c, :o, :u, :s, :a, 'paid', :t) ON CONFLICT (charge) DO NOTHING`,
  { ':c': sp.telegram_payment_charge_id, ':o': o.id, ':u': user.id, ':s': o.sku, ':a': o.amount, ':t': at || now() });
  if (!r.rowsAffected) return { user, sku: o.sku, repeat: true };
  const first = await db.run('UPDATE users SET paid = 1 WHERE id = :i AND paid = 0', { ':i': user.id });
  const delta = { pays: 1, stars: o.amount, payers: first.rowsAffected ? 1 : 0 };
  await bump(today(), delta); await bump(0, delta);
  return { user, sku: o.sku, repeat: false };
}

export async function recordRefund(charge) {
  const r = await db.run("UPDATE payments SET status = 'refunded' WHERE charge = :c AND status = 'paid'", { ':c': charge });
  const p = await db.get('SELECT p.*, u.tg, u.lang FROM payments p JOIN users u ON u.id = p.user WHERE p.charge = :c', { ':c': charge });
  if (!r.rowsAffected || !p) return null;
  const delta = { refunds: 1, stars: -p.amount };
  await bump(today(), delta); await bump(0, delta);
  await dropUnowned(p.user);
  return p;
}

/** After a refund, take off anything the player may no longer wear. */
async function dropUnowned(userId) {
  const u = await db.get('SELECT * FROM users WHERE id = :i', { ':i': userId });
  const have = unlocked(await skusOf(userId), { kills: u.kills, streak: u.streak, survived: u.survived });
  const pick = (slot) => (have.has(u[slot]) ? u[slot] : DEFAULTS[slot]);
  await db.run('UPDATE users SET runner = :r, stone = :s, theme = :t, words = :w WHERE id = :i',
    { ':r': pick('runner'), ':s': pick('stone'), ':t': pick('theme'), ':w': have.has('words') ? u.words : 0, ':i': userId });
}

/** Owner-initiated refund: Telegram first, our books second. */
export async function refund(charge) {
  const p = await db.get("SELECT p.charge, p.status, u.tg FROM payments p JOIN users u ON u.id = p.user WHERE p.charge = :c", { ':c': charge });
  if (!p) return 'NOT_FOUND';
  if (p.status !== 'paid') return 'ALREADY';
  try {
    await api.refundStarPayment({ user_id: p.tg, telegram_payment_charge_id: charge });
  } catch (e) {
    if (!/CHARGE_ALREADY_REFUNDED/i.test(e.description || e.message || '')) throw e;
  }
  const done = await recordRefund(charge);
  if (done) {
    try { await api.sendMessage({ chat_id: p.tg, parse_mode: 'HTML', text: tr(done.lang, 'refunded', { n: done.amount, item: ITEM_NAMES[done.sku] }) }); } catch { /* chat closed */ }
  }
  return 'OK';
}

/**
 * Compares Telegram's own ledger with ours and fills gaps (an update that never
 * arrived, a refund made elsewhere). The ledger is chronological, so a cursor
 * over full pages is enough; the last partial page is always re-read.
 */
export async function reconcile(maxPages = 5) {
  let added = 0, refunded = 0, seen = 0;
  let offset = (await kv.get('star_offset')) || 0;
  for (let i = 0; i < maxPages; i++) {
    const { transactions } = await api.getStarTransactions({ offset, limit: 100 });
    for (const t of transactions) {
      seen++;
      const from = t.source, to = t.receiver;
      if (from?.type === 'user' && from.invoice_payload && from.user) {
        const r = await recordPayment(from.user.id, {
          currency: 'XTR', invoice_payload: from.invoice_payload, total_amount: t.amount, telegram_payment_charge_id: t.id,
        }, t.date);
        if (r && !r.repeat) added++;
      } else if (to?.type === 'user' && await recordRefund(t.id)) refunded++;
    }
    if (transactions.length < 100) break;
    offset += 100;
    await kv.set('star_offset', offset);
  }
  return { added, refunded, seen };
}
