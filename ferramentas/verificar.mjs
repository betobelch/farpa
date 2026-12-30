// Verificação no navegador (Edge instalado): larguras, acessibilidade (axe), console, CSP, links, agendamento e animações.
// Uso: npm run build && npm run verificar
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { servir } from './servir.mjs';
import { hojeEm, horarioDo } from '../src/lib/agenda.js';
const ler = (n) => JSON.parse(readFileSync(`src/dados/${n}.json`, 'utf8'));
const barbearia = ler('barbearia'), servicos = ler('servicos'), equipe = ler('equipe'), galeria = ler('galeria'), planos = ler('planos'), produtos = ler('produtos');
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const { url, fechar } = await servir(), nav = await chromium.launch({ channel: 'msedge' });
const falhas = []; let feitas = 0;
const checar = (ok, msg) => { feitas++; if (!ok) falhas.push(msg); };
async function aba(largura, opcoes = {}) {
  const ctx = await nav.newContext({ viewport: { width: largura, height: 850 }, reducedMotion: 'reduce', locale: 'pt-BR', ...opcoes });
  ctx.setDefaultTimeout(8000);
  await ctx.route('https://**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'externo' })); // nada sai para a internet
  const p = await ctx.newPage();
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && falhas.push(`console ${p.url()}: ${m.text()}`));
  p.on('pageerror', (e) => falhas.push(`erro ${p.url()}: ${e.message}`));
  return p;
}
async function auditar(p, nome) {
  await p.evaluate(axe);
  const v = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' | ')}`)));
  checar(!v.length, `axe ${nome}: ${v.join('; ')}`);
}
const texto = (h) => new URL(h).searchParams.get('text');
const proximo = (teste) => { for (let i = 1; i < 15; i++) { const d = new Date(Date.parse(`${hojeEm(barbearia.fuso).dia}T12:00:00Z`) + i * 864e5).toISOString().slice(0, 10); if (teste(horarioDo(d, barbearia.horarios))) return d; } };

async function largura(w) {
  const p = await aba(w);
  for (const pag of ['/', '/privacidade/', '/nao-existe/']) {
    if (pag === '/nao-existe/') { checar((await fetch(url + pag)).status === 404, '404'); continue; }
    await p.goto(url + pag);
    const d = await p.evaluate(() => ({ sobra: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, titulo: document.title.length, desc: document.querySelector('meta[name=description]').content.length,
      corta: [...document.querySelectorAll('h1,h2,h3,p,a,button,label,summary,dt,dd')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.so-leitor,.pular,.trilho,.faixa-trilho,.hero-lista') && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.textContent.trim().slice(0, 24)) }));
    checar(d.sobra <= 0 && !d.corta.length, `${pag} em ${w}: sobra ${d.sobra}px, ${d.corta}`);
    checar(d.h1 === 1 && d.titulo <= 65 && d.desc <= 165, `${pag}: h1 ${d.h1}, título ${d.titulo}, descrição ${d.desc}`);
    checar((await p.locator('footer').innerText()).includes(barbearia.avisoDemonstrativo), `${pag}: sem aviso de demonstração`);
    await auditar(p, `${pag} em ${w}`);
  }
}
async function conteudo() {
  const p = await aba(1440); await p.goto(url);
  for (const h of new Set(await p.$$eval('a[href^="#"], a[href^="/"]', (l) => l.map((a) => a.getAttribute('href'))))) checar(h.startsWith('#') ? await p.locator(h).count() === 1 : (await fetch(url + h)).ok, `link quebrado ${h}`);
  for (const a of ['/sitemap-index.xml', '/robots.txt', '/og.jpg', '/favicon.svg']) checar((await fetch(url + a)).ok, a);
  const g = JSON.parse(await p.textContent('script[type="application/ld+json"]'))['@graph'];
  checar(g[0]['@type'] === 'BarberShop' && g[0].hasOfferCatalog.itemListElement.length === servicos.length && g[0].openingHoursSpecification.length === 2 && g[1]['@type'] === 'FAQPage', 'dados estruturados');
  const zaps = await p.$$eval('a[href*="wa.me"]', (l) => l.map((a) => a.href));
  for (const h of zaps) checar(texto(h)?.length > 20 && !/undefined|[{}]/.test(texto(h)), `WhatsApp: ${h}`);
  for (const x of [...planos, ...produtos]) checar(zaps.some((h) => texto(h).includes(x.nome) && texto(h).includes(String(x.preco))), `sem link para ${x.nome}`);
  await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  checar(!(await p.$$eval('img', (l) => l.filter((i) => !i.naturalWidth || !i.hasAttribute('alt')).length)), 'imagem quebrada');
}
async function agendamento(w) {
  const p = await aba(w); await p.goto(url);
  const abrir = p.locator('.topo [data-agendar]');
  await abrir.focus(); await p.keyboard.press('Enter');
  checar(await p.locator('#agendar').isVisible(), 'painel abre pelo teclado');
  await p.keyboard.press('Escape'); checar(!(await p.locator('#agendar').isVisible()) && await abrir.evaluate((e) => e === document.activeElement), 'Esc fecha e devolve o foco');
  await p.locator(`[data-barbeiro=${equipe[2].id}]`).click(); checar(await p.inputValue('#barbeiro') === equipe[2].id, 'barbeiro já escolhido');
  await p.click('#agendar [type=submit]');
  checar(await p.locator('.erro:not(:empty)').count() === 4 && await p.evaluate(() => document.activeElement.id) === 'servico', 'erros do formulário vazio');
  await auditar(p, `agendamento com erros em ${w}`);
  await p.selectOption('#servico', servicos[1].id);
  await p.fill('#dia', proximo((h) => !h)); checar((await p.textContent('#e-dia')).includes('Não abrimos'), 'dia fechado passou');
  await p.fill('#dia', proximo((h) => h?.fecha === '18:00')); checar(await p.locator('[value=noite]').isDisabled(), 'noite livre no sábado');
  await p.fill('#dia', proximo((h) => h?.fecha === '20:00')); await p.check('[value=noite]'); await p.fill('#nome', 'Zé & "Cia"');
  const [req] = await Promise.all([p.context().waitForEvent('request', (r) => r.url().startsWith('https://wa.me/')), p.click('#agendar [type=submit]')]);
  for (const x of [servicos[1].nome, equipe[2].nome, 'noite', 'Zé & "Cia"']) checar(texto(req.url()).includes(x), `mensagem sem ${x}`);
  checar(await p.locator('[data-aviso] a').isVisible(), 'sem link para abrir de novo'); await auditar(p, `agendamento pronto em ${w}`);
  checar(await p.evaluate(() => { const d = document.querySelector('#agendar'); return d.scrollWidth <= d.clientWidth; }), `painel com rolagem lateral em ${w}`);
}
async function interacoes() {
  const p = await aba(1440); await p.goto(url);
  const visiveis = () => p.locator('[data-galeria] > li:visible').count();
  checar(await visiveis() === 6, 'galeria começa com 6');
  for (const f of galeria.filtros) { await p.click(`[data-filtro="${f}"]`); checar(await visiveis() === galeria.fotos.filter((x) => x.filtros.includes(f)).length, `filtro ${f}`); }
  await p.click('[data-ver-todos]'); checar(await visiveis() === galeria.fotos.length, 'ver todos');
  await p.click('.setas [data-passo="1"]'); await p.waitForTimeout(150); checar(await p.$eval('[data-trilho]', (e) => e.scrollLeft > 50), 'carrossel de serviços');
  await p.locator('.espaco [data-tour]').click(); await p.keyboard.press('ArrowRight'); checar((await p.locator('.tour figcaption:visible').innerText()).includes('2 de'), 'tour pelas setas'); await auditar(p, 'tour'); await p.keyboard.press('Escape');
  await p.focus('.duvidas summary'); await p.keyboard.press('Enter'); checar(await p.locator('.duvidas details').first().getAttribute('open') !== null, 'dúvidas pelo teclado');
  const c = await aba(375); await c.goto(url);
  await c.focus('.gaveta summary'); await c.keyboard.press('Enter'); checar(await c.locator('.gaveta nav').isVisible(), 'menu do celular'); await auditar(c, 'menu do celular'); await c.keyboard.press('Escape'); checar(!(await c.locator('.gaveta nav').isVisible()), 'Esc fecha o menu');
  const some = (v) => c.waitForFunction((x) => document.querySelector('[data-flutuante]').classList.contains('some') === x, v, { timeout: 3000 }).then(() => true, () => false);
  checar(await some(true), 'flutuante na abertura'); await c.evaluate(() => scrollTo(0, 3000)); checar(await some(false), 'flutuante no meio'); await c.evaluate(() => scrollTo(0, 1e6)); checar(await some(true), 'flutuante sobre o rodapé');
}
async function movimento() {
  const p = await aba(1440, { reducedMotion: 'no-preference' }); await p.goto(url);
  await p.waitForTimeout(1200);
  const alturas = await p.evaluate(() => document.body.scrollHeight);
  const x = () => p.$eval('.faixa-trilho', (e) => new DOMMatrix(getComputedStyle(e).transform).m41);
  await p.locator('.faixa').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const a = await x(); await p.waitForTimeout(400); checar(await x() !== a, 'faixa parada');
  await p.click('[data-pausar]'); await p.waitForTimeout(80); const b = await x(); await p.waitForTimeout(300); checar(await x() === b, 'pausa não parou a faixa');
  for (let y = 0; y < alturas; y += 450) { await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(1300);
  checar(await p.$$eval('[data-sobe]', (l) => l.every((e) => getComputedStyle(e).opacity === '1')), 'cartão ficou apagado');
  checar(await p.$$eval('[data-contar]', (l) => l.every((e) => e.textContent === e.dataset.contar)), 'contagem não chegou ao valor');
  await p.click(`[data-filtro="${galeria.filtros[1]}"]`); await p.waitForTimeout(700); checar(await p.$$eval('[data-galeria] > li', (l) => l.filter((e) => !e.hidden).every((e) => getComputedStyle(e).opacity === '1')), 'filtro deixou foto apagada');
  const r = await aba(1440); await r.goto(url); checar(await r.evaluate(() => document.getAnimations().length) === 0, 'movimento reduzido com animação');
  const s = await aba(375, { javaScriptEnabled: false }); await s.goto(url);
  checar(await s.locator('[data-galeria] > li').last().isVisible() && (await s.getAttribute('.topo [data-agendar]', 'href')).startsWith('https://wa.me/'), 'sem JavaScript');
}
const partes = await Promise.allSettled([largura(1440), largura(1024), largura(768), largura(375), conteudo(), agendamento(1440), agendamento(375), interacoes(), movimento()]);
partes.forEach((r) => r.status === 'rejected' && falhas.push(`interrompido: ${r.reason.message}`));
await nav.close(); fechar();
falhas.forEach((f) => console.log('FALHA', f));
console.log(`${feitas} checagens, ${falhas.length} falhas`);
process.exitCode = falhas.length ? 1 : 0;
