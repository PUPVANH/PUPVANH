// Touchdown — gewone JavaScript, geen bouwstap.
// Instellingen, ploegen, spelkaarten en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  helft: 60,           // speeltijd per helft (seconden, de klok loopt enkel tijdens het spel)
  ronden: [0.2, 0.5, 0.7],   // sterkte van de tegenstander: halve finale, divisietitel, Champignon Bowl
  loper: 61,           // snelheid van wie met de bal loopt
  verdediger: 63,      // snelheid van een verdediger
  bal: 180,            // hoe snel een pass vliegt
  hard: 0.6,           // zo lang moet je de gooiknop inhouden voor een keiharde pass (seconden)
  opkomst: true,       // Tribez komt voor de match op door de opblaastunnel
  sprint: 1.24,        // zoveel sneller loop je met de sprintknop
  sprintDuur: 1.5,     // zo lang kan je sprinten per beurt (seconden)
  trucKans: 0.6,       // kans dat er een truckaart bij je vier kaarten zit
  sprong: 0.45,        // hoe lang je over iemand springt (seconden)
  sprongPauze: 1.3     // zo lang wachten voor je opnieuw kan springen
};
// De ploegen. div = divisie in de play-offs (elke divisie telt er vier), logo = beeldbestand, vak = tekst in het eindvak.
// helm, streep, shirt, broek, masker (rooster van de helm), nummer en rand (randje rond het nummer) zijn kleuren.
// patroon: 'camo' = legerprint, 'banen' = verticale banen. tunnel = deze ploeg krijgt een opkomst door de opblaastunnel.
// club = [vlak, letters] voor eindvak en scorebord, als dat anders moet dan shirt en streep.
const PLOEGEN = [
  { naam: 'Tribez',        vak: 'IZEGHEM TRIBEZ',  div: 'west', logo: 'logo.png',               helm: '#f1edee', streep: '#7a0823', shirt: '#f1edee', broek: '#7a0823', masker: '#7a0823', nummer: '#7a0823', rand: '#ffffff', club: ['#7a0823', '#f4f0f2'], tunnel: true },
  { naam: 'Kroket',        vak: 'F.C. KROKET',     div: 'west', logo: 'logo-kroket.webp',       helm: '#d9520f', streep: '#fbf6ee', shirt: '#dc5410', broek: '#f1ede6', masker: '#fbf6ee', nummer: '#ffffff', rand: '#4a2010' },
  { naam: 'Schellekes',    vak: 'DE SCHELLEKES',   div: 'west', logo: 'logo-schellekes.webp',   helm: '#54187c', streep: '#f2bd3a', shirt: '#54187c', broek: '#3f1160', masker: '#f2bd3a', nummer: '#f6efe2', rand: '#c8921c', patroon: 'banen' },
  { naam: 'Klavertje Vier', vak: 'KLAVERTJE VIER', div: 'west', logo: 'logo-klavertje.webp',    helm: '#0b6236', streep: '#f3efe6', shirt: '#0d6638', broek: '#efebe3', masker: '#f3efe6', nummer: '#f7f3ea', rand: '#063a1f' },
  { naam: 'Matrakken',     vak: 'DE MATRAKKEN',    div: 'oost', logo: 'logo-matrakken.webp',    helm: '#1b2c63', streep: '#e6f500', shirt: '#1b2c63', broek: '#16244f', masker: '#3b4a7c', nummer: '#f4f4f6', rand: '#0b1330' },
  { naam: 'Spuiters',      vak: 'DE SPUITERS',     div: 'oost', logo: 'logo-spuiters.webp',     helm: '#b8141f', streep: '#f4e21c', shirt: '#b8141f', broek: '#232126', masker: '#232126', nummer: '#fbf7ea', rand: '#1a1010' },
  { naam: 'Streepkes',     vak: 'DE STREEPKES',    div: 'oost', logo: 'logo-streepkes.webp',    helm: '#46502f', streep: '#e8d2a2', shirt: '#46502f', broek: '#36402a', masker: '#1f221a', nummer: '#f0dcb0', rand: '#15180f', patroon: 'camo' },
  { naam: 'Kampioentjes',  vak: 'DE KAMPIOENTJES', div: 'oost', logo: 'logo-kampioentjes.webp', helm: '#f4bd12', streep: '#125037', shirt: '#f4bd12', broek: '#145038', masker: '#125037', nummer: '#0f4530', rand: '#fdf6df' }
];
const DIVISIES = { west: { nl: 'Divisie West', en: 'West division' }, oost: { nl: 'Divisie Oost', en: 'East division' } };

// Aanvalskaarten. a = ontvanger boven, b = ontvanger onder, c = de zevende man.
// plek = waar de zevende man start: 'te' = tight end onder, 'teb' = tight end boven, 'rb' = running back naast de quarterback.
// Heeft een passkaart geen c, dan blijft hij staan om te blokken. Bij een loopkaart krijgt hij de bal (behalve bij zelf).
// schijn = eerst doen alsof je loopt (de vrije man trapt erin), zelf = de quarterback loopt zelf.
// Elke stap is [meter vooruit, meter opzij]; opzij + = naar het midden, - = naar de zijlijn.
const AANVAL = [
  { nl: 'Door het midden', en: 'Up the middle', loop: [0, 0] },
  { nl: 'Buitenom boven',  en: 'Sweep top',     loop: [2, -7] },
  { nl: 'Buitenom onder',  en: 'Sweep bottom',  loop: [2, 7] },
  { nl: 'Allebei diep',    en: 'Go deep',       a: [[30, 0]], b: [[30, 1]], plek: 'rb' },
  { nl: 'Kort en terug',   en: 'Quick hooks',   a: [[8, 0], [-3, 3]], b: [[8, 0], [-3, 3]], plek: 'te', c: [[12, 0], [5, 3]] },
  { nl: 'Kruisen',         en: 'Crossers',      a: [[5, 0], [6, 14]], b: [[9, 0], [4, 14]], plek: 'rb' },
  { nl: 'Naar de lijn',    en: 'Sideline outs', a: [[9, 3], [1, -4]], b: [[6, 3], [1, -4]], plek: 'te', c: [[14, 2]] },
  { nl: 'Diep en kort',    en: 'High and low',  a: [[26, 2]], b: [[6, 0], [2, 9]], plek: 'te' },
  { nl: 'Schuin diep',     en: 'Deep slants',   a: [[10, 0], [16, 6]], b: [[4, 0], [10, 7]], plek: 'rb', c: [[4, -5], [5, -2]] },
  { nl: 'Zigzag',          en: 'Zigzag',        a: [[7, 5], [14, -5]], b: [[7, 5], [12, 4]], plek: 'te', c: [[5, 0], [1, -5]] },
  { nl: 'Dubbele uitval',  en: 'Out and up',    a: [[7, 3], [1, -4], [22, 0]], b: [[7, 3], [1, -4], [22, 0]], plek: 'rb', c: [[3, -4], [5, -2]] },
  { nl: 'Naar het hoekje', en: 'Corner route',  a: [[11, 4], [14, -6]], b: [[5, 0], [2, 8]], plek: 'te', c: [[8, 1], [3, 6]] },
  { nl: 'De schaar',       en: 'Scissors',      a: [[9, 0], [15, 11]], b: [[7, 4], [16, -4]], plek: 'rb', c: [[6, 2], [3, 3]] },
  { nl: 'Dwars over',      en: 'Drag and post', a: [[3, 2], [3, 14]], b: [[13, 0], [14, 6]], plek: 'te' },
  { nl: 'Diepe haak',      en: 'Comebacks',     a: [[16, 0], [-4, 3]], b: [[16, 0], [-4, 3]], plek: 'rb', c: [[5, -4], [1, -3]] },
  { nl: 'Kort naar buiten', en: 'Quick outs',   a: [[4, 4], [1, -5]], b: [[4, 4], [1, -5]], plek: 'te', c: [[10, 1], [18, 3]] },
  { nl: 'Wiel',            en: 'Wheel',         a: [[5, 6], [3, 3]], b: [[2, -2], [28, 0]], plek: 'teb', c: [[7, 0], [2, 7]] },
  { nl: 'Schijnloop diep', en: 'Fake run, deep', schijn: true, a: [[12, 0], [18, 5]], b: [[5, 0], [6, 9]], plek: 'te' },
  { nl: 'Schijnloop kort', en: 'Fake run, short', schijn: true, a: [[8, 0], [6, 10]], b: [[24, 1]], plek: 'te', c: [[4, 0], [3, 8]] },
  { nl: 'Tight end diep',  en: 'Tight end seam', plek: 'te', a: [[6, 0], [2, 6]], b: [[4, 2], [1, -4]], c: [[8, 0], [20, 3]] },
  { nl: 'Uitwijkbal',      en: 'Back in the flat', plek: 'rb', a: [[20, 3]], b: [[18, 5]], c: [[1, -6], [5, -2]] },
  { nl: 'Tight end rond',  en: 'Tight end around', loop: [2, -8], plek: 'te' },
  { nl: 'Quarterback loopt', en: 'QB keeper',   loop: [3, -5], zelf: true, plek: 'teb' },
  { nl: 'Schuin door boven', en: 'Off tackle top', loop: [2, -3.5] },
  { nl: 'Schuin door onder', en: 'Off tackle low', loop: [2, 3.5] }
];
// Truckaarten. truc = wie de bal na elkaar krijgt: [vanaf seconde, wie] (qb, a, b of c). gooit = de laatste mag nog gooien.
// pad = waar iemand eerst naartoe loopt: [meter voor (+) of achter (-) de lijn, plaats in de breedte van 0 boven tot 160 onder].
// qb = route van de quarterback als hij zelf ontvanger wordt, geschreven zoals pad.
const TRUCS = [
  { nl: 'Vlooienbal', en: 'Flea flicker', plek: 'rb', gooit: true, truc: [[.25, 'c'], [.85, 'qb']], pad: { c: [[-2, 86]], qb: [[-6, 78]] }, a: [[34, 2]], b: [[13, 0], [10, 8]] },
  { nl: 'Champignon Special', en: 'Champignon Special', plek: 'rb', gooit: true, truc: [[.25, 'c'], [.8, 'a']], pad: { c: [[-5, 58]], a: [[-6, 40], [-6, 74]] }, qb: [[9, 126], [28, 138]], b: [[24, 3]] },
  { nl: 'Loper gooit', en: 'Halfback pass', plek: 'rb', gooit: true, truc: [[.25, 'c']], pad: { c: [[-5, 116]] }, a: [[14, 0], [14, 9]], b: [[8, 3], [22, -3]] },
  { nl: 'Dubbele wissel', en: 'Reverse', plek: 'rb', truc: [[.25, 'c'], [.8, 'a']], pad: { c: [[-5, 56]], a: [[-6, 38], [-6, 92]] }, b: [[3, 0]] },
  { nl: 'Vrijheidsbeeld', en: 'Statue of Liberty', plek: 'rb', truc: [[.95, 'c']], pad: { qb: [[-7, 78]], c: [[-6, 92]] }, a: [[26, 0]], b: [[26, 0]] }
];
// Verdedigingskaarten. diep = hoe ver de twee dekkers en de vrije man achter de lijn staan, lb = hoe ver de linebacker staat (meter).
const VERDEDIGING = [
  { nl: 'Man op man',    en: 'Man to man',  soort: 'man',  diep: [4, 12], lb: 5 },
  { nl: 'Druk zetten',   en: 'Blitz',       soort: 'druk', diep: [4, 9],  lb: 2 },     // de linebacker stormt mee
  { nl: 'Diep blijven',  en: 'Stay deep',   soort: 'diep', diep: [9, 17], lb: 6 },
  { nl: 'Loop stoppen',  en: 'Stop the run', soort: 'loop', diep: [3, 5], lb: 3 },
  { nl: 'Dubbel boven',  en: 'Double top',  soort: 'man',  diep: [4, 10], lb: 5, dubbel: 4 },   // twee man op de bovenste ontvanger
  { nl: 'Dubbel onder',  en: 'Double bottom', soort: 'man', diep: [4, 10], lb: 5, dubbel: 5 }
];
const TEKST = {
  nl: {
    naam: 'Touchdown', aan: 'Geluid aan', uit: 'Geluid uit', start: 'Kies je ploeg',
    uitleg: 'American football, maar simpel. Je krijgt 4 beurten om 10 meter vooruit te raken. Lukt dat, dan krijg je er 4 nieuwe. Breng de bal tot in het eindvak.',
    speel: 'Play-offs', verderPO: 'Verder met de play-offs', twee: '2 spelers', terug: 'Terug', verder: 'Verder', opnieuw: 'Revanche', menu: 'Menu', nieuwPO: 'Nieuwe play-offs', winst: 'Gewonnen!', verlies: ' winnen',
    ronden: ['Divisie, halve finale', 'Divisietitel', 'Champignon Bowl'], door: ['Jullie staan in de strijd om de divisietitel.', 'De divisietitel is binnen. Op naar de Champignon Bowl!'],
    verliesTekst: 'Je mag de match overdoen.', kampioen: 'De Champignon Bowl is van jou', kampioenTekst: 'Drie keer gewonnen, en de lekkerste beker van het land.', pauze: 'Pauze', speelDoor: 'Speel verder', stop: 'Stop de match',
    beurt: (n, m) => `Beurt ${n} van 4 · nog ${m}`, meter: n => n + ' meter', doel: 'tot het eindvak', verlengd: 'Extra',
    kiesA: 'Jij valt aan. Kies een spel.', kiesV: 'Jij verdedigt. Wat gaan zij doen?', kies2: 'Kies allebei een kaart: links ZQSD, G en E, rechts pijltjes, L en O.',
    hQB: ['Loop naar een ontvanger en druk op spatie: hij krijgt de bal. Tik = zacht, inhouden = hard.', 'Loop naar een ontvanger en druk op Gooi: hij krijgt de bal. Tik = zacht, inhouden = hard.'],
    hLoop: ['Loop met de pijltjes. X inhouden: sprinten. Spatie: springen.', 'Links: lopen. Sprint: inhouden. Spring: over een tegenstander.'],
    hVer: ['Jij bent de speler met de ring. Spatie: duiken. O: andere speler.', 'Jij bent de speler met de ring. Duik: tackelen. Wissel: andere speler.'],
    hTrap: ['Spatie als de pijl tussen de palen staat.', 'Tik als de pijl tussen de palen staat.'],
    gooi: 'Gooi', knopWissel: 'Wissel', sprint: 'Sprint', truc: 'Truc', schud: 'Andere kaarten', vuur: 'In vuur!', spring: 'Spring', duik: 'Duik', trap: 'Trap', veldgoal: 'Trap op doel', wegtrappen: 'Wegtrappen', punten3: '3 punten',
    td: 'Touchdown!', nieuw: '4 nieuwe beurten!', mis: 'Niet gevangen', int: 'Onderschept!', sack: 'Gevloerd!', wissel: 'Balverlies', goed: 'Raak!', ernaast: 'Ernaast', safety: 'Safety! 2 punten', rust: 'Rust', extra: 'Gelijk! Wie eerst scoort, wint', einde: 'Afgelopen'
  },
  en: {
    naam: 'Touchdown', aan: 'Sound on', uit: 'Sound off', start: 'Pick your team',
    uitleg: 'American football, kept simple. You get 4 downs to move the ball 10 yards. Make it and you get 4 more. Carry the ball into the end zone.',
    speel: 'Play-offs', verderPO: 'Continue the play-offs', twee: '2 players', terug: 'Back', verder: 'Continue', opnieuw: 'Rematch', menu: 'Menu', nieuwPO: 'New play-offs', winst: 'You win!', verlies: ' win',
    ronden: ['Division semi-final', 'Division title', 'Champignon Bowl'], door: ["You're through to the division title game.", 'The division is yours. Next stop: the Champignon Bowl!'],
    verliesTekst: 'You can replay the game.', kampioen: 'The Champignon Bowl is yours', kampioenTekst: 'Three wins and the tastiest trophy around.', pauze: 'Paused', speelDoor: 'Keep playing', stop: 'Leave the game',
    beurt: (n, m) => `Down ${n} of 4 · ${m} to go`, meter: n => n + (n === 1 ? ' yard' : ' yards'), doel: 'goal', verlengd: 'Extra',
    kiesA: "You're on offense. Pick a play.", kiesV: "You're on defense. What will they do?", kies2: 'Both pick a card: left WASD, G and E, right arrows, L and O.',
    hQB: ['Run towards a receiver and press space: he gets the ball. Tap = soft, hold = hard.', 'Run towards a receiver and press Throw: he gets the ball. Tap = soft, hold = hard.'],
    hLoop: ['Run with the arrows. Hold X: sprint. Space: jump.', 'Left: run. Sprint: hold. Jump: over a defender.'],
    hVer: ["You're the player with the ring. Space: dive. O: switch player.", "You're the player with the ring. Dive: tackle. Switch: other player."],
    hTrap: ['Press space when the arrow is between the posts.', 'Tap when the arrow is between the posts.'],
    gooi: 'Throw', knopWissel: 'Switch', sprint: 'Sprint', truc: 'Trick', schud: 'New cards', vuur: 'On fire!', spring: 'Jump', duik: 'Dive', trap: 'Kick', veldgoal: 'Field goal', wegtrappen: 'Punt', punten3: '3 points',
    td: 'Touchdown!', nieuw: 'First down!', mis: 'Incomplete', int: 'Intercepted!', sack: 'Sacked!', wissel: 'Turnover', goed: "It's good!", ernaast: 'Missed', safety: 'Safety! 2 points', rust: 'Half time', extra: 'Tied! Next score wins', einde: 'Full time'
  }
};

