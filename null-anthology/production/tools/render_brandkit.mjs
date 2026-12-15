// Renders every brand-kit still with ONE bundle + ONE browser. usage: node render_brandkit.mjs OUTROOT [idFilterRegex]
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition, openBrowser} from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const out = process.argv[2]; const flt = process.argv[3] ? new RegExp(process.argv[3]) : null;
const entry = path.resolve('src/index.ts'); const serveUrl = await bundle({entryPoint: entry, webpackOverride: (c) => c});
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});
const idsFile = JSON.parse(fs.readFileSync('brandkit/assets.json', 'utf8')); const qc = [];
for (const a of idsFile) { if (flt && !flt.test(a.id)) continue;
  for (const guides of a.safe ? [false, true] : [false]) {
    const comp = await selectComposition({serveUrl, id: a.id, inputProps: {id: a.id, guides}, puppeteerInstance: browser});
    const dir = path.join(out, guides ? 'BRAND_GUIDELINES/safe_zone_previews' : a.folder); fs.mkdirSync(dir, {recursive: true});
    await renderStill({composition: comp, serveUrl, output: path.join(dir, a.file + (guides ? '_SAFEZONE.png' : '.png')), inputProps: {id: a.id, guides}, puppeteerInstance: browser, imageFormat: 'png',
      onBrowserLog: (l) => { if (l.text.startsWith('QC|')) qc.push(JSON.parse(l.text.slice(3))); else if (l.type === 'error' && l.text.trim()) console.log('BROWSER', l.text.slice(0, 300)); }});
  }
  console.log('ok', a.id);
}
fs.writeFileSync('brandkit/qc_text_boxes.json', JSON.stringify(qc)); await browser.close({silent: true}); console.log('DONE', qc.length);
