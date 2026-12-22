import { api, db, kv } from 'sdk';
import { byTg, visit } from '../lib/users.js';
import { recordPayment, recordRefund, reconcile, refund } from '../lib/pay.js';
import { ITEM_NAMES, tr } from '../lib/text.js';
import { link } from '../lib/share.js';
import { config, esc, limit, today } from '../lib/util.js';

const say = (chat, text, markup) => api.sendMessage({
  chat_id: chat, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...(markup ? { reply_markup: markup } : {}),
});

export default async function (m) {
  if (m.successful_payment) {
    const r = await recordPayment(m.from.id, m.successful_payment, m.date);
    if (r && !r.repeat) await say(m.chat.id, tr(r.user.lang, 'paid', { item: ITEM_NAMES[r.sku] }));
    return;
  }
  if (m.refunded_payment) { await recordRefund(m.refunded_payment.telegram_payment_charge_id); return; }
  if (!m.text || !m.from || m.from.is_bot) return;

  const cfg = await config();
  const [cmd, arg] = m.text.trim().split(/\s+/);
  const at = cmd.split('@');
  if (at[1] && at[1].toLowerCase() !== cfg.bot.toLowerCase()) return;
  const c = cmd[0] === '/' ? at[0].toLowerCase() : '';

  if (m.chat.type !== 'private') {
    // In groups the bot answers one command and stays silent otherwise.
    if (c === '/play' || c === '/trap') {
      const u = await byTg(m.from.id), L = u?.lang || 'en';
      await say(m.chat.id, tr(L, 'start'), { inline_keyboard: [[{ text: tr(L, 'play'), url: link(cfg.bot, u ? `d_${u.ref}` : 'd') }]] });
    }
    return;
  }

  const me = await visit({ ...m.from, allows_write_to_pm: true });
  try { await limit(me.id, 'msg', 20); } catch { return; }
  if (!me.write_ok) await db.run('UPDATE users SET write_ok = 1 WHERE id = :i', { ':i': me.id });
  const L = me.lang, isOwner = cfg.owner === m.from.id;
  const buttons = { inline_keyboard: [
    [{ text: tr(L, 'play'), url: link(cfg.bot, 'play') }],
    [{ text: tr(L, 'group'), switch_inline_query: '' }],
  ] };

  if (isOwner) {
    if (c === '/pay' && ['on', 'off', 'owner'].includes(arg)) { await kv.set('config', { ...cfg, payments: arg }); return say(m.chat.id, `payments: ${arg}`); }
    if (c === '/refund' && arg) return say(m.chat.id, `refund: ${await refund(arg)}`);
    if (c === '/reconcile') return say(m.chat.id, esc(JSON.stringify(await reconcile(10))));
    if (c === '/stats') {
      const rows = await db.all('SELECT day, k, v FROM metrics WHERE day IN (0, :d) ORDER BY day, k', { ':d': today() });
      return say(m.chat.id, rows.map((r) => `${r.day ? 'today' : 'all'} ${r.k}: ${r.v}`).join('\n') || 'empty');
    }
    const who = /#u(\d+)/.exec(m.reply_to_message?.text || '');
    if (!c && who) {
      try { await say(Number(who[1]), esc(m.text)); return say(m.chat.id, 'ok'); } catch (e) { return say(m.chat.id, esc(e.description || 'failed')); }
    }
  }

  switch (c) {
    case '/start': case '/play': return say(m.chat.id, tr(L, 'start'), buttons);
    case '/help': return say(m.chat.id, tr(L, 'help'));
    case '/terms': return say(m.chat.id, tr(L, 'terms'));
    case '/privacy': return say(m.chat.id, tr(L, 'privacy'));
    case '/mute': case '/unmute':
      await db.run('UPDATE users SET notify = :n WHERE id = :i', { ':n': c === '/mute' ? 0 : 1, ':i': me.id });
      return say(m.chat.id, tr(L, c === '/mute' ? 'muted' : 'unmuted'));
    case '/paysupport': case '/support': {
      const rows = await db.all('SELECT sku, amount, status, charge FROM payments WHERE user = :u ORDER BY at DESC LIMIT 5', { ':u': me.id });
      const list = rows.map((r) => `${ITEM_NAMES[r.sku]}, ${r.amount} ⭐, ${r.status}\n<code>${esc(r.charge)}</code>`).join('\n') || tr(L, 'none');
      await kv.set(`support:${m.from.id}`, 1, { ttl: 86400 });
      return say(m.chat.id, tr(L, 'pay', { list }), { force_reply: true });
    }
  }
  if (!c && await kv.get(`support:${m.from.id}`)) {
    if (!cfg.owner) return;
    const rows = await db.all("SELECT charge, sku, amount, status FROM payments WHERE user = :u ORDER BY at DESC LIMIT 5", { ':u': me.id });
    await say(cfg.owner, `#u${m.from.id} ${esc(me.name)}\n\n${esc(m.text.slice(0, 2500))}\n\n${rows.map((r) => `${r.sku} ${r.amount} ${r.status}\n<code>/refund ${esc(r.charge)}</code>`).join('\n')}`);
    return say(m.chat.id, tr(L, 'sent'));
  }
  return say(m.chat.id, tr(L, 'help'), buttons);
}
