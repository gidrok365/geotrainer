// Everything the bot itself says. Mini App strings live in src/i18n.ts.
const T = {
  en: {
    start: '<b>One More Trap</b>\n\nRun through a five-floor house that wants you gone. Survive, add one trap of your own, and hand the house to a friend.\n\nThe next person gets everything you left behind.',
    play: 'Enter the house', group: 'Dare a chat', support: 'Payment help',
    help: '/play opens the house\n/mute and /unmute control messages about your victims\n/paysupport helps with purchases\n/terms and /privacy',
    pay: '<b>Payment help</b>\n\nPurchases are cosmetic and stay on your account. If something you paid for is missing, tap Restore in Closet inside the game.\n\nStill wrong, or want a refund? Reply to this message with what happened. The owner reads every message.\n\nYour recent purchases:\n{list}',
    none: 'none yet', sent: 'Sent to the owner. You will get the answer here.',
    terms: '<b>Terms</b>\n\n1. The game is free. Purchases are digital cosmetics paid in Telegram Stars and give no gameplay advantage.\n2. Items unlock right after payment and are tied to your Telegram account.\n3. Refund requests go through /paysupport. A refunded item is removed.\n4. Cheating or abusing other players can lead to removal from rankings.\n5. The seller is the owner of this bot, not Telegram. Telegram support cannot help with purchases made here.',
    privacy: '<b>Privacy</b>\n\nStored: your Telegram ID, first name, language, game results, purchases and the days you played. Your first name is shown to people who play your houses.\n\nNot stored: phone number, username, photo, contacts, messages (apart from what you send through /paysupport).\n\nTo have your data deleted, write through /paysupport.',
    muted: 'Quiet now. /unmute brings the messages back.', unmuted: 'You will hear about your victims again.',
    paid: 'Unlocked: <b>{item}</b>. It is waiting in your Closet.', refunded: 'Refunded {n} Stars for <b>{item}</b>.',
    kills: '☠️ Your traps got <b>{n}</b> more. Latest victim: <b>{who}</b>.', look: 'See the house',
    card: '{who} dares you to survive this house.', traps: 'Traps: {n}', dead: 'Deaths so far: {n}', alive: 'Survivors: {n}',
    fresh: 'Nobody has survived it yet.', enter: 'Enter the house', dtitle: 'Endless Fall', dcard: '{who} fell {f} floors today. Same house for everyone until midnight UTC.', beat: 'Beat it',
    ititle: 'My house: {n} traps', idesc: 'Send a dare', invoice: 'Cosmetic item for One More Trap. Unlocked forever.',
    off: 'Purchases are not open yet.', owned: 'You already own this.', stale: 'This invoice is out of date. Open the Closet and try again.',
  },
  ru: {
    start: '<b>One More Trap</b>\n\nПробеги пятиэтажный дом, который хочет от тебя избавиться. Выживи, поставь одну свою ловушку и передай дом другу.\n\nСледующему достанется всё, что ты оставишь.',
    play: 'Войти в дом', group: 'Бросить вызов чату', support: 'Помощь с оплатой',
    help: '/play открывает дом\n/mute и /unmute управляют сообщениями о жертвах\n/paysupport помогает с покупками\n/terms и /privacy',
    pay: '<b>Помощь с оплатой</b>\n\nПокупки меняют только внешний вид и остаются на аккаунте. Если оплаченного предмета нет, нажми «Восстановить» в Гардеробе внутри игры.\n\nНе помогло или нужен возврат? Ответь на это сообщение и опиши, что случилось. Владелец читает всё.\n\nТвои последние покупки:\n{list}',
    none: 'пока нет', sent: 'Отправлено владельцу. Ответ придёт сюда.',
    terms: '<b>Условия</b>\n\n1. Игра бесплатная. Покупки — цифровые украшения за Telegram Stars, преимуществ в игре они не дают.\n2. Предмет открывается сразу после оплаты и привязан к аккаунту Telegram.\n3. Возвраты — через /paysupport. Возвращённый предмет исчезает.\n4. За читерство и травлю игрока могут убрать из рейтингов.\n5. Продавец — владелец бота, а не Telegram. Поддержка Telegram не поможет с покупками отсюда.',
    privacy: '<b>Приватность</b>\n\nХраним: Telegram ID, имя, язык, результаты, покупки и дни игры. Имя видят те, кто играет в твоих домах.\n\nНе храним: телефон, username, фото, контакты, сообщения (кроме отправленных через /paysupport).\n\nЧтобы удалить данные, напиши через /paysupport.',
    muted: 'Молчу. /unmute вернёт сообщения.', unmuted: 'Снова буду рассказывать о жертвах.',
    paid: 'Открыто: <b>{item}</b>. Ищи в Гардеробе.', refunded: 'Возвращено {n} Stars за <b>{item}</b>.',
    kills: '☠️ Новых жертв твоих ловушек: <b>{n}</b>. Последняя: <b>{who}</b>.', look: 'Посмотреть дом',
    card: '{who} проверяет: выживешь в этом доме?', traps: 'Ловушек: {n}', dead: 'Смертей: {n}', alive: 'Выжили: {n}',
    fresh: 'Пока не выжил никто.', enter: 'Войти в дом', dtitle: 'Бесконечное падение', dcard: '{who}: {f} эт. вниз за сегодня. Дом один на всех до полуночи UTC.', beat: 'Побить',
    ititle: 'Мой дом: ловушек {n}', idesc: 'Бросить вызов', invoice: 'Украшение для One More Trap. Открывается навсегда.',
    off: 'Покупки пока не открыты.', owned: 'Это у тебя уже есть.', stale: 'Счёт устарел. Открой Гардероб и попробуй ещё раз.',
  },
  uk: {
    start: '<b>One More Trap</b>\n\nПробіжи пʼятиповерховий будинок, який хоче тебе позбутися. Виживи, постав одну свою пастку й передай будинок другові.\n\nНаступному дістанеться все, що ти залишиш.',
    play: 'Увійти в будинок', group: 'Кинути виклик чату', support: 'Допомога з оплатою',
    help: '/play відкриває будинок\n/mute і /unmute керують повідомленнями про жертв\n/paysupport допомагає з покупками\n/terms і /privacy',
    pay: '<b>Допомога з оплатою</b>\n\nПокупки змінюють лише вигляд і лишаються в акаунті. Якщо оплаченого предмета немає, натисни «Відновити» в Гардеробі всередині гри.\n\nНе допомогло або потрібне повернення? Дай відповідь на це повідомлення й опиши, що сталося. Власник читає все.\n\nТвої останні покупки:\n{list}',
    none: 'поки немає', sent: 'Надіслано власнику. Відповідь прийде сюди.',
    terms: '<b>Умови</b>\n\n1. Гра безкоштовна. Покупки — цифрові прикраси за Telegram Stars, переваг у грі вони не дають.\n2. Предмет відкривається одразу після оплати й привʼязаний до акаунта Telegram.\n3. Повернення — через /paysupport. Повернений предмет зникає.\n4. За шахрайство й цькування гравця можуть прибрати з рейтингів.\n5. Продавець — власник бота, а не Telegram. Підтримка Telegram не допоможе з покупками звідси.',
    privacy: '<b>Приватність</b>\n\nЗберігаємо: Telegram ID, імʼя, мову, результати, покупки й дні гри. Імʼя бачать ті, хто грає у твоїх будинках.\n\nНе зберігаємо: телефон, username, фото, контакти, повідомлення (крім надісланих через /paysupport).\n\nЩоб видалити дані, напиши через /paysupport.',
    muted: 'Мовчу. /unmute поверне повідомлення.', unmuted: 'Знову розповідатиму про жертв.',
    paid: 'Відкрито: <b>{item}</b>. Шукай у Гардеробі.', refunded: 'Повернено {n} Stars за <b>{item}</b>.',
    kills: '☠️ Нових жертв твоїх пасток: <b>{n}</b>. Остання: <b>{who}</b>.', look: 'Глянути на будинок',
    card: '{who} перевіряє: виживеш у цьому будинку?', traps: 'Пасток: {n}', dead: 'Смертей: {n}', alive: 'Вижили: {n}',
    fresh: 'Поки не вижив ніхто.', enter: 'Увійти в будинок', dtitle: 'Нескінченне падіння', dcard: '{who}: {f} пов. униз за сьогодні. Будинок один на всіх до півночі UTC.', beat: 'Побити',
    ititle: 'Мій будинок: пасток {n}', idesc: 'Кинути виклик', invoice: 'Прикраса для One More Trap. Відкривається назавжди.',
    off: 'Покупки ще не відкриті.', owned: 'Це в тебе вже є.', stale: 'Рахунок застарів. Відкрий Гардероб і спробуй ще раз.',
  },
  pl: {
    start: '<b>One More Trap</b>\n\nPrzebiegnij pięciopiętrowy dom, który chce się ciebie pozbyć. Przeżyj, dołóż jedną własną pułapkę i przekaż dom znajomym.\n\nNastępna osoba dostanie wszystko, co po sobie zostawisz.',
    play: 'Wejdź do domu', group: 'Rzuć wyzwanie czatowi', support: 'Pomoc z płatnością',
    help: '/play otwiera dom\n/mute i /unmute sterują wiadomościami o ofiarach\n/paysupport pomaga z zakupami\n/terms i /privacy',
    pay: '<b>Pomoc z płatnością</b>\n\nZakupy zmieniają tylko wygląd i zostają na koncie. Jeśli brakuje opłaconej rzeczy, stuknij „Przywróć” w Garderobie w grze.\n\nNie pomogło albo chcesz zwrotu? Odpowiedz na tę wiadomość i opisz, co się stało. Właściciel czyta wszystko.\n\nTwoje ostatnie zakupy:\n{list}',
    none: 'na razie brak', sent: 'Wysłano do właściciela. Odpowiedź przyjdzie tutaj.',
    terms: '<b>Warunki</b>\n\n1. Gra jest darmowa. Zakupy to cyfrowe ozdoby za Telegram Stars i nie dają przewagi w grze.\n2. Przedmiot odblokowuje się od razu po płatności i jest przypisany do konta Telegram.\n3. Zwroty przez /paysupport. Zwrócony przedmiot znika.\n4. Za oszukiwanie lub nękanie można stracić miejsce w rankingach.\n5. Sprzedawcą jest właściciel bota, nie Telegram. Wsparcie Telegrama nie pomoże przy tych zakupach.',
    privacy: '<b>Prywatność</b>\n\nPrzechowujemy: Telegram ID, imię, język, wyniki, zakupy i dni gry. Imię widzą osoby grające w twoich domach.\n\nNie przechowujemy: telefonu, nazwy użytkownika, zdjęcia, kontaktów ani wiadomości (poza wysłanymi przez /paysupport).\n\nAby usunąć dane, napisz przez /paysupport.',
    muted: 'Cisza. /unmute przywróci wiadomości.', unmuted: 'Znowu będę donosić o ofiarach.',
    paid: 'Odblokowano: <b>{item}</b>. Czeka w Garderobie.', refunded: 'Zwrócono {n} Stars za <b>{item}</b>.',
    kills: '☠️ Nowe ofiary twoich pułapek: <b>{n}</b>. Ostatnia: <b>{who}</b>.', look: 'Zobacz dom',
    card: '{who} pyta: przeżyjesz w tym domu?', traps: 'Pułapki: {n}', dead: 'Zgony: {n}', alive: 'Ocaleli: {n}',
    fresh: 'Nikt jeszcze nie przeżył.', enter: 'Wejdź do domu', dtitle: 'Bez dna', dcard: '{who}: {f} pięter w dół dzisiaj. Ten sam dom dla wszystkich do północy UTC.', beat: 'Pobij to',
    ititle: 'Mój dom, pułapki: {n}', idesc: 'Rzuć wyzwanie', invoice: 'Ozdoba do One More Trap. Odblokowana na zawsze.',
    off: 'Zakupy nie są jeszcze otwarte.', owned: 'Już to masz.', stale: 'Ta faktura wygasła. Otwórz Garderobę i spróbuj ponownie.',
  },
};
export const ITEM_NAMES = {
  toast: 'Toast', teapot: 'Teapot', bomb: 'Bomb', duck: 'Rubber Duck', wetfloor: 'Wet Floor', flowers: 'Flowers',
  motel: 'Motel', aquarium: 'Aquarium', words: 'Last Words', villain: 'Villain Set', forever: 'Everything, Forever',
};
export function tr(lang, key, vars) {
  let s = (T[lang] || T.en)[key] ?? T.en[key];
  for (const k in vars || {}) s = s.replaceAll(`{${k}}`, String(vars[k]));
  return s;
}
export const LANG_CODES = Object.keys(T);
export const KEYS = Object.fromEntries(Object.entries(T).map(([l, v]) => [l, Object.keys(v)]));
