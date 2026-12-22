import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { call, emulator, fresh, kv, OWNER, person, play, solveTower, update } from './helpers.mjs';
import { callEndpoint, signInitData } from '../dev/platform.mjs';
import { db } from '../dev/sdk.mjs';
import { hand, replay, towerCourse } from '../tgcloud/lib/engine.js';
import { dailyCourse, houseTraps } from '../tgcloud/lib/courses.js';
import { BUNDLES, COSMETICS, product } from '../tgcloud/lib/shop.js';
import { ITEM_NAMES, KEYS } from '../tgcloud/lib/text.js';
import { cleanName, today } from '../tgcloud/lib/util.js';

const ann = person(1, 'Ann'), bob = person(2, 'Bob'), eve = person(3, 'Eve'), own = person(OWNER, 'Owner');
const metric = async (day, k) => (await db.get('SELECT v FROM metrics WHERE day = :d AND k = :k', { ':d': day, ':k': k }))?.v || 0;
const code = (c) => (e) => { assert.equal(e.code, c, e.message); return true; };
beforeEach(() => fresh());

/** Finds a buildable trap for this player and the run that proves it. */
async function build(user, parentId, wantLethal = false) {
  const { me } = await call(user, 'boot');
  const { tower } = await call(user, 'tower', { id: parentId });
  for (const t of hand(parentId, me.ref)) {
    if (wantLethal && !['spikes', 'popper'].includes(t)) continue;
    for (let f = 0; f < 5; f++) for (let s = 1; s < 8; s++) {
      if (tower.traps.some((x) => x.f === f && x.s === s)) continue;
      const traps = [...tower.traps, { f, s, t }], proof = solveTower(traps);
      if (proof && (!wantLethal || replay(towerCourse(traps), []).killer?.i === traps.length - 1)) {
        return { ...(await call(user, 'build', { parent: parentId, trap: { f, s, t }, proof })), trap: { f, s, t }, proof };
      }
    }
  }
  return null;
}
async function buildLethal(user) { for (let i = 0; i < 400; i++) { const b = await build(user, `h${i}`, true); if (b) return b; } throw new Error('no lethal build'); }
async function pay(user, sku, charge) {
  const { url } = await call(user, 'buy', { sku, agree: true });
  const payload = url.split('$dev_')[1], amount = product(sku).price;
  await update('pre_checkout_query', { id: 'q' + charge, from: user, currency: 'XTR', total_amount: amount, invoice_payload: payload });
  const ok = emulator.state.calls.findLast((c) => c.method === 'answerPreCheckoutQuery').params;
  const msg = { chat: { id: user.id, type: 'private' }, from: user, date: 1000, successful_payment: { currency: 'XTR', total_amount: amount, invoice_payload: payload, telegram_payment_charge_id: charge } };
  if (ok.ok) await update('message', msg);
  return { ok, msg };
}

