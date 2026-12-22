import { table, integer, text, index, primaryKey } from 'sdk/db';

export const users = table('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tg: integer('tg').notNull().unique(),
  ref: text('ref').notNull().unique(),
  name: text('name').notNull(),
  lang: text('lang').notNull().default('en'),
  inviter: integer('inviter'),
  firstDay: integer('first_day').notNull(),
  lastDay: integer('last_day').notNull(),
  lastSeen: integer('last_seen').notNull(),
  streak: integer('streak').notNull().default(0),
  streakDay: integer('streak_day').notNull().default(0),
  best: integer('best').notNull().default(0),
  kills: integer('kills').notNull().default(0),
  told: integer('told').notNull().default(0),
  survived: integer('survived').notNull().default(0),
  runs: integer('runs').notNull().default(0),
  writeOk: integer('write_ok').notNull().default(0),
  notify: integer('notify').notNull().default(1),
  runner: text('runner').notNull().default('pip'),
  stone: text('stone').notNull().default('cross'),
  theme: text('theme').notNull().default('house'),
  words: integer('words').notNull().default(0),
  paid: integer('paid').notNull().default(0),
});

export const towers = table('towers', {
  id: text('id').primaryKey(),
  root: text('root').notNull(),
  parent: text('parent').notNull(),
  owner: integer('owner').notNull(),
  traps: text('traps').notNull(),
  proof: text('proof').notNull(),
  theme: text('theme').notNull(),
  plays: integer('plays').notNull().default(0),
  deaths: integer('deaths').notNull().default(0),
  survivors: integer('survivors').notNull().default(0),
  hidden: integer('hidden').notNull().default(0),
  at: integer('at').notNull(),
}, (t) => ({
  ownerIdx: index('idx_towers_owner').on(t.owner, t.at),
  atIdx: index('idx_towers_at').on(t.at),
}));

export const plays = table('plays', {
  tower: text('tower').notNull(),
  user: integer('user').notNull(),
  deaths: integer('deaths').notNull().default(0),
  won: integer('won').notNull().default(0),
  at: integer('at').notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.tower, t.user] }),
  towerIdx: index('idx_plays_tower').on(t.tower, t.won, t.deaths),
}));

export const scores = table('scores', {
  day: integer('day').notNull(),
  user: integer('user').notNull(),
  score: integer('score').notNull(),
  floors: integer('floors').notNull(),
  at: integer('at').notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.day, t.user] }),
  rankIdx: index('idx_scores_rank').on(t.day, t.score),
}));

export const chats = table('chats', {
  chat: text('chat').notNull(),
  user: integer('user').notNull(),
}, (t) => ({ pk: primaryKey({ columns: [t.chat, t.user] }) }));

export const friends = table('friends', {
  a: integer('a').notNull(),
  b: integer('b').notNull(),
}, (t) => ({ pk: primaryKey({ columns: [t.a, t.b] }) }));

export const orders = table('orders', {
  id: text('id').primaryKey(),
  user: integer('user').notNull(),
  sku: text('sku').notNull(),
  amount: integer('amount').notNull(),
  at: integer('at').notNull(),
});

export const payments = table('payments', {
  charge: text('charge').primaryKey(),
  orderId: text('order_id').notNull(),
  user: integer('user').notNull(),
  sku: text('sku').notNull(),
  amount: integer('amount').notNull(),
  status: text('status').notNull(),
  at: integer('at').notNull(),
}, (t) => ({ userIdx: index('idx_payments_user').on(t.user, t.at), atIdx: index('idx_payments_at').on(t.at) }));

export const metrics = table('metrics', {
  day: integer('day').notNull(),
  k: text('k').notNull(),
  v: integer('v').notNull().default(0),
}, (t) => ({ pk: primaryKey({ columns: [t.day, t.k] }) }));
