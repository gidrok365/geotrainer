import { db } from 'sdk';
import { visit } from '../lib/users.js';
import { loadTower, publicTower } from '../lib/towers.js';
import { limit } from '../lib/util.js';

/** Another house to play: gentle starters first, then strangers' houses mixed with generated ones. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'next', 30);
  for (let i = 0; i < 3; i++) {
    const done = await db.get('SELECT won FROM plays WHERE tower = :t AND user = :u', { ':t': `h${i}`, ':u': me.id });
    if (!done?.won) return { tower: await publicTower(await loadTower(`h${i}`), me) };
  }
  if (Math.random() < 0.7) {
    const rows = await db.all(`SELECT t.id FROM (SELECT id, owner FROM towers WHERE hidden = 0 ORDER BY at DESC LIMIT 200) t
      WHERE t.owner <> :u AND NOT EXISTS (SELECT 1 FROM plays p WHERE p.tower = t.id AND p.user = :u) LIMIT 40`, { ':u': me.id });
    if (rows.length) {
      const t = await loadTower(rows[Math.floor(Math.random() * rows.length)].id);
      if (t) return { tower: await publicTower(t, me, true) };
    }
  }
  return { tower: await publicTower(await loadTower(`h${3 + Math.floor(Math.random() * 900000)}`), me) };
}
