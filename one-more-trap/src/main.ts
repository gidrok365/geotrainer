import './style.css';
import { hand, MAX_TRAPS, towerCourse } from '../tgcloud/lib/engine.js';
import { dailyCourse } from '../tgcloud/lib/courses.js';
import { drawTrap, INK, ROOF, HOUSE_H } from './draw';
import { epitaph, setLang, t, trapText, wordsList, type Key } from './i18n';
import { play as noise, sound, wake } from './sound';
import { houseImage, Stage, type RunEnd, type Trap } from './stage';
import * as tg from './tg';
import { $, fill, h, sketch } from './ui';

export interface Me { ref: string; name: string; lang: string; kills: number; survived: number; runs: number; streak: number; best: number; notify: boolean; writeOk: boolean; runner: string; stone: string; theme: string; words: number; skus: string[]; unlocked: string[] }
export interface Tower { id: string; theme: string; house: boolean; stranger: boolean; mine: boolean; by: string; words: number; traps: Trap[]; plays: number; deaths: number; survivors: number; my: { deaths: number; won: boolean }; full: boolean }
interface Row { n: string; score: number; floors: number; me: boolean }

export const app = { me: null as unknown as Me, day: 0, bot: '', pay: false, owner: false, chat: false, daily: null as { score: number; floors: number } | null };
export const stage = new Stage($('stage') as HTMLCanvasElement);
const hud = $('hud'), tray = $('tray'), rooms = $('rooms'), over = $('over');
let screen = '', leave: () => void = () => {};

// ---- small shared pieces
const SVG: Record<string, string> = {
  back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18',
};
function icon(n: string) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SVG[n]);
  for (const [k, v] of Object.entries({ fill: 'none', stroke: 'currentColor', 'stroke-width': '3.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v);
  s.append(p); return s;
}
let toastTimer = 0;
export function toast(s: string) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = window.setTimeout(() => e.classList.remove('on'), 2600); }
export function explain(e: any) {
  const c = tg.codeOf(e); if (c === 'NOT_FOUND') return toast(t('gone')); if (c === 'SLOW_DOWN') return toast(t('slow')); if (c === 'CLOSED') return toast(t('soon'));
  toast(t(navigator.onLine === false ? 'offline' : 'err'));
}
const press = (fn: () => void) => () => { wake(); tg.feel('pick'); fn(); };
export const btn = (label: string, fn: () => void, cls = '') => h('button', { class: `btn ${cls}`, type: 'button', on: press(fn) }, label);
const link = (label: string, fn: () => void) => h('button', { class: 'link', type: 'button', on: press(fn) }, label);
/** Disables a button while its request is in flight. */
export function busy(b: HTMLButtonElement, p: Promise<unknown>) { b.disabled = true; return p.finally(() => { b.disabled = false; }); }

function setTray(panel: boolean, ...kids: (Node | null | false)[]) {
  tray.className = panel ? 'panel' : ''; fill(tray, ...kids);
  stage.insets = { top: hud.getBoundingClientRect().bottom + 6, bottom: panel ? tray.offsetHeight + 8 : screen === 'home' ? 12 : 128 }; stage.relayout();
}
const say = (title: string, ...more: (Node | string | null | false)[]) => h('div', { class: 'say' }, title && h('h2', {}, title), ...more.map((m) => (typeof m === 'string' ? h('div', {}, m) : m)));
function setHud(title: string, sub: string, num: string, back: () => void) {
  fill(hud, h('button', { class: 'round', type: 'button', 'aria-label': t('back'), on: press(back) }, icon('back')),
    h('div', { class: 'who' }, title, sub && h('small', {}, sub)), num && h('div', { class: 'num' }, num));
  tg.onBack(back);
}
function go(name: string) { leave(); leave = () => {}; screen = name; hud.classList.toggle('bar', name === 'fall'); rooms.replaceChildren(); over.hidden = true; stage.paused = false; stage.onTap = stage.onSlot = stage.onEnd = stage.onStart = () => {}; }
function dress() { stage.runner = app.me.runner; stage.stone = app.me.stone; }

// ---- reports: verified by the server, kept on the phone until it answers
type Report = { id: string; runs: number[][] };
let outbox: Report[] = JSON.parse(localStorage.getItem('omt.out') || '[]'), sending = false;
const keep = () => localStorage.setItem('omt.out', JSON.stringify(outbox.slice(-30)));
function report(id: string, run: number[], now: boolean) {
  const last = outbox[outbox.length - 1];
  if (last && last.id === id && last.runs.length < 20 && !(sending && outbox.length === 1)) last.runs.push(run); else outbox.push({ id, runs: [run] });
  keep(); if (now || (outbox[outbox.length - 1].runs.length >= 5)) void flush();
}
async function flush() {
  if (sending || !outbox.length) return; sending = true;
  try {
    while (outbox.length) {
      const r = outbox[0];
      try { const a = await tg.call('report', r); app.me.kills = a.kills; app.me.survived = a.survived; } catch (e: any) { if (e.type !== 'ENDPOINT_ERROR' || tg.codeOf(e) === 'SLOW_DOWN') break; }
      outbox.shift(); keep();
    }
  } finally { sending = false; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) void flush(); });

