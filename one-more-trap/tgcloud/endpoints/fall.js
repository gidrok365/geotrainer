import { db } from 'sdk';
import { visit } from '../lib/users.js';
import { replay, validInputs } from '../lib/engine.js';
import { dailyCourse, dailyScore } from '../lib/courses.js';
import { countRuns } from '../lib/towers.js';
import { fail, limit, now, today } from '../lib/util.js';

/** Endless Fall: input.inputs submits a run, and either way the board comes back. */
export default async function (input, ctx) {
  const me = await visit(ctx.initData.user);
  await limit(me.id, 'fall', 40);
  let day = today(), result = null;
  if (input.inputs) {
    // A run started just before midnight still belongs to its own day.
    if (input.day === day - 1 && now() % 86400 < 600) day--;
    else if (input.day !== day) fail('NEW_DAY', 'A new house has opened');
    if (!validInputs(input.inputs)) fail('BAD_RUNS');
    const sim = replay(dailyCourse(day), input.inputs);
    if (!sim.dead) fail('BAD_RUNS');
    const score = dailyScore(sim);
    const old = await db.get('SELECT score FROM scores WHERE day = :d AND user = :u', { ':d': day, ':u': me.id });
    await db.run(`INSERT INTO scores (day, user, score, floors, at) VALUES (:d, :u, :s, :f, :t)
      ON CONFLICT (day, user) DO UPDATE SET score = excluded.score, floors = excluded.floors, at = excluded.at
      WHERE excluded.score > score`, { ':d': day, ':u': me.id, ':s': score, ':f': sim.floors, ':t': now() });
    await db.run(`UPDATE users SET runs = runs + 1, best = max(best, :s),
      streak = CASE WHEN streak_day = :d THEN streak WHEN streak_day = :d - 1 THEN streak + 1 ELSE 1 END,
      streak_day = max(streak_day, :d) WHERE id = :u`, { ':s': score, ':d': day, ':u': me.id });
    await countRuns(me, today(), 1, me.runs === 0);
    const u = await db.get('SELECT streak FROM users WHERE id = :u', { ':u': me.id });
    result = { score, floors: sim.floors, gems: sim.gems, record: !old || score > old.score, streak: u.streak };
  }
  return { day, result, ...(await board(day, me, input.scope, ctx.initData)) };
}

async function board(day, me, scope, init) {
  const chat = init.chat_instance ? String(init.chat_instance) : '';
  const base = 'SELECT u.name AS n, s.score, s.floors, u.id = :u AS me FROM scores s JOIN users u ON u.id = s.user WHERE s.day = :d';
  const p = { ':d': day, ':u': me.id };
  let rows;
  if (scope === 'chat' && chat) {
    rows = await db.all(`SELECT u.name AS n, s.score, s.floors, u.id = :u AS me FROM (SELECT user FROM chats WHERE chat = :c LIMIT 2000) c
      JOIN scores s ON s.day = :d AND s.user = c.user JOIN users u ON u.id = c.user ORDER BY s.score DESC, s.at LIMIT 30`, { ...p, ':c': chat });
  } else if (scope === 'friends') {
    rows = await db.all(`SELECT u.name AS n, s.score, s.floors, u.id = :u AS me FROM (SELECT b AS user FROM friends WHERE a = :u UNION SELECT :u LIMIT 1000) f
      JOIN scores s ON s.day = :d AND s.user = f.user JOIN users u ON u.id = f.user ORDER BY s.score DESC, s.at LIMIT 30`, p);
  } else {
    rows = await db.all(`${base} ORDER BY s.score DESC LIMIT 30`, p);
  }
  const mine = await db.get('SELECT score, floors FROM scores WHERE day = :d AND user = :u', p);
  let rank = 0;
  if (mine) {
    // Capped so that a busy day never turns into a huge scan.
    const r = await db.get('SELECT count(*) AS c FROM (SELECT 1 FROM scores WHERE day = :d AND score > :s LIMIT 9999)', { ':d': day, ':s': mine.score });
    rank = r.c + 1;
  }
  return { rows: rows.map((r) => ({ ...r, me: !!r.me })), mine: mine || null, rank };
}
