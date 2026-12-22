import { db, kv, cache, EndpointError } from 'sdk';

export const now = () => Math.floor(Date.now() / 1000);
export const today = () => Math.floor(Date.now() / 86400000);

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
export function newId(n) {
  const b = new Uint8Array(n);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(b);
  else for (let i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256);
  let s = '';
  for (const v of b) s += ABC[v % ABC.length];
  return s;
}

/** Bot settings live in kv, written by tasks/setup and the owner's panel. */
export async function config() {
  const c = await kv.get('config');
  return { owner: 0, bot: '', payments: 'off', ...(c || {}) };
}

export async function limit(user, name, perMinute) {
  let n = 0;
  try { n = await cache.incr(`rl:${name}:${user}`, 1, { ttl: 60 }); } catch { return; }
  if (n > perMinute) throw new EndpointError('Too many requests', { code: 'SLOW_DOWN' });
}

export function fail(code, text) { throw new EndpointError(text || code, { code }); }

/** Names are shown to other players: no links, no handles, no direction tricks. */
export function cleanName(s) {
  const t = String(s || '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '')
    .replace(/[@/\\<>&]|https?:|t\.me|\.(?=\S)/gi, ' ')
    .replace(/\s+/g, ' ').trim();
  return Array.from(t).slice(0, 18).join('') || 'Player';
}
export function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/** Add to daily counters. Never scans: every product metric is maintained incrementally. */
export async function bump(day, delta) {
  const keys = Object.keys(delta).filter((k) => delta[k]);
  if (!keys.length) return;
  const p = { ':d': day }, rows = [];
  keys.forEach((k, i) => { p[`:k${i}`] = k; p[`:v${i}`] = delta[k]; rows.push(`(:d, :k${i}, :v${i})`); });
  await db.run(`INSERT INTO metrics (day, k, v) VALUES ${rows.join(', ')}
    ON CONFLICT (day, k) DO UPDATE SET v = v + excluded.v`, p);
}
