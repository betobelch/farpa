// Lighthouse da página inicial, no celular e no computador. Uso: npm run build && npm run lighthouse
import lighthouse from 'lighthouse';
import { chromium } from 'playwright-core';
import { servir } from './servir.mjs';
const { url, fechar } = await servir(), porta = 9333;
const nav = await chromium.launch({ channel: 'msedge', args: [`--remote-debugging-port=${porta}`] });
const computador = { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } };
for (const [nome, o] of [['celular', {}], ['computador', computador]]) {
  const { lhr } = await lighthouse(url, { port: porta, logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], ...o });
  console.log(nome, Object.values(lhr.categories).map((c) => `${c.title} ${Math.round(c.score * 100)}`).join(', '));
}
await nav.close(); fechar();
