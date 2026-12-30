// Prepara as fotos: corta, passa para preto e branco com contraste e salva em src/imagens.
// Uso: npm run fotos. Para trocar uma foto, substitua o arquivo em fontes/ e ajuste o corte abaixo.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

// nome: [arquivo em fontes/, corte [x, y, largura, altura] em frações da foto, largura final, tom]
const P = 'pb', FOTOS = {
  'servico-corte': ['pente', [0.2, 0, 0.533, 1], 900, P],
  'servico-barba': ['navalha', [0.2, 0, 0.533, 1], 900, P],
  'servico-sobrancelha': ['atendimento', [0, 0.23, 0.72, 0.6], 900, P],
  'servico-pigmentacao': ['barba', [0.5, 0.1, 0.4, 0.75], 900, P],
  espaco: ['espaco', [0.06, 0.1, 0.88, 0.88], 1600, 'quente'],
  luzes: ['luzes', [0, 0, 1, 1], 1600, P],
  bancada: ['dupla', [0, 0, 1, 1], 1600, P],
  salao: ['salao', [0.11, 0, 0.89, 1], 1600, P],
  final: ['tesoura', [0, 0.05, 1, 0.75], 1800, P],
  descanso: ['descanso', [0.36, 0.02, 0.62, 0.93], 900, P],
  'estilo-degrade': ['degrade', [0, 0.03, 1, 0.83], 900, P],
  'estilo-topete': ['lateral', [0.1, 0, 0.85, 1], 900, P],
  'estilo-maquina': ['maquina', [0, 0, 0.9, 1], 1100, P],
  'estilo-secador': ['secador', [0.2, 0.05, 0.75, 0.95], 1100, P],
  'estilo-grisalho': ['grisalho', [0.05, 0.3, 0.95, 0.7], 900, P],
  'estilo-barba': ['perfil', [0.36, 0.08, 0.62, 0.92], 1000, P],
  // A equipe fica em cores: o site aplica o preto e branco e tira no hover.
  'equipe-1': ['chapeu', [0.33, 0, 0.4, 0.75], 800, 'cor'],
  'equipe-2': ['cacheado', [0.13, 0.11, 0.72, 0.6], 800, 'cor'],
  'equipe-3': ['coque', [0.1, 0, 0.45, 0.844], 800, 'cor'],
  'equipe-4': ['trancas', [0.03, 0, 0.533, 1], 800, 'cor'],
  'rosto-1': ['barba', [0.52, 0.18, 0.28, 0.42], 160, P],
  'rosto-2': ['atendimento', [0.02, 0.38, 0.27, 0.18], 160, P],
  'rosto-3': ['descanso', [0.62, 0.05, 0.3, 0.45], 160, P],
};
// Letreiro e avisos do salão original: desfocados, para não mostrar o nome de uma barbearia real. [x, y, largura, altura] em px
const RETOQUES = { espaco: [[700, 246, 220, 100], [745, 424, 128, 48], [880, 446, 70, 26], [1016, 318, 78, 62]] };
async function desfocar(png, areas) {
  const partes = await Promise.all(areas.map(async ([left, top, width, height]) => {
    const mascara = Buffer.from(`<svg width="${width}" height="${height}"><defs><filter id="f"><feGaussianBlur stdDeviation="4"/></filter></defs><rect x="9" y="9" width="${width - 18}" height="${height - 18}" filter="url(#f)"/></svg>`);
    const borrado = await sharp(png).extract({ left, top, width, height }).removeAlpha().blur(17).toBuffer();
    return { input: await sharp(borrado).ensureAlpha().composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer(), left, top };
  }));
  return sharp(png).composite(partes).png().toBuffer();
}
mkdirSync('src/imagens', { recursive: true });
async function preparar([nome, [arquivo, [x, y, l, a], largura, tom]]) {
  const f = sharp(`fontes/${arquivo}.jpg`), { width: W, height: H } = await f.metadata();
  let i = f.extract({ left: Math.round(x * W), top: Math.round(y * H), width: Math.min(W - Math.round(x * W), Math.round(l * W)), height: Math.min(H - Math.round(y * H), Math.round(a * H)) }).resize({ width: largura, withoutEnlargement: true });
  if (tom !== 'cor') {
    i = sharp(await i.grayscale().normalise({ lower: 1, upper: 99.4 }).linear(1.08, -8).png().toBuffer());
    if (tom === 'quente') i = i.toColourspace('srgb').tint('#ffd2a6');
  }
  if (RETOQUES[nome]) i = sharp(await desfocar(await i.png().toBuffer(), RETOQUES[nome]));
  await i.webp({ quality: 84 }).toFile(`src/imagens/${nome}.webp`);
}
/** Recorte do hero: preto e branco, mantendo a transparência. */
async function hero() {
  const base = sharp('fontes/hero-recorte.png'), alfa = await base.clone().extractChannel(3).toBuffer();
  const cinza = await base.clone().removeAlpha().grayscale().normalise({ lower: 1, upper: 99.6 }).linear(1.1, -10).toColourspace('b-w').toBuffer();
  const junto = await sharp(cinza).joinChannel([cinza, cinza, alfa]).toColourspace('srgb').png().toBuffer();
  await sharp(junto).trim({ background: '#00000000', threshold: 4 }).resize({ width: 1300 }).webp({ quality: 86, alphaQuality: 92 }).toFile('src/imagens/hero.webp');
}
await Promise.all([...Object.entries(FOTOS).map(preparar), hero()]);
console.log(Object.keys(FOTOS).length + 1, 'imagens');
