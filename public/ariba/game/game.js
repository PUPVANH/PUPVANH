// Ariba Street — straatvoetbal, 5 tegen 5. Gewone JavaScript, geen bouwstap.
// Instellingen, spelers, shirts, tegenstanders en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  helft: 60,           // hoe lang één helft duurt (seconden)
  loop: 64,            // loopsnelheid van Ariba
  metBal: 0.94,        // met de bal aan de voet loop je iets trager (1 = even snel)
  schot: 225,          // snelheid van een zacht schot
  schotExtra: 115,     // zoveel komt erbij als je lang indrukt
  laden: 0.65,         // zoveel seconden tot een schot vol geladen is
  effect: 150,         // hoe hard je een schot nog kan laten draaien
  muur: 0.72,          // hoe hard de bal terugkomt van de boarding (1 = even hard)
  trucRust: 1.6,       // seconden wachten tussen twee trucs
  tackle: { bereik: 9.5, rust: 2, liggen: .35 },   // hoe dicht een sliding bij de bal moet komen, seconden wachten tussen twee slidings, en hoe lang de tackler zelf blijft liggen
  rustNaPass: 0.28,    // zoveel seconden kan niemand de bal afpakken nadat je hem aanneemt
  rug: 0.45,           // hoe goed je de bal afschermt met je rug naar de verdediger (0 = niet af te pakken, 1 = geen voordeel)
  sprint: 1.14,        // hoe hard ploegmaats sprinten als ze zich vrijlopen
  keeper: { reactie: .2, snel: 66 }
};
// De spelers van FC Ariba. nr = rugnummer, en ook de naam van zijn kop in koppen/ (bv. koppen/9.webp).
// haar: 'kaal' 'kort' 'lang' 'krul' 'knot' 'pet' 'muts' of 'ari' · baard, bril en huid mag je weglaten
const SPELERS = [
  { nr: 19, naam: 'The PDG',           haar: 'kaal', kleur: '#a8694f', baard: '#a8694f' },
  { nr: 1,  naam: 'The Chosen One',    haar: 'kort', kleur: '#44474a' },
  { nr: 2,  naam: 'The Iron Captain',  haar: 'kort', kleur: '#6f5140', baard: '#6f5140' },
  { nr: 3,  naam: 'The Anchor',        haar: 'kaal', kleur: '#5a4030', baard: '#5a4030' },
  { nr: 4,  naam: 'The Nomad',         haar: 'kort', kleur: '#59443c' },
  { nr: 6,  naam: 'The Bruges Bomber', haar: 'krul', kleur: '#5a3a2a', baard: '#6d5a52' },
  { nr: 7,  naam: 'The Untouchable',   haar: 'kort', kleur: '#8a6a52' },
  { nr: 9,  naam: 'El Toro',           haar: 'kort', kleur: '#c4622a', bril: '#b9995c' },
  { nr: 10, naam: 'The Architect',     haar: 'kort', kleur: '#6a543c' },
  { nr: 11, naam: 'The Marksman',      haar: 'kort', kleur: '#7d5d3b', bril: '#6b2f2a' },
  { nr: 16, naam: 'The Enigma',        haar: 'kort', kleur: '#7a5a48' },
  { nr: 17, naam: 'AM17',              haar: 'kort', kleur: '#4a3a30', baard: '#3a2a22', huid: '#e0b596' },
  { nr: 20, naam: 'The Wizard',        haar: 'kort', kleur: '#8d7a48', bril: '#b9995c' },
  { nr: 69, naam: 'Ari',               haar: 'ari',  kleur: '#225257', huid: '#225257', slot: true }   // slot = pas te kiezen als je het toernooi won
];
const EERSTE_VIJF = [19, 2, 20, 11, 9];   // keeper, achter, links, rechts, spits
// De shirts. strepen = dunne strepen, rand = kraag en mouwboord, nr = kleur van het rugnummer
const SHIRTS = [
  { nl: 'Thuis', en: 'Home',  shirt: '#f7f3e6', strepen: '#0e6b6f', rand: '#0e6b6f', nr: '#0e6b6f', broek: '#0e6b6f', kous: '#f4f0e8', schoen: '#0e6b6f' },
  { nl: 'Uit',   en: 'Away',  shirt: '#14595d', strepen: null,      rand: '#c8a35f', nr: '#d6ad5f', broek: '#14595d', kous: '#14595d', schoen: '#f4f0e8' },
  { nl: 'Derde', en: 'Third', shirt: '#f2d552', strepen: null,      rand: '#23201f', nr: '#23201f', broek: '#23201f', kous: '#f2d552', schoen: '#23201f' }
];
// De tegenstanders. logo = bestand in logos/. patroon op het shirt: 'banen', 'chevron', 'band' of 'camo', met de kleuren in tinten.
// hoed = wat sommige spelers dragen · niet = pleintje waar dit shirt te weinig opvalt
const PLOEGEN = [
  { naam: 'FC De Schellekes',   kort: 'Schellekes',  logo: 'schellekes',   shirt: '#5f1b78', patroon: 'banen',   tinten: ['#3f1054'], rand: '#e0a950', nr: '#e9b65c', broek: '#3f1054', kous: '#5f1b78', schoen: '#e0a950' },
  { naam: 'FC De Matrakken',    kort: 'Matrakken',   logo: 'matrakken',    shirt: '#16265a', patroon: 'chevron', tinten: ['#f4f0e8', '#3b7fc4'], rand: '#f4f0e8', nr: '#f4f0e8', broek: '#16265a', kous: '#f4f0e8', schoen: '#22222c', hoed: 'pet', hoedKleur: '#1c2f6b' },
  { naam: 'FC Kroket',          kort: 'Kroket',      logo: 'kroket',       shirt: '#ee7a1a', patroon: 'banen',   tinten: ['#cb5c0d'], rand: '#ffffff', nr: '#ffffff', broek: '#f7f3ec', kous: '#ee7a1a', schoen: '#5a2c12' },
  { naam: 'FC De Streepkes',    kort: 'Streepkes',   logo: 'streepkes',    shirt: '#4c5a33', patroon: 'camo',    tinten: ['#2c3a24', '#b79a66', '#5a3b26'], rand: '#d8bd86', nr: '#ecd5a0', broek: '#3a4628', kous: '#3a4628', schoen: '#1f1a16', hoed: 'pet', hoedKleur: '#4c5a33' },
  { naam: 'FC Klavertje Vier',  kort: 'Klavertje 4', logo: 'klavertje',    shirt: '#13803f', patroon: 'banen',   tinten: ['#0c6530'], rand: '#ffffff', nr: '#ffffff', broek: '#f7f3ec', kous: '#13803f', schoen: '#ffffff' },
  { naam: 'FC De Spuiters',     kort: 'Spuiters',    logo: 'spuiters',     shirt: '#c5202a', patroon: 'band',    tinten: ['#f3ee2b', '#8f959a', '#f3ee2b'], rand: '#f3ee2b', nr: '#ffffff', broek: '#1f1f24', kous: '#c5202a', schoen: '#1f1f24', hoed: 'helm', hoedKleur: '#ffc928' },
  { naam: 'FC De Kampioentjes', kort: 'Kampioentjes', logo: 'kampioentjes', shirt: '#ffd21f', patroon: 'banen',  tinten: ['#f2bd0c'], rand: '#0f7a45', nr: '#0f7a45', broek: '#0f7a45', kous: '#ffd21f', schoen: '#0f7a45', niet: 'dak' }
];
// Hoe goed de tegenstander is: kwartfinale, halve finale, finale.
// snel = loopsnelheid, druk = vanaf welke afstand hij je opjaagt, afpak = seconden om de bal af te pakken (lager = beter),
// mik = hoe ver hij naast mikt, denk = seconden tussen twee beslissingen, reactie en keeper = hoe goed de keeper is, durf = hoe vaak hij een sliding of truc doet, volg = hoeveel seconden hij achterloopt op zijn man (hoger = makkelijker vrijlopen)
const NIVEAUS = [
  { snel: 56, druk: 100, afpak: .35, mik: 13, denk: .35, reactie: .22, keeper: 68, durf: .25, volg: .5 },
  { snel: 62, druk: 130, afpak: .26, mik: 10, denk: .26, reactie: .17, keeper: 78, durf: .42, volg: .34 },
  { snel: 65, druk: 155, afpak: .2,  mik: 8,  denk: .2,  reactie: .13, keeper: 88, durf: .58, volg: .24 }
];
const PLEIN_PER_RONDE = ['middag', 'avond', 'nacht'];
// De sponsors: ze hangen op de gevels en lopen rond op de lichtreclame. logo = bestand in sponsors/, tekst = wat er na het logo komt.
// pand: 'cafe' tekent de gevel van Café Ariba (baksteen met groen houtwerk).
// Op pc zie je alle gevels. Op een staand scherm passen er drie: overdag en 's nachts de eerste drie, bij avond en op het dak de laatste drie.
const GEVELS = [{ logo: 'dfr', tekst: 'Verzekeringen' }, { logo: 'cafe-ariba', pand: 'cafe' }, { logo: 'anja' }, { logo: 'lecluyse' }, { logo: 'auditas' }, { logo: 'fvd' }];
const LICHTRECLAME = 16;                               // hoe snel de lichtreclame loopt
// De pleintjes. grond = stoep, veld, veld2 en veld3 = verf op de speelvloer (ivoor, goud en alpine teal), vak = doelgebied, huizen = gevels, donker = hoe donker de randen zijn (0 tot 1)
const PLEINEN = {
  middag: { lucht: '#bfe3e6', grond: '#cfc3a8', voeg: '#bdb092', veld: '#ebe1c8', veld2: '#dcc48d', veld3: '#0e6b6f', vak: '#0e6b6f', lijn: '#0e6b6f', huizen: ['#f3e3c3', '#c9674c', '#e9b765', '#8fb4a6', '#f0d3b8'], raam: '#4b6a78', donker: 0 },
  avond:  { lucht: '#f2a27a', grond: '#8d7391', voeg: '#7d6483', veld: '#1a7a7e', veld2: '#0e6b6f', veld3: '#c8a35f', vak: '#c8a35f', lijn: '#f4f0e8', huizen: ['#a95a5c', '#6d4a78', '#c47a5b', '#56497d', '#8c5470'], raam: '#ffd98a', donker: .3 },
  dak:    { lucht: '#cfd8dd', grond: '#a9b2b5', voeg: '#98a2a6', veld: '#d3b374', veld2: '#c8a35f', veld3: '#f4f0e8', vak: '#0e6b6f', lijn: '#f4f0e8', huizen: ['#8796a0', '#6c7c88', '#a3aeb4', '#5d6c78', '#94a3a8'], raam: '#e8f3f5', donker: .1 },
  nacht:  { lucht: '#0d1a2e', grond: '#26324a', voeg: '#1f2a40', veld: '#0f5559', veld2: '#0a4649', veld3: '#c8a35f', vak: '#d9cfb6', lijn: '#c8a35f', huizen: ['#2b2f52', '#3a2d57', '#23405a', '#40304f', '#293a5e'], raam: '#ffd36b', donker: .55 }
};
const TEKST = {
  nl: {
    naam: 'Ariba Street', start: 'Verover de straat', beker: 'Start het toernooi', ga: 'Speel voort in het toernooi', oefen: 'Losse match', twee: '2 spelers', verder: 'Naar het schema', revanche: 'Nieuw toernooi', menu: 'Menu', nogeens: 'Nog eens', speel: 'Speel voort', opnieuw: 'Nieuw toernooi',
    uitleg: [['Lopen', 'pijltjes of ZQSD'], ['Pass', 'tik spatie'], ['Schot', 'hou spatie in'], ['Truc', 'X']], uitlegVinger: [['Lopen', 'sleep links'], ['Pass', 'tik de grote knop'], ['Schot', 'hou ze in'], ['Truc', 'kleine knop']], uitlegTwee: [['Speler 1', 'ZQSD, spatie, E'], ['Speler 2', 'pijltjes, Enter, Backspace']],
    groot: 'Volledig scherm', klein: 'Volledig scherm sluiten', appTip: 'Tip: zet dit op je beginscherm (Deel, Zet op beginscherm) om zonder adresbalk te spelen.',
    zonder: 'Zonder bal: spatie = tackle, X = andere speler.', zonderVinger: 'Zonder bal: grote knop = tackle, kleine knop = andere speler.', rookUitleg: 'Passes en panna\'s vullen de rookmeter. Vol? Dan is je volgende schot een Rookbom.', rondes: ['Kwartfinale', 'Halve finale', 'Finale'], shirt: 'Kies je shirt', vijf: 'Jouw vijf (tik om te wisselen)', kiesVijf: 'Kies je vijf', plaatsen: ['Keeper', 'Achter', 'Links', 'Rechts', 'Spits'], wie: 'Kies wie hier speelt: ', klaar: 'Klaar', opSlot: 'Win het toernooi om Ari op te stellen.', speelTegen: 'Speel tegen ', uitgeschakeld: 'Uitgeschakeld',
    goal: 'GOAL!', paal: 'Paal!', lat: 'Lat!', red: 'Redding!', panna: 'Panna!', bom: 'Rookbom!', vol: 'Rookbom klaar!', rust: 'Rust', goud: 'Volgende goal wint!', kort: 'Beslissend',
    gewonnen: 'Gewonnen!', verloren: 'Verloren', kampioen: 'De straat is van Ariba!', wint: ' wint', ariErbij: 'Je kan Ari nu zelf opstellen.', volgende: 'Volgende: ', pauze: 'Pauze', knopPas: 'Pass', knopTackle: 'Tackle', knopTruc: 'Truc', knopWissel: 'Wissel', meter: 'Rook', aan: 'Geluid aan', uit: 'Geluid uit', schoten: 'Schoten', tegen: 'Tegen',
    tips: ['Tip: hou omhoog of omlaag in terwijl je schiet, dan mik je in de hoek.', 'Tip: speel de bal via de boarding rond je man.', 'Tip: een sliding kost tijd en na een sliding moet je even wachten. Blijf liever voor je man.', 'Tip: draai je rug naar je man, dan scherm je de bal af.', 'Tip: pas en kijk: wie de bal geeft, sprint meteen door voor een een-twee.', 'Tip: doe je truc pas als hij vlakbij is.', 'Tip: je keeper speelt mee. Speel op hem terug of loop zelf met hem op, maar dan staat je goal leeg.']
  },
  en: {
    naam: 'Ariba Street', start: 'Take over the street', beker: 'Start the tournament', ga: 'Continue the tournament', oefen: 'Single match', twee: '2 players', verder: 'See the bracket', revanche: 'New tournament', menu: 'Menu', nogeens: 'Again', speel: 'Resume', opnieuw: 'New tournament',
    uitleg: [['Run', 'arrows or WASD'], ['Pass', 'tap space'], ['Shoot', 'hold space'], ['Trick', 'X']], uitlegVinger: [['Run', 'drag on the left'], ['Pass', 'tap the big button'], ['Shoot', 'hold it'], ['Trick', 'small button']], uitlegTwee: [['Player 1', 'WASD, space, E'], ['Player 2', 'arrows, Enter, Backspace']],
    groot: 'Full screen', klein: 'Exit full screen', appTip: 'Tip: add this to your Home Screen (Share, Add to Home Screen) to play without the address bar.',
    zonder: 'Without the ball: space = tackle, X = switch player.', zonderVinger: 'Without the ball: big button = tackle, small button = switch player.', rookUitleg: 'Passes and pannas fill the smoke meter. Full? Then your next shot is a Smoke bomb.', rondes: ['Quarter-final', 'Semi-final', 'Final'], shirt: 'Pick your shirt', vijf: 'Your five (tap to swap)', kiesVijf: 'Pick your five', plaatsen: ['Keeper', 'Back', 'Left', 'Right', 'Striker'], wie: 'Pick a player for: ', klaar: 'Done', opSlot: 'Win the tournament to unlock Ari.', speelTegen: 'Play ', uitgeschakeld: 'Knocked out',
    goal: 'GOAL!', paal: 'Post!', lat: 'Bar!', red: 'Saved!', panna: 'Panna!', bom: 'Smoke bomb!', vol: 'Smoke bomb ready!', rust: 'Half-time', goud: 'Next goal wins!', kort: 'Decider',
    gewonnen: 'You win!', verloren: 'You lost', kampioen: 'Ariba owns the street!', wint: ' win', ariErbij: 'You can now pick Ari.', volgende: 'Next up: ', pauze: 'Paused', knopPas: 'Pass', knopTackle: 'Tackle', knopTruc: 'Trick', knopWissel: 'Switch', meter: 'Smoke', aan: 'Sound on', uit: 'Sound off', schoten: 'Shots', tegen: 'Against',
    tips: ['Tip: hold up or down while you shoot to aim for the corner.', 'Tip: play the ball off the boards to get around your man.', 'Tip: a slide costs time and you must wait before the next one. Stay goal side instead.', 'Tip: turn your back to your man to shield the ball.', 'Tip: pass and look up: the passer sprints on for a one-two.', 'Tip: save your trick until he is right on you.', 'Tip: your keeper can play too. Pass back to him or run up with him, but then your goal is empty.']
  }
};

/* ============================================================
   2. TOESTAND
   Het veld ligt in de code altijd hetzelfde: u = lengte (0 tot L), v = breedte (0 tot B), z = hoogte.
   Ploeg 0 (Ariba) valt aan naar u = L. Op een staand scherm draait enkel de tekening.
   fase: menu | opkomst | dood (aftrap) | spel | goal | rust | einde
   ============================================================ */
