// levels.js: alle levels op volgorde. Hier pas je namen, teksten, moeilijkheid en kleuren aan.
// tegen: snel = verplaatsen, slag = uithalen, traag = reactietijd in seconden, slordig = hoe ver hij ernaast mikt,
//        band = hoe vaak hij via de zijkant schiet (0 tot 1), aanval = tot welke snelheid hij op de puck afgaat,
//        moe = hoe snel hij vermoeid raakt in de verlenging,
//        wacht = waar hij staat te wachten (dichter bij 0 = verder van zijn doel)
// kleur, metaal, gloed = de pusher van de tegenstander; soort = zijn versiering (zie mallets.js)
// doel = halve breedte van het doel (het veld is 400 half)
const KORT = { fakkels: 9, fakkelStap: 1, bogen: 0, lampen: .3, lampStap: .05, stralen: [90, 91], namen: .9, tellen: 2.3, tik: .55 };
const LANG = { fakkels: 1, fakkelStap: .15, bogen: 1.5, lampen: 2.4, lampStap: .07, stralen: [2.6, 4.7], namen: 3.1, tellen: 4.9, tik: .65 };
const KOP = { saira: ['Saira+Extra+Condensed:wght@600;800', '"Saira Extra Condensed","Arial Narrow",sans-serif', 800], cinzel: ['Cinzel:wght@700', 'Cinzel,Georgia,serif', 700], gotisch: ['Grenze+Gotisch:wght@700', '"Grenze Gotisch",Georgia,serif', 700], krijt: ['Cabin+Sketch:wght@700', '"Cabin Sketch","Comic Sans MS",cursive', 700], strand: ['Lilita+One', '"Lilita One","Arial Black",sans-serif', 400], neon: ['Righteous', 'Righteous,"Arial Black",sans-serif', 400], noord: ['Josefin+Sans:wght@700', '"Josefin Sans","Trebuchet MS",sans-serif', 700] };
const COLORS = [['Gold', '#ffc21f'], ['Orange', '#ff7a1f'], ['Red', '#ff4646'], ['Pink', '#ff6fc0'], ['Purple', '#b088ff'], ['Blue', '#4fa3ff'], ['Mint', '#3fe8c0'], ['Lime', '#b4ec3c'], ['White', '#f2f6ff']];
const EFFECTS = [['glow', 'Glow'], ['fire', 'Fire'], ['ice', 'Ice'], ['lightning', 'Lightning'], ['stars', 'Stars'], ['rainbow', 'Rainbow']];
const LEVELS = [
  { naam: 'The Street', bestand: 'straat', doel: 165, show: KORT, fakkels: 0, kop: 'krijt', stijl: ['#8dffb0', '#17191feb'],
    tegen: { naam: 'The Dealer', soort: 'dealer', kleur: '#20242c', metaal: '#ffcc4d', gloed: '#3a2600', snel: 560, slag: 950, traag: .3, slordig: 110, band: 0, aanval: 600, wacht: -430 }, uitleg: 'Drag your mallet around your own half and knock the puck into the goal. The Dealer takes it easy.', knop: 'Play' },
  { naam: 'The Beach', bestand: 'strand', doel: 160, show: KORT, fakkels: 0, kop: 'strand', stijl: ['#ffb088', '#0c3f55ea'],
    tegen: { naam: 'Surferboii', soort: 'surfer', kleur: '#ff6b3d', metaal: '#ffffff', gloed: '#000000', snel: 640, slag: 1050, traag: .28, slordig: 100, band: .1, aanval: 700, wacht: -440 }, uitleg: 'Surferboii is faster, but his aim comes in waves.', knop: 'Play' },
  { naam: 'The Arcade', bestand: 'speelhal', doel: 155, show: KORT, fakkels: 0, kop: 'neon', stijl: ['#8fb4ff', '#120a26ec'],
    tegen: { naam: 'The Nerd', soort: 'nerd', kleur: '#3f66e0', metaal: '#ffffff', gloed: '#101c50', snel: 700, slag: 1200, traag: .26, slordig: 88, band: .45, aanval: 760, wacht: -440 }, uitleg: 'The Nerd did the maths. Watch out for shots off the wall.', knop: 'Insert coin' },
  { naam: 'Lapland', bestand: 'lapland', doel: 160, show: { ...LANG, fakkels: .9, fakkelStap: .2, stralen: [90, 91] }, fakkels: 10, kop: 'noord', stijl: ['#ff8f8f', '#071a2be8'],
    tegen: { naam: 'Santa Claus', soort: 'santa', kleur: '#d3141f', metaal: '#ffffff', gloed: '#200000', snel: 730, slag: 1250, traag: .25, slordig: 88, band: .3, aanval: 780, wacht: -460 }, uitleg: 'It is Santa\'s day off, and he plays to win.', knop: 'Wake the northern lights' },
  { naam: 'The Tournament', bestand: 'toernooi', doel: 150, show: { fakkels: .5, fakkelStap: .17, bogen: .8, lampen: 2, lampStap: .07, stralen: [1.9, 4], namen: 2.5, tellen: 4.2, tik: .65 }, fakkels: 10, publiek: 1, kop: 'gotisch', stijl: ['#a5e06a', '#1a0a0be8'],
    tegen: { naam: 'The Goblin', soort: 'goblin', kleur: '#5d9436', metaal: '#e8b84a', gloed: '#2a1a00', snel: 860, slag: 1450, traag: .21, slordig: 58, band: .5, aanval: 850, wacht: -430 }, uitleg: 'The Goblin plays dirty: quick hands and sneaky angles.', knop: 'Light the torches' },
  { naam: 'Night Match', bestand: 'stadion', doel: 155, show: { ...LANG, fakkels: 3, fakkelStap: .12 }, fakkels: 10, publiek: 1, kop: 'saira', stijl: ['#ff7096', '#0a1230e8'],
    tegen: { naam: 'The Playmaker', soort: 'playmaker', kleur: '#a81c46', metaal: '#ffd23d', gloed: '#3a2600', snel: 1000, slag: 1850, traag: .17, slordig: 44, band: .35, aanval: 920, wacht: -435, moe: .022 }, uitleg: 'The Playmaker always finds the gap. Close it.', knop: 'Walk onto the pitch' },
  { naam: 'The Colosseum', bestand: 'colosseum', doel: 155, show: LANG, fakkels: 10, publiek: 1, kop: 'cinzel', stijl: ['#ff8b6e', '#1a0a0be8'],
    tegen: { naam: 'The Gladiator', soort: 'gladiator', kleur: '#8a5a2c', metaal: '#ffc27a', gloed: '#7a2008', snel: 1100, slag: 2200, traag: .14, slordig: 30, band: .3, aanval: 1050, wacht: -430, moe: .02 }, uitleg: 'The final. The Gladiator never backs down.', knop: 'Enter the arena' }
];
