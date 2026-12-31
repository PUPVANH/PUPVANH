// ============================================================
//  DE RALLYPROEF: hier mag je zelf in knutselen
//  recht  lengte, hoogte (+ stijgen, - dalen)
//  bocht  hoek (+ rechts, - links), straal (kleiner = scherper), helling, hoogte
//  Extra voor de rally:
//    grond: "grind"        vanaf hier grind (of "beton"), tot je iets anders zet
//    checkpoint / finish   zoals in de andere banen
//    sprong: true          de copiloot roept "sprong"
//    publiek: true         supporters langs de kant
// ============================================================
const BANEN = {};

BANEN.ardennen = {
  naam: "Vlaamse Ardennen", naamEN: "Flemish Ardennes",
  wereld: "rally", thema: "ardennen",
  uitleg: "Eén klassementsproef door de Vlaamse Ardennen: betonbanen en grind, heuvelop en heuvelaf, door bos en veld. Je copiloot leest de bochten voor: 1 is haarspeld, 6 is bijna rechtdoor.",
  uitlegEN: "One special stage through the Flemish Ardennes: concrete lanes and gravel, uphill and down, through woods and fields. Your co-driver calls the corners: 1 is a hairpin, 6 is almost straight.",
  breedte: 8.4,
  kerb: 3.6,                                          // berm naast de weg: gras, dus traag
  begin: { x: 0, z: 0, hoogte: 12, koers: 0 },
  medailles: { goud: 53, zilver: 58, brons: 70 },
  rij: { top: 52, boostTop: 52, optrekken: 17, remmen: 36, sturen: 2.6, grip: 50, driftGrip: 23, driftSturen: 1.5, kerbRem: 24, zwaartekracht: 22 },
  gripGrind: .5,                                      // lager = gladder op het grind
  // Beklimmingen: [meter op de proef, hoeveel hoger]. Ertussen loopt de weg vloeiend door.
  heuvels: [[0, 0], [110, 0], [300, 5], [430, 12], [570, 4], [670, 6], [760, 15], [900, 27], [985, 31], [1120, 28], [1180, 26], [1300, 17], [1370, 13], [1500, 5], [1590, 4], [1700, 9], [1820, 20], [1870, 20], [2000, 9], [2110, 4], [2300, 4]],
  bossen: [[690, 900], [1205, 1312], [1650, 1808]],   // hier rijd je door het bos: [van meter, tot meter]
  plassen: [[4, 104], [612, 664], [1540, 1588], [2062, 2112]],     // regenplassen op de weg: [van meter, tot meter]
  vijver: { op: 1072, opzij: 41, diep: 2.6, lang: 44, breed: 23 },   // naast meter 'op', zoveel meter opzij (- is links), hoe diep onder de weg, en hoe groot
  blokken: [
    { blok: "recht", lengte: 110, grond: "beton", publiek: true },
    { blok: "bocht", hoek: 28, straal: 110, helling: 3 },
    { blok: "recht", lengte: 45 },
    { blok: "bocht", hoek: -56, straal: 80, helling: 4 },
    { blok: "recht", lengte: 40 },
    { blok: "bocht", hoek: 28, straal: 100, helling: 3 },
    { blok: "recht", lengte: 60, hoogte: 5 },
    { blok: "recht", lengte: 38, hoogte: -4.5, sprong: true, publiek: true },
    { blok: "recht", lengte: 90 },
    { blok: "bocht", hoek: 90, straal: 24, helling: 4, publiek: true },
    { blok: "recht", lengte: 70, checkpoint: true },
    { blok: "bocht", hoek: 85, straal: 34, helling: 5, grond: "grind" },
    { blok: "recht", lengte: 50, hoogte: 3 },
    { blok: "bocht", hoek: -40, straal: 60, helling: 5 },
    { blok: "bocht", hoek: 55, straal: 55, helling: 5 },
    { blok: "recht", lengte: 40 },
    { blok: "bocht", hoek: -45, straal: 70, helling: 5, hoogte: 3 },
    { blok: "recht", lengte: 85 },
    { blok: "bocht", hoek: 20, straal: 90, helling: 3 },
    { blok: "recht", lengte: 50, checkpoint: true },
    { blok: "bocht", hoek: -175, straal: 17, helling: 5, publiek: true },
    { blok: "recht", lengte: 60, hoogte: -4 },
    { blok: "bocht", hoek: 35, straal: 75, helling: 4 },
    { blok: "recht", lengte: 40, hoogte: 4.5 },
    { blok: "recht", lengte: 36, hoogte: -5, sprong: true, publiek: true },
    { blok: "recht", lengte: 70 },
    { blok: "bocht", hoek: -50, straal: 65, helling: 5 },
    { blok: "bocht", hoek: 50, straal: 50, helling: 5 },
    { blok: "recht", lengte: 60, checkpoint: true },
    { blok: "bocht", hoek: 80, straal: 30, helling: 4, grond: "beton", publiek: true },
    { blok: "recht", lengte: 65 },
    { blok: "bocht", hoek: -85, straal: 26, helling: 4 },
    { blok: "recht", lengte: 90, hoogte: 5 },
    { blok: "recht", lengte: 38, hoogte: -5, sprong: true, publiek: true },
    { blok: "recht", lengte: 85 },
    { blok: "bocht", hoek: 24, straal: 120, helling: 3 },
    { blok: "recht", lengte: 60 },
    { blok: "recht", lengte: 30, finish: true, publiek: true },
    { blok: "recht", lengte: 130 },
  ],
};

