# PUPVANH

De creative hub van Puppy: **www.pupvanh.com** en de losse sites op subdomeinen.
Gebouwd met [Astro](https://astro.build), online via Vercel. Elke push naar `main` gaat vanzelf live.

| Site | Adres | Pagina-bestand |
|---|---|---|
| Home | www.pupvanh.com | `src/pages/index.astro` |
| Notes (⏸ offline) | www.pupvanh.com/notes | `src/pages/_notes.astro` — terugzetten: zie uitleg bovenaan dat bestand |
| Foto's | www.pupvanh.com/jpg | `src/pages/jpg.astro` |
| Bookmarks | www.pupvanh.com/bookmarks | `src/pages/bookmarks.astro` |
| Pups | pups.pupvanh.com | `src/pages/pups.astro` |
| FC Ariba | fcariba.pupvanh.com | `src/pages/ariba.astro` |
| Flagsquiz | flags.pupvanh.com | `src/pages/flags.astro` (spel zelf: `public/flags/`, uitleg: `docs/flags/README.md`) |
| De Gouden Tijd | goudentijd.pupvanh.com | `src/pages/goudentijd.astro` |
| Arcade | arcade.pupvanh.com | `src/pages/arcade.astro` (spellen: `src/pages/arcade/` + `public/arcade/`) |
| Someday Aotearoa (NZ) | nz.pupvanh.com | `src/pages/nz.astro` + onderwerpen: `src/pages/nz/[onderwerp].astro` |

---

## Waar pas ik wat aan?

**Gouden regel: inhoud staat in `src/data/` en `src/config/`, nooit in de pagina's zelf.**
Elk databestand begint met een `"_uitleg"` die zegt wat erin hoort.

| Ik wil… | Open dit bestand |
|---|---|
| een **foto** toevoegen aan /jpg | zet het bestand in `src/photos/` met de juiste naam (zie hieronder). Klaar. |
| een **note** schrijven | `src/data/notes/posts.json` (nieuwste bovenaan) |
| een **bookmark** toevoegen | `src/data/bookmarks/bookmarks.json` + foto's in `public/bookmarks/` |
| teksten van de **homepage** wijzigen | `src/data/home/home.json` (menu, typemachine, feed, about, contact) |
| een project in de **feed** zetten | `src/data/home/home.json` → `feed` → `items` |
| **Ariba**: uitslag, klassement, spelers | `src/data/ariba/wedstrijden.json`, `klassementen.json`, `spelers.json` (topschutters worden berekend uit `spelers.json`) |
| **Pups**: teksten NL/EN | `src/data/pups/teksten.json` |
| **Pups**: designs, merch, foto's | `src/data/pups/designs.json`, `producten.json`, `fotos.json` |
| **De Gouden Tijd**: uren, drankenlijst | `src/data/goudentijd/goudentijd.json` |
| **Arcade**: tegel toevoegen, namen en zinnen NL/EN | `src/data/arcade/games.json` + beeld in `public/arcade/` |
| **Arcade**: hoe moeilijk een spel is, of de teksten erin | bovenaan `public/arcade/<spel>/game.js` (`INSTELLINGEN` en `TEKST`) |
| **Arcade**: knopje volledig scherm (enkel op Android) | `src/components/arcade/VolledigScherm.astro`, in een spel gezet met `<VolledigScherm />` |
| **Touchdown**: ploegen, kleuren, speelkaarten, moeilijkheid, teksten NL/EN | bovenaan `public/arcade/touchdown/game.js` (`PLOEGEN`, `AANVAL`, `TRUCS`, `INSTELLINGEN`, `TEKST`), logo's in dezelfde map |
| **Air Hockey**: levels, tegenstanders, moeilijkheid, teksten, kleuren (Engels) | `public/arcade/airhockey/levels.js` · matchduur: bovenaan `regels.js` · hoedjes en effecten: `mallets.js` · velden: `arenas/` |
| **NZ**: teksten van de homepage, woorden en vragen van de dag, postkaart | `src/data/nz/home.json` |
| **NZ**: een plek toevoegen (verschijnt vanzelf bij elk onderwerp) | `src/data/nz/plekken.json` (x en y op de kaart laten berekenen) |
| **NZ**: een foto toevoegen | WebP onder 500 KB in `public/nz/photos/` + blok in `src/data/nz/fotos.json` (plaats, fotograaf, link) |
| **NZ**: teksten en Google-titels van Walking, Middle-earth, Nature, Animals, Queenstown | `src/data/nz/onderwerpen.json` |
| **Avondrace**: de baan, teksten NL/EN, rijgevoel, auto's | `public/arcade/race/`: `baan.js`, `teksten.js`, `game.js` (bovenaan `RIJ`), `auto.js` |
| **Djappe Rally**: proeven, teksten NL/EN, spandoeken, auto | `public/arcade/rally/`: `baan.js`, `teksten.js`, `publiek.js` (bovenaan `SPANDOEKEN`), `start.js` (bovenaan `START`: camera-toertje en aftellen), `clio.js` + beelden in `clio/` |
| een **social** link wijzigen | `src/config/site.json` → `socials` (of per site onder `paginas`) |
| de **"updated"-datum** in een footer | `src/config/site.json` → `paginas` → `<pagina>` → `updated` |
| **kleuren** van home, notes, jpg, bookmarks | `src/styles/pupvanh.css` (één bestand, licht én donker) |
| **opmaak** (afstanden, lettertypes) | `src/styles/<pagina>.css` (huisstijl: `src/styles/global.css`) |
| het **menu** bovenaan notes, jpg, bookmarks | `src/config/site.json` → `menu` → `pupvanh` |
| hoe **dark mode** werkt (home, notes, jpg, bookmarks) | `src/components/home/DarkMode.astro` |
| wat een pagina **doet** (filters, pop-ups, lightbox) | `src/scripts/notes.js`, `jpg.js`, `bookmarks.js` |
| **titel en beschrijving voor Google** | bovenaan de pagina in `src/pages/`, bij `<BaseHead … />` of `<Layout … />` |

### Foto's voor /jpg

Naam: `JJJJ-MM_land_Stad_Bijschrift-met-streepjes_grootte.jpg`

```
2024-06_ch_Siviez_Chapel-in-the-drizzle_tall.jpg
│       │  │      │                     └─ tall (staand) · wide (liggend) · sq (vierkant)
│       │  │      └─ titel, streepjes worden spaties
│       │  └─ stad
│       └─ landcode (2 letters, zie src/data/jpg/landen.json)
└─ jaar-maand
```

Breedte ±1400 px is genoeg. Te zwaar? `npm run fotos:verklein` maakt elke foto boven 500 KB kleiner (zelfde naam, het origineel wordt overschreven: hou zelf een kopie). Elke foto krijgt automatisch een eigen link: `pupvanh.com/jpg#chapel-in-the-drizzle`.
De homepage (tellers, "featured today", feed) gebruikt dezelfde map.

---

## Mappen

```
src/
  config/site.json      ← centrale instellingen: adressen, socials, footerdatums, sitemap
  data/                 ← ALLE INHOUD, per site een map
    home/  notes/  bookmarks/  ariba/  pups/  goudentijd/  arcade/  nz/
    jpg/landen.json     ← landcodes → naam + vlag (voor /jpg)
  photos/               ← foto's van /jpg (en de homepage)
  pages/                ← één bestand per pagina (+ 404.astro en sitemap.xml.ts)
  components/
    shared/             ← BaseHead (SEO-tags) en PupvanhFooter, op elke pagina
    home/  ariba/  pups/← stukken van die pagina
  layouts/              ← Layout (home, notes) en AribaLayout
  lib/                  ← hulpcode per site: jpg.ts (leest src/photos), pups.ts
  scripts/              ← wat notes, jpg en bookmarks in de browser doen (filters, pop-ups)
  styles/               ← opmaak per pagina
public/                 ← bestanden die 1-op-1 online gaan (logo's, merch, vlaggen, og-beelden)
  og/                   ← deelafbeeldingen (1200×630) voor WhatsApp, Instagram, …
scripts/afbeeldingen.mjs← afbeeldingen checken en kleiner maken
middleware.ts           ← subdomeinen + doorverwijzingen (zie hieronder)
docs/                   ← werkdocumenten (handleiding, roadbooks, SEO-teksten)
  flags/                ← uitleg van de vlaggenquiz
package-lock.json       ← vaste versies van de pakketten (npm); niet met de hand aanpassen
```

### Vaste regel

Elke map is per site onderverdeeld, met overal dezelfde korte naam:
`home` · `notes` · `jpg` · `bookmarks` · `pups` · `ariba` · `flags` · `goudentijd` · `arcade` · `nz`.
Een site heeft alleen de mappen die hij nodig heeft, maar wat bestaat, staat altijd op dezelfde plek.

**PUPVANH** (home, notes, jpg, bookmarks) is één site. **Losse sites** (pups, ariba, flags, goudentijd, arcade, nz)
staan op zichzelf: ze gebruiken alleen `components/shared/` en `config/site.json`, nooit iets van PUPVANH of van elkaar.

### Per site: waar staat alles

| Site | Pagina | Inhoud | Stukken | Opmaak | Hulpcode | Beelden |
|---|---|---|---|---|---|---|
| home | `pages/index.astro` | `data/home/` (+ notes, bookmarks, foto's van jpg) | `components/home/` | `styles/global.css` | `lib/jpg.ts` | `public/og/`, `public/favicons/` |
| notes | `pages/notes.astro` | `data/notes/` | — | `styles/notes.css` | — | `public/favicons/` |
| jpg | `pages/jpg.astro` | `data/jpg/` + foto's in `src/photos/` | — | `styles/jpg.css` | `lib/jpg.ts` | `public/og/`, `public/favicons/` |
| bookmarks | `pages/bookmarks.astro` | `data/bookmarks/` | — | `styles/bookmarks.css` | — | `public/bookmarks/` |
| pups | `pages/pups.astro` | `data/pups/` | `components/pups/` | `styles/pups.css` | `lib/pups.ts` | `public/pups/` |
| ariba | `pages/ariba.astro` | `data/ariba/` | `components/ariba/` | `styles/ariba.css` | — | `public/ariba/` |
| flags | `pages/flags.astro` | in het spel: `public/flags/data/` | — | in het spel | in het spel | `public/flags/` (uitleg: `docs/flags/`) |
| goudentijd | `pages/goudentijd.astro` | `data/goudentijd/` | — | `styles/goudentijd.css` | — | `public/goudentijd/` |
| nz | `pages/nz.astro` + `pages/nz/[onderwerp].astro` | `data/nz/` | `components/nz/` (kaart, fotovermelding) | `styles/nz.css` (klok, foto's van de dag, postkaart: `scripts/nz.js`) | `lib/nz.ts` | `public/nz/` |
| arcade | `pages/arcade.astro` + `pages/arcade/<spel>.astro` | `data/arcade/` (in een spel: `public/arcade/<spel>/game.js`) | — | `styles/arcade.css` (in een spel: `game.css`) | `lib/arcade.ts` | `public/arcade/` |

Alle paden vanaf `src/`, behalve die met `public/` of `docs/`. Layouts: `layouts/Layout.astro` (home, notes), `layouts/AribaLayout.astro` en `layouts/NzLayout.astro`.

---

## Subdomeinen en SEO

- `fcariba.pupvanh.com` toont intern `/ariba` (zelfde voor `flags`, `pups`, `goudentijd`, `arcade`). Dat regelt `middleware.ts`.
- Wie `www.pupvanh.com/ariba` opent, wordt doorgestuurd naar `fcariba.pupvanh.com`. Zo bestaat elke site maar op één adres.
- Elke pagina krijgt via `src/components/shared/BaseHead.astro` dezelfde set tags: title, description, canonical, Open Graph (deelpreview), Twitter, structured data en Vercel Analytics.
- `sitemap.xml` wordt automatisch gemaakt uit `src/config/site.json`.

**Nieuw subdomein toevoegen:** (1) blok in `src/config/site.json` → `paginas` met `url`, `pad` en `subdomein`, (2) regel in `SUBDOMAIN_MAP` in `middleware.ts`, (3) domein toevoegen in Vercel → Settings → Domains.

---

## Afbeeldingen

Hou bestanden in `public/` onder 500 KB.

```bash
npm run fotos:check                          # welke bestanden zijn te zwaar?
npm run fotos:webp -- public/pups/merch 900  # zet een map om naar WebP (max. 900 px breed)
```

---

## Lokaal werken

```bash
npm install       # eenmalig
npm run dev       # → http://localhost:4321  (subdomeinen: localhost:4321/ariba, /flags, …)
npm run build     # test of alles bouwt zonder fouten, vóór je pusht
```

Een fout in een JSON-bestand (vergeten komma, aanhalingsteken) geeft een rode foutmelding bij `npm run dev`. Die zegt welk bestand en welke regel.