const I = INSTELLINGEN, N = 5, L = 350, B = 200, M = B / 2, G = 24, LAT = 18, VAK = 50, VAKB = 46;   // G = halve doelbreedte
const $ = id => document.getElementById(id), doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches, opTouch = matchMedia('(pointer:coarse)').matches;
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), afst = (a, b) => Math.hypot(a.u - b.u, a.v - b.v), wil = (a, b) => a + Math.random() * (b - a);
const lees = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, bewaar = (k, w) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch {} };
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en'; try { taal = localStorage.getItem('arcade-taal') || taal; } catch {}
let T = TEKST[taal], shirt = klem(lees('street-shirt', 0), 0, 2), metAri = lees('street-ari', false), vijf = lees('street-vijf', EERSTE_VIJF), toernooi = lees('street-toernooi', null), scherm = 'menu', plaats = 0;
if (!Array.isArray(vijf) || vijf.length !== 5 || vijf.some(n => !SPELERS.some(s => s.nr === n))) vijf = [...EERSTE_VIJF];
// Beelden: in de testpagina zitten ze ingebakken (BEELDEN), op de site staan ze in de map van het spel
const BEELD = {}, beeld = n => { if (!BEELD[n]) { const i = BEELD[n] = new Image(); i.src = window.BEELDEN?.[n] ?? (window.MAP || '/ariba/game/') + n + '.webp'; i.onload = () => { if (n.startsWith('sponsors')) bouwWereld(); }; } return BEELD[n]; }, klaarB = i => i.complete && i.naturalWidth > 0;
let fase = 'menu', sinds = 0, tijd = 0, pauze = false, soort = 'demo', geluid = true, kampioen = false;
let spelers = [], bal, stand = [0, 0], klok = 0, helft = 1, goud = false, dood = null, schoten = [0, 0], meter = [0, 0], makers = [], schud = 0, juich = 0, deeltjes = [], tribune = [], vuur = [0, 0], goalVan = 0, tip = 0, tegen = PLOEGEN[0], plein = PLEINEN.middag;
let kits = [SHIRTS[0], PLOEGEN[0]], niveau = [NIVEAUS[1], NIVEAUS[0]];
const ctrl = [0, 1].map(() => ({ mens: false, sp: null, u: 0, v: 0, knop: false, hou: 0, wissel: 0, gebruikt: false }));

// Opstelling: [plaats in de lengte, plaats in de breedte] van 0 tot 1: keeper, achter, links, rechts, spits
const OPSTELLING = [[.02, .5], [.24, .5], [.46, .17], [.46, .83], [.74, .5]];
const richting = t => t ? -1 : 1, eigenU = (t, x) => t ? L - x : x, ploegVan = t => spelers.filter(p => p.t === t), keeperVan = t => spelers[t * N];
const HUIDEN = ['#eac9ad', '#a56a45', '#f1d3b8', '#6d4530', '#d9a985'], HAREN = ['#33211c', '#1d1718', '#c99a4c', '#6b3f28', '#1d1718'], KOPPEN = ['muts', 'krul', 'pet', 'kort', 'lang', 'knot', 'kaal'];
function straatspeler(n, ploeg) { const i = PLOEGEN.indexOf(ploeg) * 3 + n; return { naam: '', nr: [1, 4, 7, 8, 10][n], haar: ploeg.hoed && n % 2 === 0 ? ploeg.hoed : KOPPEN[(i * 2 + 1) % 7], kleur: HAREN[(i + 1) % 5], huid: HUIDEN[i % 5], baard: i % 4 === 2 ? HAREN[(i + 1) % 5] : null, stof: ploeg.hoedKleur || ploeg.rand }; }

function nieuweSpelers() {
  spelers = []; for (const t of [0, 1]) OPSTELLING.forEach((o, n) => { const wie = t ? straatspeler(n, tegen) : SPELERS.find(s => s.nr === vijf[n]); spelers.push({ t, n, wie, keeper: !n, bu: o[0], bv: o[1], u: eigenU(t, o[0] * L * .6), v: o[1] * B, du: 0, dv: 0, ku: richting(t), kv: 0, cd: 0, slide: 0, lig: 0, duik: 0, truc: 0, trucCd: 0, tackleCd: 0, schild: 0, sprint: 0, eenTwee: 0, su: 0, sv: 0, druk: 0, denk: Math.random() * .3, ru: 0, rv: 0, rt: 0, ani: Math.random() * 6, trap: 0, zag: 0, hoek: t ? -1.57 : 1.57 }); });
  bal = { u: L / 2, v: M, z: 0, vu: 0, vv: 0, vz: 0, eig: null, laatst: 0, schutter: null, schot: 0, naar: null, vast: 0, bom: 0, rol: 0 };
}
function begin(s) {
  const n = s === 'beker' ? toernooi.ronde : s === 'demo' ? 0 : 1; soort = s; tegen = PLOEGEN[s === 'beker' ? toernooi.slots[n][1] : Math.random() * PLOEGEN.length | 0]; let pl = s === 'beker' ? PLEIN_PER_RONDE[n] : ['middag', 'avond', 'dak', 'nacht'][Math.random() * 4 | 0]; if (pl === tegen.niet) pl = 'middag';
  plein = PLEINEN[pl]; kits = [SHIRTS[shirt], tegen]; kampioen = false; niveau = [NIVEAUS[Math.max(1, n)], NIVEAUS[n]]; ctrl[0].mens = s !== 'demo'; ctrl[1].mens = s === 'twee';
  stand = [0, 0]; schoten = [0, 0]; meter = [0, 0]; makers = []; klok = 0; helft = 1; goud = false; deeltjes = []; pauze = false; $('tifo').classList.remove('toon');
  nieuweSpelers(); bouwWereld(); ctrl.forEach((k, t) => { k.sp = spelers[t * N + 4]; k.knop = false; k.hou = 0; k.gebruikt = true; k.tr = true; });
  tribune = []; mist = []; vuur = [0, 0]; fase = s === 'demo' ? 'menu' : 'dood'; zetAftrap(0, true); if (s !== 'demo') { zetOpkomst(); roep(s === 'beker' ? T.rondes[toernooi.ronde] : T.tegen, tegen.naam, 2400); } zetTeksten();
}
// Het toernooi: 8 ploegen, wie verliest ligt eruit. slots[r] = ploegen in ronde r (-1 = Ariba), uit[r] = uitslagen
function nieuwToernooi() { const p = PLOEGEN.map((_, i) => i); for (let i = p.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } toernooi = { ronde: 0, slots: [[-1, ...p]], uit: [] }; bewaar('street-toernooi', toernooi); }
function volgendeRonde() { const s = toernooi.slots[toernooi.ronde], uit = [[...stand]]; for (let i = 2; i < s.length; i += 2) { let a = Math.random() * 5 | 0, b = Math.random() * 5 | 0; if (a === b) Math.random() < .5 ? a++ : b++; uit.push([a, b]); } toernooi.uit.push(uit); toernooi.slots.push(uit.map(([a, b], i) => s[2 * i + (a > b ? 0 : 1)])); toernooi.ronde++; bewaar('street-toernooi', toernooi); }

// Opkomst: beide ploegen lopen achter hun keeper het veld op en gaan in een rij staan. Een tik op de knop slaat dit over.
function zetOpkomst() {
  fase = 'opkomst'; sinds = 0; vuur = [5.4, 0]; gejuich(.8); for (const p of spelers) { const r = richting(p.t); p.u = L / 2 - r * 7; p.v = B + 14 + p.n * 14; p.du = p.dv = 0; p.ku = 0; p.kv = -1; p.hoek = schermHoek(p); p.rij = staand ? [L / 2 - 26, M - r * (12 + p.n * 17)] : [L / 2 - r * (13 + p.n * 15), M + 22]; }
}
function opkomst(dt) {
  if (sinds > .3 && (ctrl[0].ruw || ctrl[0].ruwT || ctrl[1].ruw) || sinds > 6.6) { for (const k of ctrl) { k.knop = !!k.ruw; k.gebruikt = true; k.tr = true; } zetAftrap(0); fluit(1); return; }
  for (const p of spelers) { const w = sinds < 1.1 + p.n * .08 ? [0, 0] : p.v > B - 8 ? [0, -64] : naar(p, p.rij[0], p.rij[1], 66), a = Math.min(1, dt * 11); p.du += (w[0] - p.du) * a; p.dv += (w[1] - p.dv) * a; p.u += p.du * dt; p.v += p.dv * dt; const s = Math.hypot(p.du, p.dv); p.ani += s * dt * .17; if (s > 12) { p.ku = p.du / s; p.kv = p.dv / s; } else if (p.v < B - 10) { p.ku = staand ? -1 : 0; p.kv = staand ? 0 : 1; } }
}
function zetAftrap(t, meteen) {
  vuur = [0, 0]; dood = { t, t0: 0, klaar: false, nemer: spelers[t * N + 4] }; bal.eig = null; bal.schot = bal.bom = 0; bal.naar = null; sinds = 0; if (fase !== 'menu') fase = 'dood';
  for (const p of spelers) { p.zu = eigenU(p.t, p.keeper ? 8 : Math.min(L / 2 - 14, p.bu * L * .66)); p.zv = M + (p.bv - .5) * B * .8; if (p.t !== t && Math.hypot(p.zu - L / 2, p.zv - M) < 38) p.zu = L / 2 - richting(p.t) * 42; if (meteen) { p.u = p.zu; p.v = p.zv; } p.slide = p.lig = p.duik = p.truc = 0; }
}

/* ============================================================
   3. BAL EN SPELERS
   ============================================================ */
const ROL = 1.05, ZW = 260;     // rolweerstand en zwaartekracht
function schop(p, vu, vv, vz) { bal.eig = null; bal.vast = 0; bal.vu = vu; bal.vv = vv; bal.vz = vz; bal.laatst = p.t; bal.schutter = p; bal.schot = 0; bal.bom = 0; bal.naar = null; p.cd = .3; p.trap = .22; dood = null; if (fase === 'dood') fase = 'spel'; }
function pas(p, naar, fout = 0) {
  let d = Math.max(20, afst(p, naar)), t = d / 190; const u = klem(naar.u + naar.du * t * .8, 8, L - 8) + wil(-fout, fout), v = klem(naar.v + naar.dv * t * .8, 8, B - 8) + wil(-fout, fout); d = Math.hypot(u - p.u, v - p.v) || 1;
  const k = d * ROL + 76; schop(p, (u - p.u) / d * k, (v - p.v) / d * k, 0); bal.naar = naar; p.eenTwee = 1.2; tik(260, .07); if (ctrl[p.t].mens) { ctrl[p.t].sp = naar; ctrl[p.t].wissel = .5; }
}
function lob(p, u, v, naar) { u = klem(u, 10, L - 10); v = klem(v, 10, B - 10); const d = Math.hypot(u - p.u, v - p.v) || 1, t = .42 + d / 280; schop(p, (u - p.u) / t, (v - p.v) / t, ZW * t / 2); bal.naar = naar || null; tik(200, .1); if (naar && ctrl[p.t].mens) { ctrl[p.t].sp = naar; ctrl[p.t].wissel = .5; } }
function schiet(p, mikV, kracht, fout) {
  const bom = ctrl[p.t].mens && meter[p.t] >= 1; if (bom) { meter[p.t] = 0; fout *= .4; kracht = klem(kracht, .35, .85); roep(T.bom); vuur[p.t] = Math.max(vuur[p.t], 2.5); piep(90, 40, .5, 'sawtooth', .09); }
  const gu = p.t ? 0 : L, d = Math.max(12, Math.abs(gu - p.u)), v = mikV + wil(-fout, fout), s = (I.schot + I.schotExtra * kracht) * (bom ? 1.35 : 1), a = Math.hypot(d, v - p.v), t = a / s;
  const h = kracht < .3 ? 0 : 2 + kracht * 13 + (kracht > .92 ? wil(-1, 9) : wil(-2, 2)), z = Math.max(0, bal.z);
  schop(p, (gu - p.u) / a * s, (v - p.v) / a * s, h ? (h - z) / t + ZW * t / 2 : 0); bal.schot = 1.3; bal.bom = bom ? 1.5 : 0; schoten[p.t]++; piep(150, 60, .12, 'triangle', .16); schud = Math.max(schud, bom ? 1 : kracht * .4);
}
function zoekMaat(p, ru, rv) {   // beste ploegmaat in de richting (ru, rv)
  const m = Math.hypot(ru, rv) || 1; let best = null, bs = 1e9; for (const q of ploegVan(p.t)) { if (q === p) continue; const d = afst(p, q), cos = ((q.u - p.u) * ru + (q.v - p.v) * rv) / (d * m || 1), s = (1 - cos) * 170 + d * .45 + (d < 25 ? 60 : 0) + (q.keeper ? 25 : 0); if (s < bs) { bs = s; best = q; } } return best;
}
const inVak = p => Math.abs(p.u - eigenU(p.t, 0)) < VAK && Math.abs(p.v - M) < VAKB + 6;
const vrij = (q, t) => { let m = 200; for (const o of spelers) if (o.t !== t) m = Math.min(m, afst(o, q)); return m; };
function baanVrij(a, b, t) { let m = 60; const d = afst(a, b) || 1; for (const o of spelers) { if (o.t === t) continue; const k = ((o.u - a.u) * (b.u - a.u) + (o.v - a.v) * (b.v - a.v)) / d; if (k < 4 || k > d) continue; m = Math.min(m, Math.abs((o.u - a.u) * (b.v - a.v) - (o.v - a.v) * (b.u - a.u)) / d - k * .06); } return m; }
const kaats = (x, m) => x < 3 ? 6 - x : x > m - 3 ? 2 * (m - 3) - x : x;      // waar komt de bal na de boarding?
function balOp(t) { const k = bal.z > 3 ? .1 : ROL, f = (1 - Math.exp(-k * t)) / k; return { u: klem(kaats(bal.u + bal.vu * f, L), 4, L - 4), v: klem(kaats(bal.v + bal.vv * f, B), 4, B - 4) }; }
function onderschep(p, s) { const land = bal.z > 14 ? (bal.vz + Math.sqrt(bal.vz ** 2 + 2 * ZW * bal.z)) / ZW * .85 : 0; for (let t = 0; t < 2.4; t += .08) { const q = balOp(t); if (t >= land && Math.hypot(q.u - p.u, q.v - p.v) < s * t + 6) return { ...q, t }; } return { ...balOp(2.4), t: 2.4 }; }
function rook(t, x) { if (!ctrl[t].mens) return; const vol = meter[t] >= 1; meter[t] = Math.min(1, meter[t] + x); if (!vol && meter[t] >= 1) { roep(T.vol); piep(500, 1200, .25, 'triangle', .1); } }

