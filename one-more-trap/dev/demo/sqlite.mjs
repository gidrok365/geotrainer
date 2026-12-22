// The slice of node:sqlite that dev/sdk.mjs needs, on sql.js, so the backend can run in a browser tab.
import init from 'sql.js/dist/sql-asm.js';
const SQL = await init();
export let current = null;
export const restore = (bytes) => { current.raw.close(); current.raw = new SQL.Database(bytes); };
export class DatabaseSync {
  constructor() { this.raw = new SQL.Database(); current = this; }
  exec(sql) { this.raw.exec(sql); }
  prepare(sql) {
    const rows = (p, max) => { const s = this.raw.prepare(sql); try { s.bind(p); const out = []; while (out.length < max && s.step()) out.push(s.getAsObject()); return out; } finally { s.free(); } };
    return {
      all: (p = {}) => rows(p, Infinity), get: (p = {}) => rows(p, 1)[0],
      run: (p = {}) => { rows(p, Infinity); return { changes: this.raw.getRowsModified(), lastInsertRowid: this.raw.exec('SELECT last_insert_rowid()')[0].values[0][0] }; },
    };
  }
}
