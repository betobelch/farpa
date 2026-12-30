// Produtos da loja, feitos por código (three.js) e renderizados com traçado de raios. Medidas em centímetros.
// A marca nos rótulos vem de src/dados/barbearia.json.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WebGLPathTracer } from 'three-gpu-pathtracer';

const PRETO = '#17161a', LARANJA = '#ff5a1f', CREME = '#f4efe9';
let MARCA = 'FARPA';
const V2 = THREE.Vector2, V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2;
const cor = (c) => new THREE.Color(c);
const mat = (c, r = 0.5, o = {}) => new THREE.MeshPhysicalMaterial({ color: cor(c), roughness: r, side: THREE.DoubleSide, ...o });
const tecido = (c) => mat(c, 0.95, { sheen: 0.5, sheenRoughness: 0.6, sheenColor: cor('#ffffff') });
const metal = (c = '#d8d4cd', r = 0.22) => mat(c, r, { metalness: 1 });
const M = (g, m) => new THREE.Mesh(g, m);
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ruído suave em 3 dimensões
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function ruido(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h3(X, Y, Z), h3(X + 1, Y, Z), u), l(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), l(l(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), l(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w) - 0.5;
}
function superficie(n, m, f, material, fecha = false) { // f(u, v) devolve [x, y, z]
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { pos.push(...f(i / n, j / m)); uv.push(j / m, i / n); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (fecha) { const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (m + 1), b = a + m, v = new V3().fromBufferAttribute(N, a).add(new V3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, ...v); N.setXYZ(b, ...v); } }
  return M(g, material);
}
function perfil(pts) { // pontos [raio, altura, arredondamento]
  const s = [];
  pts.forEach(([x, y, r = 0], i) => {
    const p = new V2(x, y), a = pts[i - 1], b = pts[i + 1]; if (!r || !a || !b) { s.push(p); return; }
    const da = new V2(a[0], a[1]).sub(p), db = new V2(b[0], b[1]).sub(p), p0 = p.clone().add(da.clone().setLength(Math.min(r, da.length() / 2))), p1 = p.clone().add(db.clone().setLength(Math.min(r, db.length() / 2)));
    for (let k = 0; k <= 10; k++) { const t = k / 10; s.push(new V2((1 - t) ** 2 * p0.x + 2 * t * (1 - t) * p.x + t * t * p1.x, (1 - t) ** 2 * p0.y + 2 * t * (1 - t) * p.y + t * t * p1.y)); }
  });
  const f = []; s.forEach((p, i) => { f.push(p); const n = s[i + 1]; if (n && p.distanceTo(n) > 0.3) f.push(p.clone().lerp(n, 0.03), p.clone().lerp(n, 0.97)); }); return f;
}
const torno = (pts, m, seg = 144) => M(new THREE.LatheGeometry(perfil(pts), seg), m);

// ---------- rótulos ----------
function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function escrever(g, t, x, y, tam, c, peso = 800, estilo = 'normal', esp = 0) { g.font = `${estilo} ${peso} ${tam}px Archivo`; g.letterSpacing = `${esp}px`; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
const rotulo = (r, y0, y1, titulo, linha, e = 1, fundo = CREME, tinta = PRETO) => {
  const W = 2400, H = Math.round(W * (y1 - y0) / (TAU * r));
  const m = M(new THREE.CylinderGeometry(r, r, y1 - y0, 144, 1, true), mat('#ffffff', 0.55, { map: tela(W, H, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, W, H); const k = Math.min(H, 760);
    g.fillStyle = LARANJA; g.fillRect(0, H * 0.9, W, H * 0.1);
    escrever(g, MARCA, W / 2, H * 0.3, k * 0.27 * e, tinta, 900); escrever(g, titulo, W / 2, H * 0.55, k * 0.125 * e, tinta, 800); escrever(g, linha, W / 2, H * 0.72, k * 0.085 * e, tinta, 500);
  }) })); m.position.y = (y0 + y1) / 2; m.rotation.y = PI; return m; };

