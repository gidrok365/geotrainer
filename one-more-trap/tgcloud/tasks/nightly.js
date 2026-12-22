import { db } from 'sdk';
import { reconcile } from '../lib/pay.js';
import { now, today } from '../lib/util.js';

/** Ledger check and housekeeping. Deletes in small batches to stay inside query limits. */
export default async function () {
  try { console.log('stars', JSON.stringify(await reconcile(10))); } catch (e) { console.error('reconcile', e.description || e.message); }
  const t = now(), d = today();
  const sweep = async (sql, p) => { for (let i = 0; i < 5; i++) if ((await db.run(sql, p)).rowsAffected < 4000) break; };
  await sweep('DELETE FROM scores WHERE rowid IN (SELECT rowid FROM scores WHERE day < :d LIMIT 4000)', { ':d': d - 35 });
  // Houses nobody ever entered are forgotten after two months.
  await sweep('DELETE FROM towers WHERE rowid IN (SELECT rowid FROM towers WHERE at < :t AND plays = 0 LIMIT 4000)', { ':t': t - 60 * 86400 });
}
