// Regras do agendamento e dos links de WhatsApp. Sem DOM, para rodar no build, no navegador e nos testes.
export const reais = (v) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0 })}`;

/** Sem número cadastrado, o WhatsApp abre e pede para escolher o contato. */
export const linkWhatsapp = (numero, texto) => `https://wa.me/${numero.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;

export function hojeEm(fuso, agora = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(agora).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
const meioDia = (dia) => new Date(`${dia}T12:00:00Z`);
export const diaPorExtenso = (dia) => meioDia(dia).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const horarioDo = (dia, horarios) => horarios.find((h) => h.abre && h.dias.includes(meioDia(dia).getUTCDay())) ?? null;

/** Períodos com horário livre no dia: a barbearia precisa estar aberta e o período não pode ter acabado. */
export function periodosDo(dia, barbearia, agora) {
  const h = horarioDo(dia, barbearia.horarios), hoje = hojeEm(barbearia.fuso, agora);
  if (!h || dia < hoje.dia) return [];
  return barbearia.agendamento.periodos.filter((p, i, l) => {
    const comeca = l[i - 1]?.ate ?? '00:00', acaba = p.ate < h.fecha ? p.ate : h.fecha;
    return comeca < h.fecha && acaba > h.abre && (dia > hoje.dia || hoje.hora < acaba);
  });
}
/** Devolve os erros por campo. Vazio quando está tudo certo. */
export function validar(d, barbearia, agora) {
  const e = {}, hoje = hojeEm(barbearia.fuso, agora);
  if (!d.servico) e.servico = 'Escolha um serviço.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.dia ?? '') || Number.isNaN(+meioDia(d.dia))) e.dia = 'Escolha o dia.';
  else if (d.dia < hoje.dia) e.dia = 'Esse dia já passou.';
  else if (!horarioDo(d.dia, barbearia.horarios)) e.dia = `Não abrimos em ${diaPorExtenso(d.dia)}. Escolha outro dia.`;
  else if (!periodosDo(d.dia, barbearia, agora).length) e.dia = 'Hoje já fechamos. Escolha outro dia.';
  if (!e.dia && !periodosDo(d.dia, barbearia, agora).some((p) => p.id === d.periodo)) e.periodo = 'Escolha um período.';
  else if (e.dia && !d.periodo) e.periodo = 'Escolha um período.';
  if (!d.nome?.trim()) e.nome = 'Escreva seu nome.';
  return e;
}
export function mensagemAgendamento(d, { barbearia, servicos, equipe }) {
  const s = servicos.find((x) => x.id === d.servico), b = equipe.find((x) => x.id === d.barbeiro);
  const p = barbearia.agendamento.periodos.find((x) => x.id === d.periodo);
  return [`Olá! Quero agendar um horário na ${barbearia.nome}.`, '', `Nome: ${d.nome.trim()}`, `Serviço: ${s.nome} (a partir de ${reais(s.preco)})`, `Barbeiro: ${b?.nome ?? 'qualquer um'}`, `Dia: ${diaPorExtenso(d.dia)}`, `Período: ${p.rotulo.toLowerCase()}`].join('\n');
}
export const mensagemPlano = (p, nome) => `Olá! Quero assinar o plano ${p.nome} da ${nome} (${reais(p.preco)} por mês).`;
export const mensagemProduto = (p, nome) => `Olá! Quero reservar na ${nome}: ${p.nome} (${reais(p.preco)}).`;
export const mensagemInicial = (nome) => `Olá! Quero agendar um horário na ${nome}.`;
