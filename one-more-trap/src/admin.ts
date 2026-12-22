// The owner's panel. Loaded only for the owner; the server checks the id on every call.
import { btn, explain, sheet } from './main';
import * as tg from './tg';
import { h } from './ui';

type Day = Record<string, number>;
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : 'no data');
const num = (a: number, b: number, d = 2) => (b ? (a / b).toFixed(d) : 'no data');

export async function admin(input: object = {}) {
  try {
    const r = await tg.call('admin', input), D: Record<string, Day> = r.days, g = (d: number, k: string) => D[d]?.[k] || 0;
    const last = (n: number, k: string, skip = 0) => { let s = 0; for (let i = skip; i < n + skip; i++) s += g(r.day - i, k); return s; };
    const ret = (n: number) => { let a = 0, b = 0; for (let i = n; i < n + 14; i++) { a += g(r.day - i, `d${n}`); b += g(r.day - i, 'new'); } return pct(a, b); };
    const kpi = (name: string, v: string | number) => h('div', {}, h('b', {}, String(v)), name);
    const dates = Array.from({ length: 14 }, (_, i) => r.day - i), cols: [string, string][] = [['New', 'new'], ['DAU', 'dau'], ['WAU', 'wau'], ['Sessions', 'sess'], ['Runs', 'runs'], ['Built', 'builds'], ['Sent', 'shares'], ['Invited', 'inv_new'], ['Stars', 'stars']];
    const mode = h('select', { 'aria-label': 'Payments' }, ...['off', 'owner', 'on'].map((m) => h('option', { value: m, selected: m === r.payments }, ({ off: 'Closed', owner: 'Only me (live test)', on: 'Open to everyone' } as any)[m])));
    mode.onchange = () => { if (mode.value !== 'on' || confirm('Open real purchases to all players?')) void admin({ payments: mode.value }); else mode.value = r.payments; };
    sheet('Owner panel', r.note && h('p', {}, `Result: ${r.note}`),
      h('div', { class: 'set' }, 'Payments', mode),
      h('section', {}, h('h3', {}, 'Last 7 days'), h('div', { class: 'kpis', style: 'margin-top:12px' },
        kpi('Players in total', g(0, 'new')), kpi('DAU today', g(r.day, 'dau')), kpi('WAU', g(r.day, 'wau')), kpi('New players', last(7, 'new')),
        kpi('Finished the first run', pct(last(7, 'first_done'), last(7, 'new'))), kpi('Minutes per session', num(last(7, 'secs') / 60, last(7, 'sess'), 1)), kpi('Runs per session', num(last(7, 'runs'), last(7, 'sess'), 1)),
        kpi('Return next day', ret(1)), kpi('Return on day 7', ret(7)), kpi('Return on day 30', ret(30)),
        kpi('Challenges sent', last(7, 'shares')), kpi('New players per challenge', num(last(7, 'inv_new'), last(7, 'shares'))), kpi('K, cohorts 3 to 9 days old', num(last(7, 'k_inv', 3), last(7, 'new', 3))))),
      h('section', {}, h('h3', {}, 'Money, all time'), h('div', { class: 'kpis', style: 'margin-top:12px' },
        kpi('Stars, net of refunds', g(0, 'stars')), kpi('Payments', g(0, 'pays')), kpi('Paying players', g(0, 'payers')), kpi('Conversion to paying', pct(g(0, 'payers'), g(0, 'new'))), kpi('ARPU, Stars', num(g(0, 'stars'), g(0, 'new'))), kpi('ARPPU, Stars', num(g(0, 'stars'), g(0, 'payers'), 1)), kpi('Refunds', g(0, 'refunds')))),
      h('section', {}, h('h3', {}, 'By day, UTC'), h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, h('th', {}, 'Day'), ...cols.map((c) => h('th', {}, c[0]))), ...dates.map((d) => h('tr', {}, h('td', {}, new Date(d * 86400000).toISOString().slice(5, 10)), ...cols.map((c) => h('td', {}, String(g(d, c[1]))))))))),
      h('section', {}, h('h3', {}, 'Latest payments'), h('ul', { class: 'list' }, ...r.pays.map((p: any) => h('li', {}, h('span', {}, `${p.n}: ${p.sku}`, h('br'), h('small', { class: 'dim' }, new Date(p.at * 1000).toISOString().slice(0, 16).replace('T', ' '))), `${p.amount} ⭐`,
        p.status === 'paid' ? h('button', { class: 'link', type: 'button', on: () => { if (confirm(`Refund ${p.amount} Stars to ${p.n}?`)) void admin({ refund: p.charge }); } }, 'Refund') : 'refunded')), !r.pays.length && h('li', {}, 'None yet'))),
      h('section', {}, h('div', { class: 'row' }, btn('Refresh', () => void admin()), btn('Check Telegram ledger', () => void admin({ reconcile: true })))));
  } catch (e) { explain(e); }
}
