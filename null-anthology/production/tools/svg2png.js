// rasterise SVG -> PNG (transparent preserved) with the preinstalled Chromium. usage: node svg2png.js dir [scale]
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const dir = process.argv[2]; const b = await chromium.launch(); const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));
  for (const f of files) { const s = fs.readFileSync(path.join(dir, f), 'utf8'); const m = s.match(/viewBox="0 0 (\d+) (\d+)"/); const w = +m[1], h = +m[2];
    const p = await b.newPage({viewport: {width: w, height: h}}); await p.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
    await p.screenshot({path: path.join(dir, f.replace('.svg', '.png')), omitBackground: true, clip: {x: 0, y: 0, width: w, height: h}}); await p.close(); }
  await b.close(); console.log(files.length, 'png'); })();
