import { api } from 'sdk';
import { TOWER_FLOORS } from './engine.js';
import { config, esc } from './util.js';
import { tr } from './text.js';

const ICON = { spikes: '🔺', cactus: '🌵', blade: '🔪', saw: '⚙️', stomper: '🔨', flame: '🔥', spring: '🌀', glue: '🍯' };
const WALL = ['🟪', '🟨', '🟩', '🟦', '🟧'];

/** The house as text. Poppers are left out on purpose: they are the surprise. */
export function emojiHouse(traps) {
  const rows = [];
  for (let f = 0; f < TOWER_FLOORS; f++) {
    const row = Array(7).fill(WALL[f]);
    for (const t of traps) if (t.f === f && ICON[t.t]) row[t.s - 1] = ICON[t.t];
    if (f % 2) row.reverse();
    rows.push(row.join(''));
  }
  return rows.join('\n');
}

export function link(bot, start) { return `https://t.me/${bot}?startapp=${start}`; }

export function towerCard(bot, me, t) {
  const L = me.lang, url = link(bot, `t_${t.id}_${me.ref}`);
  const lines = [
    `<b>${esc(tr(L, 'card', { who: me.name }))}</b>`, '', emojiHouse(t.traps), '',
    tr(L, 'traps', { n: t.traps.length }),
    t.survivors || t.deaths ? `${tr(L, 'dead', { n: t.deaths })}. ${tr(L, 'alive', { n: t.survivors })}` : tr(L, 'fresh'),
  ];
  return {
    url, plain: `${tr(L, 'card', { who: me.name })}\n${emojiHouse(t.traps)}`,
    result: article(t.id, tr(L, 'ititle', { n: t.traps.length }), tr(L, 'idesc'), lines.join('\n'), tr(L, 'enter'), url),
  };
}

export function dailyCard(bot, me, floors) {
  const L = me.lang, url = link(bot, `d_${me.ref}`);
  const drop = Array.from({ length: Math.min(8, 1 + Math.floor(floors / 5)) }, (_, i) => WALL[i % 5].repeat(1 + i)).join('\n');
  const text = tr(L, 'dcard', { who: me.name, f: floors });
  return {
    url, plain: text,
    result: article('daily', tr(L, 'dtitle'), text, `<b>${esc(text)}</b>\n\n${drop}☠️`, tr(L, 'beat'), url),
  };
}

function article(id, title, description, html, button, url) {
  return {
    type: 'article', id, title, description,
    input_message_content: { message_text: html, parse_mode: 'HTML', link_preview_options: { is_disabled: true } },
    reply_markup: { inline_keyboard: [[{ text: button, url }]] },
  };
}

/** A message the player can send to any chat through Telegram's own picker. */
export async function prepare(me, card) {
  try {
    const m = await api.savePreparedInlineMessage({
      user_id: me.tg, result: card.result, allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true,
    });
    return m.id;
  } catch (e) { console.warn('prepare', e.description || e.message); return ''; }
}
export async function botName() { return (await config()).bot; }
