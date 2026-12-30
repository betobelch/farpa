import { animate } from 'motion/mini';
import { hojeEm, linkWhatsapp, mensagemAgendamento, periodosDo, validar } from '../lib/agenda.js';

const um = (s, em = document) => em.querySelector(s), todos = (s, em = document) => [...em.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const CURVA = [0.2, 0.7, 0.2, 1];
const aoVer = (el, f, opcoes = { threshold: 0.2 }) => new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { o.disconnect(); f(); } }), opcoes).observe(el);
const abaixo = (el) => el.getBoundingClientRect().top > innerHeight;

/* Menu */
const links = todos('.menu a');
const olho = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => (a.dataset.secao === e.target.dataset.alvo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}), { rootMargin: '-40% 0px -59% 0px' });
todos('[data-alvo]').forEach((s) => olho.observe(s));
const gaveta = um('.gaveta');
addEventListener('click', (e) => { if (gaveta.open && (e.target.closest('.gaveta a') || !gaveta.contains(e.target))) gaveta.open = false; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && gaveta.open) { gaveta.open = false; um('summary', gaveta).focus(); } });

/* Janelas: clicar fora fecha, Esc já vem do navegador */
todos('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fechar]')) d.close(); }));

/* Agendamento */
const painel = um('#agendar'), form = um('form', painel), dados = JSON.parse(form.dataset.dados), { barbearia } = dados;
const lidos = () => Object.fromEntries(new FormData(form));
const aviso = um('[data-aviso]'), avisoPadrao = aviso.textContent;
function ajustarPeriodos() {
  const dia = form.dia.value, livres = dia ? periodosDo(dia, barbearia).map((p) => p.id) : null;
  todos('[name=periodo]', form).forEach((r) => { r.disabled = Boolean(livres?.length) && !livres.includes(r.value); if (r.disabled) r.checked = false; });
}
function mostrar(erros) {
  for (const campo of ['servico', 'dia', 'periodo', 'nome']) {
    um(`#e-${campo}`).textContent = erros[campo] ?? '';
    const alvos = campo === 'periodo' ? todos('[name=periodo]', form) : [form[campo]];
    alvos.forEach((a) => (erros[campo] ? a.setAttribute('aria-invalid', 'true') : a.removeAttribute('aria-invalid')));
  }
}
let tentou = false;
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-agendar]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (a.dataset.barbeiro) form.barbeiro.value = a.dataset.barbeiro;
  if (a.dataset.servico) form.servico.value = a.dataset.servico;
  form.dia.min = hojeEm(barbearia.fuso).dia;
  aviso.textContent = avisoPadrao;
  painel.showModal(); um('h2', painel).focus();
});
form.addEventListener('input', () => { ajustarPeriodos(); if (tentou) mostrar(validar(lidos(), barbearia)); });
form.addEventListener('submit', (e) => {
  e.preventDefault(); tentou = true;
  const d = lidos(), erros = validar(d, barbearia), primeiro = Object.keys(erros)[0];
  mostrar(erros);
  if (primeiro) return (primeiro === 'periodo' ? um('[name=periodo]:not(:disabled)', form) : form[primeiro]).focus();
  const url = linkWhatsapp(barbearia.whatsapp, mensagemAgendamento(d, dados)), a = document.createElement('a');
  Object.assign(a, { href: url, target: '_blank', rel: 'noopener', textContent: 'abra por aqui' });
  aviso.replaceChildren('A mensagem está pronta no WhatsApp. Se ele não abriu, ', a, '.');
  open(url, '_blank', 'noopener');
});

/* WhatsApp flutuante: só no celular, depois da abertura e antes do contato */
const flutuante = um('[data-flutuante]'), rodape = um('.rodape');
const verFlutuante = () => flutuante.classList.toggle('some', scrollY < innerHeight * 0.9 || rodape.getBoundingClientRect().top < innerHeight);
addEventListener('scroll', verFlutuante, { passive: true }); verFlutuante();

/* Lista do hero: no celular ela rola de lado, então precisa receber o foco do teclado */
const lista = um('.hero-lista');
if (lista) new ResizeObserver(() => (lista.scrollWidth > lista.clientWidth + 1 ? lista.setAttribute('tabindex', '0') : lista.removeAttribute('tabindex'))).observe(lista);

/* Carrossel de serviços */
const trilho = um('[data-trilho]');
if (trilho) {
  const setas = um('[data-setas]'), botoes = todos('button', setas);
  const estado = () => {
    setas.hidden = trilho.scrollWidth <= trilho.clientWidth + 2;
    botoes[0].disabled = trilho.scrollLeft < 4;
    botoes[1].disabled = trilho.scrollLeft + trilho.clientWidth > trilho.scrollWidth - 4;
  };
  setas.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    trilho.scrollBy({ left: b.dataset.passo * (trilho.firstElementChild.offsetWidth + 20), behavior: quieto.matches ? 'instant' : 'smooth' });
  });
  trilho.addEventListener('scroll', estado, { passive: true }); new ResizeObserver(estado).observe(trilho);
}

