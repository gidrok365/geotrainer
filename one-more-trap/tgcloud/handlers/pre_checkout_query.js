import { api } from 'sdk';
import { checkOrder } from '../lib/pay.js';
import { pickLang } from '../lib/users.js';
import { tr } from '../lib/text.js';

/** Telegram waits ten seconds for this answer; any doubt means no charge. */
export default async function (q) {
  let error = 'stale';
  try { error = await checkOrder(q); } catch (e) { console.error('pre_checkout', e.message); }
  await api.answerPreCheckoutQuery({
    pre_checkout_query_id: q.id, ok: !error, ...(error ? { error_message: tr(pickLang(q.from.language_code), error) } : {}),
  });
}
