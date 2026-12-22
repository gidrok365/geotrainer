import { api, kv } from 'sdk';
import { config } from '../lib/util.js';
import { LANG_CODES } from '../lib/text.js';

const ABOUT = {
  en: ['Survive the house. Add one trap. Pass it on.', 'A five-floor house full of traps. Get through it, add one trap of your own, prove it can still be survived, and dare a friend.\n\nEvery person who survives makes it worse for the next one.', { play: 'Enter the house', paysupport: 'Payment help', mute: 'Stop victim messages', terms: 'Terms', privacy: 'Privacy' }],
  ru: ['Выживи в доме. Добавь ловушку. Передай дальше.', 'Пятиэтажный дом с ловушками. Пройди его, поставь одну свою, докажи, что выжить ещё можно, и отправь другу.\n\nКаждый выживший делает дом хуже для следующего.', { play: 'Войти в дом', paysupport: 'Помощь с оплатой', mute: 'Не писать о жертвах', terms: 'Условия', privacy: 'Приватность' }],
  uk: ['Виживи в будинку. Додай пастку. Передай далі.', 'Пʼятиповерховий будинок із пастками. Пройди його, постав одну свою, доведи, що вижити ще можна, і надішли другові.\n\nКожен, хто вижив, робить будинок гіршим для наступного.', { play: 'Увійти в будинок', paysupport: 'Допомога з оплатою', mute: 'Не писати про жертв', terms: 'Умови', privacy: 'Приватність' }],
  pl: ['Przeżyj w domu. Dodaj pułapkę. Podaj dalej.', 'Pięciopiętrowy dom pełen pułapek. Przejdź go, dołóż jedną własną, udowodnij, że da się przeżyć, i wyślij znajomym.\n\nKażdy ocalały pogarsza sprawę następnemu.', { play: 'Wejdź do domu', paysupport: 'Pomoc z płatnością', mute: 'Bez wiadomości o ofiarach', terms: 'Warunki', privacy: 'Prywatność' }],
};

/**
 * One-time setup, run from your terminal:
 *   npx tgcloud run tasks/setup '{ owner: 123456789 }'
 * Safe to repeat. Payments stay as they were (off on the first run).
 */
export default async function (input) {
  const me = await api.getMe();
  const cfg = { ...(await config()), bot: me.username };
  if (Number.isInteger(input.owner)) cfg.owner = input.owner;
  await kv.set('config', cfg);
  for (const l of LANG_CODES) {
    const [short, long, cmds] = ABOUT[l];
    const lang = l === 'en' ? {} : { language_code: l };
    await api.setMyShortDescription({ short_description: short, ...lang });
    await api.setMyDescription({ description: long, ...lang });
    await api.setMyCommands({ commands: Object.entries(cmds).map(([command, description]) => ({ command, description })), ...lang });
  }
  console.log('bot', `@${me.username}`, 'owner', cfg.owner, 'payments', cfg.payments,
    'main mini app', me.has_main_web_app, 'inline', me.supports_inline_queries);
  if (!me.has_main_web_app) console.warn('Set the Main Mini App in @BotFather, otherwise t.me links will not open the game.');
  if (!me.supports_inline_queries) console.warn('Turn on Inline Mode in @BotFather, otherwise players cannot share houses.');
  if (!cfg.owner) console.warn('No owner set: run again with { owner: <your Telegram id> }.');
}