// ---- home: the menu is a house too
export function home() {
  go('home'); tg.onBack(null); dress();
  fill(hud, h('div', { class: 'who' }, h('div', { class: 'logo' }, 'One More', h('br'), 'Trap')));
  setTray(false); stage.stroll(app.me.theme);
  const items: [string, string, () => void][] = [
    [t('enter'), t('enterSub'), () => void nextHouse()],
    [t('fall'), app.daily ? t('fallBest', app.daily.floors) : t('fallNone'), fall],
    [t('mine'), t('mineSub', app.me.kills), () => void mine()],
    [t('closet'), t('closetSub'), () => void import('./closet').then((m) => m.closet())],
    [t('rules'), t('rulesSub'), settings],
  ];
  const els = items.map(([a, b, fn]) => h('button', { type: 'button', on: press(fn) }, h('b', {}, a), h('span', {}, b)));
  rooms.replaceChildren(...els);
  const place = () => els.forEach((e, f) => { const r = stage.floorRect(f); e.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;--u:${r.s}px`; });
  stage.onLayout = place; place(); leave = () => { stage.onLayout = () => {}; };
}

// ---- a house
async function nextHouse() {
  try { await flush(); enter((await tg.call<{ tower: Tower }>('next')).tower); } catch (e) { explain(e); }
}
export async function visitHouse(id: string) { try { enter((await tg.call<{ tower: Tower }>('tower', { id })).tower); } catch (e) { explain(e); } }

const intro = (w: Tower) => (w.mine ? t('yours') : w.by ? t('dare', w.by) : w.stranger ? t('wild') : t('gen'));
function enter(w: Tower) {
  go('house'); dress(); stage.stones = [];
  let deaths = w.my.won ? 0 : w.my.deaths, offered = false;
  const first = app.me.runs === 0;
  const bar = () => setHud(intro(w), t('trapsN', w.traps.length), deaths ? `☠ ${deaths}` : '', home);
  bar(); stage.load(towerCourse(w.traps), { theme: w.theme, traps: w.traps });
  setTray(false, say(first ? t('tap1') : t('tapGo'), first ? t('tap2') : w.deaths ? `${t('died', w.deaths)}. ${t('surv', w.survivors)}` : null));
  stage.onTap = () => { wake(); stage.go(); };
  stage.onStart = () => setTray(false, say('', first && deaths < 3 ? t('tap1') : null));
  stage.onEnd = (e) => {
    app.me.runs++; report(w.id, e.inputs, e.won);
    if (e.won) return void setTimeout(() => survived(w, deaths), 550);
    deaths++; bar();
    const k = e.sim.killer as Trap | null, own = k?.me ? t('whoseMe') : k?.n ? t('whose', k.n) : null;
    const words = w.words && !w.mine && !k?.me ? wordsList()[w.words - 1] : '';
    const extra: Node[] = [];
    if (deaths >= 10 && !w.house) extra.push(link(t('hint'), () => void watch(w)));
    if (deaths >= 4 || offered) { offered = true; extra.push(link(t('skip'), () => void nextHouse())); }
    setTray(false, say(epitaph(k?.t || 'spikes', deaths), words ? h('q', {}, words) : null, own, extra.length ? null : h('span', { class: 'dim', style: 'color:inherit' }, t('retry'))),
      extra.length ? h('div', { class: 'row', style: 'justify-content:center' }, ...extra) : null);
  };
  leave = () => void flush();
}
async function watch(w: Tower) {
  try { await flush(); const r = await tg.call('tower', { id: w.id, proof: true }); if (!r.proof) return toast(t('err')); setTray(false, say('', t('watching'))); stage.go(r.proof); } catch (e) { explain(e); }
}
function survived(w: Tower, deaths: number) {
  if (screen !== 'house') return;
  const full = w.full || w.traps.length >= MAX_TRAPS;
  setTray(true, h('h1', {}, t(deaths === 0 ? 'win0' : deaths < 12 ? 'win1' : 'win2')), h('p', { class: 'dim' }, full ? t('full') : `${deaths ? t('winSub', deaths) + '. ' : ''}${t('pickT')}.`),
    full ? btn(t('next'), () => void nextHouse(), 'main') : btn(t('build'), () => build(w), 'main'),
    h('div', { class: 'row' }, btn(t('saveCard'), () => void card(w)), !full && btn(t('next'), () => void nextHouse())));
}

// ---- leave a trap, prove it, pass it on
function build(w: Tower) {
  go('build'); const options = hand(w.id, app.me.ref); let kind = options[0], spot: { f: number; s: number } | null = null;
  const choose = () => {
    stage.stones = []; stage.load(towerCourse(w.traps), { theme: app.me.theme, traps: w.traps }); stage.picking = true;
    setHud(t('pickT'), t('pickS'), '', home);
    const cards = options.map((k) => h('button', { type: 'button', 'aria-pressed': String(k === kind), on: press(() => { kind = k; noise('pick'); choose(); }) },
      sketch(84, 56, (c) => { c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); drawTrap(c, k, 1, 0, -1, 1, true); }, k === 'blade' || k === 'stomper' ? 0.56 : 0.95), trapText(k)[0], h('small', {}, trapText(k)[1])));
    const goBtn = btn(t('prove'), prove, 'main'); goBtn.disabled = !spot;
    if (spot) stage.pick = { t: kind, ...spot };
    setTray(true, h('div', { class: 'cards' }, ...cards), goBtn);
    stage.onSlot = (f, s) => {
      if (s < 1 || s > 7 || w.traps.some((x) => x.f === f && x.s === s)) return tg.feel('hit');
      spot = { f, s }; stage.pick = { t: kind, f, s }; goBtn.disabled = false; tg.feel('pick'); noise('pick');
    };
  };
  const prove = () => {
    const trap: Trap = { ...spot!, t: kind, me: true }, traps = [...w.traps, trap];
    stage.load(towerCourse(traps), { theme: app.me.theme, traps }); setHud(t('prove'), t('proveSub'), '', home);
    const wait = () => setTray(false, say('', t('tapGo')), h('div', { class: 'row', style: 'justify-content:center' }, link(t('move'), choose)));
    wait(); stage.onTap = () => { wake(); stage.go(); }; stage.onStart = () => setTray(false);
    stage.onEnd = (e) => {
      if (!e.won) { const k = e.sim.killer as Trap; setTray(false, say(epitaph(k.t, e.sim.tick), k.me ? t('whoseMe') : null), h('div', { class: 'row', style: 'justify-content:center' }, link(t('move'), choose))); return; }
      void save(trap, e.inputs);
    };
  };
  const save = async (trap: Trap, proof: number[]) => {
    try { const r = await tg.call<{ tower: Tower }>('build', { parent: w.id, trap: { f: trap.f, s: trap.s, t: trap.t }, proof }); ready(r.tower); }
    catch (e) { explain(e); setTray(true, btn(t('prove'), () => void save(trap, proof), 'main')); }
  };
  choose();
}
function ready(w: Tower) {
  go('ready'); stage.stones = []; stage.load(towerCourse(w.traps), { theme: w.theme, traps: w.traps }); setHud(t('yours'), t('trapsN', w.traps.length), '', home);
  const sent = { yes: false };
  const draw = () => setTray(true, h('h1', {}, sent.yes ? t('sent') : t('proven')), sent.yes && !app.me.writeOk ? h('p', {}, t('ask')) : !sent.yes && h('p', { class: 'dim' }, t('provenSub')),
    sent.yes && !app.me.writeOk && btn(t('askYes'), () => void allow().then(draw), 'main'),
    btn(t(sent.yes ? 'sendAgain' : 'send'), () => void send('tower', w.id).then((ok) => { if (ok && screen === 'ready') { sent.yes = true; draw(); } }), sent.yes ? '' : 'main'),
    h('div', { class: 'row' }, btn(t('saveCard'), () => void card(w)), btn(t('next'), () => void nextHouse())));
  draw(); noise('win'); tg.feel('win');
}
export async function allow() { const ok = await tg.askWrite(); if (ok) app.me = (await tg.call('profile', { writeOk: true, notify: true })).me; return ok; }
export async function send(kind: 'tower' | 'daily', id = '') {
  try { const p = await tg.call('share', { kind, id }); const ok = await tg.shareTo(p); if (ok) void tg.call('share', { sent: true }).catch(() => {}); return ok; } catch (e) { explain(e); return false; }
}

// ---- endless fall
function fall() {
  go('fall'); dress(); stage.stones = [];
  const load = () => stage.load(dailyCourse(app.day), { theme: app.me.theme, endless: true });
  const bar = (n: string) => setHud(t('fallTitle'), app.daily ? t('fallBest', app.daily.floors) : '', n, home);
  bar(''); load(); setTray(false, say(t('tapGo'), t('fallHow')));
  let timer = 0;
  stage.onTap = () => { wake(); if (stage.course.speed(0)) stage.go(); };
  stage.onStart = () => { setTray(false); clearInterval(timer); timer = window.setInterval(() => { const n = hud.querySelector('.num'); if (n) n.textContent = String(stage.floors); }, 100); bar('0'); };
  stage.onEnd = (e) => { clearInterval(timer); app.me.runs++; void done(e); };
  const done = async (e: RunEnd) => {
    const f = e.sim.floors, better = !app.daily || f > app.daily.floors, day = app.day, info = h('div', {}, t('gemsN', e.sim.gems));
    const show = () => setTray(true, h('h1', {}, t('fallRes', f)), better && h('b', {}, t('fallRec')), info, h('div', { class: 'row' }, btn(t('shareFall'), () => void send('daily'), 'main')), h('div', { class: 'row' }, btn(t('board'), () => void board()), btn(t('again'), () => stage.go())));
    setTimeout(() => { if (screen === 'fall' && !stage.running) show(); }, 500);
    try {
      const r = await tg.call('fall', { day, inputs: e.inputs, scope: 'world' });
      app.daily = r.mine; app.me.streak = r.result.streak; info.textContent = [t('points', r.result.score), t('rank', r.rank), r.result.streak > 1 ? t('streak', r.result.streak) : ''].filter(Boolean).join('. '); bar(String(f));
    } catch (err) {
      if (tg.codeOf(err) === 'NEW_DAY') { app.day = (await tg.call('fall')).day; app.daily = null; load(); toast(t('newDay')); } else explain(err);
    }
  };
  leave = () => clearInterval(timer);
}

// ---- sheets over the game
export function sheet(title: string, ...kids: (Node | string | null | false)[]) {
  const back = over.dataset.back = screen; stage.paused = true;
  const close = () => { over.hidden = true; stage.paused = false; if (back === 'home') home(); else tg.onBack(home); };
  fill(over, h('header', {}, h('h1', {}, title), h('button', { class: 'round', type: 'button', 'aria-label': t('back'), on: press(close) }, icon('close'))), ...kids.map((k) => (typeof k === 'string' ? h('p', {}, k) : k)));
  over.hidden = false; tg.onBack(close); return close;
}
async function board(scope: 'chat' | 'friends' | 'world' = app.chat ? 'chat' : 'world') {
  const body = h('ul', { class: 'list' }), tabs = (['chat', 'friends', 'world'] as const).filter((s) => s !== 'chat' || app.chat);
  sheet(t('board'), h('div', { class: 'tabs', role: 'tablist' }, ...tabs.map((s) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(s === scope), on: press(() => void board(s)) }, t(s)))), body);
  try {
    const r = await tg.call<{ rows: Row[] }>('fall', { scope });
    fill(body, ...r.rows.map((x, i) => h('li', { class: x.me ? 'me' : '' }, h('b', {}, String(i + 1)), h('span', {}, x.n), `${x.floors} ${t('floorsShort')}`)), !r.rows.length && h('li', {}, h('span', {}, t(scope === 'friends' ? 'friendsEmpty' : 'boardEmpty'))));
  } catch (e) { explain(e); }
}
async function mine() {
  const list = h('ul', { class: 'list' }); const close = sheet(t('mine'), h('p', { class: 'dim' }, t('mineSub', app.me.kills)), list);
  try {
    const r = await tg.call('mine'); app.me.kills = r.kills;
    if (!r.towers.length) return void fill(list, h('li', {}, h('span', {}, t('mineEmpty'))), btn(t('enter'), () => { close(); void nextHouse(); }, 'main'));
    fill(list, ...r.towers.map((w: any) => h('li', { class: 'house' }, h('span', {}, h('h3', {}, t('trapsN', w.traps)), `${t('visits', w.plays)}. ${t('died', w.deaths)}. ${t('surv', w.survivors)}`),
      btn(t('sendH'), () => void send('tower', w.id), 'small'), btn(t('openH'), () => { over.hidden = true; void visitHouse(w.id); }, 'small'), w.plays > 0 && btn(t('players'), () => void guests(w.id), 'small'))));
  } catch (e) { explain(e); }
}
async function guests(id: string) {
  try { const r = await tg.call('tower', { id }); sheet(t('players'), h('ul', { class: 'list' }, ...r.players.map((p: any) => h('li', {}, h('span', {}, p.n), p.w ? '🚪' : '', `☠ ${p.d}`)))); } catch (e) { explain(e); }
}
function settings() {
  const row = (k: Key, el: Node) => h('div', { class: 'set' }, h('span', {}, t(k)), el);
  const flip = (v: boolean, fn: (v: boolean) => void) => h('button', { class: 'switch', type: 'button', role: 'switch', 'aria-checked': String(v), on: press(() => fn(!v)) }, t(v ? 'on' : 'off'));
  {
    const names = { en: 'English', ru: 'Русский', uk: 'Українська', pl: 'Polski' } as Record<string, string>;
    const sel = h('select', { 'aria-label': t('lang') }, ...Object.entries(names).map(([k, v]) => h('option', { value: k, selected: k === app.me.lang }, v)));
    sel.onchange = () => { app.me.lang = sel.value; setLang(sel.value); void tg.call('profile', { lang: sel.value }).catch(explain); settings(); };
    const msgs = async (v: boolean) => { try { if (v && !app.me.writeOk) { await allow(); } else app.me = (await tg.call('profile', { notify: v })).me; settings(); } catch (e) { explain(e); } };
    sheet(t('rules'), row('sound', flip(sound.on, (v) => { sound.on = v; settings(); })), row('haptics', flip(tg.haptics.on, (v) => { tg.haptics.on = v; settings(); })),
      row('msgs', flip(app.me.notify && app.me.writeOk, (v) => void msgs(v))), row('lang', sel), tg.canPin() && h('p', { style: 'margin-top:18px' }, btn(t('homeScreen'), tg.pin)),
      app.owner && h('p', { style: 'margin-top:18px' }, btn('Owner panel', () => void import('./admin').then((m) => m.admin()))));
    over.dataset.back = 'home';
  }
}

// ---- the picture people keep
async function card(w: Tower) {
  await document.fonts.load('40px Dela', t('cardWin', 1)); const c = h('canvas', { width: 1080, height: 1350 }), g = c.getContext('2d')!;
  g.fillStyle = stage.night ? '#2b2047' : '#7fd0c8'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = stage.night ? '#fff3f0' : INK; g.textAlign = 'center';
  const line = (s: string, y: number, size: number) => { do { g.font = `${size}px Dela, sans-serif`; size -= 2; } while (g.measureText(s).width > 980); g.fillText(s, 540, y); };
  line(t('cardWin', w.traps.length), 108, 76); line(t('cardDare'), 1240, 60); g.font = '600 34px Golos, sans-serif'; g.fillText(`@${app.bot}`, 540, 1300);
  g.save(); const s = 1000 / (ROOF + HOUSE_H + 12); g.translate(540 - 180 * s, 150 + ROOF * s); g.scale(s, s); houseImage(g, w.traps, w.theme, stage.night, app.me.runner); g.restore();
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); if (!blob) return toast(t('err'));
  const file = new File([blob], 'one-more-trap.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e: any) { if (e.name === 'AbortError') return; } }
  const back = screen; sheet(t('saveCard'), h('img', { class: 'shot', alt: t('cardWin', w.traps.length), src: c.toDataURL('image/png') }), t('holdSave')); screen = back;
}

// ---- boot
stage.onFx = (n) => { noise(n); if (n === 'jump') tg.feel('tap'); if (n === 'die') tg.feel('hit'); if (n === 'gem') tg.feel('pick'); if (n === 'win') tg.feel('win'); };
tg.start((night) => {
  document.documentElement.toggleAttribute('data-night', night); stage.night = night; stage.repaint(); tg.chrome(night ? '#2b2047' : '#7fd0c8');
});
async function boot() {
  setLang(tg.wa?.initDataUnsafe?.user?.language_code?.slice(0, 2) || navigator.language.slice(0, 2));
  stage.insets = { top: 110, bottom: 130 }; stage.stroll('house');
  if (!tg.inTelegram) { setTray(true, h('h1', {}, t('openTg')), h('p', {}, t('openTgSub'))); return; }
  setTray(false, say(t('load')));
  try {
    const b = await tg.call('boot'); Object.assign(app, { me: b.me, day: b.day, bot: b.bot, pay: b.pay, owner: b.owner, chat: b.chat, daily: b.daily }); setLang(b.me.lang);
    void flush();
    if (b.route === 'tower' && !b.tower) toast(t('gone'));
    if (b.tower) enter(b.tower); else if (b.route === 'daily') fall(); else if (b.fresh || b.me.runs === 0) void nextHouse(); else home();
  } catch (e) { setTray(true, h('h1', {}, t('err')), btn(t('again'), () => void boot(), 'main')); }
}
void boot();
