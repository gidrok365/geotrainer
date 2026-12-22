import { api, db } from 'sdk';
import { config, esc } from '../lib/util.js';
import { link } from '../lib/share.js';
import { tr } from '../lib/text.js';

/** "Your traps got 7 more." Runs a moment after the first new victim. */
export default async function (input) {
  const u = await db.get('SELECT * FROM users WHERE id = :i', { ':i': input.user });
  if (!u) return;
  const n = u.kills - u.told;
  if (n <= 0) return;
  await db.run('UPDATE users SET told = :k WHERE id = :i', { ':k': u.kills, ':i': u.id });
  if (!u.notify || !u.write_ok) return;
  const { bot } = await config();
  try {
    await api.sendMessage({
      chat_id: u.tg, parse_mode: 'HTML', text: tr(u.lang, 'kills', { n, who: esc(input.victim) }),
      reply_markup: { inline_keyboard: [[{ text: tr(u.lang, 'look'), url: link(bot, `t_${input.tower}`) }]] },
    });
  } catch (e) {
    if (e.code === 403) await db.run('UPDATE users SET write_ok = 0 WHERE id = :i', { ':i': u.id });
    else throw e;
  }
}
