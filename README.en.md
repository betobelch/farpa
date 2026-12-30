<div align="center">

# Farpa Barbearia

**Demo website for a barbershop, with booking through WhatsApp.**

![Astro](https://img.shields.io/badge/Astro-7-e8440a) ![JavaScript](https://img.shields.io/badge/JavaScript-111111) ![License](https://img.shields.io/badge/license-MIT-111111)

[🇧🇷 Português](README.md) · 🇺🇸 English

</div>

![Site opening on desktop](docs/hero-computador.webp)

> The barbershop, staff and information are fictional.

## The problem

Many barbershops book through scattered messages: clients ask about price, day and barber before setting a time.

## The solution

One page that answers those questions and ends in a ready-made message.

- **Booking:** service, barber, day, period and name become a WhatsApp message. The site rejects closed days and periods that have passed.
- **Existing system:** if the shop already uses one, a setting swaps the panel for its link.
- **Content in JSON:** services, prices, plans, team, products and copy.
- **Animations** that respect reduced motion and can be paused.

| Services | Plans | Booking |
| --- | --- | --- |
| ![](docs/servicos-computador.webp) | ![](docs/planos-computador.webp) | ![](docs/agendamento-computador.webp) |

<p>
<img src="docs/hero-celular.webp" alt="hero" width="200">
<img src="docs/servicos-celular.webp" alt="servicos" width="200">
<img src="docs/planos-celular.webp" alt="planos" width="200">
<img src="docs/agendamento-celular.webp" alt="agendamento" width="200">
</p>

## Technologies

Astro 7, JavaScript, Motion and sharp. Products made in three.js with path tracing. Tests with Node, Playwright and axe.

## Result

Measured on December 30, 2026, on the local build, with Edge:

| Lighthouse | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Mobile | 97 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

- **7 tests** for the booking rules and data.
- **124 browser checks** at 1440, 1024, 768 and 375 px, with no failures.
- Firefox, Safari and screen readers have not been tested yet.

## Running

Requires Node.js 22 or newer.

```bash
npm install
npm run dev          # http://localhost:4321
npm run build
npm test
npm run verificar    # after the build, uses the installed Edge
npm run lighthouse   # after the build
```

## Changing the content

Everything lives in `src/dados`: shop details (`barbearia.json`), services, plans, team, products, gallery, testimonials, questions and copy (`textos.json`). What a real shop must fill in is listed in [docs/CONFIRMAR.md](docs/CONFIRMAR.md), in Portuguese.

**Photos:** put the original in `fontes/`, set the crop in `ferramentas/fotos.mjs` and run `npm run fotos`.

**Products:** labels use the name in `barbearia.json`. Run `npm install` in `ferramentas/render`, then `npm run render`.

## Publishing

The site is static. On Cloudflare Pages, use `npm run build` and the `dist` folder. For Workers, run `npx wrangler deploy`.

## Design decisions

- **Three oranges:** `#FF5A1F` for shapes and dark backgrounds. On cream it darkens in headlines and text to keep AA contrast.
- **Black and white with two exceptions:** the shop photo has a warm tone, and the team gains color on hover.
- **Play button:** there is no video. It opens the tour, and the photos advance on their own.

## Images and licenses

The photos are in the public domain (CC0). The license covers the photo, not the image rights of the people in it: they appear under fictional names, so replace them with the real team.

| File in `fontes/` | Author | Source | License |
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

The shop sign was blurred. Products, logo and map were made for this project. Icons: [Lucide](https://lucide.dev) (ISC). Fonts: Archivo and Manrope (SIL Open Font License 1.1).

## License

[MIT](LICENSE) for the code and the images made for the project. The photos remain CC0.

---

<div align="center">Made by <b>Roberto Belchior</b> · <a href="https://any.bittracos.workers.dev">Bit & Traço</a></div>
