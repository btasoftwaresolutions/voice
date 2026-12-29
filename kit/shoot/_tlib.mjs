// thư viện quay video hướng dẫn (bản sao repo, không commit)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
export const SD = JSON.parse(fs.readFileSync('/home/claude/tut/sd.json', 'utf8'));
const B = process.env.E2E_BASE || 'btaseller.com';
export const U = (h, p = '/') => `http://${h}.${B}:8080${p}`;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let br;
const SZ = { d: [1536, 738, 1], p: [390, 844, 2], t: [1180, 820, 1] };
export async function open(z = 'd', { login, pass, host = 'admin', lang = 'vi' } = {}) {
  br = br || await chromium.launch({ args: ['--lang=vi-VN', `--host-resolver-rules=MAP *.${B} 127.0.0.1, MAP ${B} 127.0.0.1`] });
  const [w, h, s] = SZ[z]; const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, locale: lang === 'vi' ? 'vi-VN' : 'en-US', hasTouch: z === 'p' });
  await c.route(/google\.com\/maps|googleapis|gstatic/, (x) => x.abort());
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  await p.goto(U(host)); await p.evaluate((l) => { localStorage.setItem('bta-lang', l); }, lang);
  if (login) { await p.goto(U(host)); await p.waitForSelector('#lg-id'); await p.fill('#lg-id', login); await p.fill('#lg-pass', pass || SD.pass); await p.keyboard.press('Enter'); await p.waitForSelector('#gside, #mtabs, #mrail, .sv-pos, #sv-tech', { timeout: 30000 }).catch(() => {}); await sleep(1500); }
  await p.addStyleTag({ content: '.demo-note{display:none!important}' }).catch(() => {});
  return p;
}
export function rec(code) {
  const dir = `/home/claude/tut/${code}/shots/`; fs.mkdirSync(dir, { recursive: true });
  const R = { box: {}, dir };
  R.snap = async (p, n, ms = 900) => { await sleep(ms); await p.addStyleTag({ content: '.demo-note{display:none!important}' }).catch(() => {}); await p.screenshot({ path: dir + n + '.jpg', type: 'jpeg', quality: 92 }); console.log('shot', code, n); };
  R.bb = async (p, name, loc) => { try { const l = typeof loc === 'string' ? p.locator(loc) : loc; const r = await l.first().boundingBox({ timeout: 3000 }); R.box[name] = r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; } catch (e) { console.log('nobox', name); R.box[name] = null; } };
  R.txt = (p, s, exact = false) => p.getByText(s, { exact }).first();
  R.save = () => fs.writeFileSync(dir + 'box.json', JSON.stringify(R.box, null, 1));
  return R;
}
export const close = async () => { if (br) await br.close().catch(() => {}); };
// liệt kê phần tử bấm được có chữ (để lên kịch bản)
export async function scan(p, n = 120) {
  return p.evaluate((n) => [...document.querySelectorAll('button,a,[role=tab],input,select,textarea,label,h1,h2,h3,[id]')].map((e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return null; const t = (e.innerText || e.value || e.placeholder || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40); return `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} [${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)},${Math.round(r.height)}] ${t}`; }).filter(Boolean).slice(0, n), n);
}
// ghi kịch bản: scenes + lời thoại
export function story(code, o) {
  const d = `/home/claude/tut/${code}/`; fs.mkdirSync(d, { recursive: true });
  const sc = {}; const lines = [['intro', o.intro]];
  for (const s of o.scenes) { sc[s.k] = { title: s.title, shots: s.shots, hl0: s.hl0, hl: s.hl, click: s.click }; lines.push([s.k, s.say]); }
  lines.push(['end', o.end]);
  fs.writeFileSync(d + 'scenes.json', JSON.stringify({ title: o.title, sub: o.sub, part: o.part, scenes: sc, sub_text: o.subText || {} }, null, 1));
  fs.writeFileSync(d + 'lines.txt', lines.map(([k, v]) => k + '|' + v).join('\n') + '\n');
}
export const box4 = (...bs) => { const v = bs.filter(Boolean); const x0 = Math.min(...v.map((b) => b[0])), y0 = Math.min(...v.map((b) => b[1])), x1 = Math.max(...v.map((b) => b[0] + b[2])), y1 = Math.max(...v.map((b) => b[1] + b[3])); return [x0, y0, x1 - x0, y1 - y0]; };
export const see = async (p, sel, block = 'center') => { await p.locator(sel).first().evaluate((e, b) => e.scrollIntoView({ block: b, behavior: 'instant' }), block).catch(() => {}); await sleep(600); };
export const T = (p, s, o = {}) => p.getByText(s, { exact: !!o.exact }).first();
