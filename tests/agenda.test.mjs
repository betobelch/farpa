import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hojeEm, linkWhatsapp, mensagemAgendamento, periodosDo, reais, validar } from '../src/lib/agenda.js';
const ler = (n) => JSON.parse(readFileSync(new URL(`../src/dados/${n}.json`, import.meta.url)));
const barbearia = ler('barbearia'), servicos = ler('servicos'), equipe = ler('equipe');
const quarta = new Date('2026-12-30T13:00:00Z'); // 10h em Curitiba
const ids = (dia, agora = quarta) => periodosDo(dia, barbearia, agora).map((p) => p.id).join();
const certo = { servico: 'corte', barbeiro: '', dia: '2026-12-30', periodo: 'tarde', nome: 'Ana' };

test('o dia segue o fuso da barbearia', () => assert.deepEqual(hojeEm('America/Sao_Paulo', new Date('2026-12-31T01:30:00Z')), { dia: '2026-12-30', hora: '22:30' }));
test('períodos seguem o horário de cada dia', () => {
  assert.equal(ids('2026-12-30'), 'manha,tarde,noite');
  assert.equal(ids('2027-01-02'), 'manha,tarde'); // sábado fecha às 18h
  assert.equal(ids('2027-01-03'), ''); // domingo
  assert.equal(ids('2026-12-29'), ''); // ontem
});
test('períodos que já acabaram hoje somem', () => {
  assert.equal(ids('2026-12-30', new Date('2026-12-30T16:00:00Z')), 'tarde,noite');
  assert.equal(ids('2026-12-30', new Date('2026-12-30T23:30:00Z')), '');
});
test('validação', () => {
  assert.deepEqual(validar(certo, barbearia, quarta), {});
  assert.deepEqual(Object.keys(validar({}, barbearia, quarta)), ['servico', 'dia', 'periodo', 'nome']);
  assert.match(validar({ ...certo, dia: '2027-01-03' }, barbearia, quarta).dia, /domingo, 3 de janeiro/);
  assert.match(validar({ ...certo, dia: '2026-12-01' }, barbearia, quarta).dia, /já passou/);
  assert.ok(validar({ ...certo, dia: '2027-01-02', periodo: 'noite' }, barbearia, quarta).periodo);
  assert.ok(validar({ ...certo, dia: '2026-99-99' }, barbearia, quarta).dia);
  assert.ok(validar({ ...certo, nome: '  ' }, barbearia, quarta).nome);
});
test('mensagem e link', () => {
  const m = mensagemAgendamento({ ...certo, nome: ' Zé & "Cia" ' }, { barbearia, servicos, equipe });
  for (const t of ['Nome: Zé & "Cia"\n', 'Corte (a partir de R$ 55)', 'qualquer um', 'quarta-feira, 30 de dezembro', 'Período: tarde']) assert.ok(m.includes(t), t);
  const u = new URL(linkWhatsapp('+55 (41) 90000-0000', m));
  assert.equal(u.pathname, '/5541900000000'); assert.equal(u.searchParams.get('text'), m);
  assert.equal(new URL(linkWhatsapp('', 'oi')).pathname, '/');
});
test('preços', () => { assert.equal(reais(1250), 'R$ 1.250'); assert.equal(reais(9.9), 'R$ 9,90'); });
test('os dados se ligam', () => {
  const g = ler('galeria'); for (const f of g.fotos) for (const x of f.filtros) assert.ok(g.filtros.includes(x), x);
  for (const x of g.filtros) assert.ok(g.fotos.some((f) => f.filtros.includes(x)), x);
  assert.equal(ler('planos').filter((p) => p.destaque).length, 1);
});
