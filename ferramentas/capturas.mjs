// Capturas do README (hero, serviços, planos e agendamento) e, com "tudo", a página inteira.
// Uso: npm run build && npm run capturas [-- pasta [tudo]]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { servir } from './servir.mjs';
const [pasta = 'docs', tudo] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const { url, fechar } = await servir(), nav = await chromium.launch({ channel: 'msedge' });
const salvar = async (b, nome) => sharp(await b).webp({ quality: 86 }).toFile(`${pasta}/${nome}.webp`);
await Promise.all((tudo ? [1440, 1024, 768, 375] : [1440, 375]).map(async (w) => {
  const p = await nav.newPage({ viewport: { width: w, height: w === 375 ? 812 : 860 }, reducedMotion: 'reduce', deviceScaleFactor: tudo || w > 400 ? 1 : 2 });
  const n = { 1440: 'computador', 375: 'celular' }[w] ?? w;
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => Promise.all([...document.images].filter((i) => !i.closest('dialog')).map((i) => { i.loading = 'eager'; return i.decode(); })));
  if (tudo) return salvar(p.screenshot({ fullPage: true }), `pagina-${n}`);
  await salvar(p.screenshot(), `hero-${n}`);
  const estilo = '.topo{position:static!important}.flutuante{display:none!important}';
  await salvar(p.locator('#servicos').screenshot({ style: estilo }), `servicos-${n}`);
  await salvar(p.locator('#planos').screenshot({ style: estilo }), `planos-${n}`);
  await p.evaluate(() => scrollTo(0, 0));
  await p.locator(w > 900 ? '.hero [data-agendar]' : '.topo [data-agendar]').click();
  await p.selectOption('#servico', 'corte'); await p.selectOption('#barbeiro', 'teo'); await p.fill('#nome', 'Ana Prado');
  const dia = await p.evaluate(() => { const d = new Date(Date.now() + 864e5 * 2); while (d.getDay() !== 4) d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-CA'); });
  await p.fill('#dia', dia); await p.check('[value=tarde]'); await p.locator('#t-agendar').focus();
  await salvar(p.screenshot(), `agendamento-${n}`);
}));
if (!tudo) {
  // Imagem de compartilhamento, a partir do próprio hero.
  const p = await nav.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.topo,.acoes,.confianca,.hero-lista{display:none!important}.hero-grade{min-height:630px!important;grid-template-columns:1fr 1fr!important}.hero-foto img{max-height:600px!important}' });
  await sharp(await p.screenshot()).jpeg({ quality: 86 }).toFile('public/og.jpg');
}
await nav.close(); fechar();