test('init data: missing, forged and tampered calls never reach an endpoint', async () => {
  assert.equal((await callEndpoint('boot', {}, '')).status, 401);
  const good = signInitData({ user: ann });
  assert.equal((await callEndpoint('boot', {}, good.replace('Ann', 'Bob'))).status, 401);
  assert.equal((await callEndpoint('boot', {}, good.replace(/hash=\w+/, 'hash=' + 'a'.repeat(64)))).status, 401);
  assert.equal((await callEndpoint('boot', {}, good)).status, 200);
  assert.equal((await callEndpoint('../lib/pay', {}, good)).status, 404);
});
test('first launch creates one player, counts one new user and offers a gentle house', async () => {
  const b = await call(ann, 'boot'); assert.ok(b.fresh); assert.equal(b.route, '');
  assert.ok(!(await call(ann, 'boot')).fresh);
  assert.equal(await metric(today(), 'new'), 1); assert.equal(await metric(today(), 'dau'), 1);
  assert.equal((await call(ann, 'next')).tower.id, 'h0');
});
test('surviving a house saves progress and moves on to the next one', async () => {
  const r = await call(ann, 'report', { id: 'h0', runs: [solveTower(houseTraps('h0'))] });
  assert.ok(r.won); assert.equal(r.hand.length, 3);
  assert.equal((await call(ann, 'next')).tower.id, 'h1');
  assert.equal((await call(ann, 'tower', { id: 'h0' })).tower.my.won, true);
  assert.equal(await metric(today(), 'first_done'), 1);
});
test('a full challenge: build, share, open the link, die, survive, revenge', async () => {
  const b = await buildLethal(ann), id = b.tower.id;
  const s = await call(ann, 'share', { kind: 'tower', id });
  const start = new URL(s.url).searchParams.get('startapp');
  assert.ok(s.msg); assert.ok(start.length <= 64 && /^[\w-]+$/.test(start));
  const saved = emulator.state.calls.findLast((c) => c.method === 'savePreparedInlineMessage').params;
  assert.equal(saved.result.reply_markup.inline_keyboard[0][0].url, s.url);

  const bb = await call(bob, 'boot', {}, { start_param: start, chat_instance: '77', chat_type: 'group' });
  assert.ok(bb.fresh); assert.equal(bb.tower.id, id); assert.equal(bb.tower.by, 'Ann'); assert.ok(bb.chat);
  assert.equal(await metric(today(), 'inv_new'), 1); assert.equal(await metric(today(), 'k_inv'), 1);

  const win = solveTower(bb.tower.traps);
  // An identical list is the builder's own run; a real player never matches it, so nudge one release.
  const mine = win.join() === b.proof.join() ? [...win.slice(0, -1), win.at(-1) + 1] : win;
  const r = await call(bob, 'report', { id, runs: [[], [], mine] });
  assert.equal(r.deaths, 2); assert.ok(r.won);
  const a = await call(ann, 'boot'); assert.equal(a.me.kills, 2);
  const list = await call(ann, 'mine'); assert.deepEqual([list.towers[0].plays, list.towers[0].deaths, list.towers[0].survivors], [1, 2, 1]);
  const pl = (await call(ann, 'tower', { id })).players; assert.deepEqual(pl, [{ n: 'Bob', d: 2, w: 1 }]);

  const c = await build(bob, id); assert.ok(c); assert.equal(c.tower.traps.length, b.tower.traps.length + 1);
  const back = (await call(ann, 'tower', { id: c.tower.id })).tower;
  assert.ok(back.traps.some((t) => t.me) && back.traps.some((t) => t.n === 'Bob'));
});
test('the builder hears about victims once, only with permission and only when not muted', async () => {
  const b = await buildLethal(ann);
  await call(bob, 'report', { id: b.tower.id, runs: [[]] }); await call(eve, 'report', { id: b.tower.id, runs: [[]] });
  assert.equal(emulator.state.queue.length, 1);
  await emulator.drain(); assert.equal(emulator.state.calls.filter((c) => c.method === 'sendMessage').length, 0);
  await update('message', { chat: { id: 1, type: 'private' }, from: ann, text: '/start' });
  emulator.state.cache.clear(); emulator.state.calls.length = 0;
  await call(bob, 'report', { id: b.tower.id, runs: [[], []] }); await emulator.drain();
  const sent = emulator.state.calls.filter((c) => c.method === 'sendMessage');
  assert.equal(sent.length, 1); assert.match(sent[0].params.text, /<b>2<\/b>/); assert.equal(sent[0].params.chat_id, 1);
  await update('message', { chat: { id: 1, type: 'private' }, from: ann, text: '/mute' });
  emulator.state.cache.clear(); emulator.state.calls.length = 0;
  await call(bob, 'report', { id: b.tower.id, runs: [[]] }); await emulator.drain();
  assert.equal(emulator.state.calls.filter((c) => c.method === 'sendMessage').length, 0);
});
test('cheating: fake wins, copied proofs, unproven or illegal traps', async () => {
  const b = await buildLethal(ann), id = b.tower.id;
  await assert.rejects(call(bob, 'report', { id, runs: [b.proof] }), code('COPIED'));
  await assert.rejects(call(bob, 'report', { id, runs: ['win'] }), code('BAD_RUNS'));
  await assert.rejects(call(bob, 'report', { id, runs: Array(21).fill([]) }), code('BAD_RUNS'));
  const r = await call(bob, 'report', { id, runs: [[]] }); assert.equal(r.won, false); assert.equal(r.hand, null);
  await assert.rejects(call(bob, 'tower', { id: "x' OR 1=1" }), code('NOT_FOUND'));
  assert.equal((await call(bob, 'tower', { id, proof: true })).proof, undefined);
  const { me } = await call(bob, 'boot'), h = hand('h5', me.ref), other = ['spikes', 'saw', 'glue', 'flame'].find((t) => !h.includes(t));
  const proof = solveTower(houseTraps('h5'));
  const used = houseTraps('h5')[0], free = [1, 2, 3, 4, 5, 6, 7].find((s) => !houseTraps('h5').some((t) => t.f === 0 && t.s === s));
  await assert.rejects(call(bob, 'build', { parent: 'h5', trap: { f: 0, s: free, t: other }, proof }), code('BAD_TRAP'));
  await assert.rejects(call(bob, 'build', { parent: 'h5', trap: { f: 0, s: 0, t: h[0] }, proof }), code('BAD_TRAP'));
  await assert.rejects(call(bob, 'build', { parent: 'h5', trap: { f: used.f, s: used.s, t: h[0] }, proof }), code('TAKEN'));
  await assert.rejects(call(bob, 'build', { parent: 'h5', trap: { f: 0, s: free, t: h[0] }, proof: [] }), code('NOT_PROVEN'));
});
test('practice after surviving inflates nobody', async () => {
  const b = await buildLethal(ann), id = b.tower.id;
  const w = solveTower(b.tower.traps), mine = w.join() === b.proof.join() ? [...w.slice(0, -1), w.at(-1) + 1] : w;
  await call(bob, 'report', { id, runs: [mine] }); await call(bob, 'report', { id, runs: [[], [], []] });
  assert.equal((await call(ann, 'boot')).me.kills, 0); assert.equal((await call(ann, 'mine')).towers[0].deaths, 0);
  await call(ann, 'report', { id, runs: [[]] }); assert.equal((await call(ann, 'boot')).me.kills, 0);
});
test('no response leaks Telegram ids, internal ids or the solution', async () => {
  const user = person(987654321, 'Zed'), b = await buildLethal(user), out = JSON.stringify([await call(bob, 'tower', { id: b.tower.id }), await call(bob, 'next'), await call(bob, 'fall', {})]);
  assert.ok(!out.includes('987654321')); assert.ok(!out.includes('"u":')); assert.ok(!out.includes(b.proof.join()));
});
test('endless fall: verified score, best kept, boards for chat, friends and world', async () => {
  const day = today(), long = play(dailyCourse(day), { floors: 6 }).inputs;
  const chat = { chat_instance: '5', chat_type: 'group' };
  await call(ann, 'boot', {}, chat); await call(bob, 'boot', {}, chat);
  const r = await call(ann, 'fall', { day, inputs: long, scope: 'chat' }, chat);
  assert.ok(r.result.floors >= 6 && r.result.record); assert.equal(r.result.streak, 1);
  const worse = await call(ann, 'fall', { day, inputs: [], scope: 'chat' }, chat);
  assert.equal(worse.mine.score, r.mine.score); assert.equal(worse.result.record, false);
  await call(bob, 'fall', { day, inputs: [] }, chat); await call(eve, 'fall', { day, inputs: [] });
  const board = await call(bob, 'fall', { scope: 'chat' }, chat);
  assert.deepEqual(board.rows.map((x) => [x.n, x.me]), [['Ann', false], ['Bob', true]]); assert.equal(board.rank, 2);
  assert.equal((await call(bob, 'fall', { scope: 'friends' })).rows.length, 1);
  assert.equal((await call(bob, 'fall', { scope: 'world' })).rows.length, 3);
  await assert.rejects(call(ann, 'fall', { day: day - 5, inputs: [] }), code('NEW_DAY'));
  await assert.rejects(call(ann, 'fall', { day: day + 1, inputs: [] }), code('NEW_DAY'));
});
test('streak grows on consecutive days and restarts after a gap', async () => {
  const day = today(), go = async () => (await call(ann, 'fall', { day, inputs: [] })).result.streak;
  await go(); await db.run('UPDATE users SET streak = 6, streak_day = :d', { ':d': day - 1 }); assert.equal(await go(), 7); assert.equal(await go(), 7);
  assert.ok((await call(ann, 'boot')).me.unlocked.includes('moon'));
  await db.run('UPDATE users SET streak_day = :d', { ':d': day - 2 }); assert.equal(await go(), 1);
});
test('metrics: retention, WAU and sessions without double counting', async () => {
  const d = today(); await call(ann, 'boot'); await call(ann, 'boot');
  assert.equal(await metric(d, 'wau'), 1); assert.equal(await metric(d + 6, 'wau'), 1); assert.equal(await metric(d + 7, 'wau'), 0); assert.equal(await metric(d, 'sess'), 1);
  await db.run('UPDATE users SET first_day = :f, last_day = :l', { ':f': d - 7, ':l': d - 3 }); await db.run('DELETE FROM metrics');
  await call(ann, 'boot'); await call(ann, 'boot');
  assert.equal(await metric(d - 7, 'd7'), 1); assert.equal(await metric(d, 'wau'), 0); assert.equal(await metric(d + 4, 'wau'), 1); assert.equal(await metric(d, 'dau'), 1);
});
test('payment: happy path grants the item and thanks the buyer', async () => {
  const { ok } = await pay(ann, 'toast', 'c1'); assert.ok(ok.ok);
  const inv = emulator.state.calls.find((c) => c.method === 'createInvoiceLink').params;
  assert.equal(inv.currency, 'XTR'); assert.equal(inv.provider_token, ''); assert.deepEqual(inv.prices.map((p) => p.amount), [25]);
  assert.equal((await call(ann, 'profile', { wear: 'toast' })).me.runner, 'toast');
  assert.deepEqual((await call(ann, 'purchases')).items.map((i) => [i.sku, i.status]), [['toast', 'paid']]);
  assert.equal(await metric(0, 'stars'), 25); assert.equal(await metric(0, 'payers'), 1);
});
test('payment: redelivery of the same event changes nothing', async () => {
  const { msg } = await pay(ann, 'toast', 'c1'); const n = emulator.state.calls.length;
  await Promise.all([update('message', msg), update('message', msg), update('message', msg)]);
  assert.equal((await call(ann, 'purchases')).items.length, 1); assert.equal(await metric(0, 'stars'), 25); assert.equal(await metric(0, 'pays'), 1); assert.equal(emulator.state.calls.length, n);
});
test('payment: pre-checkout refuses wrong amount, wrong payer, unknown order, owned item and closed shop', async () => {
  await call(bob, 'boot');
  const { url } = await call(ann, 'buy', { sku: 'motel', agree: true }), p = url.split('$dev_')[1];
  const ask = async (o) => { await update('pre_checkout_query', { id: 'q', from: ann, currency: 'XTR', total_amount: 49, invoice_payload: p, ...o }); return emulator.state.calls.at(-1).params; };
  assert.ok((await ask({})).ok);
  for (const o of [{ total_amount: 1 }, { from: bob }, { invoice_payload: 'nope' }, { currency: 'USD' }]) { const a = await ask(o); assert.equal(a.ok, false); assert.ok(a.error_message); }
  await pay(ann, 'motel', 'c2'); assert.equal((await ask({})).ok, false);
  await assert.rejects(call(ann, 'buy', { sku: 'motel', agree: true }), code('OWNED'));
  await kv.set('config', { owner: OWNER, bot: 'testbot', payments: 'off' });
  await assert.rejects(call(ann, 'buy', { sku: 'duck', agree: true }), code('CLOSED')); assert.equal((await ask({ from: bob })).ok, false);
  await kv.set('config', { owner: OWNER, bot: 'testbot', payments: 'owner' });
  await assert.rejects(call(ann, 'buy', { sku: 'duck', agree: true }), code('CLOSED')); assert.ok((await call(own, 'buy', { sku: 'duck', agree: true })).url);
});
test('nobody gets an invoice before agreeing to the terms', async () => {
  await fresh(); const ann = person(1); await call(ann, 'boot');
  const r = await call(ann, 'buy', { sku: 'duck' }); assert.equal(r.url, undefined); assert.match(r.terms, /\/paysupport/); assert.doesNotMatch(r.terms, /</);
  assert.ok((await call(ann, 'buy', { sku: 'duck', agree: true })).url);
});

