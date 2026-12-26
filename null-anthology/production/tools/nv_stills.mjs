// contact sheets: one frame per shot. usage: node tools/nv_stills.mjs [scene,scene|all]
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs'; import {execFileSync} from 'child_process';
const D = JSON.parse(fs.readFileSync('src/nullvoid/nv.json')); const want = (process.argv[2] || 'all').split(','); const out = 'out/nv/st'; fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: fs.existsSync('src/index.ts') ? 'src/index.ts' : 'src/index.tsx'}); const exe = '/opt/pw-browsers/chromium', opt = {chromiumOptions: {gl: 'swangle'}};
const browser = await openBrowser('chrome', {browserExecutable: exe, ...opt}); const composition = await selectComposition({serveUrl, id: 'NullVoid-episode', browserExecutable: exe, puppeteerInstance: browser});
const jobs = []; for (const s of D.scenes) { if (want[0] !== 'all' && !want.includes(s.id)) continue; const sh = [...s.shots].sort((a, b) => a[0] - b[0]), end = s.b - s.a;
  if (s.cards[0]) jobs.push([s.id, 'card', s.a + 0.8]);
  sh.forEach(([t, n], i) => { const nx = i + 1 < sh.length ? sh[i + 1][0] : end; if (nx - t < 0.25) return; jobs.push([s.id, n, s.a + t + (nx - t) * 0.72]); }); }
jobs.forEach((j, i) => { j.push(String(i).padStart(3, '0')); }); const q = [...jobs]; const fail = [];
await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const [id, n, t, k] = q.shift(); try { await renderStill({serveUrl, composition, frame: Math.round(t * 30), output: `${out}/${k}.png`, scale: 1 / 3, timeoutInMilliseconds: 120000, puppeteerInstance: browser, browserExecutable: exe}); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${out}/${k}.png`, '-vf', `drawtext=text='${k} ${id} ${n.replace('/', '-')} ${t.toFixed(1)}':x=6:y=4:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7`, `${out}/l${k}.png`]); } catch (e) { fail.push([id, n, String(e).slice(0, 300)]); } } }));
await browser.close({silent: true}); const ok = fs.readdirSync(out).filter((x) => x.startsWith('l')).sort(); fs.writeFileSync(`${out}/list.txt`, ok.map((x) => `file '${x}'\nduration 1`).join('\n'));
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-i', `${out}/list.txt`, '-vf', 'tile=3x4:padding=6', '-fps_mode', 'passthrough', `${out}/sheet%02d.png`]); console.log(jobs.length, 'shots', fail);