const MAP = document.currentScript.src.replace(/[^/]*$/, '');   // de beelden staan naast dit bestand

/* ============================================================
   2. TOESTAND
   Het veld: x van 0 tot 960, y van 0 tot 160. Eén meter (yard) = 8.
   Eindvakken: 0-80 en 880-960. Ploeg 0 valt aan naar rechts, ploeg 1 naar links.
   fase: kaart > klaar > spel > fluit > kaart ... (trap = op doel, punt = wegtrappen, einde = uitslag)
   ============================================================ */
const I = INSTELLINGEN, M = 8, BR = 160, $ = id => document.getElementById(id);
const doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let aanraak = matchMedia('(pointer:coarse)').matches;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), kies = l => l[Math.random() * l.length | 0], klem = (v, a, b) => Math.max(a, Math.min(b, v));
const afst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), dirVan = t => t ? -1 : 1, doelX = t => t ? 80 : 880, eigenX = t => t ? 880 : 80;
const bewaar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en', mijn = 0, po = null, scherm = 'start', pauze = false, bowl = false;
try { taal = localStorage.getItem('arcade-taal') || taal; mijn = klem(+localStorage.getItem('touchdown-club') || 0, 0, PLOEGEN.length - 1); po = JSON.parse(localStorage.getItem('touchdown-playoff')); if (po && (po.orde?.length !== PLOEGEN.length || po.uit?.length !== 3)) po = null; } catch {}
let T = TEKST[taal], geluid = true, demo = true, cpu = [true, true], ploeg = [0, 1], sterk = [.5, .5], punten = [0, 0], helft = 1, klok = 0, extra = false;
let fase = 'fluit', sinds = 0, tijd = 0, wacht = 0, volgende = null, att = 0, los = 280, eerste = 360, beurt = 1;
let P = [], bal = { x: 280, y: 80, wie: null, lucht: null }, spel = null, verd = null, stuur = [null, null], doelwit = null, sindsSnap = 0, overLijn = false, terug = false;
let werper = null, trucNr = 0, trucKlaar = 99;          // wie mag gooien, hoe ver de truc zit, en wanneer ze rond is
let tempo = 1, moment = 0;                             // snelheid van de tijd (slow motion) en hoe lang die nog duurt
let energie = [1, 1], vuur = [0, 0], brand = [0, 0], vuurRoep = -1, vlammen = [], recent = [], geschud = false, kijkNu = null;
let laad = 0;                                          // hoe lang de gooiknop al ingehouden wordt
let kaarten = [[], []], gekozen = [null, null], cursor = [0, 0], trap = null, camX = 280, schud = 0, stof = [], ai = {}, hintTeller = {}, gewonnen = false;
const invoer = [{ x: 0, y: 0, druk: false }, { x: 0, y: 0, druk: false }];
const mens = t => !cpu[t];
const naam = t => PLOEGEN[ploeg[t]].naam;

// ---- Play-offs: 8 ploegen, 3 ronden. po.orde = de loting (eerst west, dan oost), po.uit[ronde][match] = [punten, punten]
const duel = (r, m) => r ? [winnaar(r - 1, 2 * m), winnaar(r - 1, 2 * m + 1)] : [po.orde[2 * m], po.orde[2 * m + 1]];
const winnaar = (r, m) => { const u = po.uit[r][m]; return u ? duel(r, m)[u[0] > u[1] ? 0 : 1] : null; };
const rondeNu = () => po.uit.findIndex((u, r) => u.filter(Boolean).length < 4 >> r);              // -1 = gedaan
const mijnMatch = r => { for (let m = 0; m < 4 >> r; m++) if (duel(r, m).includes(po.ik)) return m; };
const bewaarPO = () => bewaar('touchdown-playoff', JSON.stringify(po));
function nieuwePO() { const trek = d => PLOEGEN.map((p, i) => i).filter(i => PLOEGEN[i].div === d).sort(() => rnd() - .5); po = { ik: mijn, orde: [...trek('west'), ...trek('oost')], uit: [[], [], []] }; bewaarPO(); }
function noteerWinst() {                               // jouw uitslag, en de andere matchen van die ronde worden geloot
  const r = rondeNu(), mm = mijnMatch(r); for (let m = 0; m < 4 >> r; m++) { if (m === mm) po.uit[r][m] = duel(r, m)[0] === po.ik ? [...punten] : [punten[1], punten[0]]; else { const l = [6, 7, 10, 13, 14, 17, 20, 21, 24, 27, 28].sort(() => rnd() - .5); po.uit[r][m] = [l[0], l[1]]; } } bewaarPO();
}
const clubKleur = t => PLOEGEN[ploeg[t]].club || [PLOEGEN[ploeg[t]].shirt, PLOEGEN[ploeg[t]].streep];
const andere = () => kies(PLOEGEN.map((_, i) => i).filter(i => i !== mijn));

function begin(metTwee) {
  const r = metTwee ? 0 : rondeNu(), t = metTwee ? andere() : duel(r, mijnMatch(r)).find(i => i !== po.ik);
  demo = false; pauze = false; cpu = [false, !metTwee]; punten = [0, 0]; vuur = [0, 0]; brand = [0, 0]; recent = []; helft = 1; klok = I.helft; extra = false; hintTeller = {}; bowl = !metTwee && r === 2; matchNaam = metTwee ? '' : T.ronden[r];
  ploeg = [mijn, t]; sterk = [.6, metTwee ? .6 : I.ronden[r]]; maakBeelden(); toonMenu(''); toeter(); if (I.opkomst) startOpkomst(); else balVoor(0);
}
let matchNaam = '';
function demoMatch() {
  demo = true; bowl = false; cpu = [true, true]; ploeg = [mijn, andere()]; sterk = [.6, .5]; punten = [0, 0]; vuur = [0, 0]; brand = [0, 0]; helft = 1; klok = 1e9; extra = false; maakBeelden(); balVoor(0, 400);
}

// ---- Opkomst: Tribez loopt een voor een uit de opblaastunnel (tunnel.webp = alles, tunnel-voor.webp = zonder de donkere opening, die komt over de spelers)
const CATA = [76, 884], TUN = { y: -13, b: 122 };  // plaats van de tunnel (links of rechts), diepte, breedte
let opk = null, feest = null, zoom = 1, kijkY = 80, snippers = [];
function startOpkomst() {
  const t = [0, 1].find(t => PLOEGEN[ploeg[t]].tunnel); if (t === undefined) return naOpkomst(); const d = dirVan(t);
  fase = 'opkomst'; sinds = 0; P = []; trap = null; volgende = null; stof = []; snippers = []; bal = { x: CATA[t], y: -60, wie: null, lucht: null }; camX = CATA[t] + d * 20; verbergKaarten();
  opk = { t, k: 0, man: Array.from({ length: 11 }, (_, i) => ({ i: i % 7, start: 1.1 + i * .36, x: CATA[t] - 2, y: -36, loopt: i, uit: false, dx: CATA[t] + d * (6 + (i * 4 % 11) * 8), dy: 12 + (i * 7 % 11) * 8 })) };
}
function stapOpkomst(dt) {
  opk.k += dt; const t = opk.t;
  for (const m of opk.man) { if (opk.k < m.start) continue; const naar = m.y < TUN.y + 8 ? [CATA[t] - 2, TUN.y + 9] : [m.dx, m.dy], x = naar[0] - m.x, y = naar[1] - m.y, e = Math.hypot(x, y); m.er = m.y > TUN.y + 8 && e < 2; if (!m.er) { m.x += x / e * 62 * dt; m.y += y / e * 62 * dt; m.loopt += dt * 11; }
    if (!m.uit && m.y > TUN.y) { m.uit = true; if (m === opk.man[0]) { juich(); klank([392, 523, 659]); schud = .6; strooi(CATA[t] + dirVan(t) * 20, 15, t, 110); } else tik(180, .06); } }
  if (opk.k > 6.6 || (sinds > .4 && (invoer[0].druk || invoer[1].druk))) naOpkomst();
}
function naOpkomst() { opk = null; snippers = []; toeter(); if (matchNaam) roep(matchNaam); balVoor(0); }
// ---- Feestje na een touchdown
function startFeest(t) { const w = bal.wie, x = klem(w.x, 14, 946), y = klem(w.y, 14, 146); fase = 'feest'; sinds = 0; feest = { t, w, k: 0, x, y }; hintWeg(); for (const p of P) { const e = Math.hypot(p.x - x, p.y - y); if (p.t === t && e > 75) { p.x = klem(x + (p.x - x) / e * 75, 4, 956); p.y = klem(y + (p.y - y) / e * 75, 4, 156); } } strooi(x, y, t, 130); }
const strooi = (x, y, t, n) => { const kl = clubKleur(t); for (let i = 0; i < n; i++) snippers.push({ x: x + rnd(95, -95), y: y + rnd(50, -50), h: rnd(120, 45), v: rnd(34, 18), f: rnd(6), k: [...kl, '#ffffff'][i % 3] }); };
function stapFeest(dt) {
  feest.k += dt; let n = 0;
  for (const p of P) { if (p.t !== feest.t || p.neer > 0) { p.vx *= .97; p.vy *= .97; if (!p.neer) { p.x += p.vx * dt; p.y += p.vy * dt; } continue; } const h = n++ * 1.05, dx = p === feest.w ? feest.x : feest.x + Math.cos(h) * 21, dy = p === feest.w ? feest.y : klem(feest.y + Math.sin(h) * 15, 5, 156), x = dx - p.x, y = dy - p.y, e = Math.hypot(x, y); if (e > 3) { p.vx = x / e * 70; p.vy = y / e * 70; p.x += p.vx * dt; p.y += p.vy * dt; p.loopt += dt * 11; p.kijk = Math.sign(p.vx) || 1; p.feest = 0; } else { p.vx = p.vy = 0; p.feest = 1; p.kijk = Math.floor(feest.k * 2.2 + n * .5) % 2 ? 1 : -1; } }
  if (feest.k > (demo ? 1.6 : 4) || (feest.k > .8 && (invoer[0].druk || invoer[1].druk))) { fase = 'x'; snippers = []; feest = null; bal.wie = null; extra ? afgelopen() : startTrap(20, 1); }
}

function balVoor(t, x) {                               // ploeg t krijgt de bal
  att = t; los = x ?? eigenX(t) + dirVan(t) * 25 * M; beurt = 1; zetEerste(); nieuweBeurt();
}
function zetEerste() { const d = dirVan(att), g = doelX(att); eerste = los + d * 10 * M; if ((eerste - g) * d > 0) eerste = g; }
function nieuweBeurt() {
  if (klok <= 0 && !extra) return eindeHelft();
  if (extra && punten[0] !== punten[1]) return afgelopen();
  fase = 'kaart'; sinds = 0; gekozen = [null, null]; cursor = [0, 0];
  const v = 1 - att, afs = Math.round((dirVan(att) > 0 ? 960 - los : los) / M) + 7, trapKaart = afs <= 52 ? { trap: afs } : { punt: true };
  geschud = false; deelKaarten(trapKaart); kaarten[v] = [VERDEDIGING[3], ...VERDEDIGING.filter((_, i) => i !== 3).sort(() => rnd() - .5).slice(0, 3)].sort(() => rnd() - .5);
  stelOp(AANVAL[3], VERDEDIGING[0]);
  if (cpu[att]) gekozen[att] = cpuAanval(trapKaart); if (cpu[v]) gekozen[v] = kies(VERDEDIGING);
  toonKaarten(); if (cpu[0] && cpu[1]) wacht = .5;
}
// Vier kaarten: een loopspel, twee of drie passen en soms een truc. Wat je net zag, komt niet meteen terug.
function deelKaarten(trapKaart) {
  const vers = l => { const n = l.filter(k => !recent.includes(k.nl)); return (n.length > 2 ? n : l).slice().sort(() => rnd() - .5); }, p = vers(AANVAL.filter(k => !k.loop)), l = [p[0], vers(AANVAL.filter(k => k.loop))[0], rnd() < I.trucKans ? vers(TRUCS)[0] : p[2], beurt === 4 ? trapKaart || kaarten[att][3] : p[1]];
  kaarten[att] = l; recent = [...l.map(k => k.nl).filter(Boolean), ...recent].slice(0, 9);
}
function schudKaarten() { if (fase !== 'kaart' || geschud || cpu[att] || gekozen[att]) return; geschud = true; deelKaarten(); tik(700, .08); toonKaarten(); }     // een keer per beurt
function vuurBij(t, x) { if (brand[t]) return; vuur[t] = Math.min(1, vuur[t] + x); if (vuur[t] >= 1) { brand[t] = 3; vuurRoep = t; } }     // vol = 3 beurten in vuur
function cpuAanval(trapKaart) {
  const t = att, nog = Math.abs(eerste - los) / M;
  if (beurt === 4) {
    const achter = punten[1 - t] - punten[t], laat = helft === 2 && klok < 20;
    if (trapKaart.trap && trapKaart.trap < 48 && !(laat && achter > 3)) return trapKaart;
    if (!(laat && achter > 0) && nog > 1.5) return trapKaart;
  }
  if (rnd() < .1) return kies(TRUCS);
  return rnd() < (nog < 4 ? .55 : .3) ? kies(AANVAL.filter(k => k.loop)) : kies(AANVAL.filter(k => !k.loop));
}
function kiesKaart(t, i) {
  if (fase !== 'kaart' || cpu[t] || gekozen[t] || sinds < .25) return;
  gekozen[t] = kaarten[t][i]; piep(520, 760, .08, 'square', .05); toonKaarten();
}

function stelOp(kaart, vk) {                           // zet beide ploegen klaar rond de bal
  const d = dirVan(att), v = 1 - att, sA = I.loper, sV = I.verdediger; spel = kaart; verd = vk;
  const mk = (t, rol, dx, y, sp, meer) => ({ t, rol, x: los + d * dx, y, vx: 0, vy: 0, sp: sp * (cpu[t] ? .9 + .13 * sterk[t] : 1), kijk: dirVan(t), loopt: rnd(9), neer: 0, suf: 0, spring: 0, duik: 0, pauze: 0, houd: 0, los: kaart.loop || kaart.truc ? rnd(3.6, 1.7) : rnd(2.7, 1.2), huid: rnd(3) | 0, ...meer });
  const loop = kaart.loop, bx = kaart.loop && kaart.loop[1] < 0 ? 1 : -1;
  const rb = !(kaart.plek || 'rb').startsWith('te'), draagt = !!loop && !kaart.zelf, druk = vk.soort === 'druk', plek = rb ? (loop ? [-48, 80 + bx * 8] : [-38, 96]) : [-10, kaart.plek === 'teb' ? 44 : 116];
  P = [
    mk(att, 'qb', loop ? -24 : -36, 80, kaart.zelf ? sA - 3 : 52, { drager: !!kaart.zelf }),
    mk(att, 'blok', -10, 62, 45), mk(att, 'blok', -10, 80, 45), mk(att, 'blok', -10, 98, 45),
    mk(att, 'vang', -8, 20, sA - 3, { kant: 'a' }), mk(att, 'vang', -8, 140, sA - 3, { kant: 'b' }),
    mk(att, draagt || kaart.c || kaart.truc ? 'vang' : 'blok', ...plek, sA - (rb ? 0 : 3), { kant: 'c', drager: draagt, zeven: true }),
    mk(v, 'druk', 11, 62, 47), mk(v, 'druk', 11, 80, 47), mk(v, 'druk', 11, 98, 47),
    mk(v, 'dek', vk.diep[0] * M, 22, sV, { man: 4 }), mk(v, 'dek', vk.diep[0] * M, 138, sV, { man: 5 }),
    mk(v, druk ? 'dek' : 'vrij', vk.diep[1] * M, vk.soort === 'loop' ? 90 : 80, sV, { man: 6 }),
    mk(v, druk ? 'druk' : 'lb', vk.lb * M, druk ? 118 : vk.soort === 'loop' ? 70 : 81, sV - 2, { man: 6 })
  ];
  for (const p of P) if (p.rol === 'vang' && !loop && kaart[p.kant]) { let x = p.x, y = p.y; const bin = p.y < 80 ? 1 : -1; p.route = kaart[p.kant].map(([a, b]) => ({ x: x += d * a * M + (0), y: y = klem(y + bin * b * M, 7, 153) })); if (kaart[p.kant].length === 1) p.route.push({ x: x + d * 400, y }); }
  const wie = { qb: P[0], a: P[4], b: P[5], c: P[6] }; for (const k in kaart.pad || {}) wie[k].pad = kaart.pad[k].map(([a, y]) => ({ x: los + d * a * M, y }));
  if (kaart.truc && !kaart.gooit) P[5].route = null; werper = loop || kaart.truc ? null : P[0]; trucNr = 0; trucKlaar = kaart.truc ? 99 : 0; energie = [1, 1];
  bal = { x: los, y: 80, wie: null, lucht: null }; stuur = [null, null]; stuur[att] = P[0]; stuur[v] = P[13]; doelwit = P[4];
  sindsSnap = laad = 0; overLijn = terug = false; stof = []; ai = { denk: rnd(1.5, .9) + (1 - sterk[att]) * .5, kijk: 0, basis: 0 };
}
function naarLijn() {
  verbergKaarten(); const k = gekozen[att];
  if (k.trap) return startTrap(k.trap, 3);
  if (k.punt) { stelOp(AANVAL[3], VERDEDIGING[2]); fase = 'punt'; sinds = 0; const d = dirVan(att), x0 = los - d * 40; bal.lucht = { x0, y0: 80, x1: klem(los + d * rnd(46, 36) * M, 30, 930), y1: rnd(120, 40), t: 0, duur: 1.7, punt: true }; dof(); return; }
  stelOp(k, gekozen[1 - att]); fase = 'klaar'; sinds = 0; if (vuurRoep >= 0) { if (brand[vuurRoep]) { roep(T.vuur); ruis(1.2, .2, 500); juich(); } vuurRoep = -1; }
  hint(cpu[att] ? 'hVer' : k.loop || k.truc && !k.gooit ? 'hLoop' : 'hQB', cpu[att] ? 'v' : k.loop || k.truc && !k.gooit ? 'l' : 'q');
}