function neem(p) {
  const handen = p.keeper && bal.laatst !== p.t && inVak(p);      // terugspeelbal of buiten zijn vak: de keeper speelt gewoon met de voet
  if (!dood) { if (bal.naar === p) rook(p.t, .13); else if (bal.laatst !== p.t) rook(p.t, .16); }
  bal.eig = p; bal.laatst = p.t; bal.z = 0; bal.vz = 0; bal.schot = bal.bom = 0; bal.naar = null; p.druk = 0; p.denk = Math.max(p.denk, .12); for (const o of spelers) o.druk = 0;
  bal.vast = handen ? 1 : 0; p.houdt = 0; p.schild = I.rustNaPass; p.eenTwee = 0; if (ctrl[p.t].mens) { ctrl[p.t].sp = p; if (ctrl[p.t].knop) ctrl[p.t].gebruikt = true; ctrl[p.t].hou = 0; }
}
function balStap(dt) {
  const e = bal.eig; bal.bom = Math.max(0, bal.bom - dt);
  if (e) {
    const k = Math.min(1, dt * 20), a = e.keeper && bal.vast ? 5 : 8.5 + Math.sin(e.ani * 2) * Math.min(1.4, Math.hypot(e.du, e.dv) * .03), ou = bal.u, ov = bal.v; bal.u += (e.u + e.ku * a - bal.u) * k; bal.v += (e.v + e.kv * a - bal.v) * k; bal.rol += Math.hypot(bal.u - ou, bal.v - ov) * .3; bal.vu = e.du; bal.vv = e.dv; bal.z = e.keeper && bal.vast ? 9 : e.truc ? Math.sin(e.truc / .26 * 3.14) * 5 : 0;
    if (e.keeper && bal.vast || dood) return;
    for (const p of spelers) {
      if (p.t === e.t || p.lig || p.cd > 0) continue; const d = Math.hypot(p.u - bal.u, p.v - bal.v);
      if (e.truc) { if (Math.min(d, afst(p, e)) < 13) { p.lig = .75; p.slide = 0; p.cd = .9; if (!p.keeper && fase === 'spel') { roep(T.panna); rook(e.t, .34); piep(400, 900, .16, 'triangle', .1); } stof(p.u, p.v, 6); } continue; }
      if (e.schild > 0) continue; const rug = (p.u - e.u) * e.ku + (p.v - e.v) * e.kv < -2;      // staat de verdediger achter je rug?
      if (p.slide && d < I.tackle.bereik * (rug ? .6 : 1)) {                                      // geraakt: de bal schiet los en is voor wie er eerst bij is
        const z = wil(-55, 55); bal.eig = null; bal.vu = p.ku * 75 - p.kv * z; bal.vv = p.kv * 75 + p.ku * z; bal.laatst = p.t; bal.schutter = p; bal.naar = null; e.cd = .3; e.lig = .28; p.slide = 0; p.lig = I.tackle.liggen; p.cd = .3; tik(180, .09); schud = Math.max(schud, .3); stof(bal.u, bal.v, 8); return;
      }
      if (d < 10.5) { p.druk += dt * (rug ? I.rug : 1); if (p.druk > (ctrl[p.t].mens && ctrl[p.t].sp === p ? .24 : niveau[p.t].afpak)) { e.cd = .55; neem(p); tik(230, .05); return; } } else p.druk = Math.max(0, p.druk - dt * 2);
    } return;
  }
  const v0 = Math.hypot(bal.vu, bal.vv); if (bal.schot > 0) bal.schot -= dt; bal.rol += v0 * dt * .3;
  const lucht = bal.z > .5 || bal.vz > 0, rem = Math.exp(-(lucht ? .1 : bal.schot > 0 ? .6 : ROL) * dt); bal.vu *= rem; bal.vv *= rem;
  const s = bal.schutter; if (bal.schot > .5 && s && ctrl[s.t].mens) bal.vv += ctrl[s.t].v * I.effect * dt;      // effect meegeven na het schot
  bal.u += bal.vu * dt; bal.v += bal.vv * dt; if (bal.bom && Math.random() < .6) deeltjes.push({ u: bal.u, v: bal.v, z: bal.z + 2, vu: wil(-8, 8), vv: wil(-8, 8), vz: wil(4, 14), t: 1.1, d: 1.1, g: 0, rook: wil(3, 6), k: '#f1ece0' });
  if (lucht) { bal.vz -= ZW * dt; bal.z += bal.vz * dt; if (bal.z <= 0) { bal.z = 0; if (bal.vz < -50) { bal.vz *= -.55; bal.vu *= .85; bal.vv *= .85; tik(140, .04); } else bal.vz = 0; } }
  if (fase === 'goal') { if (bal.u < -10 || bal.u > L + 10) { bal.u = klem(bal.u, -10, L + 10); bal.vu *= -.1; } if (Math.abs(bal.v - M) > G - 3) { bal.v = M + Math.sign(bal.v - M) * (G - 3); bal.vv *= -.2; } bal.vu *= Math.exp(-3 * dt); bal.vv *= Math.exp(-3 * dt); return; }
  if (dood) return;
  for (const p of spelers) {                           // wie raakt de bal?
    if (p.cd > 0 || p.lig) continue; const d = Math.hypot(p.u - bal.u, p.v - bal.v);
    if (p.keeper && inVak(p) && bal.naar !== p) {
      if (Math.abs(p.u - eigenU(p.t, 0)) > VAK || d > (p.duik ? 14 : 10) || bal.z > 24) continue; const mate = bal.schutter?.t === p.t;
      if (v0 > 140 && !mate) {                         // schot op doel: klemmen of wegboksen
        if (bal.bom && Math.random() < .55) { p.lig = .8; p.cd = 1; continue; } roep(T.red); rook(p.t, .16); juich = .8;
        if (Math.random() < .5 - (v0 - 230) / 400) neem(p); else { bal.vu = richting(p.t) * wil(40, 110); bal.vv = (bal.v < M ? -1 : 1) * wil(70, 150); bal.vz = wil(20, 60); bal.schot = bal.bom = 0; bal.laatst = p.t; bal.schutter = p; p.cd = .35; tik(200, .06); } return;
      }
      if (mate && v0 > 90) continue; neem(p); return;
    }
    if (d > 9.5 || bal.z > 15) continue; if (v0 > 175 && bal.schutter?.t === p.t) continue;                  // schot van een ploegmaat laten gaan
    if (bal.bom) { p.lig = .6; continue; }
    if (v0 > 200) { bal.vu = -bal.vu * .25 + wil(-40, 40); bal.vv = bal.vv * .3 + wil(-60, 60); bal.vz = wil(10, 50); bal.schot = 0; bal.laatst = p.t; bal.schutter = p; p.cd = .3; tik(150, .06); return; }   // schot geblokt
    neem(p); return;
  }
}
function lijnen() {                                    // paal, goal en boarding
  if (fase !== 'spel' && fase !== 'menu' || dood) return; if (bal.eig) { bal.u = klem(bal.u, 3, L - 3); bal.v = klem(bal.v, 3, B - 3); return; }
  const kant = bal.u < L / 2 ? -1 : 1, rand = kant < 0 ? bal.u : L - bal.u, dv = Math.abs(bal.v - M), snel = Math.hypot(bal.vu, bal.vv);
  if (rand < 3 && Math.sign(bal.vu) === kant) {
    if (Math.abs(dv - G) < 2.6 && bal.z < LAT) { bal.vu *= -.6; bal.vv = Math.sign(bal.v - M) * (dv < G ? -1 : 1) * Math.abs(bal.vv * .5 + 30); bal.schot = 0; roep(T.paal); piep(900, 500, .25, 'triangle', .14); schud = .6; juich = .5; }
    else if (dv < G && Math.abs(bal.z - LAT - 1) < 2.4) { bal.vu *= -.5; bal.vz = -20; bal.schot = 0; roep(T.lat); piep(800, 450, .25, 'triangle', .14); schud = .6; juich = .5; }
    else if (dv < G && bal.z < LAT) { if (rand < 0) goal(kant > 0 ? 0 : 1); return; }
    else { bal.u = kant < 0 ? 3 : L - 3; bal.vu *= -I.muur; bal.schot = bal.bom = 0; muur(snel); }
  }
  if (bal.v < 3 || bal.v > B - 3) { bal.v = klem(bal.v, 3, B - 3); bal.vv *= -I.muur; if (snel > 200) bal.schot = 0; muur(snel); }
}
function muur(s) { if (s < 40) return; piep(110 + s * .2, 60, .09, 'square', Math.min(.07, s / 4000)); stof(bal.u, bal.v, s > 150 ? 6 : 3); }
function goal(t) {
  stand[t]++; goalVan = t; if (fase === 'menu') { stand = [0, 0]; juich = 2; return zetAftrap(1 - t); }
  const p = bal.schutter?.t === t ? bal.schutter : null; if (p?.wie.naam) makers.push(p.wie.naam); fase = 'goal'; sinds = 0; juich = 3; schud = 1; vuur[t] = 4.5; roep(T.goal, p?.wie.naam); if (p && !t) toonTifo(p.wie); fluit(2); gejuich(ctrl[t].mens ? 1 : .5); bal.bom = 0;
  const k = kits[t]; for (let i = 0; i < (rustig ? 0 : 80); i++) deeltjes.push({ u: bal.u + wil(-60, 60), v: M + wil(-80, 80), z: wil(40, 120), vu: wil(-15, 15), vv: wil(-15, 15), vz: wil(-10, 30), t: wil(1.5, 3.2), g: 40, k: [k.shirt, k.rand, '#c8a35f'][i % 3], draai: wil(0, 6) });
}
function stof(u, v, n) { for (let i = 0; i < n; i++) deeltjes.push({ u, v, z: 1, vu: wil(-40, 40), vv: wil(-40, 40), vz: wil(10, 40), t: .45, d: .45, g: 120, rook: wil(.8, 2), k: '#fff3dc' }); }

/* ============================================================
   4. DENKEN: ploegmaats, tegenstanders en keepers
   Elke functie geeft terug waar de speler naartoe wil en hoe snel.
   ============================================================ */
const naar = (p, u, v, s) => { const d = Math.hypot(u - p.u, v - p.v); if (d < 2) return [0, 0]; const k = Math.min(1, d / 10) * s / d; return [(u - p.u) * k, (v - p.v) * k]; };
function plek(p, aanval) {
  const bx = eigenU(p.t, bal.u); let x = aanval ? p.bu * L * .55 + bx * .45 + 14 : p.bu * L * .5 + bx * .36 - 4, v = M + (p.bv - .5) * B * (aanval ? .92 : .66) + (bal.v - M) * (aanval ? .12 : .34);
  return [eigenU(p.t, klem(x, 22, L - 30)), klem(v, 12, B - 12)];
}
function denkZonderBal(p, s, dt) {
  const e = bal.eig, balT = e ? e.t : bal.naar ? bal.naar.t : null, aanval = balT === p.t, maten = ploegVan(p.t).filter(q => !q.keeper);
  if (!e && bal.naar === p) { const q = onderschep(p, s); return naar(p, q.u, q.v, s); }
  if (!e && !aanval || !e && !bal.naar) {              // losse bal: de dichtste gaat
    const mens = ctrl[p.t].mens ? ctrl[p.t].sp : null, r = maten.filter(q => !q.lig && q !== mens).sort((a, b) => onderschep(a, s).t - onderschep(b, s).t); if (r[0] === p) { const q = onderschep(p, s); if (!mens || q.t < 1.6) return naar(p, q.u, q.v, s); }
  }
  let [u, v] = plek(p, aanval);
  if (aanval) {                                        // vrijlopen: af en toe een nieuw, open plekje zoeken
    const r = richting(p.t); if (p.eenTwee > 0 && (e || bal.naar)) { const wie = e || bal.naar; return naar(p, klem(p.u + r * 45, 20, L - 20), klem(p.v + (p.v >= wie.v ? 14 : -14), 12, B - 12), s * I.sprint); }      // een-twee: wie past, sprint meteen door
    p.rt -= dt; const gedekt = vrij(p, p.t) < 22; if (p.rt <= 0 || gedekt && p.sprint <= 0 && p.rt < .9) {      // gedekt? Dan vroeger een nieuwe loopactie, met een sprint
      p.rt = wil(1, 1.7); p.sprint = gedekt ? .75 : .35; let bs = -1e9; for (let i = 0; i < 12; i++) { const a = wil(-40, 52) * r, b = wil(-44, 44), q = { u: klem(u + a, 14, L - 16), v: klem(v + b, 11, B - 11) }; let maat = 60; for (const o of maten) if (o !== p) maat = Math.min(maat, afst(o, q));
        const w = Math.min(48, vrij(q, p.t)) + (e ? Math.min(24, baanVrij(e, q, p.t)) * 1.2 : 0) + a * r * .18 + Math.min(34, maat) * .5 + Math.min(30, afst(p, q)) * .35; if (w > bs) { bs = w; p.ru = q.u - u; p.rv = q.v - v; } } }
    return naar(p, u + p.ru, v + p.rv, s * (p.sprint > 0 ? I.sprint : .95));
  }
  if (e) {
    const doel = { u: eigenU(p.t, 0), v: M }, mens = ctrl[p.t].mens ? ctrl[p.t].sp : null, rij = maten.filter(q => q !== mens && !q.lig).sort((a, b) => afst(a, e) + (eigenU(a.t, a.u) > eigenU(a.t, e.u) ? 30 : 0) - afst(b, e) - (eigenU(b.t, b.u) > eigenU(b.t, e.u) ? 30 : 0));
    if (rij[0] === p && !e.keeper) {
      const d = afst(p, e), dg = Math.max(1, afst(e, doel));
      if (mens) { const w = 11; return naar(p, e.u + (doel.u - e.u) / dg * w, e.v + (doel.v - e.v) / dg * w, s); }       // jouw ploegmaat dekt de weg naar doel af, jij jaagt zelf
      if (d < niveau[p.t].druk || eigenU(p.t, e.u) < 110) {
        if (d < 24 && d > 11 && !p.lig && !p.tackleCd && !e.schild && Math.random() < niveau[p.t].durf * dt * 1.1) { p.slide = .3; p.tackleCd = I.tackle.rust; p.ku = (bal.u - p.u) / d; p.kv = (bal.v - p.v) / d; return [0, 0]; }
        const w = d > 30 ? 10 : 0; return naar(p, bal.u + e.du * .22 + (doel.u - e.u) / dg * w, bal.v + e.dv * .22 + (doel.v - e.v) / dg * w, s);
      }
    }
    // de anderen dekken hun man, aan de kant van het doel
    const man = spelers.filter(o => o.t !== p.t && !o.keeper && o !== e).sort((a, b) => Math.hypot(a.u - u, a.v - v) - Math.hypot(b.u - u, b.v - v))[0];
    if (man && p.n < 4 && p.n) { const dg = Math.max(1, afst(man, doel)); u = u * .45 + (man.su + (doel.u - man.u) / dg * 16) * .55; v = v * .45 + (man.sv + (doel.v - man.v) / dg * 16) * .55; }
  }
  return naar(p, u, v, s * .92);
}
function denkMetBal(p, s, dt) {
  const r = richting(p.t), gu = p.t ? 0 : L, d = Math.hypot(gu - p.u, M - p.v), n = niveau[p.t]; let dichtst = 200, wie = null;
  for (const o of spelers) if (o.t !== p.t && !o.lig) { const q = afst(o, p) + ((o.u - p.u) * r < -4 ? 12 : 0); if (q < dichtst) { dichtst = q; wie = o; } }
  p.denk -= dt;
  if (p.denk <= 0) {
    p.denk = n.denk * wil(.7, 1.3);
    if (d < 115 && Math.abs(p.v - M) < 80 && Math.random() < (d < 60 ? .8 : .16)) { const k = keeperVan(1 - p.t), hoek = (k.v > M ? -1 : 1) * G * .72; schiet(p, M + hoek, wil(.2, .75), n.mik * (.5 + d / 160)); return [0, 0]; }
    if (dichtst < 17 && !p.trucCd && Math.random() < n.durf * .5) { truc(p); return [0, 0]; }
    let best = null, bs = 0; for (const q of ploegVan(p.t)) { if (q === p || q.keeper) continue; const a = afst(p, q); if (a < 24 || a > 200) continue; const w = Math.min(35, vrij(q, p.t)) * .8 + baanVrij(p, q, p.t) * 1.3 + (q.u - p.u) * r * .28 - a * .06 - 34; if (w > bs) { bs = w; best = q; } }
    if (best && (dichtst < 24 ? Math.random() < .8 : bs > 22 && Math.random() < .3)) { pas(p, best, n.mik * .5); return [0, 0]; }
    const kp = keeperVan(p.t); if (!best && dichtst < 18 && afst(p, kp) < 150 && vrij(kp, p.t) > 45 && baanVrij(p, kp, p.t) > 12 && Math.random() < .5) { pas(p, kp); return [0, 0]; }      // geen oplossing: terug op de keeper
    p.uit = wie && dichtst < 40 ? ((p.v - wie.v) || wil(-1, 1)) > 0 ? 1 : -1 : 0; if (p.v < 22) p.uit = 1; if (p.v > B - 22) p.uit = -1;
  }
  const zv = eigenU(p.t, p.u) > L * .6 ? M : p.v; let a = r, b = (zv - p.v) / 90 + (p.uit || 0) * (dichtst < 40 ? .85 : 0); const m = Math.hypot(a, b); return [a / m * s, b / m * s];
}
function denkKeeper(p, dt) {
  const r = richting(p.t), gu = eigenU(p.t, 0), mens = ctrl[p.t].mens, n = niveau[p.t], moe = goud ? Math.max(.25, 1 - (klok - I.helft * 2) / 45) : 1, sn = (mens ? I.keeper.snel : n.keeper) * moe, re = (mens ? I.keeper.reactie : n.reactie) * (bal.bom ? 1.7 : 1);
  if (bal.eig === p) { p.houdt += dt; if (p.houdt > (mens ? 4 : bal.vast ? 1 : .35) && !dood) uittrap(p); return naar(p, gu + r * 30, p.v, 40); }
  if (bal.schot > 0 && bal.schutter?.t !== p.t && bal.vu * r < 0) {
    p.zag += dt; if (p.zag > re) { const t = (p.u - bal.u) / bal.vu, v = klem(bal.v + bal.vv * Math.max(0, t), M - G - 6, M + G + 6), dv = v - p.v; if (!p.duik && Math.abs(dv) > 7 && t < .36 && t > 0) { p.duik = .55; p.duikV = Math.sign(dv); } return [0, klem(dv * 12, -sn, sn)]; } return [0, 0];
  } else p.zag = 0;
  const bd = Math.abs(bal.u - gu), inVak = bd < VAK - 4 && Math.abs(bal.v - M) < VAKB;
  if (!bal.eig && inVak && bal.z < 25) { const q = onderschep(p, sn); if (!spelers.some(o => o.t === p.t && o !== p && Math.hypot(o.u - q.u, o.v - q.v) < 12)) return naar(p, q.u, q.v, sn); }
  if (bal.eig && bal.eig.t !== p.t && bd < 42 && Math.abs(bal.v - M) < 40 && !spelers.some(o => o.t === p.t && o !== p && afst(o, bal.eig) < 20 && Math.abs(o.u - gu) < bd)) return naar(p, bal.u, bal.v, sn);
  const uit = 7 + Math.min(16, bd * .06), k = klem(uit / Math.max(uit, bd) * 1 + .12, 0, 1); return naar(p, gu + r * uit, klem(M + (bal.v - M) * k, M - G + 3, M + G - 3), sn);
}
function uittrap(p) {
  const r = ploegVan(p.t).filter(q => !q.keeper).map(q => [q, vrij(q, p.t) * .8 + baanVrij(p, q, p.t) - afst(p, q) * .1]).sort((a, b) => b[1] - a[1])[0][0];
  if (afst(p, r) > 120 || baanVrij(p, r, p.t) < 9) lob(p, r.u, r.v, r); else pas(p, r);
}

/* ============================================================
   5. JIJ: lopen, passen, schieten, tackelen en trucs
   ============================================================ */
