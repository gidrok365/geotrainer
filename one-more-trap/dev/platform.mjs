// Emulates POST /api/<name>: checks init data the way Telegram documents it, then runs the endpoint.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { EndpointError } from './sdk.mjs';

export const DEV_TOKEN = '1:dev-only-not-a-real-token';
const secret = crypto.createHmac('sha256', 'WebAppData').update(DEV_TOKEN).digest();

export function signInitData(fields) {
  const p = Object.entries({ auth_date: Math.floor(Date.now() / 1000), ...fields })
    .map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]);
  const check = p.map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const q = new URLSearchParams(p);
  q.set('hash', crypto.createHmac('sha256', secret).update(check).digest('hex'));
  return q.toString();
}
export function verifyInitData(raw) {
  const q = new URLSearchParams(raw || '');
  const hash = q.get('hash') || ''; q.delete('hash');
  const check = [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const want = crypto.createHmac('sha256', secret).update(check).digest('hex');
  if (hash.length !== want.length || !crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(want))) return null;
  const out = Object.fromEntries(q);
  if (out.user) out.user = JSON.parse(out.user);
  return out;
}
export async function callEndpoint(name, input, rawInit) {
  const file = new URL(`../tgcloud/endpoints/${name}.js`, import.meta.url);
  if (!/^[a-z]\w*$/i.test(name) || !fs.existsSync(file)) return { status: 404, body: { ok: false, error_type: 'NOT_FOUND', description: 'No such endpoint' } };
  const initData = verifyInitData(rawInit);
  if (!initData) return { status: 401, body: { ok: false, error_type: 'UNAUTHORIZED', description: 'Invalid init data' } };
  try {
    const result = await (await import(file.href)).default(input || {}, { initData });
    return { status: 200, body: { ok: true, result } };
  } catch (e) {
    if (e instanceof EndpointError) return { status: 400, body: { ok: false, error_type: 'ENDPOINT_ERROR', description: e.message, parameters: e.parameters } };
    console.error(name, e);
    return { status: 500, body: { ok: false, error_type: 'INTERNAL', description: 'Internal error' } };
  }
}