/* ============================================================
   3. HET SPEL: 120 kleine stapjes per seconde
   ============================================================ */
function stap(dt) {
  tijd += dt; sinds += dt; schud = Math.max(0, schud - dt * 3);
  for (const s of stof) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; } stof = stof.filter(s => s.t < .5);
  { const w = bal.wie || bal.lucht?.van; if (w && brand[w.t] && fase === 'spel' && !rustig && rnd() < dt * 60) vlammen.push({ x: (bal.lucht ? bal.x : w.x) + rnd(4, -4), y: (bal.lucht ? bal.y : w.y) + rnd(2, -2), h: bal.lucht ? 12 : rnd(16, 2), t: 0 }); } for (const v of vlammen) { v.t += dt; v.h += dt * 22; } vlammen = vlammen.filter(v => v.t < .45);
  leesInvoer(); for (const t of [0, 1]) { if (invoer[t].wissel) wissel(t, invoer[t].wissel); invoer[t].wissel = 0; }
  if (fase === 'kaart') {
    for (const t of [0, 1]) if (mens(t)) kaartToetsen(t);
    if (wacht > 0) wacht -= dt; else if (gekozen[0] && gekozen[1] && sinds > .3) naarLijn();
  } else if (fase === 'klaar') { if (sinds > 1.05) { fase = 'spel'; sinds = 0; bal.wie = P[0]; tik(300, .06); } }
  else if (fase === 'spel') { if (!extra) klok = Math.max(0, klok - dt); sindsSnap += dt; speel(dt); }
  else if (fase === 'opkomst') stapOpkomst(dt);
  else if (fase === 'feest') stapFeest(dt);
  else if (fase === 'punt') puntVlucht(dt);
  else if (fase === 'trap') trapStap(dt);
  else if (fase === 'fluit') { for (const p of P) { if (!p.neer) { p.vx *= .97; p.vy *= .97; p.x += p.vx * dt; p.y += p.vy * dt; } } if (sinds > wacht && volgende) { const f = volgende; volgende = null; wacht = 0; f(); } }
  for (const i of invoer) i.druk = false;
  for (const q of snippers) { q.h -= q.v * dt; q.f += dt * 5; q.x += Math.sin(q.f) * 9 * dt; } snippers = snippers.filter(q => q.h > 0);
  const dicht = opk || feest, mikt = magGooien() || (bal.lucht && !bal.lucht.punt), zd = dicht ? (VW > VH ? 1.75 : 1.7) : mikt ? (VW > VH ? .92 : .86) - (laad ? .05 : 0) : 1; zoom += (zd - zoom) * Math.min(1, dt * (dicht ? 3 : 5));
  if (dicht) { const x = opk ? CATA[opk.t] + dirVan(opk.t) * 20 : feest.x; kijkY = opk ? 12 : feest.y; camX += (x - camX) * Math.min(1, dt * 5); return; }
  const f = bal.wie || bal, vooruit = fase === 'spel' ? dirVan(bal.wie ? bal.wie.t : att) * (mikt ? Math.min(85, VW * .3) : Math.min(50, VW * .16)) : fase === 'kaart' || fase === 'klaar' ? dirVan(att) * Math.min(45, VW * .14) : 0;
  camX += (klem(f.x + vooruit, VW / 2 - 40, 1000 - VW / 2) - camX) * Math.min(1, dt * 5);
}
const magGooien = () => fase === 'spel' && !!werper && bal.wie === werper && !overLijn && !terug;
const vangers = () => P.slice(0, 7).filter(p => p.rol === 'vang' && p !== werper && (p.route || !spel.truc));            // wie de bal kan krijgen
const vrijheid = p => Math.min(...P.filter(q => q.t !== p.t && !q.neer && !q.suf).map(q => Math.hypot(q.x - (p.x + p.vx * .3), q.y - (p.y + p.vy * .3))), 99);
const op = p => p.neer <= 0 && p.suf <= 0;

// Wie krijgt de bal? De ontvanger waar je het meest naartoe loopt. Sta je stil, dan blijft de laatste gekozen.
// Loop je achteruit, dan telt enkel of je naar boven of naar onder gaat.
function richt(inv, q, d) {
  let x = inv.x, y = inv.y; if (x * d < 0) x = 0; const n = Math.hypot(x, y); if (n < .3) return;
  const hoek = r => { const a = r.x + r.vx * .4 - q.x, b = r.y + r.vy * .4 - q.y; return (a * x + b * y) / n / (Math.hypot(a, b) || 1); }, b = vangers().sort((a, c) => hoek(c) - hoek(a))[0];
  if (b && b !== doelwit && hoek(b) > hoek(doelwit) + .02) { doelwit = b; tik(600, .03); }
}
function speel(dt) {
  const dr = bal.wie, A = dr ? dr.t : att, d = dirVan(A);
  if (dr && !terug && !overLijn && (dr.x - los) * d > 2) overLijn = true;
  // overhandigen bij een loopspel
  if (spel.loop && dr === P[0] && sindsSnap > .28) { const b = P.find(p => p.drager); if (b !== dr && (afst(dr, b) < 13 || sindsSnap > .8)) { bal.wie = b; stuur[att] = b; tik(420, .05); } }
  // truckaart: de bal gaat van hand tot hand
  if (spel.truc && trucNr < spel.truc.length && dr?.t === att && !overLijn) { const [vanaf, w] = spel.truc[trucNr], b = P[{ qb: 0, a: 4, b: 5, c: 6 }[w]]; if (sindsSnap > vanaf && (afst(dr, b) < 20 || sindsSnap > vanaf + .7)) {
    bal.van = { x: dr.x, y: dr.y, t: 0 }; if (dr === P[0] && spel.qb) { dr.rol = 'vang'; dr.route = spel.qb.map(([a, y]) => ({ x: los + d * a * M, y })); } dr.pad = null; bal.wie = b; tik(420, .05);
    if (++trucNr === spel.truc.length) { trucKlaar = sindsSnap; b.pad = null; stuur[att] = b; if (spel.gooit) { werper = b; b.route = null; ai.basis = sindsSnap; ai.denk = rnd(.9, .4); doelwit = vangers()[0]; } } } }
  if (bal.van && (bal.van.t += dt) > .24) bal.van = null;
  const isQB = magGooien();
  if (isQB && mens(att)) {
    const inv = invoer[att];
    if (!vangers().includes(doelwit)) doelwit = vangers()[0];
    if (inv.tik) { doelwit = vangers().sort((a, b) => afst(a, inv.tik) - afst(b, inv.tik))[0]; inv.tik = null; gooi(doelwit, .4); }
    else {
      richt(inv, dr, d);
      if (laad) { if (inv.vast) laad = Math.min(I.hard, laad + dt / tempo); else gooi(doelwit, laad / I.hard); }      // losgelaten = weg
      else if (inv.druk && sindsSnap > .15) { laad = .001; inv.druk = false; }
    }
  }
  for (const p of P) {
    p.neer = Math.max(0, p.neer - dt); p.suf = Math.max(0, p.suf - dt); p.spring = Math.max(0, p.spring - dt); p.pauze = Math.max(0, p.pauze - dt);
    if (p.duik > 0) { p.duik -= dt; if (p.duik <= 0) { p.neer = .9; stofje(p, 3); } }
    let wx = 0, wy = 0, v = p.sp;                      // gewenste richting en snelheid
    if (!op(p)) v = 0;
    else if (p.duik > 0) { wx = p.dx; wy = p.dy; v = p.sp * 1.75; }
    else if (p.t === A || !dr) [wx, wy, v] = p.t === A ? aanvaller(p, dr, A, d, isQB, dt) : verdediger(p, null, d, dt);
    else [wx, wy, v] = verdediger(p, dr, d, dt);
    const n = Math.hypot(wx, wy); if (n > 1) { wx /= n; wy /= n; }
    if (brand[p.t]) v *= 1.07;
    if (p === dr && !isQB && op(p) && p.duik <= 0) { const wil = mens(p.t) ? invoer[p.t].sprint : overLijn && energie[p.t] > .02; p.sprint = wil && energie[p.t] > 0 && Math.hypot(wx, wy) > .3; if (p.sprint) { v *= mens(p.t) ? I.sprint : 1 + (I.sprint - 1) * .55; if (!brand[p.t]) energie[p.t] = Math.max(0, energie[p.t] - dt / I.sprintDuur); if (rnd() < dt * 14) stofje(p, 1); } } else p.sprint = false;
    if (p.houd > 0) { v *= .16; }
    const k = Math.min(1, dt * (p.duik > 0 ? 30 : 9)); p.vx += (wx * v - p.vx) * k; p.vy += (wy * v - p.vy) * k;
    p.x = klem(p.x + p.vx * dt, 2, 958); p.y += p.vy * dt; if (p !== dr) p.y = klem(p.y, 3, 157);
    const s = Math.hypot(p.vx, p.vy); if (s > 6) p.loopt += dt * s * .16; if (Math.abs(p.vx) > 8) p.kijk = Math.sign(p.vx);
  }
  blokken(dr, A, dt);
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {   // niet door elkaar lopen
    const a = P[i], b = P[j]; if (!op(a) || !op(b) || a.spring || b.spring || (dr && (a === dr || b === dr) && a.t !== b.t)) continue; const e = afst(a, b) || .01; if (e < 7) { const u = (7 - e) / 2, x = (a.x - b.x) / e * u, y = (a.y - b.y) / e * u; a.x += x; a.y += y * .8; b.x -= x; b.y -= y * .8; }
  }
  if (bal.lucht) return balVlucht(dt);
  if (!bal.wie) return; const w = bal.wie, wd = dirVan(w.t); bal.x = w.x; bal.y = w.y;
  if ((w.x - doelX(w.t)) * wd > 0) return touchdown(w.t);
  if (w.y < 2 || w.y > BR - 2) return fluit(w.x);
  for (const q of P) {
    if (q.t === w.t || !op(q) || q.houd > 0) continue; const r = q.duik > 0 ? 10.5 : 7.5; if (afst(q, w) > r) continue;
    if (w.spring > 0) { if (q.gerold !== w) { q.gerold = w; if (q.duik > 0 || rnd() < .55) { q.suf = .7; tik(700, .08); vuurBij(w.t, .12); moment = .18; } } if (q.suf) continue; }
    else if (rnd() < .08 + (brand[w.t] ? .22 : 0) + (w.sprint ? .05 : 0)) { q.suf = .9; stofje(q, 5); tik(240, .08); continue; }
    w.neer = 9; q.neer = 9; schud = .6; stofje(w, 9); bonk(); moment = .16; return fluit(w.x, w === (werper || P[0]) && !overLijn && !terug);
  }
}
function aanvaller(p, dr, A, d, isQB, dt) {
  if (spel.truc && trucNr < spel.truc.length && !overLijn && !terug && (p.pad || p === dr)) { const w = p.pad?.[0]; if (!w) return [0, 0, 0]; if (Math.hypot(w.x - p.x, w.y - p.y) < 5) { if (p.pad.length > 1) p.pad.shift(); else return [0, 0, 0]; } return [p.pad[0].x - p.x, p.pad[0].y - p.y, p.sp]; }
  if (p === dr) return mens(A) ? stuurLoper(p, A, isQB) : isQB ? cpuQB(p, d, dt) : cpuLoper(p, d);
  if (bal.lucht && p === bal.lucht.naar) { const e = Math.hypot(bal.lucht.x1 - p.x, bal.lucht.y1 - p.y), rest = Math.max(.05, bal.lucht.duur - bal.lucht.t); return [bal.lucht.x1 - p.x, bal.lucht.y1 - p.y, Math.min(p.sp * 1.08, e / rest * 1.05)]; }
  if (p.route && !terug && !overLijn && !spel.loop) return volgRoute(p);
  if (p.drager && dr === P[0] && spel.loop) return [P[0].x - p.x, P[0].y + (p.y > 80 ? 5 : -5) - p.y, p.sp];
  // blokken: tussen de bal en de dichtste verdediger gaan staan
  const b = dr || P[0]; let best = null, bs = 1e9;
  for (const q of P) if (q.t !== p.t && op(q) && !P.some(o => o !== p && o.t === p.t && o.blokt === q)) { const s = afst(q, b) + afst(q, p) * .8; if (s < bs) { bs = s; best = q; } }
  p.blokt = best; if (!best || bs > 190) return [d, 0, p.sp * .6];
  const e = afst(best, b) || 1, u = Math.min(9, e / 2); return [best.x + (b.x - best.x) / e * u - p.x, best.y + (b.y - best.y) / e * u - p.y, p.sp];
}
function volgRoute(p) { const w = p.route[0]; if (!w) { if (vrijheid(p) < 14) return [0, p.y < 80 ? .4 : -.4, 20]; return [0, 0, 0]; } if (Math.hypot(w.x - p.x, w.y - p.y) < 4) { p.route.shift(); return volgRoute(p); } if (p.x < 8 || p.x > 952) return [0, 80 - p.y, p.sp * .6]; return [w.x - p.x, w.y - p.y, p.sp]; }
function stuurLoper(p, t, isQB) {
  const i = invoer[t]; if (i.druk && !isQB && !p.pauze && !(p === P[0] && spel.loop && sindsSnap < .8)) spring(p);
  return [i.x, i.y, p.sp];
}
function spring(p) { p.spring = I.sprong; p.pauze = I.sprongPauze; for (const q of P) q.gerold = null; piep(260, 520, .14, 'square', .05); }
function cpuLoper(p, d) {
  const kaart = spel.loop && !terug && p.drager && (p.x - los) * d < 0 ? spel.loop : null; let y = 0;
  if (kaart) { const mx = los + d * 10, my = 80 + kaart[1] * M; return [mx - p.x, my - p.y, p.sp]; }
  let dreig = 1e9; for (const q of P) if (q.t !== p.t && op(q) && !q.houd) { const vx = (q.x - p.x) * d, e = afst(p, q); if (vx > -6 && e < 70) y += (p.y >= q.y ? 1 : -1) * (70 - e) / 38; dreig = Math.min(dreig, e); }
  if (p.y < 16) y += 1.2; if (p.y > 144) y -= 1.2; if (dreig < 13 && !p.pauze && rnd() < .012 + .03 * sterk[p.t]) spring(p);
  return [d, klem(y, -1.1, 1.1), p.sp];
}
function cpuQB(p, d, dt) {
  let dicht = null, e = 1e9; for (const q of P) if (q.t !== p.t && op(q) && !q.houd && afst(q, p) < e) { e = afst(q, p); dicht = q; }
  ai.kijk -= dt;
  if (ai.kijk < 0 && sindsSnap - ai.basis > .4) {
    ai.kijk = .12; const o = vangers().map(r => ({ r, v: vrijheid(r) + ((r.x - los) * d > 4 ? 4 : -8) })).sort((a, b) => b.v - a.v)[0];
    const na_ = sindsSnap - ai.basis, drempel = 25 - Math.max(0, na_ - ai.denk) * 9; if ((na_ > ai.denk && o.v > drempel) || (e < 20 && o.v > 11)) { gooi(o.r); return [0, 0, 0]; }
  }
  if (sindsSnap - ai.basis > 3.4 || (e < 24 && sindsSnap - ai.basis > 1)) return [d, dicht && dicht.y > p.y ? -1 : 1, p.sp];
  return sindsSnap < .7 ? [-d, 0, p.sp * .55] : [0, dicht && e < 40 ? Math.sign(p.y - dicht.y) : 0, p.sp * .5];
}
function verdediger(p, dr, d, dt) {
  const m = mens(p.t);
  if (m && stuur[p.t] === p) { const i = invoer[p.t]; if (i.druk) duikNaar(p, i.x || i.y ? i.x : p.kijk, i.y); return [i.x, i.y, p.sp * 1.03]; }
  const L = bal.lucht, q = cpu[p.t] ? sterk[p.t] : .5;
  if (L) { if (p.rol === 'druk') return [0, 0, 0]; const e = Math.hypot(L.x1 - p.x, L.y1 - p.y); return L.t > .28 - .2 * q && e < 150 ? [L.x1 - p.x, L.y1 - p.y, p.sp] : [p.vx, p.vy, p.sp * .7]; }
  const T0 = spel.truc ? trucKlaar : 0, bezig = spel.truc && sindsSnap < T0 + (spel.gooit ? .7 : 1.1) && !terug && (!overLijn || !spel.gooit) && !terug, pas = !spel.loop && (!spel.truc || spel.gooit);
  if (bezig && (p.rol === 'lb' || p.rol === 'vrij')) return trucKlaar < 99 && !spel.gooit ? [p.vx, p.vy, p.sp * .35] : [dr.x + d * 16 - p.x, dr.y - p.y, p.sp * .85];      // trapt in de truc
  const vast = !terug && (bezig || !overLijn && dr === werper), herkend = (overLijn && !bezig) || terug || (spel.loop && sindsSnap > (verd.soort === 'loop' ? .3 : p.rol === 'druk' ? 0 : p.rol === 'lb' ? .6 : .95)) || (!spel.loop && !vast) || (spel.truc && !spel.gooit && !bezig);
  if (p.rol === 'druk' || herkend) {
    const e = afst(p, dr), voor = Math.min(.55, e / p.sp * .55); 
    if (e < 21 && e > 11 && !p.pauze && !p.houd && rnd() < dt * (.7 + 1.6 * q) * (dr === werper ? .3 : 1)) duikNaar(p, dr.x + dr.vx * .2 - p.x, dr.y + dr.vy * .2 - p.y);
    return [dr.x + dr.vx * voor - p.x, dr.y + dr.vy * voor - p.y, p.sp * (p.rol === 'druk' && verd.soort === 'druk' ? 1.06 : 1)];
  }
  if (p.rol === 'lb') {                                // linebacker: dekt de zevende man, en anders bewaakt hij het midden
    if (spel.schijn && sindsSnap < .7) return [los + d * 14 - p.x, 80 - p.y, p.sp * .7];
    if (!P[6].route || verd.soort === 'diep') { const r = vangers().filter(r => (r.x - los) * d > 0 && (r.x - los) * d < 95 && Math.abs(r.y - 80) < 42).sort((a, b) => afst(a, p) - afst(b, p))[0]; return r ? [r.x + r.vx * .2 - p.x, r.y + r.vy * .2 - p.y, p.sp * .9] : [los + d * verd.lb * M - p.x, 80 + (dr.y - 80) * .6 - p.y, p.sp * .6]; }
  }
  if (p.rol === 'dek' && !P[p.man].route && !spel.loop) return [los + d * verd.diep[1] * M - p.x, 80 - p.y, p.sp * .7];
  if (p.rol === 'dek' || p.rol === 'lb') {                               // zijn man volgen, met wat vertraging
    const r = P[p.man]; p.zie = p.zie || { x: r.x, y: r.y }; const k = Math.min(1, dt * (3.4 + 3.4 * q)); p.zie.x += (r.x - p.zie.x) * k; p.zie.y += (r.y - p.zie.y) * k;
    const kussen = verd.soort === 'diep' ? 26 : 5; if (spel.loop) return [0, 0, 0]; if ((p.zie.x + d * kussen - p.x) * d < 0 && verd.soort === 'diep' && sindsSnap < .7) return [0, 0, 0];
    if (p.man === 6 && (p.zie.x - los) * d < 8) return [los + d * 14 - p.x, p.zie.y - p.y, p.sp * .8];   // hij komt nog uit de achterhoede
    return [p.zie.x + d * kussen - p.x, p.zie.y - p.y, p.sp * (.96 + .05 * q)];
  }
  if (verd.soort === 'loop' && !spel.loop) { const r = P[4]; return [los + d * 40 - p.x, 80 - p.y, p.sp * .7]; }
  if (spel.schijn && sindsSnap < .95) return [los + d * 26 - p.x, 80 - p.y, p.sp * .8];           // trapt in de schijnloop
  if (verd.dubbel) { const r = P[verd.dubbel]; return [r.x + d * 16 - p.x, r.y - p.y, p.sp * .95]; }
  // vrije man: achter de diepste ontvanger blijven
  const ver = Math.max(...vangers().map(r => (r.x - los) * d)), r = vangers().sort((a, b) => (b.x - a.x) * d)[0];
  return [los + d * Math.max(verd.diep[1] * M, ver + 14) - p.x, (80 + r.y) / 2 - p.y, p.sp * .9];
}
function duikNaar(p, x, y) { if (p.pauze || p.duik > 0) return; const n = Math.hypot(x, y) || 1; p.dx = x / n; p.dy = y / n; p.duik = .3; p.pauze = 1.6; tik(180, .1); }
function blokken(dr, A, dt) {
  for (const p of P) p.houd = 0; if (!dr) return;
  for (const a of P) {
    if (a.t !== A || a === dr || !op(a) || (a.route && !overLijn && !terug && !spel.loop) || (spel.truc && a.pad)) continue;
    for (const v of P) if (v.t !== A && op(v) && !v.duik && !v.houd && afst(a, v) < 10) {
      if (stuur[v.t] === v && mens(v.t) && v.wring === undefined) v.wring = 0;
      v.houd = 1; v.duw = (v.duw || 0) + dt * (a.rol === 'vang' ? 2.2 : 1) * (cpu[v.t] ? .75 + .5 * sterk[v.t] : 1);
      if (v.duw > v.los) { v.duw = 0; v.los = rnd(2.6, 1.1); v.houd = 0; a.suf = 1.1; } break;
    }
  }
}

