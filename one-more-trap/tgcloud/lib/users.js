import { db } from 'sdk';
import { bump, cleanName, fail, newId, now, today } from './util.js';
import { unlocked } from './shop.js';

const LANGS = ['en', 'ru', 'uk', 'pl'];
export function pickLang(code) {
  const c = String(code || '').slice(0, 2).toLowerCase();
  return LANGS.includes(c) ? c : 'en';
}

export function byTg(tg) { return db.get('SELECT * FROM users WHERE tg = :tg', { ':tg': tg }); }
export function byRef(ref) { return db.get('SELECT * FROM users WHERE ref = :r', { ':r': ref }); }

/** start_param: "t_<tower>_<ref>" (a challenge) or "d_<ref>" (daily). */
export function parseStart(p) {
  const s = String(p || '');
  let m = /^t_([A-Za-z0-9]{2,12})(?:_([A-Za-z0-9]{4,12}))?$/.exec(s);
  if (m) return { kind: 'tower', tower: m[1], ref: m[2] || '' };
  m = /^d(?:_([A-Za-z0-9]{4,12}))?$/.exec(s);
  if (m) return { kind: 'daily', tower: '', ref: m[1] || '' };
  return { kind: '', tower: '', ref: '' };
}

/** Finds or creates the caller and keeps DAU, WAU, retention, sessions and K up to date. */
export async function visit(tgUser, startParam, booting) {
  if (!tgUser?.id || tgUser.is_bot) fail('NO_USER', 'Open this inside Telegram');
  const d = today(), t = now();
  let u = await byTg(tgUser.id);
  let fresh = false;
  if (!u) {
    const start = parseStart(startParam);
    const inviter = start.ref ? await byRef(start.ref) : null;
    const res = await db.run(`INSERT INTO users (tg, ref, name, lang, inviter, first_day, last_day, last_seen, write_ok)
      VALUES (:tg, :ref, :name, :lang, :inv, :d, 0, :t, :w) ON CONFLICT (tg) DO NOTHING`, {
      ':tg': tgUser.id, ':ref': newId(7), ':name': cleanName(tgUser.first_name), ':lang': pickLang(tgUser.language_code),
      ':inv': inviter ? inviter.id : null, ':d': d, ':t': t, ':w': tgUser.allows_write_to_pm ? 1 : 0,
    });
    u = await byTg(tgUser.id);
    if (res.rowsAffected) {
      fresh = true;
      await bump(d, { new: 1, inv_new: inviter ? 1 : 0 });
      await bump(0, { new: 1 });
      if (inviter) { await bump(inviter.first_day, { k_inv: 1 }); await befriend(inviter.id, u.id); }
    }
  }
  const delta = {};
  // The guarded UPDATE makes exactly one concurrent call count the day.
  const first = await db.run('UPDATE users SET last_day = :d WHERE id = :id AND last_day < :d', { ':d': d, ':id': u.id });
  if (first.rowsAffected) {
    delta.dau = 1;
    const prev = u.last_day || d - 7;
    for (let k = Math.max(d, prev + 7); k <= d + 6; k++) await bump(k, { wau: 1 });
    const age = d - u.first_day;
    if (age === 1 || age === 7 || age === 30) await bump(u.first_day, { [`d${age}`]: 1 });
    u.last_day = d;
  }
  const gap = t - u.last_seen;
  if (fresh || gap > 1800 || (booting && gap > 300)) delta.sess = 1;
  else if (gap > 0) delta.secs = Math.min(gap, 180);
  await bump(d, delta);
  const name = cleanName(tgUser.first_name);
  await db.run('UPDATE users SET last_seen = :t, name = :n WHERE id = :id', { ':t': t, ':n': name, ':id': u.id });
  u.name = name; u.last_seen = t;
  return Object.assign(u, { fresh });
}

export async function befriend(a, b) {
  if (!a || !b || a === b) return;
  await db.run('INSERT INTO friends (a, b) VALUES (:a, :b), (:b, :a) ON CONFLICT (a, b) DO NOTHING', { ':a': a, ':b': b });
}

export async function joinChat(user, initData) {
  const c = initData?.chat_instance;
  if (!c || !['group', 'supergroup', 'channel', 'private', 'sender'].includes(initData.chat_type || 'group')) return;
  await db.run('INSERT INTO chats (chat, user) VALUES (:c, :u) ON CONFLICT (chat, user) DO NOTHING', { ':c': String(c), ':u': user.id });
}

export async function skusOf(userId) {
  const rows = await db.all("SELECT DISTINCT sku FROM payments WHERE user = :u AND status = 'paid' LIMIT 200", { ':u': userId });
  return rows.map((r) => r.sku);
}
export function stats(u) { return { kills: u.kills, streak: u.streak, survived: u.survived }; }

export async function publicMe(u) {
  const skus = await skusOf(u.id);
  return {
    ref: u.ref, name: u.name, lang: u.lang, kills: u.kills, survived: u.survived, runs: u.runs,
    streak: u.streak_day >= today() - 1 ? u.streak : 0, best: u.best, notify: !!u.notify, writeOk: !!u.write_ok,
    runner: u.runner, stone: u.stone, theme: u.theme, words: u.words,
    skus, unlocked: [...unlocked(skus, stats(u))],
  };
}
