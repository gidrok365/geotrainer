import { db } from 'sdk';
import { pickLang, publicMe, skusOf, stats, visit } from '../lib/users.js';
import { COSMETICS, unlocked, WORDS_COUNT } from '../lib/shop.js';
import { fail, limit } from '../lib/util.js';

/** Wear something, or change a setting. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'profile', 40);
  if (input.wear) {
    const item = COSMETICS.find((c) => c.id === input.wear);
    if (!item || !unlocked(await skusOf(me.id), stats(me)).has(item.id)) fail('LOCKED');
    if (item.slot === 'words') {
      const n = Number(input.words);
      if (!Number.isInteger(n) || n < 0 || n > WORDS_COUNT) fail('BAD_INPUT');
      await db.run('UPDATE users SET words = :v WHERE id = :i', { ':v': n, ':i': me.id }); me.words = n;
    } else {
      const col = { runner: 'runner', stone: 'stone', theme: 'theme' }[item.slot];
      await db.run(`UPDATE users SET ${col} = :v WHERE id = :i`, { ':v': item.id, ':i': me.id }); me[col] = item.id;
    }
  }
  if (typeof input.notify === 'boolean') { me.notify = input.notify ? 1 : 0; await db.run('UPDATE users SET notify = :v WHERE id = :i', { ':v': me.notify, ':i': me.id }); }
  if (typeof input.writeOk === 'boolean') { me.write_ok = input.writeOk ? 1 : 0; await db.run('UPDATE users SET write_ok = :v WHERE id = :i', { ':v': me.write_ok, ':i': me.id }); }
  if (typeof input.lang === 'string') { me.lang = pickLang(input.lang); await db.run('UPDATE users SET lang = :v WHERE id = :i', { ':v': me.lang, ':i': me.id }); }
  return { me: await publicMe(me) };
}