// Wisselknop: als aanvaller de volgende ontvanger (van boven naar onder), als verdediger de speler het dichtst bij de bal
function wissel(t, stapje) {
  if (cpu[t] || (fase !== 'spel' && fase !== 'klaar')) return;
  if (t === att && !terug) { if (!magGooien() && !(fase === 'klaar' && werper)) return; const o = vangers().sort((a, b) => a.y - b.y); doelwit = o[(o.indexOf(doelwit) + stapje + o.length) % o.length]; tik(600, .04); return; }
  if (bal.wie?.t === t) return; const b = bal.lucht ? { x: bal.lucht.x1, y: bal.lucht.y1 } : bal.wie || bal, n = P.filter(p => p.t === t && op(p) && p !== stuur[t]).sort((a, c) => afst(a, b) - afst(c, b))[0]; if (n) { stuur[t] = n; tik(600, .04); }
}
function berekenPass(q, r, kr) {                 // waar en hoe hoog vliegt de bal als je nu loslaat?
  const v0 = I.bal * (.76 + .62 * kr); let t = .4;
  for (let i = 0; i < 3; i++) t = Math.max(.28, Math.hypot(r.x + r.vx * t - q.x, r.y + r.vy * t - q.y) / v0);
  const x = r.x + r.vx * t * .97, y = r.y + r.vy * t * .97;
  return { x: klem(x, 6, 954), y: klem(y, 6, 154), t, top: 4 * (8 + t * 22) * (1.75 - 1.4 * kr) };
}
function gooi(r, kr = rnd(.8, .25)) {             // kr = kracht: 0 = hoge, trage boogbal, 1 = strak en snel
  const q = bal.wie, s = (cpu[q.t] ? 13 - 8 * sterk[q.t] : 2 + 3 * kr) * (brand[q.t] ? .4 : 1), b = berekenPass(q, r, kr), mik = s * (.4 + b.t); laad = 0; bal.wie = null; bal.van = null;
  bal.lucht = { x0: q.x, y0: q.y, x1: klem(b.x + rnd(mik, -mik), 6, 954), y1: klem(b.y + rnd(mik, -mik), 6, 154), t: 0, duur: b.t, naar: r, van: q, kr, top: b.top, ver: Math.hypot(r.x - q.x, r.y - q.y) };
  piep(300, 900, .18, 'triangle', .1); const v = 1 - q.t;     // de speler die het dichtst bij de bal komt, wordt van jou
  stuur[v] = P.filter(p => p.t === v && p.rol !== 'druk').sort((a, b) => Math.hypot(a.x - bal.lucht.x1, a.y - bal.lucht.y1) - Math.hypot(b.x - bal.lucht.x1, b.y - bal.lucht.y1))[0] || stuur[v];
}
function balVlucht(dt) {
  const L = bal.lucht; L.t += dt; const k = Math.min(1, L.t / L.duur); bal.x = L.x0 + (L.x1 - L.x0) * k; bal.y = L.y0 + (L.y1 - L.y0) * k;
  if (L.kr > .55 && !L.geraakt && k > .2 && k < .85) { const v = P.find(p => p.t !== L.naar.t && op(p) && !p.houd && afst(p, bal) < 5); if (v) { L.geraakt = true; if (rnd() < .4) { bal.lucht = null; tik(300, .08); stofje(v, 4); return fluit(null); } } }   // harde pass kan onderweg weggeslagen worden
  if (k < 1) return; const r = L.naar, dr = Math.hypot(r.x - L.x1, r.y - L.y1), v = P.filter(p => p.t !== r.t && op(p)).sort((a, b) => Math.hypot(a.x - L.x1, a.y - L.y1) - Math.hypot(b.x - L.x1, b.y - L.y1))[0];
  const dv = v ? Math.hypot(v.x - L.x1, v.y - L.y1) : 99, druk = klem((17 - dv) / 17, 0, 1); bal.lucht = null;
  if (dr < 13 && rnd() < .97 + (brand[r.t] ? .2 : 0) - druk * .74 - (L.ver < 110 ? .22 * Math.max(0, L.kr - .5) : 0)) { neem(r); moment = .3; if (druk > .5) { roep(taal === 'nl' ? 'Wat een vangst!' : 'What a catch!'); vuurBij(r.t, .15); } return; }
  if (v && dv < 11 && rnd() < (dr < 13 ? .3 : .45)) { terug = true; overLijn = true; neem(v); vuurBij(v.t, .6); vuur[1 - v.t] = brand[1 - v.t] = 0; roep(T.int); klank([330, 262, 196]); return; }
  stofje({ x: L.x1, y: L.y1 }, 4); fluit(null);
}
function neem(p) { bal.wie = p; p.duik = 0; p.pauze = 0; stuur[p.t] = p; overLijn = true; tik(560, .06); for (const q of P) q.zie = null; const v = 1 - p.t; if (mens(v)) stuur[v] = P.filter(q => q.t === v && op(q)).sort((a, b) => afst(a, p) - afst(b, p))[0] || stuur[v]; if (mens(p.t)) hint('hLoop', 'l'); }

function na(sec, f) { fase = 'fluit'; sinds = 0; wacht = demo ? Math.min(sec, 1.2) : sec; volgende = f; }
function fluit(x, sack) {                              // het spel ligt stil, x = waar de bal ligt (null = pass niet gevangen)
  const d = dirVan(att); piep(1900, 1850, .16, 'square', .04);
  if (terug) { const t = bal.wie.t; let nx = x, e = eigenX(t); if ((x - e) * dirVan(t) < M) nx = e + dirVan(t) * 20 * M; roep(T.wissel); return na(1.5, () => balVoor(t, nx)); }
  for (const t of [0, 1]) if (brand[t] && !--brand[t]) vuur[t] = 0;
  { const w = x === null ? 0 : (x - los) * d / M; if (x === null) vuurBij(1 - att, .1); else if (sack) vuurBij(1 - att, .4); else if (w >= 12) vuurBij(att, .4); else if (w >= 5) vuurBij(att, .18); else if (w < 1) vuurBij(1 - att, .18); }
  if (x === null) { roep(T.mis); x = los; }
  else if ((x - eigenX(att)) * d <= 0) { punten[1 - att] += 2; roep(T.safety); juich(); const t = 1 - att; return na(2, () => balVoor(t)); }
  else if (sack) roep(T.sack);
  const gehaald = (x - eerste) * d >= 0; los = klem(x, 84, 876);
  if (gehaald) { vuurBij(att, .15); beurt = 1; zetEerste(); roep(T.nieuw); klank([440, 587]); return na(1.4, nieuweBeurt); }
  if (++beurt > 4) { const t = 1 - att, nx = los; roep(T.wissel); return na(1.6, () => balVoor(t, nx)); }
  na(1.1, nieuweBeurt);
}
function touchdown(t) { punten[t] += 6; roep(T.td); schud = 1; juich(); klank([392, 523, 659, 784]); att = t; vuurBij(t, .5); vuur[1 - t] = brand[1 - t] = 0; startFeest(t); }
function eindeHelft() {
  if (helft === 1) { helft = 2; klok = I.helft; toeter(); roep(T.rust); return na(2.2, () => balVoor(1)); }
  if (punten[0] === punten[1]) { extra = true; toeter(); roep(T.extra); return na(2.4, () => balVoor(rnd() < .5 ? 0 : 1)); }
  afgelopen();
}
function afgelopen() { verbergKaarten(); toeter(); roep(T.einde); gewonnen = punten[0] > punten[1]; if (gewonnen && cpu[1] && !demo) noteerWinst(); if (gewonnen || !cpu[1]) juich(); na(1.8, () => { fase = 'einde'; sinds = 0; toonMenu('einde'); }); }

function puntVlucht(dt) {
  const L = bal.lucht; L.t += dt; const k = Math.min(1, L.t / L.duur); bal.x = L.x0 + (L.x1 - L.x0) * k; bal.y = L.y0 + (L.y1 - L.y0) * k; if (k < 1) return;
  const t = 1 - att, e = eigenX(t); let x = L.x1; if ((x - e) * dirVan(t) < M) x = e + dirVan(t) * 20 * M; bal.lucht = null; tik(200, .1); na(.8, () => balVoor(t, x));
}
// Trap op doel: de pijl zwaait, op tijd drukken
function startTrap(ver, pt) { fase = 'trap'; sinds = 0; trap = { ver, pt, m: 0, t: 0, vlieg: 0, half: klem(.6 - ver * .0082, .15, .5), start: rnd(6), cpuT: rnd(1.5, .8) }; if (mens(att)) hint('hTrap', 't', 99); }
function trapStap(dt) {
  if (!trap.vlieg) {
    trap.t += dt; trap.m = Math.sin(trap.start + trap.t * (2.3 + trap.ver * .035));
    if (cpu[att]) { if (trap.t > trap.cpuT) { const raak = rnd() < 1.1 - trap.ver * .011; if ((Math.abs(trap.m) < trap.half * .8) === raak) schiet(); } }
    else if (invoer[att].druk && trap.t > .3) schiet();
  } else { trap.vlieg += dt; if (trap.vlieg > 1.1 && !trap.klaar) {
    trap.klaar = true; const raak = Math.abs(trap.m) < trap.half, t = 1 - att, plek = los, pt = trap.pt; if (raak) { punten[att] += pt; juich(); klank([523, 784]); } else klank([262, 196]);
    roep(raak ? T.goed : T.ernaast); trap.na = 1.2; trap.f = () => { trap = null; if (raak || pt === 1) balVoor(t); else balVoor(t, plek); };
  } if (trap.klaar && (trap.na -= dt) < 0) trap.f(); }
}
function schiet() { trap.vlieg = .001; hintWeg(); dof(); }

const stofje = (p, n) => { for (let i = 0; i < n; i++) { const a = rnd(6.3), v = rnd(40, 10); stof.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5, t: 0 }); } };

/* ============================================================
   4. GELUID
   ============================================================ */
