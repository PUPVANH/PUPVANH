# Vlaggenreis (flags.pupvanh.com)

Vlaggenquiz in een opengeslagen paspoort op het bureau van een wereldreiziger.
Na elk antwoord: stempel, kaart zoomt in op het continent, zes infokaartjes, en de
ontdekkingsreiziger vertelt een weetje.

Het vorige retro-pc/klaslokaal-thema staat in git onder de tag `flags-retro-backup`.

## Structuur

```
src/pages/flags.astro          HTML-skelet van de pagina (route /flags, flags.pupvanh.com)
public/vlaggenreis/            alles van het spel, gewone bestanden zonder buildstap
  css/vlaggenreis.css          opmaak (referentieschaal 1920×1080, smalle schermen, reduced motion)
  js/main.js                   spelverloop: SETUP → ASKING → REVEAL → FINISHED
  js/countries.js              de 197 landen + vlagpaden (/flag-images/{Continent}/SVG/{Naam}.svg)
  js/layout.config.js          paspoort, paginarechthoeken, explorer, ballon   ← aanpasbaar
  js/props.config.js           voorwerpen op het bureau                         ← aanpasbaar
  js/map.config.js             continentbeelden, focusvakken, stippen          ← aanpasbaar
  js/map.js                    wereldkaart (inzoomen, oplichten, label, vergrootglas)
  js/stamps.js                 stampSVG() + stempelbeweging
  js/explorer.js               ontdekkingsreiziger + tekstballon
  js/cards.js                  infokaartjes + iconen
  js/fx.js                     parallax, stofdeeltjes, confetti, vlaggolf
  js/sound.js                  geluid via Web Audio (standaard uit)
  js/debug.js                  kaart-debug (?debug=map)
  i18n/nl.json, en.json        alle zichtbare zinnen
  data/landen-info.json        gegenereerd uit het Excel (niet met de hand bewerken)
  data/weetjes.json            weetjes per land { "be": { "nl": "…", "en": "…" } }
  assets/                      achtergrond, paspoort, explorer, props, world.svg, og.jpg, favicon
docs/vlaggenreis/                werkdocumenten van de quiz (niet gebruikt door de site)
  landen-info.xlsx             bron voor de landeninfo (tabblad "Landen")
  scripts/xlsx-to-json.mjs     Excel → data/landen-info.json
  scripts/build-assets.mjs     originele PNG's → webformaat in assets/
```

Let op: de twee scripts in `scripts/` staan momenteel niet in de repo.

Lokaal testen: `npm run dev` en open http://localhost:4321/flags.

## Excel opnieuw omzetten naar JSON

Werk `docs/vlaggenreis/landen-info.xlsx` bij en draai vanuit de root van de repo:

```bash
node docs/vlaggenreis/scripts/xlsx-to-json.mjs
```

Geen extra pakketten nodig. Kolommen worden op hun kopnaam gelezen (Code, Hoofdstad,
Langste rivier, Hoogste berg / punt, Hoogte (m), Munteenheid, Talen, Inwoners (± afgerond),
Bekendste gerecht). Een leeg veld = dat kaartje wordt verborgen. `geen` bij de rivier toont
"geen noemenswaardige rivier".

## Weetjes

Zet `data/weetjes.json` in `public/vlaggenreis/data/`. Zolang een land er geen weetje heeft,
maakt de explorer een zin uit de data (hoofdstad + munt). Langer dan ±160 tekens wordt in
de ballon ingekort; het volledige weetje staat onder "Meer over dit land".

## Assets vervangen

Zet de originele PNG's in een map en draai:

```bash
node docs/vlaggenreis/scripts/build-assets.mjs "/pad/naar/map met originelen"
```

De koppeling bronbestand → doelnaam staat bovenaan het script. Transparante randen worden
weggeknipt, alles wordt WebP (achtergrond JPG + WebP), en `og.jpg` wordt opnieuw gemaakt.

Optionele afbeeldingen (explorer `happy`/`think`, `note-blank` voor de ballon) zet je aan in
`js/layout.config.js` onder `ASSETS`. Staan ze op `null`, dan valt alles terug op `idle` en een
CSS-perkamentballon (zo zijn er geen kapotte afbeeldingen of 404's).

## Layout bijstellen

- `js/layout.config.js` — paspoortpositie en -breedte (px op 1920×1080), de twee
  paginarechthoeken in % van de paspoortafbeelding (gemeten in `passport-open.webp`),
  positie/hoogte van de explorer en de ballon (`tailX` = waar het staartje zit).
- `js/props.config.js` — één regel per voorwerp: `{ file, x, y, w, rotate, depth, hover, z }`
  in % van het bureau. `hover`: `'sway'` (wiegen) of `'glow'`; `swing: true` laat het
  traag heen en weer zwaaien (kompas).
- `js/map.config.js` — `VIEWS` (viewBox per continent), `FOCUS` (vak voor landen met verre
  eilanden, bv. Alaska/Hawaï), `MANUAL_POINTS` (stip voor landen zonder pad), drempels voor
  het vergrootglas.

## Debugpagina

Open `/flags?debug=map`:
(a) landen zonder pad op de kaart, (b) gebieden op de kaart die geen quizland zijn,
(c) de zes continentbeelden naast elkaar met de vakken van alle landen,
(d) knop "Test alle 197 landen" die elk land op de echte kaart toont en meldt wat niet zichtbaar is.

## Bekende beperkingen

- In de EN-modus zijn labels en landnamen Engels, maar de waarden op de kaartjes (hoofdstad,
  rivier, gerecht…) blijven Nederlands: de data in het Excel is Nederlands.
- Kiribati wordt getoond met de Gilberteilanden (Tarawa); de Line-eilanden liggen aan de andere
  kant van de datumgrens en vallen buiten het Oceaniëbeeld.
- Canada valt buiten het Noord-Amerikabeeld en laat dat beeld automatisch vergroten.
- De vlaggolf (SVG-filter) staat uit in Safari en op zwakke toestellen.
