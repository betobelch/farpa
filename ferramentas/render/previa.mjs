// Folha de conferência dos modelos, em segundos. Uso: node ferramentas/render/previa.mjs saida.jpg [nomes...]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
const [saida, ...so] = process.argv.slice(2), M = '/ferramentas/render/node_modules/';
const pagina = `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"${M}three/build/three.module.js","three/examples/jsm/":"${M}three/examples/jsm/","three/addons/":"${M}three/examples/jsm/","three-mesh-bvh":"${M}three-mesh-bvh/build/index.module.js","three-gpu-pathtracer":"${M}three-gpu-pathtracer/build/index.module.js"}}</script>`;
const s = http.createServer(async (q, r) => { const c = normalize(new URL(q.url, 'http://x').pathname); if (c.length < 2) return r.writeHead(200, { 'Content-Type': 'text/html' }).end(pagina); try { const b = await readFile(join('.', c)); r.writeHead(200, { 'Content-Type': extname(c) === '.js' ? 'text/javascript' : 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise((k) => s.listen(0, '127.0.0.1', k));
const nav = await chromium.launch({ channel: 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const abrir = async () => { const p = await nav.newPage(); p.setDefaultTimeout(50000); p.on('pageerror', (e) => console.log('erro:', e.message)); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.evaluate(async () => { await new FontFace('Archivo', 'url(/node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2)', { weight: '100 900' }).load().then((x) => document.fonts.add(x)); }); return p; };
const p0 = await abrir(), nomes = (await p0.evaluate(() => import('/ferramentas/render/cena.js').then((m) => m.NOMES))).filter((n) => !so.length || so.includes(n)), L = so.length ? 760 : 420, C = so.length ? Math.min(so.length, 3) : 3, img = [];
const fila = [...nomes.entries()]; await Promise.all([p0, await abrir(), await abrir()].map(async (p) => { for (let x; (x = fila.shift());) { try { img[x[0]] = Buffer.from((await p.evaluate(([n, l]) => import('/ferramentas/render/cena.js').then((m) => m.previa(n, l)), [x[1], L])).split(',')[1], 'base64'); } catch (e) { console.log(x[1], e.message.split('\n')[0]); } } }));
await sharp({ create: { width: L * C, height: L * Math.ceil(nomes.length / C), channels: 3, background: '#fff' } }).composite(img.map((input, i) => input && { input, left: (i % C) * L, top: Math.floor(i / C) * L }).filter(Boolean)).jpeg({ quality: 88 }).toFile(saida);
await nav.close(); s.close();
