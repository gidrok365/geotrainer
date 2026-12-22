// What can be bought or earned. Shared by the Mini App and the server.
// Nothing here changes the simulation: every item is cosmetic.

/** @typedef {{id:string, slot:string, price?:number, free?:string}} Cosmetic */
/** free: "stat:threshold" — unlocked by playing. @type {Cosmetic[]} */
export const COSMETICS = [
  { id: 'pip', slot: 'runner', free: 'start:0' },
  { id: 'ghost', slot: 'runner', free: 'kills:25' },
  { id: 'moon', slot: 'runner', free: 'streak:7' },
  { id: 'toast', slot: 'runner', price: 25 },
  { id: 'teapot', slot: 'runner', price: 25 },
  { id: 'bomb', slot: 'runner', price: 25 },
  { id: 'reaper', slot: 'runner' },

  { id: 'cross', slot: 'stone', free: 'start:0' },
  { id: 'skull', slot: 'stone', free: 'survived:10' },
  { id: 'duck', slot: 'stone', price: 10 },
  { id: 'wetfloor', slot: 'stone', price: 10 },
  { id: 'flowers', slot: 'stone', price: 10 },

  { id: 'house', slot: 'theme', free: 'start:0' },
  { id: 'motel', slot: 'theme', price: 49 },
  { id: 'aquarium', slot: 'theme', price: 49 },
  { id: 'crypt', slot: 'theme' },

  { id: 'words', slot: 'words', price: 25 },
];
/** Bundles grant other items. "forever" grants everything, including later additions. */
export const BUNDLES = [
  { id: 'villain', price: 99, grants: ['reaper', 'crypt', 'words', 'duck', 'wetfloor', 'flowers'] },
  { id: 'forever', price: 199, grants: COSMETICS.filter((c) => !c.free).map((c) => c.id) },
];
export const WORDS_COUNT = 10;
export const DEFAULTS = { runner: 'pip', stone: 'cross', theme: 'house' };

/** @returns {{id:string, price:number, grants:string[]}|null} */
export function product(sku) {
  const b = BUNDLES.find((x) => x.id === sku);
  if (b) return b;
  const c = COSMETICS.find((x) => x.id === sku && x.price);
  return c ? { id: c.id, price: /** @type {number} */ (c.price), grants: [c.id] } : null;
}

/** All item ids a player can use, from purchases plus what they earned. */
export function unlocked(skus, stats) {
  const s = new Set();
  for (const k of skus) for (const g of product(k)?.grants || []) s.add(g);
  for (const c of COSMETICS) {
    if (!c.free) continue;
    const [stat, n] = c.free.split(':');
    if (stat === 'start' || (stats[stat] || 0) >= Number(n)) s.add(c.id);
  }
  return s;
}
/** True when buying would add nothing. */
export function redundant(sku, skus) {
  const p = product(sku);
  if (!p) return true;
  if (skus.includes(sku) || skus.includes('forever')) return true;
  const have = unlocked(skus, {});
  return p.grants.every((g) => have.has(g));
}
