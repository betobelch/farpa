<div align="center">

# Farpa Barbearia

**Site demonstrativo de barbearia, com agendamento pelo WhatsApp.**

![Astro](https://img.shields.io/badge/Astro-7-e8440a) ![JavaScript](https://img.shields.io/badge/JavaScript-111111) ![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-111111)

🇧🇷 Português · [🇺🇸 English](README.en.md)

</div>

![Abertura do site no computador](docs/hero-computador.webp)

> Barbearia, profissionais e informações são fictícios.

## O problema

Muita barbearia agenda por mensagens soltas: o cliente pergunta o preço, o dia e quem atende antes de marcar.

## A solução

Uma página que responde a essas perguntas e termina numa mensagem pronta.

- **Agendamento:** serviço, barbeiro, dia, período e nome viram uma mensagem no WhatsApp. O site não aceita dias fechados nem períodos que já passaram.
- **Sistema próprio:** se a barbearia já usa um, uma configuração troca o painel pelo link dele.
- **Conteúdo em JSON:** serviços, preços, planos, equipe, produtos e textos.
- **Animações** que respeitam a preferência por menos movimento e podem ser pausadas.

| Serviços | Planos | Agendamento |
| --- | --- | --- |
| ![](docs/servicos-computador.webp) | ![](docs/planos-computador.webp) | ![](docs/agendamento-computador.webp) |

<p>
<img src="docs/hero-celular.webp" alt="hero" width="200">
<img src="docs/servicos-celular.webp" alt="servicos" width="200">
<img src="docs/planos-celular.webp" alt="planos" width="200">
<img src="docs/agendamento-celular.webp" alt="agendamento" width="200">
</p>

## Tecnologias

Astro 7, JavaScript, Motion e sharp. Produtos em three.js com traçado de raios. Testes com Node, Playwright e axe.

## Resultado

Medido em 30/12/2026, no build local, com o Edge:

| Lighthouse | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | --- | --- | --- | --- |
| Celular | 97 | 100 | 100 | 100 |
| Computador | 100 | 100 | 100 | 100 |

- **7 testes** das regras de agendamento e dos dados.
- **124 checagens** no navegador, em 1440, 1024, 768 e 375 px, sem falhas.
- Firefox, Safari e leitores de tela ainda não foram testados.

## Como rodar

Precisa do Node.js 22 ou mais novo.

```bash
npm install
npm run dev          # http://localhost:4321
npm run build
npm test
npm run verificar    # depois do build, usa o Edge instalado
npm run lighthouse   # depois do build
```

## Como trocar o conteúdo

Tudo fica em `src/dados`. A lista do que falta para uma barbearia real está em [docs/CONFIRMAR.md](docs/CONFIRMAR.md).

| O que | Arquivo |
| --- | --- |
| Nome, contato, horários, WhatsApp e sistema de agendamento | `barbearia.json` |
| Serviços e preços | `servicos.json` |
| Planos | `planos.json` |
| Equipe | `equipe.json` |
| Produtos | `produtos.json` |
| Galeria e filtros | `galeria.json` |
| Depoimentos e dúvidas | `depoimentos.json` e `duvidas.json` |
| Títulos, textos e números | `textos.json` |

**Fotos:** coloque o original em `fontes/`, ajuste o corte em `ferramentas/fotos.mjs` e rode `npm run fotos`. Ele corta e passa para preto e branco. O hero usa `fontes/hero-recorte.png`, já sem fundo.

**Produtos:** para trocar o nome nos rótulos, mude `barbearia.json`, rode `npm install` em `ferramentas/render` e depois `npm run render`. Leva alguns minutos e usa a placa de vídeo.

**Cores e fontes:** variáveis no começo de `src/estilos/base.css`.

## Publicar

O site é estático. No Cloudflare Pages, use `npm run build` e a pasta `dist`. Para Workers, o `wrangler.jsonc` está pronto: `npx wrangler deploy`. Antes, ajuste `url` em `barbearia.json` e rode `npm run capturas`, que refaz a imagem de compartilhamento.

## Decisões de design

- **Três laranjas:** `#FF5A1F` nas formas e no fundo escuro. Sobre o creme, ele escurece nos títulos e nos textos para manter o contraste AA.
- **Preto sobre laranja** em ícones e filtros, porque o branco não teria contraste.
- **Preto e branco com duas exceções:** o salão tem um tom quente, e a equipe ganha cor no hover.
- **Última linha do hero menor,** para o título caber em três linhas.
- **Botão de play:** não há vídeo. Ele abre o tour, e as fotos passam sozinhas.
- **Seção de dúvidas:** entrou porque o Google só aceita dados de FAQ quando as perguntas estão na página.

## Imagens e licenças

As fotos estão em domínio público (CC0). A licença cobre a foto, não o direito de imagem das pessoas: aqui elas aparecem com nomes fictícios, então troque-as pelas da equipe real.

| Arquivo em `fontes/` | Autor | Origem | Licença |
| --- | --- | --- | --- |
| `atendimento.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_10.jpg) | CC0 |
| `barba.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barber,_Hairdresser.jpg) | CC0 |
| `cacheado.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_01.jpg) | CC0 |
| `chapeu.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fashion_stylists_-_Jorj_Barber_-_Mashhad_City_-_Iran_Country_20.jpg) | CC0 |
| `coque.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_15.jpg) | CC0 |
| `degrade.jpg` | Jake Davies | [StockSnap](https://stocksnap.io/photo/people-man-W5T564U6YN) | CC0 |
| `descanso.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_13.jpg) | CC0 |
| `dupla.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fashion_stylists_-_Jorj_Barber_-_Mashhad_City_-_Iran_Country_06.jpg) | CC0 |
| `espaco.jpg` | Wilfredo Rodríguez (Wilfredor) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barber_shop,_Quebec_city,_Canada.jpg) | CC0 |
| `grisalho.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_18.jpg) | CC0 |
| `hero.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_11.jpg) | CC0 |
| `lateral.jpg` | Hannes Wolf | [StockSnap](https://stocksnap.io/photo/man-guy-JNNTXSXGOO) | CC0 |
| `luzes.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_16.jpg) | CC0 |
| `maquina.jpg` | Phùng Hải pminhai | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Head_shaved_by_barber_(Unsplash).jpg) | CC0 |
| `navalha.jpg` | Christoffer Engström christoffere | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Christoffer_Engstr%C3%B6m_2017-01-13_(Unsplash).jpg) | CC0 |
| `pente.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_12.jpg) | CC0 |
| `perfil.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_09.jpg) | CC0 |
| `salao.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fashion_stylists_-_Jorj_Barber_-_Mashhad_City_-_Iran_Country_23.jpg) | CC0 |
| `secador.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barbershop_In_Iran_-_Barber,_Hairdresser_14.jpg) | CC0 |
| `tesoura.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fashion_stylists_-_Jorj_Barber_-_Mashhad_City_-_Iran_Country_13.jpg) | CC0 |
| `trancas.jpg` | Mostafameraji | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%D9%85%D8%AF%D9%84_%D9%85%D9%88_-_%D9%85%D8%AF%D9%84%DB%8C%D9%86%DA%AF_%D8%A7%DB%8C%D8%B1%D8%A7%D9%86.jpg) | CC0 |

O letreiro do salão foi desfocado. Produtos, logotipo e mapa foram criados para o projeto. Ícones: [Lucide](https://lucide.dev) (ISC). Fontes: Archivo e Manrope (SIL Open Font License 1.1).

## Estrutura

```text
src/dados/        conteúdo em JSON
src/componentes/  botão, foto, logo, painel de agendamento
src/lib/          regras do agendamento e dados estruturados
src/scripts/      menu, painel, galeria, tour e animações
fontes/           fotos originais e créditos
ferramentas/      fotos, renders, capturas e verificação
```

## Licença

[MIT](LICENSE) para o código e as imagens criadas para o projeto. As fotos seguem em CC0.

---

<div align="center">Feito por <b>Roberto Belchior</b> · <a href="https://any.bittracos.workers.dev">Bit & Traço</a></div>
