// Local playground: the real Mini App and the real backend modules on an emulated platform.
//   npm run dev            → http://localhost:5173/?user=1&name=Ann
//   options: &start=t_xxx  &chat=77  &dark=1  &lang=ru     (user 900 is the owner)
// Payments here are simulated and never leave this machine.
import './register.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const { emulator, kv } = await import('./sdk.mjs');
const { callEndpoint, signInitData } = await import('./platform.mjs');
const root = new URL('..', import.meta.url).pathname;
const useDist = process.argv.includes('--dist'), port = Number(process.env.PORT || 5173);
await emulator.reset(await import('../tgcloud/schema.js'));
await kv.set('config', { owner: 900, bot: 'onemoretrap_dev_bot', payments: 'on' });
const vite = useDist ? null : await (await import('vite')).createServer({ root, server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const update = async (type, payload) => (await import(`../tgcloud/handlers/${type}.js`)).default(payload, { update: { [type]: payload } });

function page(html, q) {
  const user = { id: Number(q.get('user') || 1), first_name: q.get('name') || 'Ann', language_code: q.get('lang') || 'en' };
  const init = { user, ...(q.get('start') ? { start_param: q.get('start') } : {}), ...(q.get('chat') ? { chat_instance: q.get('chat'), chat_type: 'group' } : {}) };
  const mock = `<script>(()=>{const user=${JSON.stringify(user).replace(/</g, '\\u003c')},raw=${JSON.stringify(signInitData(init)).replace(/</g, '\\u003c')};let back=null;window.__shares=[];
  const post=(u,b)=>fetch(u,{method:'POST',headers:{'x-init':raw},body:JSON.stringify(b||{})}).then(r=>r.json());
  window.Telegram={WebApp:{initData:raw,initDataUnsafe:{user},version:'9.1',platform:'dev',colorScheme:'${q.get('dark') ? 'dark' : 'light'}',themeParams:{},isVersionAtLeast:()=>true,
  ready(){},expand(){},onEvent(){},offEvent(){},disableVerticalSwipes(){},setHeaderColor(){},setBackgroundColor(){},setBottomBarColor(){},addToHomeScreen(){},openTelegramLink(u){window.__shares.push(u)},
  BackButton:{show(){},hide(){},onClick(f){back=f},offClick(){back=null}},HapticFeedback:{impactOccurred(){},notificationOccurred(){},selectionChanged(){}},
  shareMessage(id,cb){window.__shares.push(id);cb&&cb(true)},requestWriteAccess(cb){cb(true)},
  openInvoice(url,cb){post('/dev/pay',{url,user}).then(r=>cb(r.ok?'paid':'failed'))},
  Serverless:{call(n,i,cb){post('/api/'+n,i).then(r=>r.ok?cb(null,r.result):cb({message:r.description,type:r.error_type,parameters:r.parameters}),()=>cb({message:'network',type:'NETWORK'}))}}}};})()</script>`;
  return html.replace(/<script src="https:\/\/telegram\.org[^>]*><\/script>/, () => mock);
}
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const json = (status, b) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)); };
  try {
    if (req.method === 'POST') {
      let s = ''; for await (const c of req) s += c; const body = s ? JSON.parse(s) : {};
      if (u.pathname.startsWith('/api/')) { const r = await callEndpoint(u.pathname.slice(5), body, req.headers['x-init']); return json(r.status, r.body); }
      if (u.pathname === '/dev/pay') {
        const id = body.url.split('$dev_')[1], o = emulator.state.sql.prepare('SELECT * FROM orders WHERE id = ?').get(id);
        await update('pre_checkout_query', { id: 'q', from: body.user, currency: 'XTR', total_amount: o.amount, invoice_payload: id });
        const ok = emulator.state.calls.at(-1).params.ok;
        if (ok) await update('message', { chat: { id: body.user.id, type: 'private' }, from: body.user, date: Math.floor(Date.now() / 1000), successful_payment: { currency: 'XTR', total_amount: o.amount, invoice_payload: id, telegram_payment_charge_id: 'dev-' + id } });
        return json(200, { ok });
      }
    }
    if (u.pathname === '/') {
      let html = fs.readFileSync(path.join(root, useDist ? 'dist/index.html' : 'index.html'), 'utf8');
      if (vite) html = await vite.transformIndexHtml(u.pathname, html);
      res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page(html, u.searchParams));
    }
    if (vite) return vite.middlewares(req, res, () => json(404, {}));
    const f = path.join(root, 'dist', path.normalize(u.pathname));
    if (f.startsWith(path.join(root, 'dist')) && fs.existsSync(f)) { res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); return res.end(fs.readFileSync(f)); }
    json(404, {});
  } catch (e) { console.error(e); json(500, { ok: false, error_type: 'INTERNAL', description: String(e.message) }); }
}).listen(port, () => console.log(`http://localhost:${port}/?user=1&name=Ann`));