BANEN.sneeuw = {
  naam: "Sneeuw", naamEN: "Snow",
  wereld: "rally", thema: "sneeuw",
  uitleg: "Een bergproef in de sneeuw: smalle sporen, blank ijs en een bevroren meer. Rem vroeg, want grip is er weinig. Je copiloot leest de bochten voor: 1 is haarspeld, 6 is bijna rechtdoor.",
  uitlegEN: "A mountain stage in the snow: narrow ruts, bare ice and a frozen lake. Brake early, there is little grip. Your co-driver calls the corners: 1 is a hairpin, 6 is almost straight.",
  breedte: 8.4, kerb: 3.6,
  begin: { x: 0, z: 0, hoogte: 12, koers: 0 },
  medailles: { goud: 60, zilver: 66, brons: 80 },
  rij: { top: 50, boostTop: 50, optrekken: 15.5, remmen: 29, sturen: 2.6, grip: 50, driftGrip: 24, driftSturen: 1.55, kerbRem: 24, zwaartekracht: 22 },
  gripGrind: .46, gripIjs: .36,                       // grip op sneeuw en op ijs (1 = droog beton)
  heuvels: [[0, 0], [110, 0], [240, 6], [386, 22], [520, 30], [610, 30], [700, 23], [830, 16], [972, 30], [1027, 33], [1150, 45], [1300, 58], [1450, 54], [1600, 40], [1660, 38], [1760, 37], [1900, 28], [2050, 14], [2200, 6], [2420, 4]],
  bossen: [[150, 300], [400, 512], [1160, 1400], [1800, 1905]],
  plassen: [[4, 104], [524, 612], [1662, 1752]],      // in de sneeuw zijn dit ijsplaten
  vijver: { op: 690, opzij: -47, diep: 3.2, lang: 54, breed: 28 },     // bevroren meer
  blokken: [
    { blok: "recht", lengte: 110, grond: "sneeuw", publiek: true },
    { blok: "bocht", hoek: 90, straal: 28, helling: 4, publiek: true },
    { blok: "recht", lengte: 80 },
    { blok: "bocht", hoek: 75, straal: 40, helling: 4 },
    { blok: "recht", lengte: 100 },
    { blok: "bocht", hoek: -50, straal: 70, helling: 4 },
    { blok: "recht", lengte: 35 },
    { blok: "bocht", hoek: 20, straal: 110, helling: 3 },
    { blok: "recht", lengte: 60, grond: "ijs" },
    { blok: "bocht", hoek: -20, straal: 110, helling: 3 },
    { blok: "recht", lengte: 60, grond: "sneeuw" },
    { blok: "bocht", hoek: 40, straal: 80, helling: 4 },
    { blok: "recht", lengte: 100, checkpoint: true },
    { blok: "bocht", hoek: -20, straal: 110, helling: 3 },
    { blok: "recht", lengte: 34, hoogte: 4 },
    { blok: "recht", lengte: 36, hoogte: -4.5, sprong: true, publiek: true },
    { blok: "recht", lengte: 30 },
    { blok: "bocht", hoek: 165, straal: 19, helling: 5, publiek: true },
    { blok: "recht", lengte: 120 },
    { blok: "bocht", hoek: -30, straal: 100, helling: 3 },
    { blok: "recht", lengte: 45 },
    { blok: "bocht", hoek: 50, straal: 70, helling: 4 },
    { blok: "recht", lengte: 45 },
    { blok: "bocht", hoek: -40, straal: 80, helling: 4 },
    { blok: "recht", lengte: 80, checkpoint: true },
    { blok: "bocht", hoek: 40, straal: 80, helling: 4 },
    { blok: "recht", lengte: 60 },
    { blok: "bocht", hoek: -175, straal: 18, helling: 5, publiek: true },
    { blok: "recht", lengte: 100, grond: "ijs" },
    { blok: "bocht", hoek: 30, straal: 100, helling: 3, grond: "sneeuw" },
    { blok: "recht", lengte: 45, checkpoint: true },
    { blok: "bocht", hoek: -50, straal: 70, helling: 4 },
    { blok: "recht", lengte: 40, hoogte: 4.5 },
    { blok: "recht", lengte: 40, hoogte: -5, sprong: true, publiek: true },
    { blok: "bocht", hoek: 30, straal: 100, helling: 3 },
    { blok: "recht", lengte: 60 },
    { blok: "bocht", hoek: -50, straal: 70, helling: 4 },
    { blok: "recht", lengte: 35 },
    { blok: "recht", lengte: 30, finish: true, publiek: true },
    { blok: "recht", lengte: 130 },
  ],
};
