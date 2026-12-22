import { BUNDLES, COSMETICS, redundant } from '../tgcloud/lib/shop.js';
import { drawFloor, drawRunner, drawStone, INK } from './draw';
import { itemName, t, wordsList, type Key } from './i18n';
import { play as noise } from './sound';
import { app, btn, busy, explain, sheet, stage, toast, type Me } from './main';
import * as tg from './tg';
import { h, sketch } from './ui';

const art: Record<string, (id: string) => HTMLCanvasElement> = {
  runner: (id) => sketch(76, 66, (c) => drawRunner(c, id, { run: 0.9, air: 0 }), 1.7),
  stone: (id) => sketch(76, 60, (c) => drawStone(c, id), 1.9),
  theme: (id) => sketch(86, 62, (c) => { c.beginPath(); c.roundRect(-172, -232, 344, 232, 34); c.save(); c.clip(); c.translate(-172, -232); c.scale(1.1, 1.1); for (const f of [0, 1]) { c.save(); c.translate(-20, f * 104); drawFloor(c, id, stage.night, f, false); c.restore(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 10; c.stroke(); }, 0.24),
};
const how = (free: string) => { const [k, n] = free.split(':'); return t(({ kills: 'freeK', streak: 'freeS', survived: 'freeV' } as Record<string, Key>)[k], n); };

export function closet() {
  const me = app.me, have = new Set(me.unlocked);
  const wear = async (id: string, words?: number) => { try { app.me = (await tg.call<{ me: Me }>('profile', { wear: id, words })).me; noise('pick'); closet(); } catch (e) { explain(e); } };
  const tiles = (slot: 'runner' | 'stone' | 'theme') => h('div', { class: 'grid' }, ...COSMETICS.filter((c) => c.slot === slot).map((c) => {
    const on = me[slot] === c.id, own = have.has(c.id);
    const b: HTMLButtonElement = h('button', { class: `item${on ? ' on' : ''}`, type: 'button', 'aria-pressed': String(on), on: () => { if (on) return; if (own) return void busy(b, wear(c.id)); if (c.price) return void buy(c.id, b); toast(c.free ? how(c.free) : t('only')); } },
      art[slot](c.id), itemName(c.id), on ? h('small', {}, t('worn')) : own ? h('small', {}, t('wear')) : c.price ? h('span', { class: 'price' }, `${c.price} ★`) : h('small', {}, c.free ? how(c.free) : t('only')));
    return b;
  }));
  const wordsOwned = have.has('words'), sel = h('select', { style: 'width:100%', disabled: !wordsOwned }, h('option', { value: '0' }, t('wordsNone')), ...wordsList().map((w, i) => h('option', { value: String(i + 1), selected: me.words === i + 1 }, w)));
  sel.onchange = () => void wear('words', Number(sel.value));
  const wordsBuy = btn(t('buy', 25), () => void buy('words', wordsBuy), 'main');
  const y = document.getElementById('over')!.scrollTop;
  sheet(t('closet'), h('p', { class: 'dim' }, app.pay ? t('cosmetic') : `${t('soon')}. ${t('cosmetic')}`),
    h('section', {}, h('h3', {}, t('runners')), tiles('runner')), h('section', {}, h('h3', {}, t('stones')), tiles('stone')),
    h('section', {}, h('h3', {}, t('themes')), h('p', { class: 'dim' }, t('themesSub')), tiles('theme')),
    h('section', {}, h('h3', {}, t('words')), h('p', { class: 'dim' }, t('wordsSub')), wordsOwned ? sel : h('div', {}, h('p', { style: 'margin-bottom:10px' }, wordsList().slice(0, 3).map((w) => `“${w}”`).join(' ')), wordsBuy)),
    h('section', {}, h('h3', {}, t('sets')), ...BUNDLES.map((b) => {
      const gone = redundant(b.id, me.skus); const el: HTMLButtonElement = h('button', { class: 'item wide', type: 'button', disabled: gone, on: () => void buy(b.id, el) },
        sketch(70, 62, (c) => { if (b.id === 'forever') for (const [x, id] of [[-15, 'toast'], [15, 'bomb'], [0, 'teapot']] as const) { c.save(); c.translate(x, 0); drawRunner(c, id, { run: 0.9, air: 0 }); c.restore(); } else drawRunner(c, 'reaper', { run: 0.9, air: 0 }); }, b.id === 'forever' ? 1.25 : 1.6),
        h('span', {}, h('b', {}, itemName(b.id)), t(b.id === 'forever' ? 'foreverD' : 'villainD')), gone ? h('small', {}, t('owned')) : h('span', { class: 'price' }, `${b.price} ★`)); return el;
    })),
    h('section', {}, btn(t('history'), () => void history(false)), h('p', { class: 'dim', style: 'margin-top:12px' }, t('payHelp'))));
  document.getElementById('over')!.scrollTop = y;
}
async function buy(sku: string, b: HTMLButtonElement) {
  if (!app.pay) return toast(t('soon'));
  tg.feel('pick'); b.disabled = true;
  try {
    const r = await tg.call<{ url?: string; terms?: string }>('buy', { sku, agree: localStorage.getItem('omt.terms') === '1' });
    if (!r.url) return agree(r.terms!, sku);
    const url = r.url, status = await tg.pay(url);
    if (status === 'failed') return toast(t('payFail')); if (status === 'cancelled') return;
    // The server grants on Telegram's own payment event; wait for it to land.
    for (let i = 0; i < 8; i++) {
      const r = await tg.call<{ me: Me }>('purchases'); app.me = r.me;
      if (r.me.skus.includes(sku)) { closet(); noise('win'); tg.feel('win'); return toast(t('thanks')); }
      await new Promise((ok) => setTimeout(ok, 900));
    }
    toast(t('payPending'));
  } catch (e) { explain(e); } finally { b.disabled = false; }
}
/** Shown once, before the first purchase. */
function agree(terms: string, sku: string) {
  const [title, ...rest] = terms.split('\n').filter(Boolean);
  const yes: HTMLButtonElement = btn(t('agree'), () => { localStorage.setItem('omt.terms', '1'); closet(); void buy(sku, yes); }, 'main');
  sheet(title, ...rest, h('p', { style: 'margin-top:16px' }, yes));
}
async function history(restore: boolean) {
  try {
    const r = await tg.call('purchases', { restore }); app.me = r.me; if (restore) toast(t('restored'));
    sheet(t('history'), h('ul', { class: 'list' }, ...r.items.map((p: any) => h('li', {}, h('span', {}, itemName(p.sku), h('br'), h('small', { class: 'dim' }, new Date(p.at * 1000).toLocaleDateString(document.documentElement.lang))), `${p.amount} ★${p.status === 'paid' ? '' : ` ${t('refunded')}`}`))),
      h('p', { style: 'margin-top:16px' }, btn(t('restore'), () => void history(true))), h('p', { class: 'dim', style: 'margin-top:12px' }, t('payHelp')));
  } catch (e) { explain(e); }
}