let audio, ruisje;
const ac = () => audio ??= new (window.AudioContext || window.webkitAudioContext)();
function piep(van, tot, duur, vorm = 'triangle', hard = .12) {
  if (!geluid || demo) return;
  try { const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = vorm; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(tot, t + duur); g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur); o.connect(g).connect(a.destination); o.start(); o.stop(t + duur); } catch {}
}
function ruis(duur, hard, toon) {
  if (!geluid || demo) return;
  try { const a = ac(); if (!ruisje) { ruisje = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = ruisje.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = ruisje; s.loop = true; f.type = 'bandpass'; f.frequency.value = toon; f.Q.value = .7; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(hard, t + Math.min(.15, duur / 4)); g.gain.exponentialRampToValueAtTime(.001, t + duur); s.connect(f).connect(g).connect(a.destination); s.start(); s.stop(t + duur); } catch {}
}
const tik = (f, d) => piep(f, f * .6, d, 'square', .05), klank = l => l.forEach((f, i) => setTimeout(() => piep(f, f, .2, 'square', .05), i * 110));
const bonk = () => { ruis(.14, .3, 300); piep(140, 60, .14, 'square', .1); }, dof = () => piep(170, 70, .2, 'triangle', .25), juich = () => ruis(2, .16, 1100), toeter = () => piep(233, 230, .6, 'sawtooth', .05);

/* ============================================================
   5. TEKENEN
   Spelers: speler.png bevat losse lichaamsdelen (helm, romp, dij, onderbeen, arm, hand).
   Die worden per ploeg ingekleurd en in een houding gedraaid, zoals een trekpop.
   Een houding is een lijstje hoeken: 0 = recht naar beneden, positief = naar voren.
   Stadion: stadion.webp staat achteraan, het veld wordt er in perspectief voor gelegd.
   ============================================================ */
const HUID = ['#e0a47c', '#cd824d', '#7a4a2c'], INKT = '#2a1a3a';
const NRS = [12, 64, 55, 71, 88, 81, 87, 94, 90, 97, 21, 24, 33, 52];
const DELEN = {"helm": [0, 0, 145, 142, 54.2, 126.0], "romp": [147, 0, 235, 221, 56.7, 224.7], "heup": [384, 0, 139, 103, 72.7, 48.7], "dij": [0, 223, 121, 171, 73.5, 44.1], "been": [123, 223, 110, 184, 48.7, 11.8], "arm": [235, 223, 121, 155, 78.1, 43.7], "hand": [358, 223, 73, 170, 44.9, 17.2]};   // [x, y, breed, hoog, draaipunt x, draaipunt y] in speler.png
let HH = 285;                                          // hoe hoger, hoe meer je van boven op het veld kijkt
const F = .0168, E = F / .42;                           // grootte van de speler in veldmaten
let platen = [], veld = null, VW = 320, VH = 220, K = 3, HOR = -100, bron = null, beeld = {};
const vlak = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
const donker = (k, f = .75) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(k.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');
const getal = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16));

const H = (o) => ({ lean: .1, tn: .1, kn: .15, tf: -.12, kf: .1, sn: .1, en: .3, sf: .2, ef: .4, ...o });
const loopPas = (i, bal) => { const f = i / 10 * Math.PI * 2, s = Math.sin(f), k = Math.cos(f); return H({ lean: .3, tn: .15 + .85 * s, kn: .3 + 1.25 * Math.max(0, k), tf: .15 - .85 * s, kf: .3 + 1.25 * Math.max(0, -k), sn: bal ? .15 : -.95 * s, en: bal ? 1.9 : 1.45, sf: .95 * s, ef: 1.45, bal }); };
const HOUDING = [
  ...Array.from({ length: 10 }, (_, i) => loopPas(i, 0)), ...Array.from({ length: 10 }, (_, i) => loopPas(i, 1)),
  H({ lean: .35, tn: .5, kn: .85, tf: -.15, kf: .7, sn: .35, en: .7, sf: .5, ef: .6 }),                 // 20 klaarstaan
  H({ lean: 1.12, tn: 1.15, kn: 1.75, tf: .25, kf: 1.35, sn: .1, en: .05, sf: .9, ef: 1.2 }),          // 21 gehurkt aan de lijn
  H({ lean: .02, tn: .3, kn: .35, tf: -.35, kf: .3, sn: .45, en: 2.05, sf: .75, ef: 1.8, bal: 1 }),    // 22 quarterback met bal
  H({ lean: .3, tn: .55, kn: .4, tf: -.55, kf: .35, sn: 1.6, en: .15, sf: -.5, ef: .8 }),              // 23 net gegooid
  H({ lean: 1.35, tn: -1.35, kn: .2, tf: -1.6, kf: .3, sn: 1.75, en: .15, sf: 2, ef: .1, zweef: 5 }),  // 24 duiken
  H({ lean: 1.5, tn: -1.45, kn: .3, tf: -1.7, kf: .7, sn: 1.2, en: .9, sf: 2.1, ef: .4, zweef: 2.2 }), // 25 op de grond
  H({ lean: .35, tn: 1.35, kn: 1.1, tf: -.6, kf: 1.5, sn: .2, en: 1.9, sf: 1.3, ef: .5 }),             // 26 springen
  H({ lean: -.05, tn: .15, kn: .1, tf: -.2, kf: .1, sn: 2.8, en: .2, sf: 3.3, ef: .1, bal: 1 }),       // 27 juichen
  H({ lean: .55, tn: .75, kn: .8, tf: -.55, kf: .45, sn: 1.25, en: .5, sf: 1.4, ef: .4 }),             // 28 duwen
  H({ lean: .6, tn: .1, kn: .6, tf: .35, kf: 1, sn: 1.35, en: .35, sf: 1.25, ef: .6 }),                // 29 duwen
  H({ lean: .15, tn: .6, kn: .5, tf: -.5, kf: .7, sn: 2.15, en: .3, sf: 1.9, ef: .4 }),                // 30 vangen
  H({ lean: -.05, tn: .4, kn: .5, tf: -.3, kf: .4, sn: 2.8, en: .3, sf: 3.2, ef: .1 }),                // 31 dansen
  H({ lean: .3, tn: .9, kn: 1.2, tf: -.2, kf: .3, sn: .9, en: 1.7, sf: -.7, ef: 1.4 }),                // 32 dansen
  H({ lean: -.12, tn: -.1, kn: .5, tf: .8, kf: 1, sn: 1.9, en: 1.2, sf: 1.6, ef: 1.4 })                // 33 dansen
];
const punt = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
function streepje(g, p, w, k) { g.strokeStyle = k; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
function lid(g, p, w, k) { streepje(g, p, w * 1.25, donker(k, .35)); streepje(g, p, w, donker(k, .8)); streepje(g, p.map(([x, y]) => [x - w * .16, y - w * .12]), w * .45, donker(k, 1.2)); }
function balVorm(g, x, y, r, s = 1) {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.fillStyle = '#3a1a10'; g.beginPath(); g.moveTo(-2.5, 0); g.quadraticCurveTo(0, -2.6, 2.5, 0); g.quadraticCurveTo(0, 2.6, -2.5, 0); g.fill();
  const v = g.createLinearGradient(0, -1.3, 0, 1.3); v.addColorStop(0, '#c9713d'); v.addColorStop(1, '#7a3818'); g.fillStyle = v; g.beginPath(); g.moveTo(-2.2, 0); g.quadraticCurveTo(0, -2.15, 2.2, 0); g.quadraticCurveTo(0, 2.15, -2.2, 0); g.fill();
  streepje(g, [[-.8, -.35], [.8, -.35]], .22, '#fff'); for (const i of [-.5, 0, .5]) streepje(g, [[i, -.65], [i, -.05]], .18, '#fff'); g.restore();
}

// Kleurt de lichaamsdelen in: in speler.png staat per puntje hoe licht het is (rood) en welk kledingstuk het is (groen)
const CAMO = ['#46502f', '#2a3020', '#6e5a35', '#93794b'].map(getal);
function kleurIn(pl, huid, f) {
  const k = vlak(bron.width, bron.height), g = k.getContext('2d'), d = g.createImageData(k.width, k.height), n = d.data, b = bron.data, kl = [[0, 0, 0], pl.helm, pl.streep, pl.shirt, pl.broek, HUID[huid], '#f0eef2'].map(q => typeof q === 'string' ? getal(q) : q), masker = getal(pl.masker), hm = DELEN.helm, rp = DELEN.romp;
  const bleek = kl.map(q => q[0] * .3 + q[1] * .59 + q[2] * .11 > 120), vlek = (x, y) => Math.sin(x * .09 + Math.sin(y * .13) * 2) + Math.sin(y * .11 + Math.sin(x * .07) * 2.4);
  for (let i = 0; i < b.length; i += 4) { if (!b[i + 3]) continue; const p = i / 4, x = p % k.width, y = p / k.width | 0, s = Math.min(6, Math.round(b[i + 1] / 36)); let l = b[i] / 127, q = kl[s];
    if (s === 6 && x < hm[0] + hm[2] && y < hm[1] + hm[3] && x >= hm[0]) q = masker;
    if (pl.patroon === 'camo' && (s === 1 || s === 3)) { const v = vlek(x, y); q = CAMO[v > 1 ? 3 : v > .25 ? 0 : v > -.7 ? 1 : 2]; } if (pl.patroon === 'banen' && s === 3 && x >= rp[0] && x < rp[0] + rp[2] && y < rp[1] + rp[3]) l *= Math.floor((x - rp[0]) / 19) % 2 ? 1.18 : .8;
    if (bleek[s] && l < 1 && (s === 1 || s === 3)) l = l < .18 ? l : Math.min(1, .18 + (l - .18) * 1.35); const t = Math.min(1, l) * f, w = Math.max(0, l - 1) * .7 * f; for (let j = 0; j < 3; j++) n[i + j] = q[j] * t * (1 - w) + 255 * w; n[i + 3] = b[i + 3]; }
  g.putImageData(d, 0, 0); return k;
}
function verklein(k, q) { let w = k.width, h = k.height; while (w * .5 > bron.width * q) { const n = vlak(w / 2, h / 2), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, w, h, 0, 0, w /= 2, h /= 2); k = n; } return { k, q: w / bron.width }; }
const maakSet = (pl, huid, q) => ({ pl, licht: verklein(kleurIn(pl, huid, 1), q), donker: verklein(kleurIn(pl, huid, .62), q) });
function deel(g, set, naam, x, y, hoek) { const m = DELEN[naam], q = set.q; g.save(); g.translate(x, y); g.rotate(hoek); g.drawImage(set.k, m[0] * q, m[1] * q, m[2] * q, m[3] * q, -m[4] * E, -m[5] * E, m[2] * E, m[3] * E); g.restore(); }
function figuur(g, set, nr, h, kijk = 1) {              // (0,0) = grond onder de speler, kijkt naar rechts
  const been = (x, t, k) => { const kn = punt(x, -.25, t, 258 * F), v = punt(...kn, t - k, 378 * F); return { x, t, kn, sh: t - k, v }; }, n = been(-.9, h.tn, h.kn), f = been(.85, h.tf, h.kf);
  const hy = h.zweef ? -h.zweef : -Math.max(n.v[1], f.v[1]), dr = h.lean - .2, cs = Math.cos(dr), sn = Math.sin(dr), om = (x, y) => [x * cs - y * sn, x * sn + y * cs];
  const arm = (s, a, b) => { const e = punt(...s, a, 251 * F); return { s, a, e, o: a + b, h: punt(...e, a + b, 262 * F) }; }, an = arm(om(-1.5, -6.7), h.sn, h.en), af = arm(om(4.5, -6.3), h.sf, h.ef);
  const tekenBeen = (b, set) => { deel(g, set, 'been', ...b.kn, -(b.sh + .11)); deel(g, set, 'dij', b.x, -.25, -(b.t + .377)); }, tekenArm = (a, set) => { deel(g, set, 'hand', ...a.e, -(a.o + .134)); deel(g, set, 'arm', ...a.s, -(a.a + .544)); };
  g.save(); g.translate(0, hy); tekenArm(af, set.donker); tekenBeen(f, set.donker); deel(g, set.licht, 'heup', 0, 0, dr * .5); tekenBeen(n, set.licht);
  g.save(); g.rotate(dr); deel(g, set.licht, 'romp', 0, 0, 0);
  g.save(); g.translate(2, -3); g.transform(kijk, .06, -.12 * kijk, 1, 0, 0); g.font = '800 3.7px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = .7; g.lineJoin = 'round'; g.strokeStyle = set.pl.rand; g.strokeText(nr, 0, 0); g.fillStyle = set.pl.nummer; g.fillText(nr, 0, 0); g.restore();
  g.translate(2.35, -7.3); g.rotate(-dr * .72); deel(g, set.licht, 'helm', 0, 0, 0); { const b = beeld.klein[set.pl.logo], v = b.width / b.height, w = v > 1 ? 128 * F : 112 * F * v; g.translate(-24 * F, -178 * F); g.rotate(.1); g.scale(kijk, 1); g.drawImage(b, -w / 2, -w / v / 2, w, w / v); } g.restore();
  if (h.bal) balVorm(g, an.h[0] + .2, an.h[1] - .3, -.5, 1.05); tekenArm(an, set.licht); g.restore();
}
// Van veldmaat naar scherm: wat verder weg ligt, wordt kleiner (s = schaal)
const pr = (x, y, h = 0) => { const s = 1 / (1 + (110 - y) / 300); return [VW / 2 + (x - camX) * s, HOR + (HH - h) * s, s]; };
const naarVeld = (px, py) => { const k = kijkNu, x = px / k.s, y = py / k.s + 11, s = (y - k.HOR) / HH; return { x: camX + (x - k.VW / 2) / s, y: 110 - 300 * (1 / s - 1) }; };
const zetPop = (t, i, h, x, y, s, kijk = 1, z = 0) => { const [a, b, q] = pr(x, y, z); c.save(); c.translate(a, b); s *= 1.1; c.scale(kijk * s * q, s * q); figuur(c, platen[t].klein[platen[t].huid[i]], NRS[i + t * 7], HOUDING[h], kijk); c.restore(); };
function maakPop(pl) { const k = vlak(144, 180), g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.setTransform(6.7, 0, 0, 6.7, 60, 174); figuur(g, maakSet(pl, 1, .5), 12, HOUDING[20]); return k; }

let gras = null, kleinK = 0;
// Het logo als verf op het veld: er schemeren wat grassprietjes door
function logoOpGras(b) { const h = Math.round(400 * b.height / b.width), k = vlak(400, h), g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, 400, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .15; g.drawImage(gras, 1700, 200, 400, h, 0, 0, 400, h); return k; }
// Lijken de shirts te hard op elkaar, dan spelen de bezoekers in een uittenue (wit, of donker tegen een witte ploeg)
function tenue(t) { const p = PLOEGEN[ploeg[t]], a = getal(PLOEGEN[ploeg[0]].shirt), b = getal(p.shirt); if (!t) return p; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 150) return p; return { ...p, patroon: '', shirt: '#f1ede6', streep: p.shirt, broek: p.patroon === 'camo' ? p.broek : p.shirt, nummer: licht(p.shirt) ? p.streep : p.shirt, rand: '#ffffff' }; }
function maakBeelden() {
  if (!bron) return; kleinK = K; const q = Math.min(1, E * K * 1.5);
  platen = [0, 1].map(t => { const pl = tenue(t); return { klein: [0, 1, 2].map(h => maakSet(pl, h, q)), groot: maakSet(pl, 1, .5), huid: Array.from({ length: 7 }, (_, i) => (i * 7 + ploeg[t] * 5 + t) % 3) }; });
  const Z = 3.4, zet = k => { const x = k.getContext('2d'); x.setTransform(Z, 0, 0, Z, 120 * Z, 40 * Z); return x; };      // veldplaat: x van -120 tot 1080, y van -40 tot 200
  if (!gras) {                                         // het gras zelf moet maar een keer gemaakt worden
    gras = vlak(1200 * Z, 240 * Z); const x = zet(gras); let z = 7; const w = () => (z = z * 16807 % 2147483647) / 2147483647;
    x.fillStyle = '#365a1d'; x.fillRect(-120, -40, 1200, 240); for (let i = -3; i < 27; i++) { x.fillStyle = i % 2 ? '#3b6420' : '#467427'; x.fillRect(i * 40, -6, 40, 172); }
    for (let i = 0; i < 30000; i++) { const r = w(); x.strokeStyle = r < .55 ? 'rgba(18,40,8,.3)' : 'rgba(150,185,80,.2)'; x.lineWidth = .4; const gx = w() * 1200 - 120, gy = w() * 240 - 40; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + w() * 1.2 - .6, gy - 1 - w() * 2); x.stroke(); }
    for (let i = 0; i < 60; i++) { const gx = 60 + w() * 840, gy = 80 + (w() - .5) * 110, r = 5 + w() * 16, v = x.createRadialGradient(gx, gy, 0, gx, gy, r); v.addColorStop(0, 'rgba(95,85,35,.16)'); v.addColorStop(1, 'rgba(95,85,35,0)'); x.fillStyle = v; x.fillRect(gx - r, gy - r, 2 * r, 2 * r); }
  }
  veld ??= vlak(1200 * Z, 240 * Z); const x = zet(veld), R = (k, a, b, w, h) => { x.fillStyle = k; x.fillRect(a, b, w, h); }, wit = 'rgba(238,236,228,.92)'; x.imageSmoothingQuality = 'high'; x.drawImage(gras, -120, -40, 1200, 240);
  for (const t of [0, 1]) { x.globalAlpha = .9; R(donker(clubKleur(t)[0], .82), t ? 880 : 0, 0, 80, 160); x.globalAlpha = 1; }
  const letters = (t, px, kl, bx, by, r = 0, rek = 1, font = '800 1px "Saira Condensed"') => { x.save(); x.translate(bx, by); x.rotate(r); x.scale(1, rek); x.font = font.replace('1px', px + 'px') + ',sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = kl; x.fillText(t, 0, 0); x.restore(); };
  R(wit, -7, -8, 974, 8); R(wit, -7, 160, 974, 8); R(wit, -7, -8, 7, 176); R(wit, 960, -8, 7, 176);
  for (let i = -7; i < 65; i++) { R('rgba(226,178,40,.8)', i * 16, -21, 9, 1); R('rgba(226,178,40,.8)', i * 16, 183, 9, 1.2); }
  for (let i = 0; i <= 20; i++) { R(wit, 80 + i * 40 - (i % 20 ? .5 : 1.2), 0, i % 20 ? 1 : 2.4, 160); if (i % 2 === 0 && i && i < 20) { const n = String((i > 10 ? 20 - i : i) * 5), X = 80 + i * 40; for (const [y, r] of [[20, Math.PI], [139, 0]]) { letters(n[0], 15, wit, X + (r ? 7 : -7), y, r, 1.15, '1px Graduate'); letters('0', 15, wit, X + (r ? -7 : 7), y, r, 1.15, '1px Graduate'); if (i !== 10) { const d = i < 10 ? -1 : 1; x.fillStyle = wit; x.beginPath(); x.moveTo(X + d * 17, y - 2); x.lineTo(X + d * 21, y); x.lineTo(X + d * 17, y + 2); x.fill(); } } } }
  for (let i = 1; i < 100; i++) if (i % 5) for (const y of [1, 56, 100, 155]) R(wit, 80 + i * 8 - .35, y, .7, 4);
  for (const t of [0, 1]) { const p = PLOEGEN[ploeg[t]], nm = p.vak; x.font = '800 50px "Saira Condensed",sans-serif'; const px = Math.min(58, 50 * 140 / x.measureText(nm).width); letters(nm, px, clubKleur(t)[1], t ? 920 : 40, 80, t ? Math.PI / 2 : -Math.PI / 2, Math.min(1.7, 58 / px)); }
  { let b = beeld[PLOEGEN[ploeg[0]].logo]; if (bowl) { b = vlak(400, 400); tekenBeker(b.getContext('2d'), 400, 400); } const v = b.width / b.height, br = Math.sqrt(6000 * v), h = br / v * 1.08; x.globalAlpha = .9; x.drawImage(logoOpGras(b), 480 - br / 2, 80 - h / 2, br, h); x.globalAlpha = 1; }
  stuurVeld();
}

