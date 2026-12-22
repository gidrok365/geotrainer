// A phone preview without Telegram: the real game and the real backend modules in one page.
// Nothing leaves the browser. Purchases stay closed.
import { emulator, kv, EndpointError } from '../sdk.mjs';
import * as schema from '../../tgcloud/schema.js';
import { current, restore } from './sqlite.mjs';

try { localStorage.getItem('x'); } catch {
  const m = new Map(); Object.defineProperty(window, 'localStorage', { value: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) } });
}
const endpoints = import.meta.glob('../../tgcloud/endpoints/*.js', { eager: true, import: 'default' });
const lang = (navigator.language || 'en').slice(0, 2);
const T = {
  en: ['Player', 'This is a preview, so nothing was sent. See what your friend would get?', 'Open as the friend', 'Stay here'],
  ru: ['Игрок', 'Это демо, никому ничего не отправлено. Показать, что увидит друг?', 'Открыть за друга', 'Остаться'],
  uk: ['Гравець', 'Це демо, нікому нічого не надіслано. Показати, що побачить друг?', 'Відкрити за друга', 'Лишитися'],
  pl: ['Gracz', 'To podgląd, nic nie wysłano. Pokazać, co zobaczy znajomy?', 'Otwórz jako znajomy', 'Zostań'],
}[['ru', 'uk', 'pl'].includes(lang) ? lang : 'en'];

await emulator.reset(schema);
try {
  const s = localStorage.getItem('omt.demo');
  if (s) restore(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
} catch { localStorage.removeItem('omt.demo'); await emulator.reset(schema); }
await kv.set('config', { owner: 0, bot: 'onemoretrap_demo', payments: 'off' });
let timer = 0;
function save() { clearTimeout(timer); try { let s = ''; for (const b of current.raw.export()) s += String.fromCharCode(b); localStorage.setItem('omt.demo', btoa(s)); } catch { /* private mode: play on without saving */ } }
const later = () => { clearTimeout(timer); timer = setTimeout(save, 400); };

// Who is playing: "id" or "id start_param". Consumed once, so a later reload lands on the menu.
const [who, start] = (localStorage.getItem('omt.who') || '1').split(' ');
localStorage.setItem('omt.who', who);
const user = { id: Number(who), first_name: `${T[0]} ${who}`, language_code: lang };
const initData = { user, ...(start ? { start_param: start } : {}) };
const become = (id, param) => { save(); localStorage.setItem('omt.who', param ? `${id} ${param}` : String(id)); location.reload(); };

let link = '';
function offer() {
  const start = new URL(link || 'https://t.me/x').searchParams.get('startapp'); if (!start) return;
  const box = document.createElement('div'); box.className = 'demo'; box.setAttribute('role', 'dialog');
  const p = document.createElement('p'); p.textContent = T[1];
  const button = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${cls}`; b.textContent = label; b.onclick = fn; return b; };
  box.append(p, button(T[2], 'main', () => become(who === '1' ? 2 : 1, start)), button(T[3], '', () => box.remove()));
  document.body.append(box);
}
const night = matchMedia('(prefers-color-scheme: dark)'), dark = () => (document.documentElement.dataset.theme || (night.matches ? 'dark' : 'light')) === 'dark';
const wa = {
  initData: 'demo', initDataUnsafe: { user }, version: '9.1', platform: 'demo', get colorScheme() { return dark() ? 'dark' : 'light'; }, themeParams: {},
  isVersionAtLeast: (v) => v !== '8.0', ready() {}, expand() {}, offEvent() {}, disableVerticalSwipes() {}, setHeaderColor() {}, setBackgroundColor() {}, setBottomBarColor() {}, addToHomeScreen() {}, openTelegramLink() { offer(); },
  onEvent(n, f) { if (n === 'themeChanged') { night.addEventListener('change', f); new MutationObserver(f).observe(document.documentElement, { attributeFilter: ['data-theme'] }); } },
  BackButton: { show() {}, hide() {}, onClick() {}, offClick() {} },
  HapticFeedback: { impactOccurred() { navigator.vibrate?.(8); }, notificationOccurred(k) { navigator.vibrate?.(k === 'error' ? 40 : [15, 40, 15]); }, selectionChanged() { navigator.vibrate?.(5); } },
  requestWriteAccess(cb) { cb(false); }, openInvoice(_, cb) { cb('cancelled'); },
  Serverless: { async call(name, input, cb) {
    let r; try { r = await endpoints[`../../tgcloud/endpoints/${name}.js`](JSON.parse(JSON.stringify(input || {})), { initData }); } catch (e) {
      if (!(e instanceof EndpointError)) console.error(name, e);
      return cb({ message: e.message, type: e instanceof EndpointError ? 'ENDPOINT_ERROR' : 'INTERNAL', parameters: e.parameters });
    }
    if (name === 'share' && r?.url) link = r.url; later(); cb(null, r);
  } },
};
window.Telegram = { WebApp: wa };
await import('../../src/main.ts');
