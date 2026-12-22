import { db, cache, tasks } from 'sdk';
import { hash, MAX_TRAPS, replay, towerCourse, validInputs } from './engine.js';
import { houseTraps, isHouse } from './courses.js';
import { bump, fail, now } from './util.js';
import { befriend } from './users.js';

const TOWER_TICKS = 60 * 60;

export async function loadTower(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9]{2,12}$/.test(id)) return null;
  if (isHouse(id)) {
    return { id, root: id, parent: '', owner: 0, traps: houseTraps(id), proof: '', theme: 'house', plays: 0, deaths: 0, survivors: 0, house: true };
  }
  const t = await db.get('SELECT * FROM towers WHERE id = :id AND hidden = 0', { ':id': id });
  return t ? { ...t, traps: JSON.parse(t.traps), house: false } : null;
}

/** What the player's phone gets: owners' internal ids and the solution stay here. */
export async function publicTower(t, me, stranger) {
  const mine = await db.get('SELECT deaths, won FROM plays WHERE tower = :t AND user = :u', { ':t': t.id, ':u': me.id });
  const last = t.traps[t.traps.length - 1];
  let words = 0;
  if (!t.house) {
    const o = await db.get('SELECT words FROM users WHERE id = :id', { ':id': t.owner });
    words = o ? o.words : 0;
  }
  return {
    id: t.id, theme: t.theme, house: t.house, stranger: !!stranger, mine: t.owner === me.id,
    by: t.house || stranger ? '' : last?.n || '', words,
    traps: t.traps.map((x) => ({
      f: x.f, s: x.s, t: x.t, ...(x.u === me.id ? { me: true } : {}), ...(x.n && !stranger ? { n: x.n } : {}),
    })),
    plays: t.plays, deaths: t.deaths, survivors: t.survivors,
    my: { deaths: mine?.deaths || 0, won: !!mine?.won }, full: t.traps.length >= MAX_TRAPS,
  };
}

/** Players of a tower, most stubborn losers and cleanest survivors alike. */
export async function towerPlayers(id) {
  return db.all(`SELECT u.name AS n, p.deaths AS d, p.won AS w FROM plays p JOIN users u ON u.id = p.user
    WHERE p.tower = :t ORDER BY p.won DESC, p.deaths ASC LIMIT 12`, { ':t': id });
}

/**
 * Replays reported runs. Deaths and wins count only if the simulation agrees.
 * Returns verified totals.
 */
export async function reportRuns(me, tower, runs) {
  if (!Array.isArray(runs) || !runs.length || runs.length > 20) fail('BAD_RUNS');
  const course = towerCourse(tower.traps);
  const kills = new Map();
  let deaths = 0, won = false;
  for (const inputs of runs) {
    if (!validInputs(inputs) || inputs.length > 400) fail('BAD_RUNS');
    const sim = replay(course, inputs, TOWER_TICKS);
    if (sim.dead) {
      deaths++;
      const u = sim.killer?.i !== undefined ? tower.traps[sim.killer.i].u : 0;
      if (u && u !== me.id) kills.set(u, (kills.get(u) || 0) + 1);
    } else if (sim.won) {
      if (tower.proof && hash(inputs.join()) === hash(tower.proof)) fail('COPIED', 'That is the builder’s own run');
      won = true; break;
    } else fail('BAD_RUNS');
  }
  const mine = tower.owner === me.id;
  const before = await db.get('SELECT deaths, won FROM plays WHERE tower = :t AND user = :u', { ':t': tower.id, ':u': me.id });
  const firstWin = won && !before?.won;
  const counted = before?.won ? 0 : deaths; // practice after surviving is free
  await db.run(`INSERT INTO plays (tower, user, deaths, won, at) VALUES (:t, :u, :d, :w, :at)
    ON CONFLICT (tower, user) DO UPDATE SET deaths = deaths + excluded.deaths, won = max(won, excluded.won), at = excluded.at`,
  { ':t': tower.id, ':u': me.id, ':d': counted, ':w': won ? 1 : 0, ':at': now() });
  if (!tower.house && !mine) {
    await db.run('UPDATE towers SET plays = plays + :p, deaths = deaths + :d, survivors = survivors + :s WHERE id = :id',
      { ':p': before ? 0 : 1, ':d': counted, ':s': firstWin ? 1 : 0, ':id': tower.id });
    await befriend(me.id, tower.owner);
  }
  await db.run('UPDATE users SET runs = runs + :r, survived = survived + :s WHERE id = :id',
    { ':r': runs.length, ':s': firstWin && !mine ? 1 : 0, ':id': me.id });
  if (firstWin && !mine) me.survived++;

  let n = 0;
  if (!before?.won) {
    for (const [u, k] of kills) {
      await db.run('UPDATE users SET kills = kills + :k WHERE id = :id', { ':k': k, ':id': u });
      if (n++ < 5) await ping(u, me.name, tower.id);
    }
  }
  return { deaths: (before?.deaths || 0) + counted, won: won || !!before?.won, firstWin };
}

/** Tell a builder about their victims: at most one message every three hours. */
async function ping(userId, victim, towerId) {
  try {
    if (await cache.add(`ping:${userId}`, 1, { ttl: 3 * 3600 })) {
      await tasks.enqueue('notify', { user: userId, victim, tower: towerId }, { delay: 90 });
    }
  } catch (e) { console.warn('ping', e.message); }
}

export async function countRuns(me, day, n, finishedFirst) {
  await bump(day, { runs: n, first_done: finishedFirst ? 1 : 0 });
}
