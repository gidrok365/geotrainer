// A small local stand-in for the parts of Telegram Serverless this project uses:
// raw db.* calls on SQLite, kv/cache, tasks, EndpointError and a recording Bot API.
// Development and tests only; never deployed.
import { DatabaseSync } from 'node:sqlite';

export class EndpointError extends Error {
  constructor(description, parameters = {}) { super(description); this.name = 'EndpointError'; this.parameters = parameters; }
}
export class BotApiError extends Error {
  constructor(code, description) { super(description); this.code = code; this.description = description; this.parameters = {}; }
}

// ---- schema DSL → DDL
class Col {
  constructor(name, type) { this.name = name; this.type = type; this.mods = []; }
  primaryKey(o) { this.mods.push('PRIMARY KEY' + (o?.autoIncrement ? ' AUTOINCREMENT' : '')); return this; }
  notNull() { this.mods.push('NOT NULL'); return this; }
  unique() { this.mods.push('UNIQUE'); return this; }
  default(v) { this.mods.push(`DEFAULT ${typeof v === 'string' ? `'${v}'` : v}`); return this; }
}
export const integer = (n) => new Col(n, 'INTEGER');
export const text = (n) => new Col(n, 'TEXT');
export const index = (name) => ({ on: (...c) => ({ index: name, cols: c.map((x) => x.name) }) });
export const primaryKey = ({ columns }) => ({ pk: columns.map((c) => c.name) });
export const table = (name, cols, extra) => ({ name, cols, extra: extra ? Object.values(extra(cols)) : [] });

const state = { sql: null, kv: new Map(), cache: new Map(), queue: [], calls: [], ledger: [], replies: {}, clock: 0 };
export const emulator = {
  state,
  async reset(schema) {
    state.sql = new DatabaseSync(':memory:');
    for (const m of [state.kv, state.cache]) m.clear();
    state.queue = []; state.calls = []; state.ledger = []; state.replies = {};
    for (const t of Object.values(schema)) {
      const parts = Object.values(t.cols).map((c) => `${c.name} ${c.type} ${c.mods.join(' ')}`);
      for (const e of t.extra) if (e.pk) parts.push(`PRIMARY KEY (${e.pk.join(', ')})`);
      state.sql.exec(`CREATE TABLE ${t.name} (${parts.join(', ')})`);
      for (const e of t.extra) if (e.index) state.sql.exec(`CREATE INDEX ${e.index} ON ${t.name} (${e.cols.join(', ')})`);
    }
  },
  /** Run queued tasks as the platform would, ignoring delays. */
  async drain() {
    const q = state.queue.splice(0);
    for (const t of q) await (await import(`../tgcloud/tasks/${t.name}.js`)).default(t.input, { task: { name: t.name } });
    return q.length;
  },
};

function used(sql, p = {}) {
  // node:sqlite rejects parameters the statement does not mention; the platform's behaviour
  // there is undocumented, so production code must never pass extras.
  for (const k of Object.keys(p)) if (!new RegExp(`${k}\\b`).test(sql)) throw new Error(`unused parameter ${k} in: ${sql}`);
  return p;
}
export const db = {
  async run(sql, p) {
    const r = state.sql.prepare(sql).run(used(sql, p));
    return { rowsAffected: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid), rows: [] };
  },
  async all(sql, p) { return state.sql.prepare(sql).all(used(sql, p)).map((r) => ({ ...r })); },
  async get(sql, p) { const r = state.sql.prepare(sql).get(used(sql, p)); return r ? { ...r } : null; },
};

function store(map) {
  const live = (k) => { const e = map.get(k); if (e && e.exp && e.exp < Date.now()) { map.delete(k); return undefined; } return e; };
  const check = (k) => { if (!/^[A-Za-z0-9_\-.:/]{1,128}$/.test(k)) throw new Error('INVALID_REQUEST key ' + k); };
  const put = (k, v, o) => map.set(k, { v: JSON.parse(JSON.stringify(v)), exp: o?.ttl ? Date.now() + o.ttl * 1000 : 0 });
  return {
    async get(k) { check(k); const e = live(k); return e ? JSON.parse(JSON.stringify(e.v)) : null; },
    async set(k, v, o) { check(k); put(k, v, o); return true; },
    async add(k, v, o) { check(k); if (live(k)) return false; put(k, v, o); return true; },
    async delete(k) { return map.delete(k); },
    async incr(k, d = 1, o) { check(k); const e = live(k); if (e) { e.v += d; return e.v; } put(k, d, o); return d; },
  };
}
export const kv = store(state.kv);
export const cache = store(state.cache);
export const tasks = { async enqueue(name, input = {}, options = {}) { state.queue.push({ name, input: JSON.parse(JSON.stringify(input)), options }); } };

let n = 0;
const defaults = {
  getMe: () => ({ id: 1, username: 'onemoretrap_dev_bot', has_main_web_app: true, supports_inline_queries: true }),
  createInvoiceLink: (p) => `https://t.me/$dev_${p.payload}`,
  savePreparedInlineMessage: () => ({ id: `prep${++n}`, expiration_date: 0 }),
  sendMessage: () => ({ message_id: ++n }),
  getStarTransactions: ({ offset = 0, limit = 100 }) => ({ transactions: state.ledger.slice(offset, offset + limit) }),
};
export const api = new Proxy({}, {
  get: (_, method) => async (params = {}) => {
    state.calls.push({ method, params });
    const f = state.replies[method] || defaults[method];
    return f ? f(params) : true;
  },
});
export default db;
