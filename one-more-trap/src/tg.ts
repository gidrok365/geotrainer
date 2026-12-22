/// <reference types="telegram-web-app" />
// The only file that touches Telegram.WebApp.
type W = import('telegram-web-app').WebApp & { Serverless?: { call(name: string, input: object, cb: (err: ApiError | null, result: any) => void): void } };
export interface ApiError { message: string; type?: string; parameters?: { code?: string } }
export const wa = (window as any).Telegram?.WebApp as W | undefined;
export const inTelegram = !!wa?.initData && !!wa.Serverless;
const has = (v: string) => !!wa?.isVersionAtLeast?.(v);

/** Calls an endpoint. Telegram's own script attaches the signed init data. */
export function call<T = any>(name: string, input: object = {}): Promise<T> {
  return new Promise((ok, no) => {
    if (!wa?.Serverless) return no({ message: 'outside Telegram' });
    wa.Serverless.call(name, input, (err, res) => (err ? no(err) : ok(res)));
  });
}
export const codeOf = (e: any): string => e?.parameters?.code || '';

let buzz = localStorage.getItem('omt.buzz') !== '0';
export const haptics = { get on() { return buzz; }, set on(v: boolean) { buzz = v; localStorage.setItem('omt.buzz', v ? '1' : '0'); } };
export function feel(k: 'tap' | 'hit' | 'win' | 'pick') {
  const h = has('6.1') && buzz ? wa!.HapticFeedback : null; if (!h) return;
  if (k === 'tap') h.impactOccurred('light'); else if (k === 'hit') h.notificationOccurred('error'); else if (k === 'win') h.notificationOccurred('success'); else h.selectionChanged();
}
export function start(paint: (night: boolean) => void) {
  const theme = () => paint(wa ? wa.colorScheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  theme(); if (!wa) return;
  wa.ready(); wa.expand(); wa.onEvent('themeChanged', theme);
  if (has('7.7')) wa.disableVerticalSwipes();
}
export function chrome(color: string) { if (!wa) return; if (has('6.1')) { wa.setHeaderColor(color); wa.setBackgroundColor(color); } if (has('7.10')) wa.setBottomBarColor(color); }
let backFn: (() => void) | null = null;
export function onBack(fn: (() => void) | null) {
  if (!has('6.1')) return; const b = wa!.BackButton;
  if (backFn) b.offClick(backFn); backFn = fn; if (fn) { b.onClick(fn); b.show(); } else b.hide();
}
export const hasBack = () => has('6.1');
/** Opens Telegram's chat picker. Resolves true when the message was really sent. */
export function shareTo(p: { msg: string; url: string; text: string }): Promise<boolean> {
  return new Promise((ok) => {
    if (p.msg && has('8.0')) return wa!.shareMessage(p.msg, (s) => ok(!!s));
    wa?.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(p.url)}&text=${encodeURIComponent(p.text)}`); ok(true);
  });
}
export const askWrite = (): Promise<boolean> => new Promise((ok) => (has('6.9') ? wa!.requestWriteAccess((g) => ok(!!g)) : ok(false)));
export const pay = (url: string): Promise<string> => new Promise((ok) => (has('6.1') ? wa!.openInvoice(url, ok) : ok('failed')));
export const canPin = () => has('8.0');
export const pin = () => wa?.addToHomeScreen();