// Achtergrond: de videokaart legt het veld in perspectief en zet het stadion erachter (canvas #grond)
const SH = `#version 300 es
precision highp float; uniform sampler2D veld, stad; uniform vec4 m; uniform float cam, hh; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruis(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 p = vec2(gl_FragCoord.x, m.y * m.z - gl_FragCoord.y) / m.z; float muur = 1. / (1. + 148. / 300.), basis = m.w + hh * muur, s = max((p.y - m.w) / hh, .05);
  vec2 w = vec2(cam + (p.x - m.x / 2.) / s, 110. - 300. * (1. / s - 1.)); vec3 g = texture(veld, (w + vec2(120, 40)) / vec2(1200, 240)).rgb;
  float d = ruis(w * vec2(2.6, 1.7)) * .6 + ruis(w * vec2(1.1, .7) + 9.) * .4; g *= .84 + .32 * d; float x = w.x / 240.; g *= .86 + .22 * pow(abs(cos(x * 3.1416)), 2.) + .06 * smoothstep(-30., 90., w.y); g *= 1. - .6 * smoothstep(12., 0., w.y + 38.);
  float hg = (basis - p.y) / muur; vec2 q = vec2((cam + (p.x - m.x / 2.) / muur + 135.5) / 1225., 1. - (hg + 5.) / 290.); vec3 a = texture(stad, q).rgb; a = mix(vec3(.012, .015, .03), a, smoothstep(0., .03, q.y));
  o = vec4(p.y < basis ? a : g, 1); }`;
let gl = null, prog = null, plek = {};
function maakGL() {
  gl = $('grond').getContext('webgl2', { alpha: false, antialias: false }); if (!gl) return; prog = gl.createProgram();
  for (const [t, b] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }'], [gl.FRAGMENT_SHADER, SH]]) { const h = gl.createShader(t); gl.shaderSource(h, b); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(prog, h); }
  gl.linkProgram(prog); gl.useProgram(prog); for (const n of ['veld', 'stad', 'm', 'cam', 'hh']) plek[n] = gl.getUniformLocation(prog, n); gl.uniform1i(plek.veld, 0); gl.uniform1i(plek.stad, 1); laadTex(1, beeld.stadion);
}
function laadTex(n, b) { gl.activeTexture(gl.TEXTURE0 + n); if (!laadTex[n]) { laadTex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, laadTex[n]); } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, n && a === gl.TEXTURE_WRAP_T ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
function stuurVeld() { if (gl) laadTex(0, veld); }
function achtergrond() {
  if (gl) { gl.viewport(0, 0, doek.width, doek.height); gl.uniform4f(plek.m, VW, VH, K, HOR); gl.uniform1f(plek.cam, camX); gl.uniform1f(plek.hh, HH); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
  const m = 1 / (1 + 148 / 300), b = HOR + HH * m; c.fillStyle = '#05060a'; c.fillRect(0, 0, VW, VH); c.drawImage(beeld.stadion, VW / 2 - (camX + 135.5) * m, b - 285 * m, 1225 * m, 290 * m);      // zonder videokaart: rij per rij
  for (let y = Math.floor(b); y < VH; y += .5) { const s = (y - HOR) / HH, wy = 110 - 300 * (1 / s - 1); if (wy > 198) { c.fillStyle = '#2f5019'; c.fillRect(0, y, VW, VH); break; } c.drawImage(veld, 0, (wy + 40) * 3.4, veld.width, 2, VW / 2 + (-120 - camX) * s, y, 1200 * s, .7); }
}

const schaduw = (x, y, rx, ry, a, s = 1) => { c.fillStyle = `rgba(4,12,4,${a})`; c.beginPath(); c.ellipse(x, y, rx * s, ry * s, 0, 0, 7); c.fill(); };
const grondLijn = (x, b, k) => { const [a, y0, s] = pr(x, 0), [d, y1, q] = pr(x, 160); c.fillStyle = k; c.beginPath(); c.moveTo(a - b * s, y0); c.lineTo(a + b * s, y0); c.lineTo(d + b * q, y1); c.lineTo(d - b * q, y1); c.fill(); };
function teken() {                                      // eerst eventueel in- of uitzoomen, dan tekenen
  const oud = [VW, VH, K, HOR]; if (Math.abs(zoom - 1) > .004 && !trap) { K *= zoom; VW /= zoom; VH /= zoom; const rand = VH * .3 - HH * .732, t = klem((zoom - 1) * 2.5, 0, 1); HOR = rand * (1 - t) + (VH * (opk && VW > VH ? .68 : .6) - HH / (1 + (110 - kijkY) / 300)) * t; }
  kijkNu = { VW, HOR, s: doek._s * K / oud[2] }; tekenBeeld(); [VW, VH, K, HOR] = oud;
}
function tekenOpkomst() {
  const t = opk.t, X = CATA[t], [a, b, s] = pr(X, TUN.y), w = TUN.b * s, B = beeld.tunnel, h = w * B.height / B.width, x0 = a - w / 2, y0 = b - h + 2 * s;
  const rook = (v, kr) => { for (let i = 0; i < 10; i++) { const q = (tijd * .3 + i * .1 + v) % 1, [x, y, z] = pr(X + (i - 4.5) * 9 + Math.sin(i * 7 + tijd) * 5, TUN.y + 1 + q * 26, q * 16); c.fillStyle = `rgba(238,232,238,${kr * (1 - q)})`; c.beginPath(); c.arc(x, y, (6 + q * 15) * z, 0, 7); c.fill(); } };
  const man = m => { if (opk.k < m.start) return; const [x, y, z] = pr(m.x, m.y); schaduw(x, y, 7, 2, .35, z); zetPop(t, m.i, m.er ? [31, 20, 28, 31][Math.floor(tijd * 4 + m.i) % 4] : Math.floor(m.loopt * 1.8) % 10, m.x, m.y, 1, dirVan(t), m.er && !rustig ? Math.abs(Math.sin(tijd * 7 + m.i)) * 3 : 0); };
  schaduw(a, b, TUN.b * .5, 5, .45, s); c.imageSmoothingQuality = 'high'; c.drawImage(B, x0, y0, w, h);
  for (const m of [...opk.man].filter(m => m.y <= TUN.y).sort((p, q) => p.y - q.y)) man(m);
  c.drawImage(beeld.tunnelVoor, x0, y0, w, h);
  if (!rustig) { c.globalCompositeOperation = 'lighter'; for (const [u, v] of [[.557, .493], [.748, .493]]) { const r = w * (.05 + .018 * Math.sin(tijd * 5)), g = c.createRadialGradient(x0 + w * u, y0 + h * v, 0, x0 + w * u, y0 + h * v, r); g.addColorStop(0, 'rgba(255,40,90,.85)'); g.addColorStop(1, 'rgba(255,20,70,0)'); c.fillStyle = g; c.fillRect(x0 + w * u - r, y0 + h * v - r, 2 * r, 2 * r); } c.globalCompositeOperation = 'source-over'; }
  rook(0, .22); for (const m of opk.man.filter(m => m.y > TUN.y).sort((p, q) => p.y - q.y)) man(m); rook(.5, .1);
}
function tekenBeeld() {
  if (!veld) return; c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, VW, VH); if (trap) return tekenTrap();
  const cam0 = camX, fees = fase === 'fluit' || fase === 'feest' || fase === 'opkomst'; if (schud > .3 && !rustig) camX += rnd(1.1, -1.1); achtergrond();
  if (!rustig && rnd() < (fees ? .3 : .03)) { const [a, b] = pr(camX + rnd(VW * .8, -VW * .8), -38, rnd(80, 25)); c.fillStyle = 'rgba(255,255,245,.9)'; c.beginPath(); c.arc(a, b, rnd(1.6, .7), 0, 7); c.fill(); }   // flitsende gsm's
  if (!opk) for (const t of [0, 1]) for (let i = 0; i < 5; i++) { const x = (t ? 560 : 290) + i * 27 + (i * 37 % 11), [a, b, s] = pr(x, -13); if (a < -15 || a > VW + 15) continue; schaduw(a, b, 7, 1.6, .4, s); zetPop(t, i, fees && i % 2 && t === att ? 31 : 20, x, -13, .92, i % 4 ? 1 : -1); }   // de bank
  if ((fase === 'klaar' || fase === 'spel' || fase === 'kaart') && !terug) { grondLijn(los, .8, 'rgba(60,130,240,.75)'); if (eerste > 81 && eerste < 879) grondLijn(eerste, .8, 'rgba(255,206,58,.85)'); }
  const L = bal.lucht; if (L) { const r = 6 + (rustig ? 0 : Math.sin(tijd * 14)), [a, b, s] = pr(L.x1, L.y1); c.strokeStyle = '#fffbe0'; c.lineWidth = 1; c.beginPath(); c.ellipse(a, b, r * s, r * .42 * s, 0, 0, 7); c.stroke(); }
  if (opk) tekenOpkomst();
  const lijst = [...P, { y: 80, paal: 0 }, { y: 80, paal: 960 }].sort((a, b) => a.y - b.y); for (const p of lijst) p.paal === undefined ? popje(p) : paal(p.paal);
  for (const s of stof) { const [a, b, q] = pr(s.x, s.y, s.t * 6); c.fillStyle = `rgba(150,160,95,${.5 - s.t})`; c.beginPath(); c.arc(a, b, (.8 + s.t * 3) * q, 0, 7); c.fill(); }
  if (L) { const k = L.t / L.duur, top = L.punt ? 220 : L.top, h = top * k * (1 - k) + 15 - 3 * k, [a, b, s] = pr(bal.x, bal.y); schaduw(a, b, 2.8, 1.1, .45, s); balVorm(c, a, b - h * s, Math.atan2((L.y1 - L.y0) / L.duur * .7 - top * (1 - 2 * k) / L.duur, (L.x1 - L.x0) / L.duur) + (L.punt ? tijd * 12 : Math.sin(tijd * 40) * .07), 1.3 * s); }
  else if (!bal.wie && fase !== 'fluit' && !opk) { const [a, b, s] = pr(bal.x, bal.y); schaduw(a, b, 2.8, 1, .4, s); balVorm(c, a, b - 1.2, 0, 1.1 * s); }
  { const w = bal.wie; if (w && fase === 'spel' && !magGooien() && mens(w.t) && trucNr >= (spel.truc?.length || 0)) { const [x, y, z] = pr(w.x, w.y), e = energie[w.t]; c.lineCap = 'round'; for (const [q, k] of [[1, 'rgba(23,18,31,.7)'], [e, brand[w.t] ? '#ff8a1f' : e > .3 ? '#ffd23a' : '#ff5a3c']]) if (q > .02) { c.strokeStyle = k; c.lineWidth = 2.2 * z; c.beginPath(); c.moveTo(x - 9 * z, y + 6 * z); c.lineTo(x - 9 * z + 18 * z * q, y + 6 * z); c.stroke(); } } }   // sprintbalkje
  if (laad && magGooien()) { const q = bal.wie, m = berekenPass(q, doelwit, laad / I.hard); c.fillStyle = '#fff'; for (let i = 1; i < 16; i++) { const k = i / 16, [x, y, z] = pr(q.x + (m.x - q.x) * k, q.y + (m.y - q.y) * k, m.top * k * (1 - k) + 14 - 12 * k); c.globalAlpha = .35 + .65 * k; c.beginPath(); c.arc(x, y, 1.5 * z, 0, 7); c.fill(); } c.globalAlpha = 1; const [x, y, z] = pr(m.x, m.y); c.strokeStyle = c.fillStyle; c.lineWidth = 1.6; for (const r of [4, 9]) { c.beginPath(); c.ellipse(x, y, r * z, r * .4 * z, 0, 0, 7); c.stroke(); } }   // baan van de bal
  for (const v of vlammen) { const [x, y, z] = pr(v.x, v.y, v.h), k = 1 - v.t / .45; c.fillStyle = `rgba(255,${90 + 130 * k | 0},30,${.75 * k})`; c.beginPath(); c.arc(x, y, (1.5 + 3 * k) * z, 0, 7); c.fill(); }
  if (bal.van && bal.wie) { const k = bal.van.t / .24, w = bal.wie, [x, y, z] = pr(bal.van.x + (w.x - bal.van.x) * k, bal.van.y + (w.y - bal.van.y) * k, 10 + 14 * k * (1 - k)); balVorm(c, x, y, tijd * 20, 1.2 * z); }
  if ((magGooien() || fase === 'klaar' && werper) && mens(att) && doelwit) { for (const r of vangers()) { const ik = r === doelwit, [a, b] = pr(r.x + r.kijk * 3.5, r.y, 27); pijl(klem(a, 6, VW - 6), b, fase === 'spel' && vrijheid(r) > 17 ? '#7dff5c' : '#ff7a5c', ik ? 3.6 : 1.9); }   // pijltje boven de ontvangers: groot = krijgt de bal, groen = vrij, rood = gedekt
    if (laad) { const [x, y, z] = pr(bal.wie.x, bal.wie.y, 33), k = laad / I.hard; c.fillStyle = INKT; c.fillRect(x - 13 * z, y - 2.6 * z, 26 * z, 5.2 * z); c.fillStyle = k < .45 ? '#ffe27a' : k < .8 ? '#ffae34' : '#ff4b2e'; c.fillRect(x - 12 * z, y - 1.7 * z, 24 * z * k, 3.4 * z); } }
  for (const q of snippers) { const [x, y, z] = pr(q.x, q.y, q.h); c.fillStyle = q.k; c.fillRect(x, y, (1 + Math.abs(Math.sin(q.f)) * 1.6) * z, 1.6 * z); }
  if (feest && feest.k > 1.1) { const [x, y, z] = pr(feest.x + 9, feest.y + 5); balVorm(c, x, y - Math.abs(Math.sin(feest.k * 5)) * 14 * Math.max(0, 2.4 - feest.k) * z, feest.k * 6, 1.2 * z); }
  const [, yr] = pr(0, 178); if (yr < VH) { const v = c.createLinearGradient(0, yr, 0, Math.min(VH, yr + 60)); v.addColorStop(0, 'rgba(12,9,18,0)'); v.addColorStop(1, 'rgba(12,9,18,.94)'); c.fillStyle = v; c.fillRect(0, yr, VW, VH - yr); }   // onderaan rustig donker voor de knoppen
  camX = cam0;
}
function pijl(x, y, k, n) { c.fillStyle = k; c.strokeStyle = INKT; c.lineWidth = Math.min(1.6, n * .4); c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - n, y); c.lineTo(x + n, y); c.lineTo(x, y + n * 1.15); c.closePath(); c.stroke(); c.fill(); }
function paal(x) { const d = x ? 1 : -1, v = (a, y, h) => pr(a, y, h).slice(0, 2), s = pr(x, 80)[2], [a, b] = pr(x + d * 9, 80), geel = '#f2c81e'; schaduw(a, b, 7, 1.8, .4, s); lid(c, [v(x + d * 9, 80, 14), v(x + d * 9, 80, 24), v(x + d * 3, 80, 28)], 2 * s, geel); lid(c, [v(x + d * 9, 80, 0), v(x + d * 9, 80, 13)], 4.2 * s, '#7a1226'); lid(c, [v(x + d * 3, 58, 72), v(x + d * 3, 58, 28), v(x + d * 3, 102, 28), v(x + d * 3, 102, 72)], 1.5 * s, geel); }
function popje(p) {
  const s = Math.hypot(p.vx, p.vy), t = p.t, i = P.indexOf(p) % 7, metBal = bal.wie === p && !bal.van, L = bal.lucht, wachtend = fase === 'klaar' || fase === 'kaart', lijnman = p.rol === 'blok' || p.rol === 'druk';
  const z = p.spring > 0 ? Math.sin(p.spring / I.sprong * Math.PI) * 13 : p.feest && !rustig ? Math.abs(Math.sin(tijd * 9)) * 5 : 0, pas = Math.floor(p.loopt * 1.8) % 10;
  const duwt = p.houd || (p.t === (bal.wie ? bal.wie.t : att) && p.blokt && op(p) && afst(p, p.blokt) < 12 && fase === 'spel');
  const h = p.duik > 0 ? 24 : p.neer > 0 ? 25 : p.feest ? (feest && p === feest.w && feest.k < 1.1 ? 27 : [31, 32, 33, 32][Math.floor(tijd * 4.5 + (p === feest?.w ? 0 : i)) % 4]) : p.spring > 0 ? 26 : wachtend ? (lijnman && Math.abs(p.x - los) < 14 ? 21 : 20) : L && !L.punt && p === L.van && L.t < .4 ? 23 : L && L.naar === p && L.duur - L.t < .28 ? 30 : duwt ? 28 + Math.floor(tijd * 5 + i) % 2 : metBal && p === werper && !overLijn && s < 28 ? 22 : s > 6 ? pas + (metBal ? 10 : 0) : metBal ? 22 : 20;
  const vast = !terug && !overLijn && (p === werper || p.rol === 'blok') && !spel.loop, kijk = vast ? dirVan(att) : p.kijk, plat = p.neer > 0 || p.duik > 0;
  const [a, b, q] = pr(p.x, p.y); schaduw(a + 3 * q, b, plat ? 12 : 7.5 - z * .15, plat ? 2.6 : 2, .3, q); schaduw(a - 2.5 * q, b - .3, plat ? 11 : 6.5 - z * .1, 1.6, .25, q);
  if (mens(t) && stuur[t] === p && fase !== 'fluit' && !feest) { c.strokeStyle = t && !cpu[0] ? '#ffce3a' : '#fff'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(a, b, 9.5 * q, 3.4 * q, 0, 0, 7); c.stroke(); }
  zetPop(t, i, h, p.x, p.y, lijnman ? 1.08 : 1, kijk, z);
}
function tekenTrap() {
  const h = VH * .6, mx = VW / 2, Rr = Math.min(VW * .44, 150);
  c.fillStyle = '#05060a'; c.fillRect(0, 0, VW, h); const sc = Math.max(h / 780, VW / 3300); c.drawImage(beeld.stadion, VW / 2 - 1672 * sc, h - 780 * sc, 3344 * sc, 792 * sc); c.fillStyle = 'rgba(8,6,18,.28)'; c.fillRect(0, 0, VW, h);
  for (let i = 0; i < 8; i++) { const y0 = h + (VH - h) * (i / 8) ** 1.7, y1 = h + (VH - h) * ((i + 1) / 8) ** 1.7; c.fillStyle = i % 2 ? '#3b6420' : '#467427'; c.fillRect(0, y0, VW, y1 - y0 + .5); c.fillStyle = 'rgba(250,250,240,.8)'; c.fillRect(0, y0, VW, .5 + i * .22); }
  const v = c.createLinearGradient(0, h, 0, h + 14); v.addColorStop(0, 'rgba(8,20,10,.55)'); v.addColorStop(1, 'rgba(8,20,10,0)'); c.fillStyle = v; c.fillRect(0, h, VW, 14);
  const w = trap.half * Rr, pd = Math.max(1.8, w / 15), balk = h - 26 - w * .25, hoog = (innerWidth > 760 ? 104 : 142) / doek._s + 20, top = Math.min(balk - 20, Math.max(hoog, balk - 24 - w * .9)), geel = '#f0c030';
  schaduw(mx, h + 5, 9, 1.8, .4); lid(c, [[mx, h + 4], [mx, balk]], pd * 1.4, geel); lid(c, [[mx - w, top], [mx - w, balk], [mx + w, balk], [mx + w, top]], pd, geel); for (const d of [-1, 1]) streepje(c, [[mx + d * w, top], [mx + d * w + 5, top + 1.5]], 1.2, '#e8432f');
  const by = h + (VH - h) * .45, px = mx + trap.m * Rr;
  if (!trap.vlieg) { c.fillStyle = 'rgba(255,250,225,.9)'; for (let i = 1; i < 10; i++) { const k = i / 10; c.beginPath(); c.arc(mx + (px - mx) * k, by + (balk - 8 - by) * k, 1.7 - k * .8, 0, 7); c.fill(); } pijl(px, top - 14, '#ff7a5c', 6); }
  const k = Math.min(1, trap.vlieg / 1.1), bx = mx + (px - mx) * k, byy = by - 4 + ((top + balk) / 2 - by) * k - Math.sin(k * Math.PI) * 34;
  schaduw(mx, by + 2, 6, 1.6, .4); const trapt = trap.vlieg && trap.vlieg < .45; schaduw(mx - 17 + (trapt ? 7 : 0), by + 4, 19, 4, .4); c.save(); c.imageSmoothingQuality = 'high'; c.translate(mx - 24 + (trap.vlieg ? 8 : 0), by + 5); c.scale(2.6, 2.6); figuur(c, platen[att].groot, NRS[att * 7], HOUDING[trap.klaar && Math.abs(trap.m) < trap.half ? 30 : trapt ? 26 : 20]); c.restore();
  if (!trap.klaar || Math.abs(trap.m) > trap.half) balVorm(c, bx, byy, trap.vlieg ? tijd * 13 : -1.35, 3 - 2.1 * k);
}