function kiesSpeler(t, dt) {
  const k = ctrl[t]; k.wissel -= dt; if (bal.eig?.t === t) { k.sp = bal.eig; return; } if (dood?.t === t) { k.sp = dood.nemer; return; } if (bal.naar?.t === t || k.sp?.slide) return;
  const b = bal.eig ? { u: bal.u + (eigenU(t, 0) - bal.u) * .06, v: bal.v } : balOp(.35), rij = ploegVan(t).filter(p => !p.keeper && !p.lig).sort((a, c) => afst(a, b) - afst(c, b));
  if (!k.sp || k.sp.keeper || k.sp.lig) k.sp = rij[0] || k.sp; else if (k.wissel <= 0 && rij[0] !== k.sp && afst(rij[0], b) < afst(k.sp, b) - 22) { k.sp = rij[0]; k.wissel = .45; }
}
const inBereik = p => Math.hypot((p.t ? 0 : L) - p.u, M - p.v) < 165;
function losKnop(t, kracht) {                         // de knop gaat omhoog: kort = pass, lang = schot
  const k = ctrl[t], p = k.sp; if (!p || p.lig || bal.eig !== p) return; const ru = k.u || k.v ? k.u : p.ku, rv = k.u || k.v ? k.v : p.kv, q = zoekMaat(p, ru, rv);
  if (kracht < .22) { if (q) pas(p, q); } else if (p.keeper && bal.vast || dood || !inBereik(p)) { if (q) lob(p, q.u + q.du * .6 + (p.keeper ? 0 : richting(t) * 10), q.v + q.dv * .6, q); }
  else { const druk = vrij(p, t) < 15 ? 4 : 0, d = Math.abs((t ? 0 : L) - p.u); schiet(p, M + (k.v ? k.v : klem((p.v + p.kv * d - M) / G, -.5, .5)) * G * .82, klem((kracht - .22) / .78, 0, 1), 2 + druk + d * .035 + kracht * 3); }
}
function wisselSpeler(t) { const k = ctrl[t], rij = ploegVan(t).filter(q => q !== k.sp && !q.keeper && !q.lig).sort((a, b) => afst(a, bal) - afst(b, bal)); if (rij[0] && bal.naar?.t !== t) { k.sp = rij[0]; k.wissel = 1; } }
function drukKnop(t) {                                // de knop gaat omlaag zonder bal
  const k = ctrl[t], p = k.sp; if (!p || p.lig || p.slide || dood) return; const d = Math.hypot(bal.u - p.u, bal.v - p.v);
  if (!bal.eig && d < 20 && bal.z < 26 && inBereik(p) && p.cd <= 0) { schiet(p, M + k.v * G * .8, .45, 6); k.gebruikt = true; return; }          // in één keer op doel, of met het hoofd
  if (bal.eig && bal.eig.t !== t && d < 44 && !(bal.eig.keeper && bal.vast)) { k.gebruikt = true; if (p.tackleCd) return; p.slide = .3; p.tackleCd = I.tackle.rust; if (!k.u && !k.v || d < 32) { const a = bal.u + bal.vu * .12 - p.u, b = bal.v + bal.vv * .12 - p.v, m = Math.hypot(a, b) || 1; p.ku = a / m; p.kv = b / m; } k.gebruikt = true; piep(300, 120, .15, 'sawtooth', .03); return; }
  if (bal.naar?.t !== t) { wisselSpeler(t); k.gebruikt = true; }
}
function truc(p) { if (p.trucCd || p.lig || p.keeper && bal.vast || dood || bal.eig !== p) return; p.truc = .26; p.trucCd = I.trucRust; piep(260, 520, .14, 'triangle', .08); }
function bedien(t, dt) {
  const k = ctrl[t]; if (!k.mens) return; kiesSpeler(t, dt); const nu = k.ruw;
  if (k.ruwT && !k.tr) { if (bal.eig === k.sp) { if (k.u || k.v) { const m = Math.hypot(k.u, k.v); k.sp.ku = k.u / m; k.sp.kv = k.v / m; } truc(k.sp); } else if (!dood) wisselSpeler(t); } k.tr = k.ruwT;
  if (nu && !k.knop) { k.knop = true; k.hou = 0; k.gebruikt = false; if (bal.eig !== k.sp) drukKnop(t); }
  if (nu && k.knop && !k.gebruikt && bal.eig === k.sp) k.hou = Math.min(1, k.hou + dt / I.laden);
  if (!nu && k.knop) { k.knop = false; if (!k.gebruikt && !(dood && !dood.klaar)) losKnop(t, k.hou); k.hou = 0; }
}

/* ============================================================
   6. ÉÉN STAPJE VAN HET SPEL (120 per seconde)
   ============================================================ */
function beweeg(p, wu, wv, dt) {
  for (const k of ['trucCd', 'tackleCd', 'schild', 'sprint', 'eenTwee']) p[k] = Math.max(0, p[k] - dt);
  const volg = Math.min(1, dt / niveau[1 - p.t].volg); p.su += (p.u - p.su) * volg; p.sv += (p.v - p.sv) * volg;      // waar zijn verdediger dénkt dat hij staat
  if (p.lig) { p.lig = Math.max(0, p.lig - dt); p.du *= .94; p.dv *= .94; }
  else if (p.slide) { p.slide -= dt; p.du = p.ku * 145; p.dv = p.kv * 145; if (Math.random() < .25) stof(p.u, p.v, 1); if (p.slide <= 0) { p.slide = 0; if (bal.eig !== p) p.lig = .38; } }
  else if (p.duik) { p.duik -= dt; p.du = 0; p.dv = p.duik > .2 ? p.duikV * 118 : 0; if (p.duik <= 0) p.duik = 0; }
  else if (p.truc) { p.truc = Math.max(0, p.truc - dt); p.du = p.ku * 135; p.dv = p.kv * 135; }
  else { const a = Math.min(1, dt * 11); p.du += (wu - p.du) * a; p.dv += (wv - p.dv) * a; const s = Math.hypot(p.du, p.dv); if (s > 12) { const d = Math.min(1, dt * 14); p.ku += (p.du / s - p.ku) * d; p.kv += (p.dv / s - p.kv) * d; const m = Math.hypot(p.ku, p.kv) || 1; p.ku /= m; p.kv /= m; } }
  p.u = klem(p.u + p.du * dt, 4, L - 4); p.v = klem(p.v + p.dv * dt, 4, B - 4); p.cd = Math.max(0, p.cd - dt); p.trap = Math.max(0, p.trap - dt); p.ani += Math.hypot(p.du, p.dv) * dt * .17;
}
function stap(dt) {
  tijd += dt; sinds += dt; schud = Math.max(0, schud - dt * 2.5); juich = Math.max(0, juich - dt);
  for (const d of deeltjes) { d.t -= dt; d.vz -= d.g * dt; if (d.z > 0) { d.u += d.vu * dt; d.v += d.vv * dt; } d.z = Math.max(0, d.z + d.vz * dt); } deeltjes = deeltjes.filter(d => d.t > 0);
  if (fase === 'einde') { for (const p of spelers) beweeg(p, 0, 0, dt); return; }
  if (fase === 'opkomst') return opkomst(dt);
  if (fase === 'rust') { for (const p of spelers) beweeg(p, 0, 0, dt); if (sinds > 1.8) { zetAftrap(1, true); fluit(1); } return; }
  if (fase === 'goal') {
    const held = bal.schutter?.t === goalVan ? bal.schutter : spelers[goalVan * N + 4];
    for (const p of spelers) { const [a, b] = p.t !== goalVan || p.keeper ? [0, 0] : p === held ? naar(p, eigenU(1 - goalVan, 45), held.v < M ? 26 : B - 26, 60) : naar(p, held.u - richting(p.t) * 16, held.v + (p.bv - .5) * 46, 64); beweeg(p, a, b, dt); }
    balStap(dt); if (sinds > 3.3) { if (goud) return einde(); zetAftrap(1 - goalVan); } return;
  }
  bedien(0, dt); bedien(1, dt);
  if (dood) {                                          // iedereen naar zijn plaats, daarna mag de spits aftrappen
    const n = dood.nemer; dood.t0 += dt; if (dood.t0 > .35) { if (!dood.klaar) { bal.u = L / 2; bal.v = M; bal.z = bal.vu = bal.vv = bal.vz = 0; } }
    if (!dood.klaar) { if (dood.t0 > .9 && (Math.hypot(n.u - L / 2, n.v - M) < 11 || dood.t0 > 2.6)) { n.u = L / 2 - richting(n.t) * 7; n.v = M; n.ku = richting(n.t); n.kv = 0; n.denk = .5; neem(n); bal.vast = 0; dood.t1 = 0; dood.klaar = true; } }
    else if ((dood.t1 += dt) > (ctrl[n.t].mens ? 5 : .7)) { const q = ploegVan(n.t).filter(x => x !== n && !x.keeper).sort((a, b) => baanVrij(n, b, n.t) - baanVrij(n, a, n.t))[0]; pas(n, q); }
  }
  for (const p of spelers) {
    const mens = ctrl[p.t].mens, k = ctrl[p.t], s0 = mens ? I.loop : niveau[p.t].snel, s = bal.eig === p ? s0 * I.metBal : s0; let w;
    if (dood) w = p === dood.nemer ? dood.klaar ? [0, 0] : naar(p, L / 2 - richting(p.t) * 7, M, 130) : naar(p, p.zu, p.zv, 110);
    else if (p.keeper && !bal.eig && bal.naar === p) { const q = onderschep(p, s); w = naar(p, q.u, q.v, s); }      // terugspeelbal: de keeper komt de bal halen
    else if (p.keeper && !(mens && bal.eig === p && !bal.vast)) {
      w = denkKeeper(p, dt); if (mens && bal.eig === p) { w = [0, 0]; if (k.u || k.v) { p.ku += (k.u - p.ku) * dt * 9; p.kv += (k.v - p.kv) * dt * 9; p.loopt = (p.loopt || 0) + dt; if (p.loopt > .3) { bal.vast = 0; p.loopt = 0; } } else p.loopt = 0; }      // even een richting inhouden = bal op de grond en opkomen
    }
    else if (mens && k.sp === p) {
      const vaart = k.hou > .22 ? .75 : 1;
      if (bal.naar === p && !bal.eig) { const q = onderschep(p, s); w = naar(p, q.u, q.v, s); if (q.t < .15 && (k.u || k.v)) w = [k.u * s, k.v * s]; }      // de pass komt eraan: hij loopt er zelf naartoe
      else if (!k.u && !k.v && bal.eig?.t !== p.t) w = denkZonderBal(p, s, dt); else w = [k.u * s * vaart, k.v * s * vaart];
    }
    else if (bal.eig === p) w = denkMetBal(p, s, dt);
    else { w = denkZonderBal(p, s, dt); if (!mens && !bal.eig && bal.z > 1 && bal.z < 24 && p.cd <= 0 && Math.hypot(bal.u - p.u, bal.v - p.v) < 14 && Math.hypot((p.t ? 0 : L) - p.u, M - p.v) < 75 && tijd > (p.kans || 0)) { p.kans = tijd + .6; if (Math.random() < .5) schiet(p, M + wil(-1, 1) * G * .8, .4, niveau[p.t].mik); } }
    beweeg(p, w[0], w[1], dt);
    if (bal.vast && bal.eig && bal.eig.t !== p.t && !p.keeper) { const d = afst(p, bal) || 1; if (d < 34) { p.u = klem(p.u + (p.u - bal.u) / d * 80 * dt, 4, L - 4); p.v = klem(p.v + (p.v - bal.v) / d * 80 * dt, 4, B - 4); } }
  }
  for (let i = 0; i < 2 * N; i++) for (let j = i + 1; j < 2 * N; j++) { const a = spelers[i], b = spelers[j], d = afst(a, b); if (d < 10 && d > .01 && !a.lig && !b.lig && !a.slide && !b.slide && !a.truc && !b.truc) { const k = (10 - d) / d * .2, x = (a.u - b.u) * k, y = (a.v - b.v) * k; a.u += x; a.v += y; b.u -= x; b.v -= y; } }
  if (!dood || dood.klaar || dood.t0 < .35) balStap(dt); lijnen();
  if (fase === 'spel') {
    klok += dt; const vol = I.helft * helft;
    if (klok >= vol && bal.schot <= 0 && !goud) { if (helft === 1) { klok = vol; helft = 2; fase = 'rust'; sinds = 0; roep(T.rust); fluit(2); } else if (stand[0] !== stand[1]) einde(); else { goud = true; roep(T.goud); fluit(1); } }
  }
}
function einde() {
  fase = 'einde'; sinds = 0; fluit(3); const w = stand[0] > stand[1]; tip = Math.random() * T.tips.length | 0;
  if (soort === 'beker') { if (w && toernooi.ronde === 2) { kampioen = true; metAri = true; bewaar('street-ari', true); } if (w && !kampioen) volgendeRonde(); else { toernooi = null; bewaar('street-toernooi', null); } } if (w || soort === 'twee') { juich = 4; gejuich(1); } zetTeksten();
}

/* ============================================================
   7. GELUID
   ============================================================ */
let audio, ruisBuf;
function au() { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio; }
function piep(van, tot, duur, vorm = 'triangle', hard = .1, na = 0) {
  if (!geluid || fase === 'menu') return; try { const a = au(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + na; o.type = vorm; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(tot, t + duur); g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + duur); } catch {}
}
const tik = (f, d) => piep(f, f * .5, d, 'triangle', .16), fluit = n => { for (let i = 0; i < n; i++) piep(2300, 2100, i === n - 1 ? .35 : .14, 'square', .022, i * .2); };
function gejuich(k) {
  if (!geluid) return; try { const a = au(), t = a.currentTime; if (!ruisBuf) { ruisBuf = a.createBuffer(1, a.sampleRate * 3, a.sampleRate); const d = ruisBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const b = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); b.buffer = ruisBuf; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .6; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.22 * k, t + .25); g.gain.exponentialRampToValueAtTime(.001, t + 2.8); b.connect(f).connect(g).connect(a.destination); b.start(); } catch {}
}

/* ============================================================
   8. TEKENEN
   Alles is gewone vectorkunst: 1 eenheid = 1 stap op het veld.
   X en Y zetten een plek op het veld om naar het scherm. Staand scherm: Ariba speelt naar boven.
   ============================================================ */
const PLAT = .8, LIJN = '#3b2212', TAU = Math.PI * 2;  // PLAT = hoe schuin we op het veld kijken, LIJN = de donkere omlijning
let staand = false, S = 3, D = 1, W = 0, H = 0, cam = { x: 0, y: 0, z: 1 }, wereld = null, hek = null;
const X = (u, v) => staand ? v : u, Y = (u, v) => (staand ? L - u : v) * PLAT, breed = () => staand ? B : L, diep = () => (staand ? L : B) * PLAT;
const ruis = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const ov = (x, a, b, rx, ry, k, r = 0) => { x.fillStyle = k; x.beginPath(); x.ellipse(a, b, Math.max(0, rx), Math.max(0, ry), r, 0, TAU); x.fill(); };
const streep = (x, p, d, k) => { x.strokeStyle = k; x.lineWidth = d; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
const vlak = (x, p, k) => { x.fillStyle = k; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); };
const MX = 75, MT = 104, MO = 52;                      // zoveel straat tekenen we rond het veld: opzij, boven, onder

