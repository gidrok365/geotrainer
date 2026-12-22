// Draws the promo art with the game's own renderer: npm run assets
import '../dev/register.mjs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = new URL('./', import.meta.url).pathname, PORT = 5198;
const srv = spawn(process.execPath, ['dev/server.mjs'], { env: { ...process.env, PORT }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => srv.stdout.once('data', ok));
const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://localhost:${PORT}/?user=1`); await p.waitForTimeout(800);
const files = await p.evaluate(async () => {
  const D = await import('/src/draw.ts'), S = await import('/src/stage.ts'); await document.fonts.load('40px Dela'); await document.fonts.load('600 30px Golos');
  const T = [{ f: 0, s: 3, t: 'spikes' }, { f: 0, s: 6, t: 'blade' }, { f: 1, s: 2, t: 'saw' }, { f: 1, s: 5, t: 'cactus' }, { f: 2, s: 2, t: 'flame' }, { f: 2, s: 4, t: 'glue' }, { f: 2, s: 6, t: 'spikes' }, { f: 3, s: 3, t: 'stomper' }, { f: 3, s: 6, t: 'spring' }, { f: 4, s: 2, t: 'cactus' }, { f: 4, s: 5, t: 'saw' }];
  const make = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#7fd0c8'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = D.INK; fn(g, w, h); return c.toDataURL('image/png'); };
  const at = (g, x, y, s, fn, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); fn(g); g.restore(); };
  const type = (g, s, x, y, z, font = 'Dela') => { g.fillStyle = D.INK; g.font = `${font === 'Dela' ? '' : '600 '}${z}px ${font}`; g.fillText(s, x, y); };
  const house = (g, x, y, s, theme = 'house', night = false) => at(g, x, y, s, () => S.houseImage(g, T, theme, night, 'pip'));
  // Avatar: Telegram crops it to a circle, so everything that matters sits in the middle.
  const avatar = make(640, 640, (g) => { g.fillStyle = '#ffd866'; g.fillRect(0, 0, 640, 640); for (const x of [136, 320, 504]) at(g, x, 600, 7.6, () => D.drawTrap(g, 'spikes', 1, 0, -1, 1, true)); g.fillStyle = D.INK; g.fillRect(0, 592, 640, 48); at(g, 326, 384, 11, () => D.drawRunner(g, 'pip', { run: 0.6, air: 1 }), -0.12); });
  const preview = make(1280, 720, (g) => { house(g, 745, 95, 1.09, 'house'); g.textAlign = 'left'; type(g, 'One More', 70, 270, 100); type(g, 'Trap', 70, 375, 100); type(g, 'Survive the house. Add one trap.', 74, 455, 34, 'Golos'); type(g, 'Pass it on.', 74, 502, 34, 'Golos'); });
  const story = make(1080, 1920, (g) => { type(g, 'Somebody added', 540, 190, 82); type(g, 'one more trap', 540, 290, 82); house(g, 108, 470, 2.4); type(g, 'Your turn', 540, 1870, 72); });
  const grid = make(1280, 1280, (g) => { ['house', 'motel', 'aquarium', 'crypt'].forEach((t, i) => house(g, 105 + (i % 2) * 625, 85 + Math.floor(i / 2) * 625, 0.98 * 0.98, t, i > 1)); });
  return { avatar, preview, story, 'house-styles': grid };
});
for (const [k, v] of Object.entries(files)) fs.writeFileSync(`${out}${k}.png`, Buffer.from(v.split(',')[1], 'base64'));
await b.close(); srv.kill(); console.log(Object.keys(files).join(', '));