/* ============================================================
   6. SCHERM: menu, kaarten, scorebord
   ============================================================ */
let menuSinds = 0;
function toonMenu(welk) { scherm = welk; menuSinds = performance.now(); $('menu').hidden = !welk; $('spel').classList.toggle('bezig', !demo); $('menu').scrollTop = 0; zetTeksten(); }     // '' = geen menu
const maak = (soort, klas, ...kind) => { const e = document.createElement(soort); if (klas) e.className = klas; e.append(...kind); return e; };
const schildje = i => { const b = maak('img'); b.src = MAP + PLOEGEN[i].logo; b.alt = ''; return b; };
function zetTeksten() {
  T = TEKST[taal]; document.documentElement.lang = taal; $('naam').textContent = T.naam; $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('geluid').textContent = geluid ? T.aan : T.uit; $('stop').setAttribute('aria-label', T.pauze);
  const twee = !cpu[1], kamp = scherm === 'einde' && gewonnen && !twee && rondeNu() < 0, zet = (titel, tekst, a, b) => { $('titel').textContent = titel; $('tekst').textContent = tekst; $('tekst').hidden = !tekst; $('knop').textContent = a; $('knop2').textContent = b; $('knop2').hidden = !b; };
  $('ploeg').hidden = scherm !== 'start'; $('schema').hidden = scherm !== 'schema'; $('beker').hidden = !kamp;
  if (scherm === 'start') { $('ploegnaam').textContent = PLOEGEN[mijn].naam; $('schild').src = MAP + PLOEGEN[mijn].logo; if (bron) { const g = $('pop').getContext('2d'); g.clearRect(0, 0, 144, 180); g.drawImage(maakPop(PLOEGEN[mijn]), 0, 0); } zet(T.start, T.uitleg, po && po.ik === mijn && rondeNu() > 0 ? T.verderPO : T.speel, aanraak ? '' : T.twee); }
  else if (scherm === 'schema') { const r = rondeNu(); zet(T.ronden[r], '', 'Kick-off', T.terug); toonSchema(r); }
  else if (scherm === 'pauze') zet(T.pauze, T.hQB[aanraak ? 1 : 0], T.speelDoor, T.stop);
  else if (scherm === 'einde') { const st = punten[0] + ' - ' + punten[1] + '. '; if (kamp) tekenBeker($('beker').getContext('2d'), 200, 200);
    zet(kamp ? T.kampioen : twee ? naam(gewonnen ? 0 : 1) + T.verlies : gewonnen ? T.winst : naam(1) + T.verlies, st + (twee ? '' : kamp ? T.kampioenTekst : gewonnen ? T.door[rondeNu() - 1] : T.verliesTekst), kamp ? T.nieuwPO : !twee && gewonnen ? T.verder : T.opnieuw, T.menu); }
  if (fase === 'kaart' && !demo) toonKaarten(); scorebord(true);
}
function toonSchema(nu) {
  const rij = (r, m, k) => { const p = duel(r, m)[k], u = po.uit[r][m], e = maak('div', 'rijtje' + (p === po.ik ? ' ik' : '') + (u && u[k] < u[1 - k] ? ' uit' : ''), p === null ? '' : schildje(p), maak('span', '', p === null ? '…' : PLOEGEN[p].naam), maak('b', '', u ? u[k] : '')); return e; };
  const match = (r, m) => maak('div', 'match' + (r === nu && duel(r, m).includes(po.ik) ? ' nu' : ''), rij(r, m, 0), rij(r, m, 1)), kop = t => maak('h2', '', t);
  $('schema').replaceChildren(...[0, 1].map(d => maak('div', 'div', kop(DIVISIES[d ? 'oost' : 'west'][taal]), match(0, 2 * d), match(0, 2 * d + 1), kop(T.ronden[1]), match(1, d))), maak('div', 'bowl', kop(T.ronden[2]), match(2, 0)));
}
// De beker: een champignon op een voet. Ook gebruikt als logo op het veld tijdens de Champignon Bowl
function tekenBeker(g, w, h) {
  g.clearRect(0, 0, w, h); g.save(); g.scale(w / 200, h / 200); const goud = (a, b) => { const v = g.createLinearGradient(a, 0, b, 0); [[0, '#a86c12'], [.3, '#ffe9a0'], [.55, '#eeb52c'], [1, '#8a550c']].forEach(([p, k]) => v.addColorStop(p, k)); return v; };
  g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2b1a08'; const vorm = (f, k) => { g.beginPath(); f(); g.closePath(); g.fillStyle = k; g.stroke(); g.fill(); };
  vorm(() => g.rect(52, 172, 96, 18), goud(52, 148)); vorm(() => { g.moveTo(66, 172); g.lineTo(74, 158); g.lineTo(126, 158); g.lineTo(134, 172); }, goud(66, 134));
  vorm(() => { g.moveTo(82, 92); g.bezierCurveTo(86, 120, 76, 142, 72, 158); g.lineTo(128, 158); g.bezierCurveTo(124, 142, 114, 120, 118, 92); }, goud(72, 128));
  vorm(() => { g.moveTo(22, 88); g.bezierCurveTo(14, 34, 60, 10, 100, 10); g.bezierCurveTo(140, 10, 186, 34, 178, 88); g.bezierCurveTo(170, 106, 30, 106, 22, 88); }, goud(22, 178));
  g.fillStyle = 'rgba(255,250,225,.55)'; for (const [x, y, a, b] of [[70, 40, 15, 9], [120, 58, 11, 8], [52, 72, 8, 6], [148, 72, 8, 6]]) { g.beginPath(); g.ellipse(x, y, a, b, -.3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(80,45,8,.55)'; g.lineWidth = 2.5; for (let x = 44; x <= 156; x += 14) { g.beginPath(); g.moveTo(x, 97); g.lineTo(100 + (x - 100) * .55, 103); g.stroke(); } g.restore();
}
let vorigBord = '';
function scorebord(nu) {
  if (demo) return; const s = Math.ceil(klok), kl = extra ? T.verlengd : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), m = Math.max(1, Math.round(Math.abs(eerste - los) / M));
  const st = fase === 'opkomst' ? matchNaam || naam(0) + ' - ' + naam(1) : (T.beurt(Math.min(4, beurt), Math.abs(eerste - doelX(att)) < 1 ? T.meter(m) + ' ' + (taal === 'nl' ? T.doel : 'to the end zone') : T.meter(m))).replace(' to the end zone to go', ' to the end zone'), sleutel = [kl, punten, st, att, taal, ploeg, vuur, brand].join();
  if (sleutel === vorigBord && !nu) return; vorigBord = sleutel;
  for (const t of [0, 1]) { const l = [schildje(ploeg[t]), maak('i', '', naam(t)), maak('span', '', punten[t])]; $('p' + t).replaceChildren(...(t ? l.reverse() : l)); $('p' + t).className = 'p' + (att === t && fase !== 'opkomst' ? ' bal' : ''); $('p' + t).style.setProperty('--club', clubKleur(t)[0]); $('p' + t).style.setProperty('--vuur', vuur[t]); $('p' + t).classList.toggle('brand', brand[t] > 0); }
  $('klok').textContent = kl; $('stand').textContent = st;
}
const licht = k => parseInt(k.slice(1, 3), 16) * .3 + parseInt(k.slice(3, 5), 16) * .59 + parseInt(k.slice(5, 7), 16) * .11 > 140;
function toonKaarten() {
  if (demo) return; const vak = $('kaarten'); vak.hidden = false; vak.replaceChildren();
  for (const t of [0, 1]) if (mens(t)) {
    const rij = document.createElement('div'); rij.className = 'rij' + (gekozen[t] ? ' klaar' : '');
    kaarten[t].forEach((k, i) => { const b = document.createElement('button'), n = document.createElement('b'), s = vlak(288, 160); b.type = 'button'; b.className = 'kaart' + (i === cursor[t] && !gekozen[t] && !aanraak ? ' op' : ''); if (k.truc) b.classList.add('truc'); n.textContent = k.truc ? T.truc + ': ' + k[taal] : k.trap ? T.veldgoal + ' (' + k.trap + ')' : k.punt ? T.wegtrappen : k[taal]; tekenKaart(s.getContext('2d'), k, t); b.append(s, n); b.onclick = () => { kiesKaart(t, i); document.activeElement.blur(); }; rij.append(b); });
    vak.append(rij);
  }
  if (mens(att) && !gekozen[att] && !geschud) { const b = maak('button', 'schud', T.schud + (aanraak || !cpu[1] ? '' : ' (R)')); b.type = 'button'; b.onclick = () => { los_(); schudKaarten(); }; vak.append(b); }
  if (!cpu[0] && !cpu[1]) toonHint(T.kies2); else toonHint(att === 0 ? T.kiesA : T.kiesV); $('actie').hidden = true;
}
function verbergKaarten() { $('kaarten').hidden = true; hintWeg(); }
function tekenKaart(x, k, t) {
  const R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); }, d = dirVan(t), X = v => t === att ? (d > 0 ? v : 72 - v) : (dirVan(att) > 0 ? v : 72 - v);
  x.setTransform(4, 0, 0, 4, 0, 0); R('#4a9443', 0, 0, 72, 40); for (let i = 0; i < 72; i += 12) R('#3d8339', i, 0, 6, 40);
  const lijn = (pts, kl) => {                          // looplijn met pijlpunt
    const p = pts.map(([a, b]) => [X(a), b]); streepje(x, p, 1.5, kl); const [e, f] = p.at(-1), [a, b] = p.at(-2), h = Math.atan2(f - b, e - a); x.fillStyle = kl; x.beginPath(); x.moveTo(e + Math.cos(h) * 2.8, f + Math.sin(h) * 2.8); x.lineTo(e + Math.cos(h + 2.2) * 2.3, f + Math.sin(h + 2.2) * 2.3); x.lineTo(e + Math.cos(h - 2.2) * 2.3, f + Math.sin(h - 2.2) * 2.3); x.fill(); };
  const man = (a, b, kl) => { x.fillStyle = kl; x.strokeStyle = INKT; x.lineWidth = .9; x.beginPath(); x.arc(X(a), b, 2.3, 0, 7); x.fill(); x.stroke(); }, mk = '#ffd84a';
  if (k.trap || k.punt) { R('#ffce3a', 28, 6, 2, 16); R('#ffce3a', 43, 6, 2, 16); R('#ffce3a', 28, 20, 17, 2); R('#ffce3a', 35, 22, 2, 9); if (k.punt) { R('#4a9443', 24, 4, 26, 28); lijn([[8, 32], [18, 14], [36, 6], [54, 12], [64, 28]], '#fff3d9'); } else R('#a5532a', 33, 31, 6, 4); return; }
  R('#fff3d9', X(20), 0, 1, 40);
  if (k.soort) { for (const y of [15, 20, 25]) { man(24, y, '#fff'); lijn([[22, y], [k.soort === 'druk' || k.soort === 'loop' ? 11 : 16, y + (20 - y) * .4]], mk); } const a = 20 + k.diep[0] * 2.2, b = 20 + k.diep[1] * 2.2; lijn([[a, 6], [a + (k.soort === 'diep' ? 18 : 8), 6]], mk); lijn([[a, 34], [a + (k.soort === 'diep' ? 18 : 8), 34]], mk); const l = 20 + k.lb * 2.2 + 3, ly = k.soort === 'druk' ? 31 : k.soort === 'loop' ? 16 : 20; if (k.soort === 'druk') lijn([[l, ly], [10, 22]], '#ff7a5c'); if (k.soort === 'loop') lijn([[l, ly], [17, 18]], '#ff7a5c'); if (k.soort === 'loop') lijn([[b, 20], [18, 20]], '#ff7a5c'); man(a, 6, '#fff'); man(a, 34, '#fff'); if (k.dubbel) lijn([[b, 20], [a + 14, k.dubbel === 4 ? 10 : 30]], '#ff7a5c'); man(b, 20, '#fff'); man(l, ly, '#ffb35c'); return; }
  if (k.truc) {                                        // truckaart: gestippeld = de weg van de bal, geel = routes
    const pl = { qb: [8, 20], a: [18, 5], b: [18, 35], c: [8, 27] }, naar = w => { const p = k.pad?.[w]?.at(-1); return p ? [20 + p[0] * 1.6, p[1] / 4] : pl[w]; };
    for (const w of ['a', 'b']) if (k[w] && !k.pad?.[w]) { let [a, b] = pl[w]; const z = b < 20 ? 1 : -1; lijn([[a, b], ...k[w].map(([f, o]) => [a = Math.min(68, a + f * 1.75), b = klem(b + z * o * 1.6, 3, 37)])], mk); }
    if (k.qb) lijn([[8, 20], [30, 31], [48, 34]], mk); if (!k.gooit) { const [a, b] = naar(k.truc.at(-1)[1]); lijn([[a, b], [22, b > 20 ? 31 : 20], [48, b > 20 ? 31 : 20]], mk); }
    let v = pl.qb; for (const [, w] of k.truc) { const n = naar(w); x.setLineDash([1.6, 2.6]); streepje(x, [[X(v[0]), v[1]], [X(n[0]), n[1]]], 1.3, '#ff7a3c'); x.setLineDash([]); v = n; } for (const y of [15, 20, 25]) man(17, y, '#fff'); for (const w in pl) man(...pl[w], w === 'c' ? '#ffb35c' : '#fff'); return;
  }
  if (k.schijn) lijn([[8, 20], [14, 20]], '#ff7a5c');
  // de zevende man is oranje; blijft hij blokken, dan krijgt hij een streepje voor zich
  const te = (k.plek || 'rb').startsWith('te'), zx = te ? 17 : k.loop ? 4 : 8, zy = k.plek === 'teb' ? 10 : te ? 30 : k.loop ? 20 : 26, zb = zy < 20 ? 1 : -1;
  if (k.c) { let a = zx, b = zy; lijn([[a, b], ...k.c.map(([f, o]) => [a = Math.min(68, a + f * 1.75), b = klem(b + zb * o * 1.6, 3, 37)])], '#ffb35c'); }
  else if (!k.loop || k.zelf) { streepje(x, [[X(zx), zy], [X(zx + 5), zy]], 1.2, '#ffb35c'); streepje(x, [[X(zx + 5), zy - 2.2], [X(zx + 5), zy + 2.2]], 1.4, '#ffb35c'); }
  if (k.loop && te && !k.zelf) lijn([[zx, zy], [9, 24], [10, 12], [20, 20 + k.loop[1] * 1.9], [48, 20 + k.loop[1] * 1.9]], mk);
  else if (k.loop) lijn([[6, 20], [16, 20 + k.loop[1] * 1.9], [48, 20 + k.loop[1] * 2]], mk);
  else for (const [s, y0, z] of [['a', 5, 1], ['b', 35, -1]]) { let a = 18, b = y0; const pts = [[a, b]]; for (const [f, o] of k[s]) pts.push([a = Math.min(68, a + f * 1.75), b = klem(b + z * o * 1.6, 3, 37)]); lijn(pts, mk); man(18, y0, '#fff'); }
  if (k.loop) for (const y of [5, 35]) man(18, y, '#fff');
  for (const y of [15, 20, 25]) man(17, y, '#fff'); man(k.loop ? 11 : 8, 20, '#fff'); man(zx, zy, '#ffb35c');
}
function toonHint(t) { $('hint').textContent = t; $('hint').hidden = demo; }
const hintWeg = () => { $('hint').hidden = true; };
function hint(sleutel, soort, max = 3) { if (demo) return; hintTeller[soort] = (hintTeller[soort] || 0) + 1; const twee = !cpu[1]; if (hintTeller[soort] > max || (twee && soort !== 't')) hintWeg(); else toonHint(T[sleutel][aanraak ? 1 : 0]); }
let roepTijd; function roep(t) { if (demo) return; const r = $('roep'); r.textContent = t; r.classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => r.classList.remove('toon'), 1200); }
function actieKnop() {
  const a = $('actie'); let t = '';
  if (aanraak && !demo) { if (fase === 'spel' || fase === 'klaar') t = bal.lucht ? (att === 1 ? T.duik : '') : (bal.wie ? bal.wie.t : att) === 0 ? (werper && !overLijn && !terug || spel.gooit && !overLijn ? T.gooi : T.spring) : T.duik; else if (fase === 'trap' && !cpu[att] && !trap.vlieg) t = T.trap; }
  if (a.hidden !== !t) a.hidden = !t; if (t && a.textContent !== t) a.textContent = t;
  const loopt = aanraak && !demo && cpu[1] && (fase === 'spel' || fase === 'klaar'), w = $('wissel'), jij = bal.wie?.t === 0, loper = loopt && jij && !magGooien() && !(spel.gooit && !overLijn), kan = loper || (loopt && (bal.lucht ? att === 1 : bal.wie ? !jij : att === 1)), tk = loper ? T.sprint : T.knopWissel;
  if ($('joy').hidden !== !loopt) $('joy').hidden = !loopt; if (w.hidden !== !kan) w.hidden = !kan; if (w.textContent !== tk) w.textContent = tk;
}

