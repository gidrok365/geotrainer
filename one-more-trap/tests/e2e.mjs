// Plays the built game in Chromium through the real UI and the real backend modules.
// Time is driven by the test, one tick per frame, so runs are exact.
import '../dev/register.mjs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const { play, solveTower } = await import('./helpers.mjs');
const { dailyCourse } = await import('../tgcloud/lib/courses.js');
const { replay, towerCourse } = await import('../tgcloud/lib/engine.js');

const PORT = Number(process.env.E2E_PORT) || 5199, base = `http://localhost:${PORT}/`, shots = new URL('../.shots/', import.meta.url).pathname; fs.mkdirSync(shots, { recursive: true });
const srv = spawn(process.execPath, ['dev/server.mjs', '--dist'], { env: { ...process.env, PORT }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => srv.stdout.once('data', ok));
const browser = await chromium.launch(); const errors = []; let n = 0;
const ok = (s) => console.log(`ok ${++n} - ${s}`);

async function open(q, size = { width: 390, height: 760 }, scale = 1) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: scale, hasTouch: true, reducedMotion: 'no-preference' }), p = await ctx.newPage(); p.api = {};
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/400/.test(m.text()) && errors.push(m.text()));
  p.on('response', async (r) => { if (r.url().includes('/api/')) try { p.api[r.url().split('/api/')[1]] = (await r.json()).result; } catch { /* closed */ } });
  await p.addInitScript(() => {
    let now = 1000, queue = []; const real = window.requestAnimationFrame.bind(window), kick = () => real(() => window.__auto && window.__frame());
    window.requestAnimationFrame = (f) => { queue.push(f); if (window.__auto) kick(); return 1; }; window.__resume = () => { window.__auto = true; kick(); };
    window.__frame = () => { now += 1000 / 60 + 1e-7; const q = queue; queue = []; for (const f of q) f(now); };
    window.__auto = true;
    window.__down = () => document.getElementById('stage').dispatchEvent(new PointerEvent('pointerdown', { clientX: 200, clientY: 300, bubbles: true, cancelable: true }));
    window.__up = () => window.dispatchEvent(new PointerEvent('pointerup'));
    // Start a run with a tap, then feed the inputs tick by tick.
    window.__run = (inputs, ticks, pauseAt = -1) => { window.__auto = false; window.__down(); window.__up(); window.__play(inputs, 0, pauseAt < 0 ? ticks : pauseAt); if (pauseAt < 0) window.__resume(); };
    window.__play = (inputs, from, to) => { let k = inputs.filter((v) => v < from).length; for (let t = from; t < to; t++) { if (inputs[k] === t) { k % 2 ? window.__up() : window.__down(); k++; } window.__frame(); } };
  });
  await p.goto(base + q); await p.waitForFunction(() => document.fonts.status === 'loaded'); return p;
}
const api = async (p, k) => { for (let i = 0; i < 60 && !p.api[k]; i++) await p.waitForTimeout(50); return p.api[k]; };
const text = (p, s) => p.waitForSelector(`text=${s}`, { timeout: 6000 }).catch(async (e) => { console.log('on screen:', JSON.stringify(await p.evaluate(() => document.body.innerText))); throw e; });
const run = async (p, course, inputs) => { const s = replay(course, inputs); await p.waitForTimeout(420); await p.evaluate(([i, t]) => window.__run(i, t), [inputs, s.tick]); return s; };
const shot = (p, name) => p.waitForTimeout(350).then(() => p.screenshot({ path: `${shots}${name}.png` }));

