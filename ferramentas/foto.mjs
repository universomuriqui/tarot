// uso: node ferramentas/foto.mjs <url|caminho> <saida.png> [larg] [alt] [esperaTitulo]
import puppeteer from 'puppeteer-core';
const [, , url, out, w = 1512, h = 832, tit = 'pronto'] = process.argv;
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
let nMsg = 0; p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && ++nMsg <= 12) console.log(m.type(), m.text().slice(0, 700)); }); p.on('pageerror', (e) => console.log('ERRO', String(e).slice(0, 1200)));
await p.goto(url.startsWith('http') ? url : 'http://127.0.0.1:5317/' + url); await p.waitForFunction((t) => document.title.startsWith(t), { timeout: +(process.env.ESPERA ?? 45000) }, tit).catch(() => console.log('tempo esgotado'));
await p.screenshot({ path: out }); await p.close(); await b.disconnect();
