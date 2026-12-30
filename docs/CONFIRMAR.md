# O que preencher para uma barbearia real

Os itens marcados com ★ aparecem no site como `[CONFIRMAR]` ou como exemplo.

**`src/dados/barbearia.json`**
- [ ] Nome, título e descrição da página, endereço do site (`url`)
- [ ] `whatsapp` com código do país, por exemplo `5541912345678`. Vazio, o link abre o WhatsApp sem contato escolhido
- [ ] Telefone, e-mail, Instagram, endereço, horários e formas de pagamento
- [ ] `agendamento.linkExterno`, se a barbearia já usa um sistema
- [ ] `demonstrativo: false`, para tirar o aviso do rodapé e ligar os links de telefone e e-mail

**`src/dados/textos.json`**
- [ ] ★ Clientes atendidos (`hero.confianca.valor` e `numeros.itens`)
- [ ] ★ Nota média no Google (`numeros.itens`)
- [ ] Vantagens: toalha quente, lavagem inclusa, lâmina descartável
- [ ] Texto e fotos do espaço e do tour

**Outros arquivos de `src/dados`**
- [ ] ★ `depoimentos.json`: até 3, com autorização de quem escreveu
- [ ] `servicos.json`, `planos.json` e `produtos.json`: itens e preços
- [ ] `planos.json`: regras de uso e de cancelamento
- [ ] `equipe.json`: nomes, especialidades, Instagram e fotos autorizadas
- [ ] `galeria.json`: cortes feitos na própria barbearia
- [ ] `duvidas.json`: pagamento, cancelamento e atendimento a crianças

**Fora dos dados**
- [ ] Nome consultado no INPI
- [ ] Mapa: trocar `src/componentes/Mapa.astro` por uma imagem estática do endereço
- [ ] Logotipo e `public/favicon.svg`
- [ ] Página de privacidade revisada com a barbearia