/* ============================================================
   7. DE LUS EN DE BEDIENING
   ============================================================ */
function maat() {
  const d = Math.min(2, devicePixelRatio || 1), W = doek.clientWidth * d, H = doek.clientHeight * d;
K = Math.min(W / 240, H / 250); VW = W / K; VH = H / K; $('grond').width = W; $('grond').height = H; doek.width = W; doek.height = H; doek._s = K / d;
  HH = VH > VW * 1.2 ? 335 : 285; HOR = VH * .3 - HH * .732; if (bron && Math.abs(K / kleinK - 1) > .15) maakBeelden();
}
let vorige = 0, rest = 0;
function lus(nu) {
  if (pauze) { vorige = nu; requestAnimationFrame(lus); return; }
  const echt = Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu; moment = Math.max(0, moment - echt);
  const wil = rustig || demo ? 1 : moment > 0 ? .4 : 1; tempo += (wil - tempo) * Math.min(1, echt * 16); rest += echt * tempo;     // slow motion bij vangen en harde tackles
  while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  scorebord(); actieKnop(); $('onder').className = !$('kaarten').hidden ? 'kiest' : !aanraak ? '' : fase === 'trap' ? 'trap' : 'hoger'; teken(); requestAnimationFrame(lus);
}
// Toetsen: 1 speler = pijltjes of WASD/ZQSD + spatie. 2 spelers = links WASD/ZQSD + G, rechts pijltjes + L.
const toets = {}, SETS = { wasd: ['KeyA', 'KeyD', 'KeyW', 'KeyS'], pijl: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] }, joy = { id: null, x: 0, y: 0 };
const as = s => [(toets[s[1]] ? 1 : 0) - (toets[s[0]] ? 1 : 0), (toets[s[3]] ? 1 : 0) - (toets[s[2]] ? 1 : 0)];
function leesInvoer() {
  const a = as(SETS.wasd), b = as(SETS.pijl); if (cpu[1]) { invoer[0].x = klem(a[0] + b[0] + joy.x, -1, 1); invoer[0].y = klem(a[1] + b[1] + joy.y, -1, 1); } else { [invoer[0].x, invoer[0].y] = a; [invoer[1].x, invoer[1].y] = b; }
  for (const i of invoer) { if (i.wil) { i.druk = true; i.wil = false; } }
}
function kaartToetsen(t) { const i = invoer[t], x = i.stap || 0; i.stap = 0; if (gekozen[t]) return; if (x) { cursor[t] = (cursor[t] + x + 4) % 4; tik(500, .03); toonKaarten(); } if (i.druk) kiesKaart(t, cursor[t]); }
addEventListener('keydown', e => {
  if (e.target.closest?.('button,a') && (e.code === 'Space' || e.code === 'Enter')) return; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (aanraak) { aanraak = false; zetTeksten(); } toets[e.code] = true;
  if (fase === 'kaart') for (const [n, s] of [[0, SETS.wasd], [cpu[1] ? 0 : 1, SETS.pijl]]) { const k = s.indexOf(e.code); if (k >= 0) invoer[n].stap = k % 2 ? 1 : -1; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (scherm === '' || scherm === 'pauze') zetPauze(!pauze); return; }
  if (scherm) { if ((e.code === 'Enter' || e.code === 'Space') && performance.now() - menuSinds > 400) $('knop').click(); if (scherm === 'start' && e.code === 'ArrowLeft') $('min').click(); if (scherm === 'start' && e.code === 'ArrowRight') $('plus').click(); return; }
  const e1 = e.code, een = cpu[1]; let w = -1;           // welke speler drukt op zijn actietoets?
  if (een ? ['Space', 'Enter', 'KeyG', 'KeyL'].includes(e1) : ['KeyG', 'Space'].includes(e1)) w = 0; else if (!een && ['KeyL', 'Enter'].includes(e1)) w = 1;
  if (w >= 0) { invoer[w].wil = invoer[w].vast = true; invoer[w].toets = e1; }
  if (e1 === 'KeyQ') invoer[0].wissel = -1; if (e1 === 'KeyE' || (een && e1 === 'KeyX')) invoer[0].wissel = 1; if (['KeyO', 'Digit0', 'Numpad0', 'KeyK'].includes(e1)) invoer[een ? 0 : 1].wissel = 1;   // KeyQ is de A op een azerty-klavier
  const sp = een ? (['KeyX', 'KeyE', 'KeyO', 'ShiftLeft', 'ShiftRight'].includes(e1) ? 0 : -1) : e1 === 'KeyE' || e1 === 'ShiftLeft' ? 0 : ['KeyK', 'KeyO', 'ShiftRight'].includes(e1) ? 1 : -1; if (sp >= 0) { invoer[sp].sprint = true; invoer[sp].toets2 = e1; }
  if (e1 === 'KeyR') schudKaarten();
});
addEventListener('keyup', e => { toets[e.code] = false; for (const i of invoer) { if (i.toets === e.code) i.vast = false; if (i.toets2 === e.code) i.sprint = false; } }); addEventListener('blur', () => { for (const k in toets) toets[k] = false; for (const i of invoer) i.vast = i.sprint = false; joyLos(); zetPauze(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) zetPauze(true); });
// Gsm: zelfde bediening als de Ariba Game. Linkerhelft = joystick, rechts de grote knop (actie) en de kleine (wissel).
// Een korte tik op een ontvanger gooit meteen naar hem, ook terwijl je andere duim de joystick vasthoudt.
const tikken = {};
const joyLos = () => { joy.id = null; joy.x = joy.y = 0; const j = $('joy'); j.style.left = j.style.top = j.firstChild.style.transform = ''; };
$('spel').addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,#menu,#kaarten')) return; e.preventDefault(); if (e.pointerType === 'touch') aanraak = true;
  tikken[e.pointerId] = { x: e.clientX, y: e.clientY, t: performance.now() };
  if (e.pointerType !== 'mouse' && joy.id === null && e.clientX < innerWidth / 2 && fase !== 'trap') { Object.assign(joy, { id: e.pointerId, x0: e.clientX, y0: e.clientY }); $('joy').style.left = joy.x0 + 'px'; $('joy').style.top = joy.y0 + 'px'; }
});
addEventListener('pointermove', e => {
  if (e.pointerId !== joy.id) return; let x = e.clientX - joy.x0, y = e.clientY - joy.y0; const n = Math.hypot(x, y);
  if (n > 48) { joy.x0 = e.clientX - x / n * 48; joy.y0 = e.clientY - y / n * 48; x *= 48 / n; y *= 48 / n; } const m = Math.min(n, 48); if (m < 7) { joy.x = joy.y = 0; } else { joy.x = x / 36; joy.y = y / 36; }
  const j = $('joy'), q = Math.min(1, 34 / (m || 1)); j.style.left = joy.x0 + 'px'; j.style.top = joy.y0 + 'px'; j.firstChild.style.transform = `translate(${x * q}px,${y * q}px)`;
});
addEventListener('pointerup', e => {
  const k = tikken[e.pointerId]; delete tikken[e.pointerId]; if (e.pointerId === joy.id) joyLos(); if (!k || !cpu[1] || Math.hypot(e.clientX - k.x, e.clientY - k.y) > 12 || performance.now() - k.t > 350) return;
  const i = invoer[0]; if (fase === 'trap' || fase === 'opkomst' || fase === 'feest') { i.wil = true; return; }
  if (att === 0 && magGooien()) { const v = naarVeld(k.x, k.y); if (vangers().some(p => afst(p, v) < 32)) i.tik = v; }
  else if (e.pointerType === 'mouse') i.wil = true;
}); addEventListener('pointercancel', e => { delete tikken[e.pointerId]; if (e.pointerId === joy.id) joyLos(); });
let actieVinger = null; $('actie').addEventListener('pointerdown', e => { e.preventDefault(); actieVinger = e.pointerId; invoer[0].wil = invoer[0].vast = true; });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { if (e.pointerId === actieVinger) { actieVinger = null; invoer[0].vast = false; } });
let sprintVinger = null; $('wissel').addEventListener('pointerdown', e => { e.preventDefault(); invoer[0].wissel = 1; invoer[0].sprint = true; sprintVinger = e.pointerId; });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { if (e.pointerId === sprintVinger) { sprintVinger = null; invoer[0].sprint = false; } });
$('spel').addEventListener('contextmenu', e => e.preventDefault());
const los_ = () => document.activeElement.blur();
const wisselPloeg = n => { mijn = (mijn + n + PLOEGEN.length) % PLOEGEN.length; bewaar('touchdown-club', mijn); demoMatch(); zetTeksten(); };
$('min').onclick = () => wisselPloeg(-1); $('plus').onclick = () => wisselPloeg(1);
$('knop').onclick = () => {
  los_(); if (scherm === 'pauze') return zetPauze(false); if (scherm === 'schema') return begin(false);
  if (scherm === 'einde') { if (!cpu[1]) return begin(true); if (!gewonnen) return begin(false); if (rondeNu() < 0) nieuwePO(); demoMatch(); return toonMenu('schema'); }
  if (!po || po.ik !== mijn || rondeNu() < 0) nieuwePO(); toonMenu('schema');
};
$('knop2').onclick = () => { los_(); if (scherm === 'start') return begin(true); pauze = false; demoMatch(); toonMenu('start'); };
$('stop').onclick = () => { los_(); zetPauze(true); };
function zetPauze(aan) { if (demo || fase === 'einde' || aan === pauze) return; pauze = aan; toonMenu(aan ? 'pauze' : ''); }
$('geluid').onclick = () => { geluid = !geluid; zetTeksten(); document.activeElement.blur(); };
$('taal').onclick = () => { taal = taal === 'nl' ? 'en' : 'nl'; bewaar('arcade-taal', taal); zetTeksten(); los_(); };
new ResizeObserver(maat).observe($('spel')); maat();
const haal = (n, u) => new Promise((goed, fout) => { const b = new Image(); b.onload = () => { beeld[n] = b; goed(); }; b.onerror = fout; b.src = MAP + u; });
const start = () => { const k = vlak(beeld.speler.width, beeld.speler.height), g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(beeld.speler, 0, 0); bron = g.getImageData(0, 0, k.width, k.height); beeld.klein = {}; for (const p of PLOEGEN) { const b = beeld[p.logo], k = vlak(b.width, b.height); k.getContext('2d').drawImage(b, 0, 0); beeld.klein[p.logo] = verklein(k, .14).k; } maakGL(); demoMatch(); toonMenu('start'); requestAnimationFrame(lus); };
Promise.all([haal('speler', 'speler.png'), ...PLOEGEN.map(p => haal(p.logo, p.logo)), haal('stadion', 'stadion.webp'), haal('tunnel', 'tunnel.webp'), haal('tunnelVoor', 'tunnel-voor.webp'), Promise.race([Promise.all([document.fonts.load('48px Graduate'), document.fonts.load('800 8px "Saira Condensed"')]), new Promise(r => setTimeout(r, 2500))])]).then(start);