/* Entradas e contagem: só o que ainda está abaixo da tela */
if (!quieto.matches) {
  todos('[data-sobe]').filter(abaixo).forEach((el) => {
    const i = [...el.parentElement.children].indexOf(el);
    el.style.transform = 'translateY(40px)'; el.style.opacity = '0.2';
    aoVer(el.parentElement, () => animate(el, { transform: ['translateY(40px)', 'translateY(0)'], opacity: [0.2, 1] }, { duration: 0.6, delay: i * 0.09, ease: CURVA }).then(() => { el.style.removeProperty('transform'); el.style.removeProperty('opacity'); }), { threshold: 0.1 });
  });
  todos('[data-contar]').filter(abaixo).forEach((el) => {
    const alvo = Number(el.dataset.contar); el.textContent = '0';
    aoVer(el, () => {
      const inicio = performance.now(), quadro = (agora) => { const p = Math.min(1, (agora - inicio) / 1100); el.textContent = Math.round(alvo * (1 - (1 - p) ** 3)).toLocaleString('pt-BR'); if (p < 1) requestAnimationFrame(quadro); };
      requestAnimationFrame(quadro);
    });
  });
}

/* Faixa gigante: loop contínuo que acelera com a rolagem */
const faixa = um('[data-faixa]');
if (faixa && !quieto.matches) {
  const fita = um('.faixa-trilho', faixa), pausar = um('[data-pausar]', faixa);
  let x = 0, impulso = 0, antes = 0, rolagem = scrollY, visivel = false, id = 0;
  const quadro = (agora) => {
    const dt = Math.min(50, agora - antes || 16); antes = agora;
    impulso = Math.min(6, impulso * 0.94 + Math.abs(scrollY - rolagem) * 0.012); rolagem = scrollY;
    x = (x + dt * 0.06 * (1 + impulso)) % fita.firstElementChild.offsetWidth;
    fita.style.transform = `translateX(${-x}px)`;
    id = requestAnimationFrame(quadro);
  };
  const ligar = () => { cancelAnimationFrame(id); antes = 0; rolagem = scrollY; if (visivel && !document.documentElement.classList.contains('parado')) id = requestAnimationFrame(quadro); };
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }).observe(faixa);
  pausar.hidden = false;
  pausar.addEventListener('click', () => { pausar.ariaPressed = String(document.documentElement.classList.toggle('parado')); ligar(); });
}

/* Galeria: filtros com transição de layout */
const galeria = um('[data-galeria]');
if (galeria) {
  const fotos = [...galeria.children], barra = um('[data-filtros]'), verTodos = um('[data-ver-todos]'), contagem = um('[data-contagem]');
  let filtro = '', tudo = false;
  function aplicar(anima = true) {
    const antes = new Map(fotos.filter((f) => !f.hidden).map((f) => [f, f.getBoundingClientRect()]));
    fotos.forEach((f, i) => (f.hidden = filtro ? !f.dataset.filtrosDaFoto.split('|').includes(filtro) : !tudo && i >= 6));
    verTodos.hidden = !filtro && tudo;
    todos('[data-filtro]', barra).forEach((b) => (b.ariaPressed = String(b.dataset.filtro === filtro)));
    if (!anima) return;
    contagem.textContent = `${fotos.filter((f) => !f.hidden).length} fotos`;
    if (quieto.matches) return;
    for (const f of fotos.filter((x) => !x.hidden)) {
      const de = antes.get(f), ate = f.getBoundingClientRect();
      animate(f, { transform: [de ? `translate(${de.left - ate.left}px, ${de.top - ate.top}px)` : 'scale(0.94)', 'none'], opacity: [de ? 1 : 0, 1] }, { duration: 0.45, ease: CURVA });
    }
  }
  barra.hidden = false; aplicar(false);
  barra.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === verTodos) { filtro = ''; tudo = true; aplicar(); um('[data-filtro=""]', barra).focus(); } else { filtro = b.dataset.filtro; aplicar(); }
  });
}

/* Tour: pelo botão de play, as fotos passam sozinhas até alguém mexer */
const tour = um('#tour');
if (tour) {
  const quadros = todos('figure', tour); let atual = 0, relogio = 0;
  const ir = (n) => { atual = (n + quadros.length) % quadros.length; quadros.forEach((q, i) => (q.hidden = i !== atual)); };
  const parar = () => clearInterval(relogio);
  todos('[data-tour]').forEach((b) => b.addEventListener('click', () => {
    ir(0); tour.showModal();
    if (b.dataset.tour === 'auto' && !quieto.matches) relogio = setInterval(() => (atual === quadros.length - 1 ? parar() : ir(atual + 1)), 3200);
  }));
  tour.addEventListener('close', parar);
  tour.addEventListener('click', (e) => { const b = e.target.closest('[data-passo]'); if (b) { parar(); ir(atual + Number(b.dataset.passo)); } });
  tour.addEventListener('keydown', (e) => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p) { parar(); ir(atual + p); } });
}
