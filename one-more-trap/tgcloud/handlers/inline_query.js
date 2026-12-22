import { api, db } from 'sdk';
import { byTg } from '../lib/users.js';
import { dailyCard, link, towerCard } from '../lib/share.js';
import { config, today } from '../lib/util.js';
import { pickLang } from '../lib/users.js';
import { tr } from '../lib/text.js';

/** "@bot" in any chat: my latest houses and today's fall, ready to send. */
export default async function (q) {
  const { bot } = await config();
  const me = await byTg(q.from.id);
  const results = [];
  if (me) {
    const rows = await db.all('SELECT * FROM towers WHERE owner = :u AND hidden = 0 ORDER BY at DESC LIMIT 8', { ':u': me.id });
    for (const r of rows) results.push(towerCard(bot, me, { ...r, traps: JSON.parse(r.traps) }).result);
    const s = await db.get('SELECT floors FROM scores WHERE day = :d AND user = :u', { ':d': today(), ':u': me.id });
    if (s) results.push(dailyCard(bot, me, s.floors).result);
  }
  if (!results.length) {
    const L = me?.lang || pickLang(q.from.language_code);
    results.push({
      type: 'article', id: 'hello', title: 'One More Trap', description: tr(L, 'play'),
      input_message_content: { message_text: tr(L, 'start'), parse_mode: 'HTML' },
      reply_markup: { inline_keyboard: [[{ text: tr(L, 'play'), url: link(bot, me ? `d_${me.ref}` : 'd') }]] },
    });
  }
  await api.answerInlineQuery({ inline_query_id: q.id, results, cache_time: 5, is_personal: true });
}