// ---------- modelos ----------
const junta = (...x) => { const g = new THREE.Group(); g.add(...x); return g; };
function pomada() {
  const preto = mat(PRETO, 0.32, { clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const tampa = M(new THREE.CircleGeometry(3.7, 96), mat('#fff', 0.5, { map: tela(1200, 1200, (g) => { g.fillStyle = '#ee4205'; g.fillRect(0, 0, 1200, 1200); escrever(g, MARCA, 600, 560, 300, PRETO, 900); escrever(g, 'POMADA MODELADORA', 600, 760, 74, PRETO, 700, 'normal', 4); }) }));
  tampa.rotation.x = -PI / 2; tampa.position.y = 3.62;
  return junta(torno([[0, 0], [4.1, 0, 0.3], [4.1, 1.9]], preto), torno([[4.2, 1.7], [4.3, 1.7, 0.08], [4.3, 3.6, 0.25], [0, 3.6]], preto), tampa);
}
function oleo() {
  const vidro = mat('#2a1a12', 0.08, { clearcoat: 1, clearcoatRoughness: 0.04 }), preto = mat(PRETO, 0.5);
  return junta(torno([[0, 0], [1.75, 0, 0.3], [1.75, 6.2, 1], [0.75, 6.9, 0.3], [0.75, 7.5]], vidro), torno([[0.95, 7.1], [0.98, 7.1, 0.05], [0.98, 8.7, 0.12], [0.62, 8.75, 0.1], [0.6, 10.6, 0.6], [0, 11]], preto), rotulo(1.77, 0.9, 5, 'ÓLEO DE BARBA', '30 ml', 0.82));
}
function shampoo() {
  const preto = mat(PRETO, 0.38, { clearcoat: 0.3, clearcoatRoughness: 0.3 });
  return junta(torno([[0, 0], [3, 0, 0.5], [3, 13, 1.2], [1.5, 14, 0.4], [1.5, 14.4]], preto), torno([[1.72, 14.1], [1.75, 14.1, 0.05], [1.75, 17, 0.25], [0, 17]], mat(LARANJA, 0.45)), rotulo(3.02, 2.2, 11, 'SHAMPOO', 'Cabelo e barba, 250 ml'));
}
function pincel() {
  const g = junta(torno([[0, 0], [1.75, 0, 0.35], [1.6, 1.2, 0.8], [0.95, 2.9, 0.9], [1.5, 4.6, 0.8], [1.25, 5.3, 0.2], [0, 5.3]], mat(PRETO, 0.18, { clearcoat: 1, clearcoatRoughness: 0.05 })), torno([[1.3, 5.1], [1.36, 5.1, 0.05], [1.36, 5.7, 0.05], [1.2, 5.7]], metal('#dcd6cc', 0.2)));
  const r = semente(9), claros = [], escuros = [];
  for (let i = 0; i < 5200; i++) {
    const a = r() * TAU, q = Math.sqrt(r()), abre = 1 + 0.42 * q, x = Math.cos(a) * q * 1.18, z = Math.sin(a) * q * 1.18, alto = 5.6 + (1 - q * q * 0.36) * 4.9 + (r() - 0.5) * 0.22;
    const de = new V3(x, 5.4, z), ate = new V3(x * abre * 1.18, alto, z * abre * 1.18), meio = de.clone().lerp(ate, 0.62), monta = (p, q2, r1, r2) => { const d = q2.clone().sub(p), c = new THREE.CylinderGeometry(r2, r1, d.length(), 4, 1, true); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); c.translate(...p.clone().lerp(q2, 0.5)); return c; };
    escuros.push(monta(de, meio, 0.02, 0.02)); claros.push(monta(meio, ate, 0.02, 0.012));
  }
  g.add(M(mergeGeometries(escuros), mat('#6d5f52', 0.8)), M(mergeGeometries(claros), mat('#efe7da', 0.8))); return g;
}
function toalha() {
  const voltas = 4.2, esp = 0.62, L = 15, N = 420, raio = (t) => 0.35 + esp * voltas * t, g = new THREE.Group(), pele = tecido('#f3eee6');
  const lado = (fora) => superficie(N, 90, (t, v) => { const a = t * voltas * TAU, r = raio(t) + (fora ? esp * 0.46 : -esp * 0.46), x = (v - 0.5) * L; const n = 0.1 * ruido(a * 5, x * 7, r * 3) + 0.07 * ruido(a * 14, x * 17, r); return [x, Math.cos(a) * (r + n), Math.sin(a) * (r + n)]; }, pele);
  const topo = (s) => superficie(N, 8, (t, v) => { const a = t * voltas * TAU, r = raio(t) + (v - 0.5) * esp * 0.92; return [s * (L / 2 + 0.22 * Math.sin(v * PI) + 0.08 * ruido(a * 9, v * 5, 1)), Math.cos(a) * r, Math.sin(a) * r]; }, pele);
  g.add(lado(true), lado(false), topo(1), topo(-1)); g.position.y = raio(1) + esp / 2; return junta(g);
}
function kit() {
  const t = toalha(), p = pomada(), b = pincel(), o = oleo();
  t.position.set(-1, 0, -4); t.rotation.y = 0.12; p.position.set(-4.4, 0, 3.4); b.position.set(4.6, 0, 1.4); o.position.set(0.6, 0, 2.2); p.rotation.y = 0.1; return junta(t, p, b, o);
}
// [modelo, altura, largura, giro, elevação da câmera em graus]
const P = { pomada: [pomada, 3.7, 9, 0, 34], oleo: [oleo, 11, 4, -0.12, 7], shampoo: [shampoo, 17, 6, 0.12, 6], pincel: [pincel, 10.6, 5, 0, 8], toalha: [toalha, 6.2, 16, -0.5, 16], kit: [kit, 11, 17, 0, 14] };
export const NOMES = Object.keys(P);

// ---------- luz de estúdio, neutra ----------
function estudio() {
  const w = 1024, h = 512, d = new Float32Array(w * h * 4), caixa = (u, v, cu, cv, lu, lv, s) => { const x = Math.min(Math.abs(u - cu), 1 - Math.abs(u - cu)), f = (k, l) => 1 / (1 + Math.exp((Math.abs(k) - l) / s)); return f(x, lu) * f(v - cv, lv); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, b = 0.42 + 0.34 * v, l = 7.5 * caixa(u, v, 0.5, 0.74, 0.085, 0.13, 0.012) + 2.6 * caixa(u, v, 0.99, 0.6, 0.03, 0.27, 0.01) + 1.7 * caixa(u, v, 0.72, 0.9, 0.2, 0.06, 0.03), i = (y * w + x) * 4; d[i] = l * 1.02 + b; d[i + 1] = l + b; d[i + 2] = l * 0.97 + b; d[i + 3] = 1; }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function montar(nome) {
  const [f, alt, larg, giro, elev] = P[nome], s = new THREE.Scene(), g = f(), T = Math.max(alt, larg), o = new THREE.Group(); o.add(g); s.add(o); s.environment = estudio(); o.rotation.y = giro;
  const w = 1100, h = 1100, dist = T * 6, el = elev * PI / 180, cam = new THREE.PerspectiveCamera(2 * Math.atan(T * 0.64 / dist) * 180 / PI, 1, 0.1, 5000);
  cam.position.set(0, alt / 2 + Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(0, alt / 2, 0); s.background = cor('#e9e9e9'); return { s, w, h, cam, transparente: true };
}
async function tracar(m, amostras, escala, soMascara) {
  const { s, w, h, cam, transparente } = m, r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
  r.setPixelRatio(1); r.setSize(Math.round(w * escala), Math.round(h * escala)); r.setClearColor(0, soMascara ? 0 : 1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = transparente ? 0.92 : 0.9;
  if (soMascara) { s.background = null; s.traverse((o) => { if (o.isMesh) { const t = o.material.transparent; o.material = new THREE.MeshPhysicalMaterial({ color: '#fff', side: THREE.DoubleSide }); if (t) o.visible = false; } }); }
  const pt = new WebGLPathTracer(r); pt.bounces = soMascara ? 1 : 5; pt.filterGlossyFactor = 0.5; pt.multipleImportanceSampling = true; pt.textureSize.set(2048, 2048); pt.tiles.set(2, 2); pt.renderDelay = 0; pt.fadeDuration = 0; pt.minSamples = 1; pt.dynamicLowRes = false;
  s.updateMatrixWorld(true); pt.setScene(s, cam); while (pt.samples < amostras) { pt.renderSample(); await new Promise((k) => setTimeout(k, 0)); }
  const url = r.domElement.toDataURL('image/png'); r.dispose(); r.forceContextLoss(); return url;
}
export async function renderizar(nome, amostras = 200, escala = 1, marca = MARCA) { MARCA = marca; const m = montar(nome); return { imagem: await tracar(m, amostras, escala, false), mascara: await tracar(m, 24, escala, true) }; }
/** Prévia rápida, sem traçado de raios. */
export async function previa(nome, lado = 420) {
  const { s, cam } = montar(nome), r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(lado, lado); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.9;
  const p = new THREE.PMREMGenerator(r); s.environment = p.fromEquirectangular(s.environment).texture; s.background = cor('#f3f3f3'); r.render(s, cam); const u = r.domElement.toDataURL('image/jpeg', 0.9); r.dispose(); r.forceContextLoss(); return u;
}