test('payment: a forged amount or someone else’s order grants nothing', async () => {
  const { url } = await call(ann, 'buy', { sku: 'forever', agree: true }), p = url.split('$dev_')[1];
  const m = (from, amount, c) => update('message', { chat: { id: from.id, type: 'private' }, from, date: 1, successful_payment: { currency: 'XTR', total_amount: amount, invoice_payload: p, telegram_payment_charge_id: c } });
  await call(bob, 'boot'); await m(ann, 1, 'x1'); await m(bob, 199, 'x2');
  assert.equal((await call(ann, 'purchases')).items.length, 0); assert.equal((await call(bob, 'purchases')).items.length, 0);
});
test('payment: a lost update is restored from Telegram’s ledger, once', async () => {
  const { url } = await call(ann, 'buy', { sku: 'words', agree: true });
  emulator.state.ledger.push({ id: 'L1', amount: 25, date: 5, source: { type: 'user', transaction_type: 'invoice_payment', user: ann, invoice_payload: url.split('$dev_')[1] } });
  assert.ok((await call(ann, 'purchases', { restore: true })).me.unlocked.includes('words'));
  assert.equal((await call(ann, 'purchases', { restore: true })).items.length, 1); assert.equal(await metric(0, 'stars'), 25);
  emulator.state.ledger.push({ id: 'L1', amount: 25, date: 6, receiver: { type: 'user', user: ann, transaction_type: 'invoice_payment' } });
  await (await import('../tgcloud/tasks/nightly.js')).default();
  assert.ok(!(await call(ann, 'boot')).me.unlocked.includes('words')); assert.equal(await metric(0, 'stars'), 0);
});
test('refund: owner only, through Telegram, once; the item comes off', async () => {
  await pay(ann, 'toast', 'c9'); await call(ann, 'profile', { wear: 'toast' });
  await assert.rejects(call(ann, 'admin', { refund: 'c9' }), code('FORBIDDEN'));
  assert.equal((await call(own, 'admin', { refund: 'c9' })).note, 'OK');
  assert.deepEqual(emulator.state.calls.find((c) => c.method === 'refundStarPayment').params, { user_id: 1, telegram_payment_charge_id: 'c9' });
  assert.equal((await call(own, 'admin', { refund: 'c9' })).note, 'ALREADY');
  await update('message', { chat: { id: 1, type: 'private' }, from: ann, date: 1, refunded_payment: { telegram_payment_charge_id: 'c9' } });
  const { me } = await call(ann, 'boot'); assert.equal(me.runner, 'pip'); assert.ok(!me.unlocked.includes('toast')); assert.equal(await metric(0, 'refunds'), 1);
  await pay(ann, 'toast', 'c10'); assert.ok((await call(ann, 'boot')).me.unlocked.includes('toast'));
});
test('bundles unlock what they list; nothing locked can be worn', async () => {
  await assert.rejects(call(ann, 'profile', { wear: 'reaper' }), code('LOCKED')); await assert.rejects(call(ann, 'profile', { wear: 'nonsense' }), code('LOCKED'));
  await pay(ann, 'villain', 'v1'); for (const g of BUNDLES[0].grants) await call(ann, 'profile', { wear: g, words: 3 });
  assert.equal((await call(ann, 'boot')).me.words, 3); await assert.rejects(call(ann, 'buy', { sku: 'duck', agree: true }), code('OWNED'));
  await pay(ann, 'forever', 'v2'); assert.ok(COSMETICS.filter((c) => !c.free).every((c) => product('forever').grants.includes(c.id)));
});
test('admin panel is closed to everyone but the owner', async () => {
  await assert.rejects(call(ann, 'admin'), code('FORBIDDEN')); const a = await call(own, 'admin', { payments: 'off' }); assert.equal(a.payments, 'off'); assert.equal((await call(own, 'boot')).owner, true);
  await kv.set('config', { owner: 0, bot: 'x', payments: 'off' }); await assert.rejects(call(own, 'admin'), code('FORBIDDEN'));
});
test('/paysupport lists purchases, relays to the owner and brings the answer back', async () => {
  await pay(ann, 'duck', 'cd'); const msg = (from, text, more) => update('message', { chat: { id: from.id, type: 'private' }, from, text, ...more });
  const last = () => emulator.state.calls.findLast((c) => c.method === 'sendMessage').params;
  await msg(ann, '/paysupport'); assert.match(last().text, /Rubber Duck/); assert.match(last().text, /cd/);
  await msg(ann, 'my <duck> is gone'); const toOwner = emulator.state.calls.filter((c) => c.params.chat_id === OWNER).at(-1).params;
  assert.match(toOwner.text, /^#u1 Ann/); assert.match(toOwner.text, /&lt;duck&gt;/);
  await msg(own, 'fixed', { reply_to_message: { text: toOwner.text } }); assert.ok(emulator.state.calls.some((c) => c.params.chat_id === 1 && c.params.text === 'fixed'));
  await msg(ann, '/refund cd'); assert.ok(!emulator.state.calls.some((c) => c.method === 'refundStarPayment'));
  for (const c of ['/terms', '/privacy', '/help', '/start', 'hello']) await msg(bob, c);
});
test('groups: silent except for /play', async () => {
  const g = { chat: { id: -5, type: 'supergroup' }, from: ann }; await update('message', { ...g, text: 'hi all' }); await update('message', { ...g, text: '/play@otherbot' }); assert.equal(emulator.state.calls.length, 0);
  await update('message', { ...g, text: '/play@testbot' }); assert.equal(emulator.state.calls.length, 1);
});
test('inline mode offers my houses, or a greeting to strangers', async () => {
  await buildLethal(ann); await update('inline_query', { id: 'i', from: ann, query: '' });
  let r = emulator.state.calls.at(-1).params.results; assert.equal(r.length, 1); assert.match(r[0].input_message_content.message_text, /Ann/);
  await update('inline_query', { id: 'i', from: eve, query: '' }); r = emulator.state.calls.at(-1).params.results; assert.equal(r[0].id, 'hello');
});
test('rate limit answers SLOW_DOWN', async () => {
  let e; for (let i = 0; i < 12; i++) try { await call(ann, 'buy', { sku: 'duck', agree: true }); } catch (x) { e = x; } assert.equal(e.code, 'SLOW_DOWN');
});
test('names are stripped of links, handles and control characters', () => {
  assert.equal(cleanName('Buy t.me/spam'), 'Buy spam'); assert.equal(cleanName('@admin'), 'admin'); assert.equal(cleanName('\u202eevil<b>'), 'evil b'); assert.equal(cleanName('  '), 'Player'); assert.ok(Array.from(cleanName('x'.repeat(99))).length === 18);
});
test('all four languages have every bot string, and every product has a name', () => {
  for (const l of ['ru', 'uk', 'pl']) assert.deepEqual(KEYS[l], KEYS.en); for (const c of COSMETICS) if (c.price) assert.ok(ITEM_NAMES[c.id]); for (const b of BUNDLES) assert.ok(ITEM_NAMES[b.id]);
});
test('setup stores the owner and bot name and leaves payments off', async () => {
  emulator.state.kv.clear(); await (await import('../tgcloud/tasks/setup.js')).default({ owner: 42 }); assert.deepEqual(await kv.get('config'), { owner: 42, bot: 'onemoretrap_dev_bot', payments: 'off' });
  for (const c of emulator.state.calls) { if (c.params.short_description) assert.ok(c.params.short_description.length <= 120); if (c.params.description) assert.ok(c.params.description.length <= 512); }
});
test('hot queries use indexes instead of scanning growing tables', () => {
  const plan = (q) => emulator.state.sql.prepare('EXPLAIN QUERY PLAN ' + q).all().map((r) => r.detail).join(' | ');
  for (const q of ['SELECT * FROM users WHERE tg = 1', "SELECT * FROM users WHERE ref = 'a'", "SELECT * FROM towers WHERE id = 'a'", 'SELECT * FROM towers WHERE owner = 1 ORDER BY at DESC LIMIT 20',
    'SELECT 1 FROM scores WHERE day = 1 AND score > 5 LIMIT 9999', 'SELECT user FROM scores WHERE day = 1 ORDER BY score DESC LIMIT 30', 'SELECT * FROM payments WHERE user = 1 ORDER BY at DESC LIMIT 5', "SELECT * FROM plays WHERE tower = 'a' ORDER BY won DESC, deaths LIMIT 12"]) {
    assert.ok(!/^SCAN| SCAN/.test(plan(q)), q + ' → ' + plan(q));
  }
});
