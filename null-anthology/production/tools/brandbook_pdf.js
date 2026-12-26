const {chromium} = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const dir = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  await p.goto('file://' + path.resolve(dir, 'NULL_BRANDBOOK.html')); await p.waitForTimeout(500);
  await p.pdf({path: path.join(dir, 'NULL_BRANDBOOK.pdf'), width: '1920px', height: '1080px', printBackground: true});
  const n = await p.$$eval('.p', (e) => e.length); fs.mkdirSync(path.join(dir, 'brandbook_pages'), {recursive: true});
  for (let i = 0; i < n; i++) { const el = (await p.$$('.p'))[i]; await el.screenshot({path: path.join(dir, 'brandbook_pages', `page_${String(i + 1).padStart(2, '0')}.png`)}); }
  await b.close(); console.log(n, 'pages'); })();