function blad(w, h, s, f) { const d = document.createElement('canvas'); d.width = Math.ceil(w * s); d.height = Math.ceil(h * s); const x = d.getContext('2d'); x.scale(s, s); x.lineCap = x.lineJoin = 'round'; f(x); return d; }
function bouwWereld() {
  if (!W) return; const s = Math.min(5, S * D), bw = breed(), dh = diep(), P = plein; maakLed(s);
  wereld = blad(bw + 2 * MX, dh + MT + MO, s, x => {
    x.translate(MX, MT); x.fillStyle = P.grond; x.fillRect(-MX, -MT, bw + 2 * MX, dh + MT + MO); x.strokeStyle = P.voeg; x.lineWidth = .6; x.beginPath();
    for (let y = -40, r = 0; y < dh + MO; y += 9, r++) { x.moveTo(-MX, y); x.lineTo(bw + MX, y); for (let a = -MX + r % 2 * 8; a < bw + MX; a += 16) { x.moveTo(a, y); x.lineTo(a, y + 9); } } x.stroke();
    gevels(x, P, bw); bomen(x, P, bw, dh);
    // speelvloer met geverfde vlakken
    x.save(); x.beginPath(); x.rect(0, 0, bw, dh); x.fillStyle = P.veld; x.fill(); x.clip();
    const vorm = (p, k) => vlak(x, p.flatMap(([u, v]) => [X(u, v), Y(u, v)]), k);
    for (const [a, b] of [[0, 1], [L, -1]]) { vorm([[a, 0], [a + b * 120, 0], [a + b * 40, M], [a + b * 120, B], [a, B]], P.veld2); vorm([[a + b * 135, 0], [a + b * 150, 0], [a + b * 70, M], [a + b * 150, B], [a + b * 135, B], [a + b * 55, M]], P.veld3); }
    const cirkel = (u, v, r, vul, lijn, a0 = 0, a1 = TAU) => { x.beginPath(); for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; x.lineTo(X(u + Math.cos(a) * r, v + Math.sin(a) * r), Y(u + Math.cos(a) * r, v + Math.sin(a) * r)); } if (vul) { x.fillStyle = vul; x.fill(); } if (lijn) { x.strokeStyle = lijn; x.lineWidth = 1.7; x.stroke(); } };
    for (const [u, a] of [[0, -Math.PI / 2], [L, Math.PI / 2]]) cirkel(u, M, VAK, P.vak, P.lijn, a, a + Math.PI);
    cirkel(L / 2, M, 31, P.veld2, P.lijn); streep(x, [X(L / 2, 0), Y(L / 2, 0), X(L / 2, B), Y(L / 2, B)], 1.7, P.lijn); x.strokeStyle = P.lijn; x.lineWidth = 3.4; x.strokeRect(0, 0, bw, dh);
    const logo = $('logo'); if (logo.complete && logo.naturalWidth) { x.save(); x.translate(X(L / 2, M), Y(L / 2, M)); x.scale(1, PLAT); const r = 26; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.clip(); const v = logo.naturalWidth / logo.naturalHeight, h = 2 * r * LOGO; x.drawImage(logo, -h * v / 2, -h / 2, h * v, h); x.restore(); }
    for (let i = 0; i < 260; i++) { x.globalAlpha = .1; const a = ruis(i) * bw, b = ruis(i + 400) * dh, r = 1 + ruis(i + 800) * 7; streep(x, [a, b, a + r, b + ruis(i + 90) * 3 - 1.5], .5 + ruis(i + 60), i % 2 ? '#fff' : '#2a1a10'); } x.globalAlpha = 1;
    const g = x.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, 'rgba(30,15,20,.34)'); g.addColorStop(1, 'rgba(30,15,20,0)'); x.fillStyle = g; x.fillRect(0, 0, bw, 26);
    if (P.donker > .2) for (const [a, b] of [[.2, .3], [.8, .3], [.2, .8], [.8, .8]]) { const l = x.createRadialGradient(a * bw, b * dh, 0, a * bw, b * dh, 95); l.addColorStop(0, `rgba(255,236,180,${P.donker * .42})`); l.addColorStop(1, 'rgba(255,236,180,0)'); x.fillStyle = l; x.fillRect(0, 0, bw, dh); }
    x.restore();
    // boarding opzij en onderaan
    for (const [a, b] of [[-6, 0], [bw, 1]]) { x.fillStyle = '#0a4c50'; x.fillRect(a, -10, 6, dh + 14); x.fillStyle = '#c8a35f'; x.fillRect(b ? a : a + 4.6, -10, 1.4, dh + 14); }
    x.fillStyle = '#c8a35f'; x.fillRect(-6, dh, bw + 12, 2); x.fillStyle = '#0e6b6f'; x.fillRect(-6, dh + 2, bw + 12, 9); x.fillStyle = 'rgba(20,10,20,.25)'; x.fillRect(-6, dh + 11, bw + 12, 4);
    if (staand) for (const y of [dh]) { x.fillStyle = P.grond; x.fillRect(bw / 2 - G - 1, y - 1, 2 * G + 2, 15); }
  });
  // hek achteraan: apart, want het publiek staat erachter
  hek = blad(bw + 12, 56, s, x => {
    x.translate(6, 44); const gat = staand ? [bw / 2 - G, bw / 2 + G] : [1e4, 1e4]; x.strokeStyle = 'rgba(245,240,225,.34)'; x.lineWidth = .45; x.beginPath(); for (let a = -40; a < bw + 40; a += 5) { x.moveTo(a, -10); x.lineTo(a + 30, -40); x.moveTo(a + 30, -10); x.lineTo(a, -40); } x.save(); x.beginPath(); x.rect(-5, -40, bw + 10, 30); x.clip(); x.beginPath(); for (let a = -40; a < bw + 40; a += 5) { x.moveTo(a, -10); x.lineTo(a + 30, -40); x.moveTo(a + 30, -10); x.lineTo(a, -40); } x.stroke(); x.restore();
    for (let a = -4; a <= bw + 5; a += (bw + 8) / Math.round(bw / 44)) streep(x, [a, 0, a, -41], 1.8, '#26474a'); streep(x, [-5, -41, bw + 5, -41], 1.8, '#26474a');
    x.fillStyle = '#122522'; x.fillRect(-6, -12, bw + 12, 12);
    x.fillStyle = '#c8a35f'; x.fillRect(-6, -13.4, bw + 12, 1.6); if (staand) { x.clearRect(gat[0], -12, 2 * G, 12); }
  });
}
// Lichtreclame: alle sponsors op een rij, met gouden ruitjes ertussen zoals op de Ariba-site. Overdag ivoor met teal, 's avonds donker met lichtgevend ivoor.
let led = null, ledLang = 1;
function maakLed(s) {
  const nacht = plein.donker > .2, vul = nacht ? '#0b1f1d' : '#fbf8ee', inkt = nacht ? '#fff3cf' : '#0e6b6f', rij = GEVELS.map(g => { const l = beeld('sponsors/' + g.logo); if (!klaarB(l)) return null; const v = l.naturalWidth / l.naturalHeight, h = Math.min(10.4, 42 / v), w = h * v; return { g, l, h, w, lang: w + (g.tekst ? 38 : 0) + 20 }; }).filter(Boolean);
  if (!rij.length) { led = null; return; } ledLang = rij.reduce((a, b) => a + b.lang, 0);
  led = blad(ledLang, 12, s, x => {
    x.fillStyle = vul; x.fillRect(0, 0, ledLang + 1, 12); let a = 0;
    for (const { g, l, h, w, lang } of rij) {
      const k = document.createElement('canvas'); k.width = l.naturalWidth; k.height = l.naturalHeight; const y = k.getContext('2d'); y.drawImage(l, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = inkt; y.fillRect(0, 0, k.width, k.height);   // logo in één kleur
      vlak(x, [a + 5, 3.8, a + 7.2, 6, a + 5, 8.2, a + 2.8, 6], '#c8a35f'); if (nacht) { x.shadowColor = 'rgba(255,225,150,.8)'; x.shadowBlur = 1.6 * s; } x.drawImage(k, a + 15, 6 - h / 2, w, h); if (g.tekst) { x.fillStyle = inkt; x.font = '8.4px "Bebas Neue",Impact,sans-serif'; x.textAlign = 'left'; x.fillText(g.tekst.toUpperCase(), a + 17 + w, 9); } x.shadowBlur = 0; a += lang;
    }
    const gl = x.createLinearGradient(0, 0, 0, 12); gl.addColorStop(0, 'rgba(255,255,255,.18)'); gl.addColorStop(.3, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(10,30,30,.14)'); x.fillStyle = gl; x.fillRect(0, 0, ledLang + 1, 12);
  });
}
function tekenLed(bw, dh) {                            // loopt met de klok mee rond het veld
  if (!led) return; const t = rustig ? 0 : tijd * LICHTRECLAME, gat = staand ? G + 2 : 0;
  const balk = (x, y, hoek, lang, hoog, start, r) => { const k = hoog / 12, w = ledLang * k; c.save(); c.translate(x, y); c.rotate(hoek); c.beginPath(); if (gat && !hoek) { c.rect(0, 0, lang / 2 - gat, hoog); c.rect(lang / 2 + gat, 0, lang / 2 - gat, hoog); } else c.rect(0, 0, lang, hoog); c.clip(); for (let a = (((start + r * t * k) % w) + w) % w - w; a < lang; a += w) c.drawImage(led, a, 0, w + .15, hoog); c.restore(); };
  balk(-6, -11.8, 0, bw + 12, 11.8, 0, 1); balk(-6, dh + 2, 0, bw + 12, 10, 90, -1); balk(bw + 6, -10, Math.PI / 2, dh + 12, 4.6, 40, 1); balk(-6, dh + 2, -Math.PI / 2, dh + 12, 4.6, 130, 1);
  if (plein.donker > .2) { const l = c.createLinearGradient(0, 0, 0, 16); l.addColorStop(0, 'rgba(255,232,170,.26)'); l.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = l; c.fillRect(0, 0, bw, 16); }      // het licht valt op het veld
}
function cafe(x, a, w, y, P) {                         // Café Ariba: baksteen, groen houtwerk en een uithangbord
  const h = 58, nacht = P.donker > .2, gr = nacht ? '#0f4a37' : '#17694c', gd = nacht ? '#0a3628' : '#0f4f39', st = nacht ? '#6d4048' : '#a5604a', glas = nacht ? '#ffd98a' : '#8fa7a5'; x.fillStyle = st; x.fillRect(a, y - h, w, h);
  x.strokeStyle = nacht ? 'rgba(0,0,0,.2)' : 'rgba(255,225,200,.28)'; x.lineWidth = .3; x.beginPath(); for (let q = y - h, i = 0; q < y - 28; q += 2, i++) { x.moveTo(a, q); x.lineTo(a + w, q); for (let b = a + i % 2 * 2.5; b < a + w; b += 5) { x.moveTo(b, q); x.lineTo(b, q + 2); } } x.stroke(); x.fillStyle = gd; x.fillRect(a - 1, y - h - 2.4, w + 2, 3);
  for (const b of [a + 5, a + 20]) { x.fillStyle = '#e9e2d0'; x.fillRect(b - 1, y - 38.6, 11, 1.6); x.fillStyle = gr; x.fillRect(b - .5, y - 53, 10, 14.4); x.fillStyle = glas; x.fillRect(b + .8, y - 51.8, 3.3, 12); x.fillRect(b + 5, y - 51.8, 3.3, 12); x.fillStyle = gr; x.fillRect(b, y - 48, 9, .9); }
  x.fillStyle = '#9d9b93'; x.fillRect(a, y - 27, w, 27); x.fillStyle = gr; x.fillRect(a + 1.5, y - 25, w - 3, 25); x.fillStyle = gd; x.fillRect(a + 3, y - 23, w - 6, 13);                    // grijze steen, daarop de groene winkelpui
  const l = beeld('sponsors/cafe-ariba'); if (klaarB(l)) { const k = document.createElement('canvas'); k.width = l.naturalWidth; k.height = l.naturalHeight; const q = k.getContext('2d'); q.drawImage(l, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f4f0e8'; q.fillRect(0, 0, k.width, k.height); const lh = 10.4, lw = lh * k.width / k.height; x.drawImage(k, a + w / 2 - lw / 2, y - 21.8, lw, lh); }
  for (let b = a; b < a + w - .5; b += 4) { x.fillStyle = gr; x.beginPath(); x.moveTo(b, y - 28); x.lineTo(b + 4, y - 28); x.lineTo(b + 4, y - 25); x.arc(b + 2, y - 25, 2, 0, Math.PI); x.closePath(); x.fill(); } x.fillStyle = gd; x.fillRect(a - .5, y - 29, w + 1, 1.4);
  for (const [b, d] of [[a + 4, 20], [a + w - 24, 20]]) { x.fillStyle = glas; x.fillRect(b, y - 9, d, 9); } x.fillStyle = gd; x.fillRect(a + w / 2 - 4, y - 9, 8, 9);
  const ux = a + w - 11, uy = y - 46; streep(x, [ux - 8, uy - 7.6, ux + 8, uy - 7.6], .9, '#2b2b2b'); streep(x, [ux, uy - 7.6, ux, uy + 9], .7, '#2b2b2b'); ov(x, ux, uy, 6.3, 6.3, '#8a6a2c'); ov(x, ux, uy, 5.6, 5.6, '#f4ead0'); ov(x, ux, uy, 4.7, 4.7, '#d9b25a'); x.fillStyle = '#b3282d'; x.fillRect(ux - 5.2, uy - 1.7, 10.4, 3.4);      // rond bierbord zonder merknaam
  x.fillStyle = '#2b2b2b'; x.fillRect(ux - 7.3, uy + 7.5, 14.6, 5); x.fillStyle = '#fbf8f0'; x.fillRect(ux - 6.8, uy + 8, 13.6, 4); if (klaarB(l)) x.drawImage(l, 0, 0, l.naturalWidth, l.naturalHeight * .66, ux - 5.8, uy + 8.6, 11.6, 2.6);
}
function gevels(x, P, bw) {                           // de huizen; op het uithangbord een sponsor of gewone tekst
  x.fillStyle = P.lucht; x.fillRect(-MX, -MT, bw + 2 * MX, 66); const w = 60, y = -38;
  for (let i = 0, a = -MX - 18; a < bw + MX; i++, a += w) {
    const n = GEVELS.length, laat = P === PLEINEN.avond || P === PLEINEN.dak ? 3 : 0, g = staand ? GEVELS[(i + n - 2 + laat) % n] : i === 5 ? {} : GEVELS[(i > 5 ? i - 2 : i + n - 1) % n], h = 46 + ruis(i + 8) * 10, k = P.huizen[i % 5], m = a + w / 2; if (g.pand === 'cafe') { cafe(x, a, w, y, P); continue; } x.fillStyle = k; x.fillRect(a, y - h, w, h);
    if (i % 3 === 0) for (let j = 0; j < 4; j++) { x.fillStyle = k; x.fillRect(a + j * w / 9, y - h - 4 * (j + 1), w - 2 * j * w / 9, 4.2); } else if (i % 3 === 1) vlak(x, [a - 1, y - h, m, y - h - 14, a + w + 1, y - h], '#5b3a38'); else { x.fillStyle = 'rgba(30,15,20,.3)'; x.fillRect(a - 1, y - h - 2, w + 2, 3); }
    x.fillStyle = 'rgba(30,15,20,.13)'; x.fillRect(a + w - 4, y - h, 4, h);
    for (let r = 0; r < 2; r++) for (let j = 0; j < 4; j++) { const b = a + 5 + j * 13.5, q = y - h + 4 + r * 11; if (q > y - 34) continue; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(b - .8, q - .8, 10.6, 9.6); x.fillStyle = ruis(i * 9 + r * 3 + j) > (P.donker > .2 ? .4 : 2) ? '#2b2940' : P.raam; x.fillRect(b, q, 9, 8); vlak(x, [b, q + 5, b + 5, q, b + 7.5, q, b, q + 7.5], 'rgba(255,255,255,.25)'); }
    x.fillStyle = P.donker > .2 ? '#ffdf9a' : '#3f5a64'; x.fillRect(a + 4, y - 8, w - 20, 8); x.fillStyle = '#4a2f2a'; x.fillRect(a + w - 13, y - 9, 8, 9); if (!g.logo && !g.tekst) continue;
    const top = y - 24, bh = 15; x.fillStyle = 'rgba(30,15,20,.3)'; x.fillRect(a + 2.6, top + 1, w - 4, bh); x.fillStyle = '#fbf8f0'; x.fillRect(a + 2, top, w - 4, bh); x.strokeStyle = '#0e6b6f'; x.lineWidth = .9; x.strokeRect(a + 2.6, top + .6, w - 5.2, bh - 1.2);
    const l = g.logo && beeld('sponsors/' + g.logo); if (l && klaarB(l)) { const v = l.naturalWidth / l.naturalHeight, lh = Math.min(12.4, (w - 9) / v), lw = lh * v, lx = g.tekst ? a + 5 : m - lw / 2; x.drawImage(l, lx, top + (bh - lh) / 2, lw, lh); } if (g.tekst) { x.fillStyle = '#122522'; x.textAlign = 'center'; x.font = (g.logo ? 7.6 : 11) + 'px "Bebas Neue",Impact,sans-serif'; x.fillText(g.tekst.toUpperCase(), g.logo ? m + 7 : m, top + (g.logo ? 10.3 : 11.4)); }
  }
  x.fillStyle = 'rgba(30,15,20,.25)'; x.fillRect(-MX, -38, bw + 2 * MX, 5);
}
function bomen(x, P, bw, dh) {
  const nacht = P.donker > .2, g = nacht ? ['#1f4a4a', '#2a5f59'] : ['#4f8a5e', '#6aa56f']; for (const [a, n] of [[-42, 0], [bw + 42, 4]]) for (let i = 0; i < 4; i++) {
    const y = 14 + i * dh / 3.4, b = a + (ruis(n + i) - .5) * 12; if (i % 2) { ov(x, b + 4, y + 3, 15, 8, 'rgba(30,15,20,.2)'); streep(x, [b, y, b, y - 16], 4, '#5a3a2c'); for (const [p, q, r] of [[-7, -22, 10], [7, -23, 10], [0, -31, 11]]) ov(x, b + p, y + q, r, r, g[0]); for (const [p, q, r] of [[-5, -27, 6], [5, -31, 6]]) ov(x, b + p, y + q, r, r, g[1]); }
    else { ov(x, b, y + 2, 14, 4, 'rgba(30,15,20,.2)'); x.fillStyle = '#a5683f'; x.fillRect(b - 12, y - 9, 24, 3); x.fillRect(b - 12, y - 4.5, 24, 3); streep(x, [b - 10, y, b - 10, y - 9], 1.6, '#26474a'); streep(x, [b + 10, y, b + 10, y - 9], 1.6, '#26474a'); }
  }
  const lamp = staand ? 16 : 45; for (const a of [-lamp, bw + lamp]) for (const y of [6]) { streep(x, [a, y, a, y - 62], 2.6, '#26474a'); x.fillStyle = '#26474a'; x.fillRect(a - 8, y - 70, 16, 9); for (const q of [-5, 0, 5]) ov(x, a + q, y - 65.5, 2.1, 2.6, nacht ? '#fff3c4' : '#eef4f2'); if (nacht) { const l = x.createRadialGradient(a, y - 65, 0, a, y - 65, 34); l.addColorStop(0, 'rgba(255,240,190,.55)'); l.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = l; x.fillRect(a - 34, y - 99, 68, 68); } }
}
function doel(u, deel) {                               // deel 0 = net, deel 1 = palen
  const r = u ? 1 : -1, P = (a, v, z) => [X(u + r * a, v), Y(u + r * a, v) - z], tr = (a, b, d, k) => streep(c, [...a, ...b], d, k);
  if (!deel) { vlak(c, [...P(0, M - G, 0), ...P(13, M - G, 0), ...P(13, M + G, 0), ...P(0, M + G, 0)], 'rgba(20,20,30,.4)'); const bol = fase === 'goal' && (goalVan ? !u : u) ? 3 * Math.max(0, 1 - sinds * 1.5) : 0, k = 'rgba(255,255,255,.62)'; for (let v = -G; v <= G; v += 4.8) { tr(P(13 + bol, M + v, 0), P(10 + bol, M + v, LAT - 2), .5, k); tr(P(10 + bol, M + v, LAT - 2), P(0, M + v, LAT), .5, k); } for (let z = 0; z < LAT; z += 4.4) { tr(P(13 + bol - z * .17, M - G, z), P(13 + bol - z * .17, M + G, z), .5, k); for (const s of [-1, 1]) tr(P(0, M + s * G, z), P(13 - z * .17, M + s * G, z), .5, k); } for (const a of [4, 8]) { tr(P(a, M - G, LAT - .5), P(a, M + G, LAT - .5), .5, k); for (const s of [-1, 1]) tr(P(a, M + s * G, 0), P(a, M + s * G, LAT - .5), .5, k); } return; }
  const pad = [...P(0, M - G, 0), ...P(0, M - G, LAT), ...P(0, M + G, LAT), ...P(0, M + G, 0)]; streep(c, pad, 3.6, LIJN); streep(c, pad, 2.3, '#fff');
}

// Eén speler. f = kijkrichting op het scherm (0 = naar ons toe, pi/2 = naar rechts, pi = van ons weg)
function lijf(x, p, kit, f, o) {
  const w = p.wie, co = Math.cos(f), si = Math.sin(f), huid = w.huid || '#eac9ad', loop = o.loop || 0, ph = o.ph || 0, keeper = o.keeper, sh = kit.shirt, rand = kit.rand, br = kit.broek, veer = Math.abs(Math.sin(ph)) * loop * 1.1; x.lineCap = x.lineJoin = 'round';
  const been = s => {
    const g = Math.sin(ph + (s > 0 ? 0 : Math.PI)), h = Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 3.4 * loop, trap = o.trap && s > 0 ? o.trap * 6 : 0, zet = g * 4.6 * loop + trap, hx = s * 2.1 * co, hy = -9.2 - veer, fx = s * 2.5 * co + zet * si, fy = zet * co * .55 - h - trap * .3 + s * si * -.5, kx = (hx + fx) / 2 + si * (1 + h * .5), ky = (hy + fy) / 2 + .3 + co * .4;
    streep(x, [hx, hy, kx, ky, fx, fy - 1], 4.5, LIJN); streep(x, [hx, hy, kx, ky, fx, fy - 1], 3, huid); streep(x, [kx + (fx - kx) * .35, ky + (fy - 1 - ky) * .35, fx, fy - 1], 3, kit.kous); const sx = fx + si * 1.3, sy = fy + co * .5; ov(x, sx, sy, 2.5 + Math.abs(si) * .9, 2, LIJN); ov(x, sx, sy - .25, 1.8 + Math.abs(si) * .9, 1.3, kit.schoen);
    streep(x, [hx, hy, hx + (kx - hx) * .75, hy + (ky - hy) * .75], 6, LIJN); streep(x, [hx, hy, hx + (kx - hx) * .75, hy + (ky - hy) * .75], 4.6, br);
  };
  const hb = 4.7 * (.74 + .26 * Math.abs(co)), top = -17.6 - veer, on = -8.6 - veer;
  const arm = s => {
    const g = Math.sin(ph + (s > 0 ? Math.PI : 0)) * loop, ax = s * (hb - .3) * (Math.abs(co) * .85 + .15) * (co < 0 ? -1 : 1), ay = top + 1.6; let ex, ey, hx, hy;
    if (o.juich) { ex = ax + (s * (co < 0 ? -1 : 1)) * 3; ey = ay - 2.5; hx = ex + (s * (co < 0 ? -1 : 1)) * .8; hy = ey - 5.4; } else if (o.duik) { ex = ax * .6; ey = ay - 4; hx = ax * .4; hy = ay - 9; } else { const uit = 1.3 + loop * .7 + (keeper ? 1.6 : 0); ex = ax + s * uit * co + g * 1.6 * si; ey = ay + 3.2 + g * co * .5; hx = ex + s * .5 * co + (g * 2.6 + loop * 1.5) * si; hy = ey + 3 - loop * 1.7 + g * co * 1; }
    streep(x, [ax, ay, ex, ey, hx, hy], 3.5, LIJN); streep(x, [ax, ay, ex, ey, hx, hy], 2.2, huid); streep(x, [ax, ay, ex, ey], 4.3, LIJN); streep(x, [ax, ay, ex, ey], 3, sh); ov(x, ex, ey, 1.55, 1.2, rand); streep(x, [ax, ay, ax + (ex - ax) * .72, ay + (ey - ay) * .72], 3, sh); if (keeper) { ov(x, hx, hy, 2.4, 2.4, LIJN); ov(x, hx, hy, 1.7, 1.7, '#fff'); }
  };
  const ver = si > 0 ? 1 : -1; been(ver); arm(ver); been(-ver);   // wat verder weg is eerst
  const romp = () => { x.beginPath(); x.moveTo(-hb + .8, top); x.quadraticCurveTo(0, top - .9, hb - .8, top); x.quadraticCurveTo(hb + .3, top + .4, hb, top + 3); x.lineTo(hb * .92, on); x.quadraticCurveTo(0, on + 1.3, -hb * .92, on); x.lineTo(-hb, top + 3); x.quadraticCurveTo(-hb - .3, top + .4, -hb + .8, top); x.closePath(); };
  romp(); x.strokeStyle = LIJN; x.lineWidth = 1.5; x.stroke(); x.fillStyle = sh; x.fill(); x.save(); romp(); x.clip();
  if (kit.strepen) for (const a of [-1.15, -.45, .45, 1.15, 2, 2.75, 3.5, 4.3]) { const z = Math.cos(f + a); if (z > .05) { const q = hb * Math.sin(f + a); streep(x, [q, top - 1, q * .94, on + 2], .75 * z + .1, kit.strepen); } }
  if (kit.patroon) patroon(x, kit, f, hb, top, on);
  x.fillStyle = 'rgba(40,15,20,.12)'; x.fillRect(-hb, top - 1, hb * .5, 14);
  if (co < -.25) { x.save(); x.translate(hb * Math.sin(f + Math.PI) * .6, top + 6.9); x.scale(-co, 1); x.fillStyle = kit.nr; x.font = '8px "Bebas Neue",Impact,sans-serif'; x.textAlign = 'center'; x.fillText(w.nr, 0, 0); x.restore(); }
  else if (co > .2) { const q = hb * si * .5; x.save(); x.translate(q, top + 5.6); x.scale(co, 1); if (kit.strepen && !p.t) { x.fillStyle = sh; x.fillRect(-3.4, -2.4, 6.8, 2.9); } x.fillStyle = kit.nr; x.font = '2.9px "Bebas Neue",Impact,sans-serif'; x.textAlign = 'center'; x.fillText(p.t ? '' : 'ARIBA', 0, 0); x.restore(); ov(x, hb * Math.sin(f + .5), top + 2.4, .85 * co, .85, kit.nr); }
  x.restore(); vlak(x, [-2.4 + si, top - .8, 2.4 + si, top - .8, 1.6 * co + si * 2, top + 1.8 * Math.max(0, co)], rand); arm(-ver);
  hoofd(x, w, f, si * 1.1, top - 5.6, huid, o.blij);
}
function patroon(x, kit, f, hb, top, on) {
  const k = kit.tinten, stuk = (a, b, y0, y1, kl) => { if (Math.cos(f + (a + b) / 2) < .02) return; const p = hb * Math.sin(f + a), q = hb * Math.sin(f + b); x.fillStyle = kl; x.fillRect(Math.min(p, q), y0, Math.abs(q - p), y1 - y0); };
  if (kit.patroon === 'banen') for (let a = -.22; a < 6; a += .9) stuk(a, a + .44, top - 1, on + 2, k[0]);
  if (kit.patroon === 'band') k.forEach((kl, i) => { x.fillStyle = kl; x.fillRect(-hb - 1, top + 4.4 + i * 1.1, 2 * hb + 2, 1.15); });
  if (kit.patroon === 'chevron') k.forEach((kl, i) => { const y = top + 4.2 + i * 1.3, q = hb * Math.sin(f), d = Math.max(0, Math.cos(f)) * 1.7; streep(x, [-hb - 1, y, q, y + d, hb + 1, y], 1.35, kl); });
  if (kit.patroon === 'camo') for (let i = 0; i < 20; i++) { const a = i * 1.37, z = Math.cos(f + a); if (z > 0) ov(x, hb * Math.sin(f + a), top + ruis(i + 3) * 9, 1.7 * z + .3, .95, k[i % 3], ruis(i) - .5); }
}
function hoofd(x, w, f, hx, hy, huid, blij) {
  const co = Math.cos(f), si = Math.sin(f), R = 5.5, zicht = klem(co * 1.2 + .55, 0, 1), px = a => hx + R * .92 * Math.sin(f + a), br = a => Math.max(0, Math.cos(f + a)), haar = w.haar === 'kaal' ? huid : w.kleur, ari = w.haar === 'ari'; x.save(); x.translate(0, hy);
  if (w.haar === 'lang') { ov(x, hx - si * 1.6, 2.6, R + .6, 5.6, LIJN); ov(x, hx - si * 1.6, 2.4, R - .2, 4.9, haar); } if (w.haar === 'knot') { ov(x, hx - si * 2.6, -6.6, 2.9, 2.7, LIJN); ov(x, hx - si * 2.6, -6.6, 2.2, 2, haar); }
  if (w.haar === 'krul') for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12); ov(x, hx + Math.cos(a) * 5.4, -1 + Math.sin(a) * 5.4, 2.5, 2.5, LIJN); }
  for (const a of [-1.57, 1.57]) if (Math.cos(f + a) > -.45) { const e = ari ? 2.6 : 1.5; ov(x, px(a), .8, e + .6, e + 1, LIJN); ov(x, px(a), .8, e, e + .3, huid); if (ari) ov(x, px(a), .8, 1.5, 1.8, '#f4eddc'); }
  const vorm = () => { x.beginPath(); x.ellipse(hx, 0, R, R + .5, 0, 0, TAU); }; vorm(); x.strokeStyle = LIJN; x.lineWidth = 1.6; x.stroke(); x.fillStyle = haar; x.fill(); x.save(); vorm(); x.clip();
  if (w.haar === 'krul') for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12); ov(x, hx + Math.cos(a) * 4.6, -1 + Math.sin(a) * 4.6, 2.2, 2.2, haar); }
  if (zicht > 0) { const gx = hx + si * 2.4, gr = 4.7 * (.45 + .55 * zicht); if (ari) { ov(x, gx, -.6, gr, 3, '#f4eddc'); ov(x, gx, 3, gr * .95, 3.2, '#f4eddc'); } else { const lang = w.haar === 'lang'; if (!lang) { x.fillStyle = huid; x.fillRect(hx - R, 1.8, 2 * R, 6); } ov(x, hx + si * 2.7, 2.5, lang ? gr : (4.1 + 1.3 * Math.max(0, co)) * Math.min(1, zicht * 1.6), 5.7, huid); if (w.baard) { const q = hx + si * 1.9, b = 5.6 - Math.abs(si) * 1.6; ov(x, q, 5.2, b, 3.7, w.baard); ov(x, q + si, 2.4, b * .72, 2.1, huid); } } }
  if (zicht <= 0 && !ari && w.haar !== 'lang') { x.fillStyle = huid; x.fillRect(hx - R, 3.2, 2 * R, 4); } x.fillStyle = 'rgba(40,15,20,.1)'; x.fillRect(hx - R, -7, 2.6, 14); x.restore();
  if (w.haar === 'krul') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * .127); ov(x, hx + Math.cos(a) * 5, -1.2 + Math.sin(a) * 4.9, 1.9, 1.9, haar); }
  if (co > -.35) {
    const oog = [-.44, .44]; if (ari) { for (const a of oog) if (br(a) > .1) { ov(x, px(a), -.5, 2 * br(a) + .1, 1.5, '#1c1a1d'); ov(x, px(a), -.3, 1.2 * br(a), .8, '#c8963e'); } streep(x, [px(-.8), -1.3, px(0), -1.3, px(.8), -1.3], .8, '#1c1a1d'); if (br(.4) > .1) { const q = px(.4); streep(x, [q, 3.6, q + 2.6, 4.8], 1.7, LIJN); streep(x, [q, 3.6, q + 2.4, 4.7], 1, '#9a5a2e'); } }
    else {
      for (const a of oog) { const z = br(a); if (z < .12) continue; const q = px(a); ov(x, q, .2, .75 * z + .1, 1.05, '#2a1710'); ov(x, q + .2, -.2, .25 * z, .3, '#fff'); if (!w.bril) streep(x, [q - z, -1.9, q + z, -1.9], .7, w.haar === 'kaal' ? w.kleur : haar); else { x.strokeStyle = w.bril; x.lineWidth = .65; x.beginPath(); x.ellipse(q, .2, 1.9 * z + .1, 1.9, 0, 0, TAU); x.stroke(); } } if (w.bril && br(0) > .2) streep(x, [px(-.13), 0, px(.13), 0], .6, w.bril);
      const z = br(0); if (z > .15) { const q = px(0); streep(x, [q + si * .5, 1.4, q + si * .9, 2], .6, 'rgba(90,40,25,.55)'); if (blij) { ov(x, q, 3.5, 1.7 * z + .2, 1.2, LIJN); ov(x, q, 3.1, 1.3 * z, .5, '#fff'); } else { x.strokeStyle = LIJN; x.lineWidth = .65; x.beginPath(); x.moveTo(q - 1.4 * z, 3.3); x.quadraticCurveTo(q, 4.2, q + 1.4 * z, 3.2); x.stroke(); } }
    }
  }
  if (w.haar === 'muts' || w.haar === 'pet' || w.haar === 'helm' || ari) {
    const k = ari ? '#2a2a2c' : w.stof || '#0e6b6f', kap = () => { x.beginPath(); x.moveTo(hx - 5.4, -2.2); if (ari) { x.lineTo(hx - 4.2, -8.6); x.quadraticCurveTo(hx - 2, -10.6, hx, -9); x.quadraticCurveTo(hx + 2, -10.6, hx + 4.2, -8.6); x.lineTo(hx + 5.4, -2.2); } else { x.quadraticCurveTo(hx - 5.8, -8.3, hx, -8); x.quadraticCurveTo(hx + 5.8, -8.3, hx + 5.4, -2.2); } x.closePath(); }; kap(); x.strokeStyle = LIJN; x.lineWidth = 1.5; x.stroke(); x.fillStyle = k; x.fill();
    if (ari) { streep(x, [hx - 4.8, -4, hx + 4.8, -4], 1.7, '#f4eddc'); ov(x, hx, -2.4, 7.4, 1.6, LIJN); ov(x, hx, -2.6, 6.8, 1.05, k); } else if (w.haar === 'helm') { ov(x, hx, -2.3, 7.2, 1.7, LIJN); ov(x, hx, -2.5, 6.5, 1.1, k); streep(x, [hx - 5, -3.9, hx + 5, -3.9], 1, '#c5202a'); if (zicht > .3) ov(x, hx + si * 3, -5.6, 1.5, 1.6, '#c5202a'); } else if (w.haar === 'muts') streep(x, [hx - 4.8, -2.9, hx + 4.8, -2.9], 2, 'rgba(255,255,255,.4)'); else if (co > -.5) { const q = hx + si * 5.2; ov(x, q, -2.4, 3 + 2 * zicht - Math.abs(si), 1.5, LIJN); ov(x, q, -2.6, 2.4 + 2 * zicht - Math.abs(si), .9, k); }
  } x.restore();
}
const schermHoek = p => { const a = staand ? p.kv : p.ku, b = staand ? -p.ku : p.kv; return Math.atan2(a, b); };
function tekenSpeler(p, dt) {
  const x = X(p.u, p.v), y = Y(p.u, p.v), snel = Math.hypot(p.du, p.dv), feest = fase === 'goal' && p.t === goalVan || fase === 'einde' && stand[p.t] > stand[1 - p.t]; let doelH = feest && snel < 20 ? 0 : schermHoek(p), dh = doelH - p.hoek; while (dh > Math.PI) dh -= TAU; while (dh < -Math.PI) dh += TAU; p.hoek += dh * Math.min(1, dt * 16);
  ov(c, x + 2.5, y + .5, p.lig || p.slide || p.duik ? 11 : 6.6, p.lig || p.slide ? 4 : 2.9, 'rgba(25,12,25,.28)'); c.save(); c.translate(x, y);
  const o = { loop: klem(snel / 55, 0, 1), ph: p.ani, trap: p.trap / .22, keeper: p.keeper, juich: feest, blij: feest || p.truc > 0 }, si = Math.sin(p.hoek);
  if (p.duik) { const s = staand ? p.duikV : si >= 0 ? 1 : -1; if (staand) { c.translate(-s * 5, -5 - (p.duik > .2 ? 4 : 0)); c.rotate(s * 1.35); } else c.translate(0, p.duik > .2 ? -4 : 0); o.duik = 1; o.loop = .5; } else if (p.lig) { const s = si >= 0 ? -1 : 1, k = Math.min(1, p.lig * 5); c.translate(-s * 6 * k, -3 * k); c.rotate(s * 1.4 * k); o.loop = .3; o.juich = k > .5; } else if (p.slide) { const s = si >= 0 ? -1 : 1; c.translate(-s * 3, -1); c.rotate(s * .95); o.loop = 1; o.ph = 1.57; } else if (p.truc) c.translate(0, -Math.sin(p.truc / .26 * 3.14) * 4); else if (feest && snel < 20 && !rustig) c.translate(0, -Math.abs(Math.sin(tijd * 8 + p.n)) * 6);
  lijf(c, p, kits[p.t], p.hoek, o); c.restore();
}
function tekenBal() {
  const x = X(bal.u, bal.v), y = Y(bal.u, bal.v), q = y - bal.z - 2.9, r = 3; ov(c, x + 1 + bal.z * .15, y, r + bal.z * .03, r * .5, `rgba(25,12,25,${klem(.36 - bal.z * .006, .1, .36)})`); ov(c, x, q, r + .65, r + .65, LIJN); ov(c, x, q, r, r, bal.bom ? '#ffe2a0' : '#fff'); c.save(); c.beginPath(); c.arc(x, q, r, 0, TAU); c.clip(); for (let i = 0; i < 3; i++) { const a = bal.rol + i * 2.1; ov(c, x + Math.cos(a) * 2, q + Math.sin(a) * 2, 1.05, 1.05, '#0e6b6f'); } ov(c, x - 1, q + 2.4, 3.2, 1.2, 'rgba(40,15,20,.16)'); c.restore();
}
// Pyro en rookbommen in de tribune. enkel voor de thuisploeg: vuur[0] = hoeveel seconden Ariba nog vuurwerk heeft. PYRO = hoe groot
const PYRO = 1.4, FAKKEL = 2.3, MIST = 1;        // grootte van de rook, grootte van de fakkels, en hoeveel rook door het hek op het veld rolt (0 = geen)
const wolkjes = {}, wolk = k => wolkjes[k] ??= blad(32, 32, 2, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16), [r, q, b] = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)); g.addColorStop(0, `rgba(${r},${q},${b},.75)`); g.addColorStop(.55, `rgba(${r},${q},${b},.38)`); g.addColorStop(1, `rgba(${r},${q},${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
let vonken = []; function pyro(dt) {
  const bw = breed(), plek = () => [.04, .16, .29, .41, .53, .73, .84, .95].map(q => q * bw);
  for (const t of [0]) {
    if (!pauze) vuur[t] = Math.max(0, vuur[t] - dt); if (!vuur[t]) continue; const kl = ['#1f9a9e', '#e3b75c'], sterk = Math.min(1, vuur[t]);
    plek(t).forEach((a, i) => {
      if (i % 2) { if (Math.random() < dt * (rustig ? 8 : 24) * sterk && tribune.length < 170) tribune.push({ x: a + wil(-2, 2), y: -42, vx: wil(1, 9), vy: wil(-20, -10), t: 0, d: wil(2.8, 4.4), r: wil(7, 11) * PYRO, k: kl[(i >> 1) % 2] }); }      // rookbom in clubkleur
      else { if (Math.random() < dt * 5 * sterk && tribune.length < 170) tribune.push({ x: a, y: -53, vx: wil(0, 7), vy: wil(-13, -7), t: 0, d: wil(1.4, 2.2), r: wil(3, 5) * PYRO, k: '#e8b9a4' }); if (!rustig) for (let j = 0; j < 3; j++) if (Math.random() < dt * 40) vonken.push({ x: a, y: -53, vx: wil(-26, 26), vy: wil(-40, 4), t: wil(.25, .7) }); }
    });
  }
  for (const d of tribune) { if (!pauze) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy *= Math.exp(-.35 * dt); } const q = d.t / d.d, w = d.r * (1 + q * 2.6) * 2; if (q >= 1) continue; c.globalAlpha = Math.min(1, q * 8) * (1 - q) * .6; c.drawImage(wolk(d.k), d.x - w / 2, d.y - w / 2, w, w); } c.globalAlpha = 1; tribune = tribune.filter(d => d.t < d.d);
  spandoek();                                          // het doek hangt voor de rook, de fakkels branden ervoor
  if (vuur[0]) { const t = 0, sterk = Math.min(1, vuur[0]);
    plek(t).forEach((a, i) => { if (i % 2) return; const f = (rustig ? 1 : .9 + Math.sin(tijd * 7 + i * 2 + t) * .1) * sterk, g = c.createRadialGradient(a, -53, 0, a, -53, 30 * FAKKEL * f + .1); g.addColorStop(0, 'rgba(255,120,70,.75)'); g.addColorStop(.35, 'rgba(255,70,50,.3)'); g.addColorStop(1, 'rgba(255,60,40,0)'); streep(c, [a, -44, a, -52], 1.5, '#7a1f1c'); c.fillStyle = g; c.fillRect(a - 32 * FAKKEL, -53 - 32 * FAKKEL, 64 * FAKKEL, 64 * FAKKEL); ov(c, a, -53.5, 1.5 * FAKKEL * f, 2.6 * FAKKEL * f, '#ffe6b0'); ov(c, a, -53.5, .75 * FAKKEL, 1.4 * FAKKEL, '#fff'); });      // fakkel
  }
  for (const d of vonken) { d.t -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 60 * dt; streep(c, [d.x, d.y, d.x - d.vx * .035, d.y - d.vy * .035], .9, d.t > .25 ? '#fff0c0' : '#ffb84a'); } vonken = vonken.filter(d => d.t > 0);
}
// Rook die door het hek het veld op rolt, en vonkenfonteinen op de boarding. Zodra de aftrap komt, trekt alles snel weg.
let mist = []; function veldrook(dt) {
  const bw = breed(), dh = diep(), feest = fase === 'opkomst' && sinds < 4.3 || fase === 'goal' && goalVan === 0 && sinds < 1.7, weg = fase === 'opkomst' ? sinds > 5.2 ? 3 : 1 : fase === 'goal' ? 1 : 5;
  if (feest && !pauze) for (let i = 0; i < 3; i++) if (mist.length < 110 * MIST && Math.random() < dt * 26 * MIST) { const kant = Math.random(); mist.push({ x: wil(-4, bw + 4), y: wil(-22, -4), vx: wil(-9, 9), vy: wil(26, 88) * (staand ? 1.1 : 1), t: 0, d: wil(2.6, 4), r: wil(13, 21), k: kant < .5 ? '#1f9a9e' : kant < .85 ? '#e3b75c' : '#f4ead2' }); }
  for (const d of mist) { if (!pauze) { d.t += dt * weg; d.x += d.vx * dt; d.y += d.vy * dt; d.vy *= Math.exp(-.75 * dt); } const q = d.t / d.d; if (q >= 1) continue; const w = d.r * (1 + q * 1.7) * 2; c.globalAlpha = Math.min(1, q * 7) * Math.pow(1 - q, 1.2) * .74; c.drawImage(wolk(d.k), d.x - w / 2, d.y - w / 2, w, w); } c.globalAlpha = 1; mist = mist.filter(d => d.t < d.d);
  if (feest && !rustig) for (const q of [.08, .27, .73, .92]) { const a = q * bw; if (!pauze) for (let i = 0; i < 2; i++) if (vonken.length < 230) vonken.push({ x: a, y: -13, vx: wil(-13, 13), vy: wil(-78, -42), t: wil(.45, .95) }); const g = c.createRadialGradient(a, -16, 0, a, -16, 24); g.addColorStop(0, 'rgba(255,225,150,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(a - 24, -40, 48, 48); }
}
// Het grote doek in de tribune: ARIBA (logo) ARIBA. Het gaat omhoog bij de opkomst en zakt net voor de aftrap
let doekVel = null; function spandoek() {
  if (fase !== 'opkomst') return; const bw = breed(), w = bw * (staand ? .96 : .8), h = staand ? 36 : 44, op = klem((sinds - .25) / .7, 0, 1) * klem((6.1 - sinds) / .5, 0, 1); if (!op) return;
  doekVel ??= blad(w, h, Math.min(5, S * D), x => {
    x.fillStyle = '#0e6b6f'; x.fillRect(0, 0, w, h); for (let i = -2; i < w / 14 + 2; i += 2) vlak(x, [i * 14, h, i * 14 + 14, h, i * 14 + 34, 0, i * 14 + 20, 0], '#126f73'); x.fillStyle = '#c8a35f'; x.fillRect(0, 0, w, 2.4); x.fillRect(0, h - 2.4, w, 2.4); x.fillStyle = '#f4f0e8'; x.fillRect(0, 3.6, w, .9); x.fillRect(0, h - 4.5, w, .9);
    const l = $('logo'), r = h * .41; if (klaarB(l)) x.drawImage(l, w / 2 - r, h / 2 - r, 2 * r, 2 * r); let m = h * 1.02; const ruimte = w / 2 - r - 8; do { x.font = m + 'px "Bebas Neue",Impact,sans-serif'; m -= 1; } while (x.measureText('ARIBA').width > ruimte - 4 || m > h * .92); x.textAlign = 'center'; x.lineJoin = 'round';
    for (const q of [ruimte / 2 + 3, w - ruimte / 2 - 3]) { x.strokeStyle = '#122522'; x.lineWidth = 3; x.strokeText('ARIBA', q, h / 2 + m * .36); x.fillStyle = '#f4f0e8'; x.fillText('ARIBA', q, h / 2 + m * .36); }
  });
  const x0 = (bw - w) / 2, y0 = (staand ? -57 : -61) + (1 - op) * (h + 6), n = 48, b = w / n, pw = doekVel.width / n; c.save(); c.beginPath(); c.rect(-20, -140, bw + 40, 127); c.clip(); for (let i = 0; i < n; i++) { const g = rustig ? 0 : Math.sin(i * .42 - tijd * 5) * 1.3; c.drawImage(doekVel, i * pw, 0, pw, doekVel.height, x0 + i * b, y0 + g, b + .25, h); if (!rustig) { c.fillStyle = `rgba(${g > 0 ? '255,255,255' : '10,20,30'},${Math.abs(g) * .09})`; c.fillRect(x0 + i * b, y0 + g, b + .1, h); } } c.restore();
}
function tunnel() {                                    // loper over de boarding waarlangs de ploegen het veld op komen
  if (fase !== 'opkomst' && !(fase === 'dood' && dood?.t0 < .4 && !klok)) return; const rh = (u, v, a, b, k) => { const x0 = X(u, v), y0 = Y(u, v), x1 = X(u + a, v + b), y1 = Y(u + a, v + b); c.fillStyle = k; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); };
  rh(L / 2 - 19, B - 1, 38, 70, '#122522'); rh(L / 2 - 17, B - 1, 34, 70, '#0e6b6f'); rh(L / 2 - 17, B - 1, 2, 70, '#c8a35f'); rh(L / 2 + 15, B - 1, 2, 70, '#c8a35f');
}
let fans = []; function publiek() {
  if (!fans.length) { for (let i = 0; i < 9; i++) { const wie = { nr: 8, haar: KOPPEN[i % 7], kleur: HAREN[i % 5], huid: HUIDEN[(i * 2) % 5], baard: i % 4 === 1 ? HAREN[i % 5] : null, stof: ['#c8a35f', '#0e6b6f', '#e2473a'][i % 3] }, k = i % 3 === 0 ? SHIRTS[i % 2] : { shirt: ['#e8b04a', '#7a5aa6', '#d9604a', '#4a7f9c', '#efe6d2'][i % 5], rand: '#f4f0e8', nr: 'transparent', broek: '#2d3b46', kous: '#fff', schoen: '#fff' }; fans.push([0, 1].map(j => blad(22, 38, Math.min(5, S * D), x => { x.translate(11, 34); lijf(x, { wie }, k, wil(-.3, .3), { loop: 0, juich: j, blij: j }); }))); } }
  const bw = breed(), n = Math.floor(bw / 13), wild = juich > 0 || vuur[0] > 0, ax = staand ? 13 : 232; for (let i = 0; i < n; i++) { if (ruis(i + 77) < .14 || Math.abs(6 + i * 13 - ax) < 15) continue; const spring = rustig ? 0 : Math.abs(Math.sin(tijd * (wild ? 9 : 2) + i * 1.7)) * (wild ? 5 : .8), a = 6 + i * 13 + ruis(i) * 5; ov(c, a, -13, 5, 2, 'rgba(25,12,25,.25)'); c.drawImage(fans[(i * 4 + 4) % 9][wild && i % 3 ? 1 : 0], a - 11, -47 - ruis(i + 5) * 5 - spring, 22, 38); }
  const ari = $('ari'); if (!klaarB(ari)) return; const h = 46, w = h * ari.naturalWidth / ari.naturalHeight, sp = rustig ? 0 : Math.abs(Math.sin(tijd * (wild ? 8 : 1.8))) * (wild ? 9 : 1), zw = rustig ? 0 : Math.sin(tijd * (wild ? 8 : 1.8)) * (wild ? .1 : .03); ov(c, ax, -13.5, 13, 3, 'rgba(25,12,25,.3)'); c.save(); c.translate(ax, -13 - sp); c.rotate(zw); c.drawImage(ari, -w / 2, -h, w, h); c.restore();   // de mascotte staat vooraan en springt mee
}
function ring(p, k, vol) { const x = X(p.u, p.v), y = Y(p.u, p.v); c.lineWidth = 1.5; c.strokeStyle = 'rgba(30,15,20,.35)'; c.beginPath(); c.ellipse(x, y + .6, 9, 5.6, 0, 0, TAU); c.stroke(); c.strokeStyle = k; c.beginPath(); c.ellipse(x, y, 9, 5.6, 0, 0, TAU); c.stroke(); if (vol > .05) { c.lineWidth = 3.4; c.strokeStyle = vol > .93 ? '#e2473a' : '#ffd45e'; c.beginPath(); c.ellipse(x, y, 12, 7.6, 0, -1.57, -1.57 + TAU * vol); c.stroke(); } }
function hulpOnder(t) {                                // ring = jij, stippelring = je pass gaat naar hem
  const k = ctrl[t], p = k.sp; if (!k.mens || !p || fase !== 'spel' && fase !== 'dood') return; const kl = t ? '#ff8fc7' : '#ffd45e'; ring(p, kl, bal.eig === p ? k.hou : 0); if (bal.eig !== p || k.hou >= .22) return;
  const q = zoekMaat(p, k.u || k.v ? k.u : p.ku, k.u || k.v ? k.v : p.kv); if (!q) return; c.setLineDash([3, 3]); c.lineWidth = 1.3; c.strokeStyle = kl; c.beginPath(); c.ellipse(X(q.u, q.v), Y(q.u, q.v), 8.5, 5.4, 0, 0, TAU); c.stroke(); c.globalAlpha = .4; const a = X(p.u, p.v), b = Y(p.u, p.v), e = X(q.u, q.v), f = Y(q.u, q.v), d = Math.hypot(e - a, f - b) || 1; if (d > 26) streep(c, [a + (e - a) / d * 14, b + (f - b) / d * 10, e - (e - a) / d * 11, f - (f - b) / d * 8], 1, kl); c.globalAlpha = 1; c.setLineDash([]);
}
function hulpBoven(t) { const k = ctrl[t], p = k.sp; if (!k.mens || !p || fase !== 'spel' && fase !== 'dood') return; const x = X(p.u, p.v), y = Y(p.u, p.v) - 34 - (rustig ? 0 : Math.sin(tijd * 5)); if (p.lig || p.slide) return; vlak(c, [x - 3.6, y - 1, x + 3.6, y - 1, x, y + 4.2], LIJN); vlak(c, [x - 2.2, y - .2, x + 2.2, y - .2, x, y + 2.8], t ? '#ff8fc7' : '#ffd45e'); if (p.wie.naam) { c.font = '700 4.6px Inter,system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 1.6; c.strokeStyle = 'rgba(25,14,14,.8)'; c.strokeText(p.wie.naam, x, y - 3); c.fillStyle = '#fff'; c.fillText(p.wie.naam, x, y - 3); } }
function teken(dt) {
  const bw = breed(), dh = diep(), e = bal.eig, zu = bal.u + (e ? e.ku * 24 : bal.vu * .1), zv = bal.v + (e ? e.kv * 10 : bal.vv * .08), vol = Math.min(1, dt * 4), feest = fase === 'goal' && sinds < .9 && !rustig, ver = fase === 'opkomst' || fase === 'goal' && sinds >= .9;      /* ver = uitzoomen, zodat je de pyro in de tribune ziet */ cam.x += (X(zu, zv) - cam.x) * vol; cam.y += (Y(zu, zv) - 13 - cam.y) * vol; cam.z += ((feest ? 1.15 : ver && !staand ? .84 : 1) - cam.z) * Math.min(1, dt * 3);
  const s = S * cam.z, vw = W / s, vh = H / s, kl = (v, a, b, h) => b - a <= h ? (a + b) / 2 : klem(v, a + h / 2, b - h / 2), hud = (staand ? 96 : 56) / s; let x0 = kl(cam.x, staand ? -26 : -37, bw + (staand ? 26 : 37), vw), y0 = kl(cam.y, -(staand ? 62 : 74) - hud, dh + (opTouch && staand ? 48 : 14), vh); if (schud && !rustig) { x0 += Math.sin(tijd * 80) * 1.4 * schud; y0 += Math.cos(tijd * 67) * 1.4 * schud; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = plein.grond; c.fillRect(0, 0, doek.width, doek.height); c.setTransform(s * D, 0, 0, s * D, (W / 2 - x0 * s) * D, (H / 2 - y0 * s) * D); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = plein.lucht; c.fillRect(-999, -999, 2999, 999 - 60); c.drawImage(wereld, -MX, -MT, bw + 2 * MX, dh + MT + MO); if (fase === 'opkomst') { c.fillStyle = `rgba(8,8,26,${.42 * klem(sinds * 2, 0, 1) * klem((6.4 - sinds) * 1.4, 0, 1)})`; c.fillRect(-999, -999, 2999, 2999); } publiek(); pyro(dt); c.drawImage(hek, -6, -44, bw + 12, 56); tekenLed(bw, dh); tunnel(); for (const u of [0, L]) doel(u, 0); if (staand) doel(L, 1); hulpOnder(0); hulpOnder(1);
  const rij = spelers.map(p => [Y(p.u, p.v), () => tekenSpeler(p, dt)]); rij.push([Y(bal.u, bal.v) + (e && Math.cos(e.hoek) < -.2 ? -3 : .5), tekenBal]); if (!staand) for (const u of [0, L]) rij.push([Y(u, M + G) - .1, () => doel(u, 1)]); rij.sort((a, b) => a[0] - b[0]).forEach(r => r[1]()); if (staand) { c.globalAlpha = .55; doel(0, 0); c.globalAlpha = 1; doel(0, 1); }
  for (const d of deeltjes) { const x = X(d.u, d.v), y = Y(d.u, d.v) - d.z; if (d.rook) { c.globalAlpha = klem(d.t / d.d, 0, 1) * .7; const r = d.rook * (1.8 - d.t / d.d); ov(c, x, y, r, r, d.k); c.globalAlpha = 1; } else { c.save(); c.translate(x, y); c.rotate(d.draai + d.t * 3); c.fillStyle = d.k; c.fillRect(-1.4, -1.4 * Math.abs(Math.cos(d.t * 6)), 2.8, 2.8 * Math.abs(Math.cos(d.t * 6)) + .3); c.restore(); } }
  veldrook(dt); hulpBoven(0); hulpBoven(1);
}

/* ============================================================
   9. TEKST, KNOPPEN EN DE LUS
   ============================================================ */
// De tifo: na een goal van Ariba komt de maker groot in beeld op een spandoek
let tifoTijd; function toonTifo(w) {
  const d = $('tifo'), x = d.getContext('2d'), k = SHIRTS[shirt], kop = beeld('koppen/' + w.nr); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 640, 760); x.lineCap = x.lineJoin = 'round';
  const doekje = () => { x.beginPath(); x.moveTo(34, 40); x.quadraticCurveTo(180, 18, 320, 38); x.quadraticCurveTo(470, 58, 606, 34); x.lineTo(598, 640); x.quadraticCurveTo(460, 664, 320, 642); x.quadraticCurveTo(180, 622, 42, 648); x.closePath(); };
  x.save(); doekje(); x.fillStyle = '#0e6b6f'; x.fill(); x.clip(); for (let i = 0; i < 16; i += 2) vlak(x, [320, 330, 320 + Math.cos(i * TAU / 16) * 700, 330 + Math.sin(i * TAU / 16) * 700, 320 + Math.cos((i + 1) * TAU / 16) * 700, 330 + Math.sin((i + 1) * TAU / 16) * 700], '#c8a35f');
  const romp = () => { x.beginPath(); x.moveTo(250, 400); x.quadraticCurveTo(130, 415, 92, 500); x.lineTo(60, 700); x.lineTo(580, 700); x.lineTo(548, 500); x.quadraticCurveTo(510, 415, 390, 400); x.closePath(); }; romp(); x.lineWidth = 16; x.strokeStyle = LIJN; x.stroke(); x.fillStyle = k.shirt; x.fill(); x.save(); romp(); x.clip(); if (k.strepen) for (const a of [-170, -95, 95, 170]) { x.fillStyle = k.strepen; x.fillRect(320 + a - 5, 380, 4, 300); x.fillStyle = '#c8a35f'; x.fillRect(320 + a + 1, 380, 4, 300); } x.restore();
  x.fillStyle = w.huid || '#eac9ad'; x.fillRect(272, 350, 96, 70); vlak(x, [262, 392, 320, 455, 378, 392, 420, 404, 352, 486, 320, 462, 288, 486, 220, 404], k.rand); x.fillStyle = k.nr; x.textAlign = 'center'; x.font = '110px "Bebas Neue",Impact,sans-serif'; x.fillText(w.nr, 320, 588);
  if (klaarB(kop)) { const h = w.nr === 69 ? 330 : 310, b = h * kop.naturalWidth / kop.naturalHeight; x.drawImage(kop, 320 - b / 2, 412 - h, b, h); } for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(i * 160, 0, i * 160 + 160, 0); g.addColorStop(0, 'rgba(0,0,0,.13)'); g.addColorStop(.5, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.13)'); x.fillStyle = g; x.fillRect(i * 160, 0, 160, 760); } x.restore(); doekje(); x.lineWidth = 12; x.strokeStyle = '#f4f0e8'; x.stroke();
  x.fillStyle = '#122522'; x.fillRect(20, 596, 600, 84); x.fillStyle = '#f4f0e8'; x.textAlign = 'center'; let m = 78; do { x.font = m + 'px "Bebas Neue",Impact,sans-serif'; m -= 4; } while (x.measureText(w.naam).width > 560); x.fillText(w.naam.toUpperCase(), 320, 664);
  for (let i = 0; i < 7; i++) { const a = 50 + i * 90, h = ['#f4f0e8', '#c8a35f', '#0e6b6f'][i % 3]; streep(x, [a - 26, 760, a - 34, 676], 15, '#122522'); streep(x, [a + 26, 760, a + 34, 676], 15, '#122522'); ov(x, a, 744, 27, 30, '#122522'); x.fillStyle = h; x.fillRect(a - 27, 716, 54, 12); }
  d.classList.remove('toon'); void d.offsetWidth; d.classList.add('toon'); clearTimeout(tifoTijd); tifoTijd = setTimeout(() => d.classList.remove('toon'), 2700);
}
let roepTijd; function roep(t, onder = '', duur = 0) { if (soort === 'demo') return; const r = $('roep'), g = t === T.goal; $('roepGroot').textContent = t; $('roepKlein').textContent = onder; r.className = g ? 'groot' : ''; void r.offsetWidth; r.classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => r.classList.remove('toon'), duur || (g ? 2100 : 950)); }
const maak = (soort, klas, ...in_) => { const e = document.createElement(soort); if (klas) e.className = klas; e.append(...in_); return e; }, plaat = (n, alt = '') => { const i = maak('img'); i.src = beeld(n).src; i.alt = alt; return i; };
// Volledig scherm: kan op Android, iPad en pc met een knop. Op iPhone laat Safari dat niet toe, daar tonen we een tip voor het beginscherm.
const alsApp = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches, isIphone = /iPhone|iPod/.test(navigator.userAgent), kanGroot = !alsApp && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), isGroot = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function wisselGroot() { const d = document, e = d.documentElement; try { const r = isGroot() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); r?.catch?.(() => {}); } catch {} }
function zetGroot(toon) { $('groot').hidden = !kanGroot || !toon; $('groot').setAttribute('aria-label', isGroot() ? T.klein : T.groot); $('groot').title = isGroot() ? T.klein : T.groot; $('groot').classList.toggle('aan', isGroot()); }
function zetTeksten() {                               // toont het juiste scherm: menu, ploeg (je vijf kiezen), schema, pauze of einde
  if (scherm === 'schema' && !toernooi) scherm = 'menu';
  T = TEKST[taal]; document.documentElement.lang = taal; const menu = fase === 'menu', nu = pauze ? 'pauze' : fase === 'einde' ? 'einde' : menu ? scherm : '', op = !!nu, w = stand[0] > stand[1], beker = soort === 'beker', start = nu === 'menu';
  $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('taal').hidden = $('geluid').hidden = !(start || nu === 'pauze'); $('geluid').textContent = geluid ? T.aan : T.uit; zetGroot(start || nu === 'pauze'); $('appTip').hidden = !(start && isIphone && !alsApp); $('appTip').textContent = T.appTip; $('scherm').hidden = !op; $('scherm').className = start ? 'menu' : nu; $('bord').hidden = $('meter').hidden = $('stop').hidden = op; $('touch').hidden = op || !opTouch; $('meterNaam').textContent = T.meter; $('ari').hidden = !(start || nu === 'einde' && kampioen);
  $('tegen').textContent = tegen.kort; $('tegen').style.background = tegen.shirt; $('tegen').style.color = tegen.nr; $('tegenLogo').src = beeld('logos/' + tegen.logo).src;
  $('kiezer').hidden = !start; $('ploeg').hidden = !(start || nu === 'ploeg'); $('bank').hidden = nu !== 'ploeg'; $('schema').hidden = nu !== 'schema'; $('shirtLabel').textContent = T.shirt; $('ploegLabel').textContent = T.vijf; $('ploegLabel').hidden = !start;
  document.querySelectorAll('#shirts button').forEach((b, i) => { b.lastChild.textContent = SHIRTS[i][taal]; b.setAttribute('aria-pressed', i === shirt); }); if (start || nu === 'ploeg') tekenPloeg(nu === 'ploeg'); if (nu === 'schema') tekenSchema();
  const knop = (id, t) => { $(id).hidden = !t; $(id).textContent = t || ''; }, uitleg = start || pauze; $('uitleg').hidden = !uitleg; if (uitleg) $('uitleg').replaceChildren(...(pauze && soort === 'twee' ? T.uitlegTwee : opTouch ? T.uitlegVinger : T.uitleg).map(([a, b]) => maak('div', '', maak('b', '', a), b)));
  const zet = (titel, tekst, a, b, e) => { $('titel').textContent = titel; $('tekst').textContent = tekst; $('tekst').hidden = !tekst; knop('knop', a); knop('knop2', b); knop('knop3', e); };
  if (pauze) zet(T.pauze, (opTouch ? T.zonderVinger : T.zonder) + ' ' + T.rookUitleg, T.speel, T.menu);
  else if (start) zet(T.start, '', toernooi ? T.ga : T.beker, T.oefen, opTouch ? '' : T.twee);
  else if (nu === 'ploeg') zet(T.kiesVijf, T.wie + T.plaatsen[plaats].toLowerCase() + '.' + (metAri ? '' : ' ' + T.opSlot), T.klaar);
  else if (nu === 'schema') zet(T.rondes[toernooi.ronde], '', T.speelTegen + PLOEGEN[toernooi.slots[toernooi.ronde][1]].naam, T.menu);
  else if (nu === 'einde') {
    const tel = {}; makers.forEach(m => tel[m] = (tel[m] || 0) + 1); const wie = Object.entries(tel).map(([n, k]) => n + (k > 1 ? ' ' + k : '')).join(', ');
    zet(soort === 'twee' ? (w ? 'FC Ariba' : tegen.naam) + T.wint : kampioen ? T.kampioen : w ? T.gewonnen : beker ? T.uitgeschakeld : T.verloren,
      'FC Ariba ' + stand.join(' - ') + ' ' + tegen.naam + '. ' + (wie ? 'Goals: ' + wie + '. ' : '') + T.schoten + ' ' + schoten.join(' - ') + '. ' + (soort === 'twee' ? '' : kampioen ? T.ariErbij : !w ? T.tips[tip] : ''), beker ? kampioen ? T.opnieuw : w ? T.verder : T.revanche : T.nogeens, T.menu);
  } hudOud = '';
}
const kaartje = (s, onder, klas) => { const b = maak('button', klas, plaat('koppen/' + s.nr), maak('b', '', onder), maak('span', '', s.naam)); b.type = 'button'; return b; };
function tekenPloeg(kiezen) {                         // boven je vijf, eronder alle spelers
  $('vijf').replaceChildren(...vijf.map((nr, i) => { const b = kaartje(SPELERS.find(s => s.nr === nr), T.plaatsen[i]); if (kiezen) b.setAttribute('aria-pressed', i === plaats); b.onclick = () => { plaats = i; scherm = 'ploeg'; zetTeksten(); }; return b; }));
  if (kiezen) $('bank').replaceChildren(...SPELERS.map(s => { const op = s.slot && !metAri, b = kaartje(s, '#' + s.nr, vijf.includes(s.nr) ? 'speelt' : ''); b.disabled = op; b.onclick = () => { const j = vijf.indexOf(s.nr); if (j >= 0) vijf[j] = vijf[plaats]; vijf[plaats] = s.nr; bewaar('street-vijf', vijf); if (j < 0) plaats = (plaats + 1) % 5; zetTeksten(); }; return b; }));
}
function tekenSchema() {                              // drie kolommen: kwartfinales, halve finales, finale
  const rij = (r, i, s) => { const n = toernooi.slots[r]?.[i], u = toernooi.uit[r]?.[i >> 1]; if (n === undefined) return maak('div', 'leeg', maak('i')); const p = PLOEGEN[n], l = n < 0 ? maak('img') : plaat('logos/' + p.logo); if (n < 0) l.src = $('logo').src; l.alt = ''; const e = maak('div', (n < 0 ? 'wij ' : '') + (u && u[i % 2] < u[1 - i % 2] ? 'eruit' : ''), l, maak('span', '', n < 0 ? 'Ariba' : p.kort)); if (u) e.append(maak('b', '', String(u[i % 2]))); return e; };
  $('schema').replaceChildren(...[4, 2, 1].map((m, r) => maak('div', 'ronde', ...Array.from({ length: m }, (_, i) => maak('div', 'duel' + (r === toernooi.ronde && !i ? ' nu' : ''), rij(r, 2 * i), rij(r, 2 * i + 1))))));
}
let hudOud = ''; function hud() { const r = Math.max(0, Math.ceil(I.helft * 2 - klok)), k = goud ? T.kort : (r / 60 | 0) + ':' + String(r % 60).padStart(2, '0'), h = stand.join('-') + k + meter[0].toFixed(2) + (fase === 'opkomst'); if (h === hudOud) return; hudOud = h; $('stand').textContent = stand[0] + ' - ' + stand[1]; $('klok').textContent = k; $('bord').style.opacity = $('meter').style.opacity = fase === 'opkomst' ? 0 : 1; $('vol').style.width = meter[0] * 100 + '%'; $('meter').classList.toggle('klaar', meter[0] >= 1); }
function tekenShirts() { document.querySelectorAll('#shirts canvas').forEach((d, i) => { const x = d.getContext('2d'); x.setTransform(5.4, 0, 0, 5.4, 0, 0); x.clearRect(0, 0, 40, 40); x.translate(15, 34); lijf(x, { wie: SPELERS[[7, 9, 12][i]] }, SHIRTS[i], .25, { loop: 0, blij: 1 }); }); }
function maat() { const w = doek.clientWidth, h = doek.clientHeight; if (!w || !h) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); doek.width = w * D; doek.height = h * D; staand = h > w * 1.05; S = staand ? Math.max(w / 196, h / 440) : Math.max(h / 228, w / 400); fans = []; doekVel = null; bouwWereld(); cam.x = X(bal.u, bal.v); cam.y = Y(bal.u, bal.v); }
const toets = {}; let stok = null, vinger = null, trucV = null, tikje = false, tikT = false;      // tikje: ook een heel korte tik telt mee
function invoer() {
  const a = ctrl[0], b = ctrl[1], twee = soort === 'twee', r = (l, r, o, n) => { let x = (r ? 1 : 0) - (l ? 1 : 0), y = (n ? 1 : 0) - (o ? 1 : 0); return x && y ? [x * .707, y * .707] : [x, y]; };
  const wz = r(toets.q || toets.a, toets.d, toets.z || toets.w, toets.s), pl = r(toets.ArrowLeft, toets.ArrowRight, toets.ArrowUp, toets.ArrowDown); let p1 = twee || wz[0] || wz[1] ? wz : pl; if (stok) { const dx = stok.x - stok.x0, dy = stok.y - stok.y0, d = Math.hypot(dx, dy); p1 = d < 9 ? [0, 0] : [dx / d, dy / d]; }
  for (const [k, p] of [[a, p1], [b, twee ? pl : [0, 0]]]) { k.u = staand ? -p[1] : p[0]; k.v = staand ? p[0] : p[1]; }
  a.ruw = !!(toets[' '] || vinger !== null || tikje || !twee && toets.Enter); a.ruwT = !!(toets.e || trucV !== null || tikT || !twee && toets.x); b.ruw = twee && !!toets.Enter; b.ruwT = twee && !!toets.Backspace; tikje = tikT = false;
}
let vorige = 0, rest = 0;
function lus(nu) {
  const dt = Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu; if (!pauze && wereld) { rest += dt; invoer(); while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; } hud(); teken(dt); }
  if (opTouch) { const met = bal.eig && bal.eig === ctrl[0].sp; for (const [id, t] of [['actie', met ? T.knopPas : T.knopTackle], ['truc', met ? T.knopTruc : T.knopWissel]]) if ($(id).textContent !== t) $(id).textContent = t; } requestAnimationFrame(lus);
}
function zetPauze(aan) { if (fase === 'menu' || fase === 'einde') return; pauze = aan; stok = vinger = trucV = null; for (const k in toets) toets[k] = false; zetTeksten(); }
const los = () => document.activeElement?.blur();
const naarMenu = s => { scherm = s; begin('demo'); };
$('knop').onclick = () => {
  if (fase === 'einde') { if (sinds < .5) return; if (soort !== 'beker') begin(soort); else { if (!toernooi) nieuwToernooi(); naarMenu('schema'); } } else if (pauze) zetPauze(false);
  else if (scherm === 'ploeg') { scherm = 'menu'; nieuweSpelers(); zetAftrap(0, true); zetTeksten(); } else if (scherm === 'schema') begin('beker'); else { if (!toernooi) nieuwToernooi(); scherm = 'schema'; zetTeksten(); } $('scherm').scrollTop = 0; los();
};
$('knop2').onclick = () => { if (fase === 'menu' && scherm === 'menu') begin('oefen'); else naarMenu('menu'); los(); }; $('knop3').onclick = () => { begin('twee'); los(); }; $('stop').onclick = () => zetPauze(true);
$('groot').onclick = () => { wisselGroot(); los(); }; for (const x of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(x, () => zetTeksten());
$('geluid').onclick = () => { geluid = !geluid; zetTeksten(); los(); }; $('taal').onclick = () => { taal = taal === 'nl' ? 'en' : 'nl'; try { localStorage.setItem('arcade-taal', taal); } catch {} zetTeksten(); los(); };
document.querySelectorAll('#shirts button').forEach((b, i) => b.onclick = () => { shirt = i; bewaar('street-shirt', i); kits[0] = SHIRTS[i]; zetTeksten(); });
const naamToets = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
addEventListener('keydown', e => { const k = naamToets(e); if (k === 'p' || k === 'Escape') { if (!e.repeat) zetPauze(!pauze); return; } const speelt = fase !== 'menu' && fase !== 'einde' && !pauze; if ((k.startsWith('Arrow') || k === ' ' || k === 'Enter' || k === 'Backspace') && speelt) e.preventDefault(); if (speelt) { toets[k] = true; if (!e.repeat) { if (k === ' ') tikje = true; if (k === 'e' || k === 'x' && soort !== 'twee') tikT = true; } } });
addEventListener('keyup', e => { toets[naamToets(e)] = false; });
const veld = $('spel'); veld.addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,#scherm') || fase === 'menu' || fase === 'einde' || pauze) return; e.preventDefault(); if (e.pointerType === 'mouse') { vinger = e.pointerId; tikje = true; return; }
  if (e.clientX < innerWidth / 2) { if (!stok) { stok = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; zetStok(); } return; } const r = $('truc').getBoundingClientRect(); if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < r.width * .68) { trucV = e.pointerId; tikT = true; $('truc').classList.add('in'); } else { vinger = e.pointerId; tikje = true; $('actie').classList.add('in'); }
});
function zetStok() { const s = $('stok'), b = $('bol'); if (!stok) { s.style.left = s.style.top = b.style.transform = ''; return; } s.style.left = stok.x0 + 'px'; s.style.top = stok.y0 + 'px'; const dx = stok.x - stok.x0, dy = stok.y - stok.y0, d = Math.hypot(dx, dy) || 1, m = Math.min(1, 34 / d); b.style.transform = `translate(${dx * m}px,${dy * m}px)`; }
veld.addEventListener('pointermove', e => { if (stok?.id !== e.pointerId) return; stok.x = e.clientX; stok.y = e.clientY; const dx = stok.x - stok.x0, dy = stok.y - stok.y0, d = Math.hypot(dx, dy); if (d > 48) { stok.x0 = stok.x - dx / d * 48; stok.y0 = stok.y - dy / d * 48; } zetStok(); });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { if (stok?.id === e.pointerId) { stok = null; zetStok(); } if (vinger === e.pointerId) { vinger = null; $('actie').classList.remove('in'); } if (trucV === e.pointerId) { trucV = null; $('truc').classList.remove('in'); } });
veld.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => zetPauze(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) zetPauze(true); });
const LOGO = 1;                                        // hoe groot het logo in de middencirkel staat
for (const s of SPELERS) beeld('koppen/' + s.nr); for (const p of PLOEGEN) beeld('logos/' + p.logo); nieuweSpelers(); maat(); begin('demo'); tekenShirts(); new ResizeObserver(maat).observe(doek); $('logo').addEventListener('load', bouwWereld); document.fonts?.load('10px "Bebas Neue"').then(() => { bouwWereld(); tekenShirts(); }).catch(() => {}); requestAnimationFrame(lus);