try {
  // --- a brand-new player with no link lands straight in a house
  const t0 = Date.now(); const a = await open('?user=1&name=Ann'); await text(a, 'Tap to jump'); assert.ok(Date.now() - t0 < 4000); await shot(a, '01-first-house'); ok('new player is in a house with no menu in between');
  const h0 = a.api.next.tower; await run(a, towerCourse(h0.traps), []); await text(a, 'Deaths|☠'.split('|')[1]); await shot(a, '02-death'); ok('dying shows what killed you');
  await run(a, towerCourse(h0.traps), solveTower(h0.traps)); await text(a, 'Add my trap'); await shot(a, '03-survived'); ok('surviving offers to leave a trap');
  assert.equal((await api(a, 'report')).won, true); ok('server agrees with the run the browser recorded');

  // --- build, prove, share
  await a.click('text=Add my trap'); await a.waitForSelector('.cards'); await a.waitForTimeout(500);
  const { hand } = await import('../tgcloud/lib/engine.js'); const kinds = hand(h0.id, a.api.boot.me.ref);
  let made = null; for (let ki = 0; ki < 3 && !made; ki++) for (const f of [1, 2, 3, 4, 0]) for (const s of [4, 5, 3, 6, 2]) { if (made || h0.traps.some((t) => t.f === f && t.s === s)) continue; const tr = [...h0.traps, { f, s, t: kinds[ki] }], sol = solveTower(tr); if (sol && replay(towerCourse(tr), []).dead) made = { ki, f, s, tr, sol }; }
  await a.locator('.cards button').nth(made.ki).click(); await a.waitForTimeout(500);
  const box = await a.evaluate(({ f, s }) => { const c = document.getElementById('stage').getBoundingClientRect(), tray = document.getElementById('tray').offsetHeight + 8, top = document.getElementById('hud').getBoundingClientRect().bottom + 6, full = 50 + 520 + 12, room = c.height - top - tray, z = Math.min((c.width - 16) / 396, room / full), x = (c.width - 360 * z) / 2, y = top + (room - full * z) / 2 + 50 * z, cx = s * 40 + 20; return { x: x + (f % 2 ? 360 - cx : cx) * z, y: y + (f * 104 + 70) * z }; }, made);
  await a.mouse.click(box.x, box.y); await shot(a, '04-build'); assert.equal(await a.isEnabled('text=Prove it'), true); ok('trap placed by tapping the house');
  await a.click('text=Prove it'); await run(a, towerCourse(made.tr), []); await a.waitForSelector('text=Move the trap'); await run(a, towerCourse(made.tr), made.sol); await text(a, 'The house is ready'); await shot(a, '05-ready'); ok('house is saved only after the builder survives it');
  await a.click('text=Send to a friend'); await text(a, 'Get a message'); assert.equal((await a.evaluate(() => window.__shares)).length, 1); await a.click('text=Yes, tell me'); await a.waitForSelector('text=Yes, tell me', { state: 'detached' }); ok('challenge goes through Telegram’s share dialog, then asks about messages');
  const start = new URL(a.api.share.url || `https://t.me/x?startapp=t_${a.api.build.tower.id}_${a.api.boot.me.ref}`).searchParams.get('startapp');

  // --- the friend opens the link and plays at once
  const b = await open(`?user=2&name=Bob&start=${start}&chat=77`); await text(b, 'Ann dares you'); await shot(b, '06-challenge'); const w = b.api.boot.tower; ok('deep link opens the friend’s house directly');
  await run(b, towerCourse(w.traps), []); await b.waitForTimeout(100); const sol = solveTower(w.traps); if (sol.join() === made.sol.join()) sol[sol.length - 1]++; await run(b, towerCourse(w.traps), sol); await text(b, 'Add my trap'); await b.waitForTimeout(200); assert.equal((await api(b, 'report')).won, true); ok('friend dies once and survives');
  await b.click('text=Save picture'); await b.waitForSelector('img.shot').then(async (i) => fs.writeFileSync(`${shots}card.png`, Buffer.from((await i.getAttribute('src')).split(',')[1], 'base64'))); ok('result picture is made');

  // --- the next day: home, victims counted
  const a2 = await open('?user=1&name=Ann'); await text(a2, 'My houses'); await a2.waitForTimeout(500); await shot(a2, '07-home'); await a2.click('#rooms button:nth-child(3)'); await text(a2, 'Visitors: 1'); await shot(a2, '08-mine'); ok('returning player sees the menu house and visitors');

  // --- endless fall
  await a2.click('#over .round'); await a2.click('#rooms button:nth-child(2)'); const dc = dailyCourse(a2.api.boot.day), deep = play(dc, { floors: 7 }).inputs; const r = replay(dc, deep);
  await a2.waitForTimeout(420); await a2.evaluate(([i, t]) => window.__run(i, t, t - 60), [deep, r.tick]); await a2.screenshot({ path: `${shots}09-fall.png` }); await a2.evaluate(([i, t]) => { window.__play(i, t - 60, t); window.__resume(); }, [deep, r.tick]);
  await text(a2, 'floors down'); await a2.waitForTimeout(700); assert.equal((await api(a2, 'fall')).result.floors, r.floors); await shot(a2, '10-fall-end'); await a2.click('text=Ranking'); await a2.waitForSelector('li.me'); await shot(a2, '11-board'); ok('endless fall: score matches the server, ranking shows it');

  // --- purchase
  const a3 = await open('?user=1&name=Ann'); await a3.click('#rooms button:nth-child(4)'); await a3.waitForSelector('.grid'); await shot(a3, '12-closet'); await a3.click('.item:has-text("Toast")'); await text(a3, 'Telegram support cannot help'); await shot(a3, '12-terms'); await a3.click('text=I have read this'); await text(a3, 'Yours now'); await a3.click('.item:has-text("Toast")'); await a3.waitForSelector('.item.on:has-text("Toast")'); ok('purchase unlocks the item and it can be worn');
  await a3.click('text=Purchase history'); await a3.waitForSelector('li:has-text("Toast")'); await a3.click('text=Restore purchases'); await text(a3, 'All your purchases'); ok('history and restore');

  // --- owner, settings, languages, sizes, night
  const o = await open('?user=900&name=Owner&start=d'); await text(o, 'Endless Fall'); await o.evaluate(() => {}); await o.click('#hud .round'); await o.click('#rooms button:nth-child(5)'); await o.click('text=Owner panel'); await text(o, 'DAU today'); await shot(o, '13-admin'); ok('owner panel opens for the owner'); assert.equal(await (async () => { await a3.click('#over .round'); await a3.click('#rooms button:nth-child(5)'); return a3.locator('text=Owner panel').count(); })(), 0); await shot(a3, '14-settings'); ok('and is not offered to anyone else');
  for (const [l, word] of [['ru', 'Войти в дом'], ['uk', 'Увійти в будинок'], ['pl', 'Wejdź do domu']]) {
    await a3.selectOption('#over select', l); await a3.waitForTimeout(150); await a3.click('#over .round'); await text(a3, word);
    const bad = await a3.evaluate(() => [...document.querySelectorAll('#rooms b, #rooms span')].filter((e) => { const r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); return r.right > p.right + 1 || r.left < p.left - 1 || r.top < p.top - 4 || r.bottom > p.bottom + 4; }).map((e) => e.textContent)); assert.deepEqual(bad, [], l);
    await shot(a3, `15-home-${l}`); await a3.click('#rooms button:nth-child(5)');
  } ok('Russian, Ukrainian and Polish menus fit');
  for (const [name, size] of [['small', { width: 320, height: 520 }], ['tall', { width: 430, height: 880 }], ['wide', { width: 820, height: 700 }]]) { const p = await open(`?user=1&name=Ann&dark=1`, size); await p.waitForSelector('#rooms button'); await p.waitForTimeout(400); await shot(p, `16-${name}-night`); const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('#rooms button')].some((b) => b.getBoundingClientRect().bottom > innerHeight + 1)); assert.equal(over, false, name); await p.context().close(); } ok('320 to 820 px wide, night theme, nothing overflows');

  // --- offline: a run survives a lost connection
  const c = await open('?user=3&name=Eve'); await text(c, 'Tap to jump'); const ht = c.api.next.tower.traps; await c.route('**/api/report', (x) => x.abort()); await run(c, towerCourse(ht), solveTower(ht)); await text(c, 'Add my trap'); assert.ok((await c.evaluate(() => localStorage.getItem('omt.out'))).length > 10); await c.unroute('**/api/report'); await c.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await c.waitForFunction(() => localStorage.getItem('omt.out') === '[]'); assert.equal((await api(c, "report")).won, true); ok('a run made offline is delivered later');

  // --- outside Telegram
  const pl = await browser.newPage(); await pl.route('https://telegram.org/**', (x) => x.fulfill({ body: '', contentType: 'text/javascript' })); await pl.route(base, (x) => x.fulfill({ body: fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8'), contentType: 'text/html' })); await pl.goto(base); await text(pl, 'lives in Telegram'); ok('outside Telegram it explains where to go');

  // --- speed: real frames, real time, a crowded house, CPU slowed six times
  for (const x of browser.contexts()) await x.close();
  const sp = await browser.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 }); await sp.goto(base + '?user=4&start=d'); await text(sp, 'Same shaft');
  const cdp = await sp.context().newCDPSession(sp); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await sp.screenshot({ path: `${shots}16-fall-start.png` }); await sp.mouse.click(200, 300);
  const fps = await sp.evaluate(() => new Promise((ok) => { let k = 0, t0 = 0; const f = (t) => { t0 ||= t; k++; t - t0 < 2000 ? requestAnimationFrame(f) : ok((k - 1) / ((t - t0) / 1000)); }; requestAnimationFrame(f); }));
  console.log(`# ${fps.toFixed(0)} fps in Endless Fall, software rendering, 6x CPU throttling`); // Informational: no GPU here, so the number swings and proves nothing about phones.
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []); ok('no console errors');
  console.log(`# ${n} checks passed`);
} catch (e) { console.error('FAILED after', n, e); for (const [i, c] of browser.contexts().entries()) for (const p of c.pages()) await p.screenshot({ path: `${shots}fail-${i}.png` }).catch(() => {}); console.error(errors); process.exitCode = 1; }
finally { await browser.close(); srv.kill(); }
