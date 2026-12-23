// ============================================================
//  DE BANEN
//  Dit is het bestand waar je zelf in mag knutselen.
//  Het stadion en de neonstad zijn een rij blokken, van start naar finish.
//  De stad volgt bestaande straten: daar kies je enkel waar iets ligt.
// ============================================================
//
//  recht    lengte (meter), hoogte (stijgen + of dalen -)
//  bocht    hoek (graden, + = rechts, - = links), straal (kleiner = scherper),
//           helling (hoe schuin de bocht ligt, in graden), hoogte
//  looping  straal, zij (hoeveel meter je opschuift, minstens 18)
//  schans   hoog (hoogte van de schans), gat (lengte van het gat),
//           val (hoeveel meter lager je landt)
//  kurkentrekker  lengte: de baan draait één keer helemaal rond haar as
//
//  Bij elk blok kan je ook zetten:
//    boost: 0              boost in het midden (-4 = links, 4 = rechts)
//    checkpoint: true      poort in het midden van het blok
//    finish: true          de finish

const BANEN = {};

BANEN.stadion = {
  naam: "Avondstadion",
  wereld: "stadion",
  naamEN: "Evening stadium",
  uitleg: "Een rit door het stadion, met een looping, een schans, een steile wand en een brug. Zo snel mogelijk naar de finish.",
  uitlegEN: "One run through the stadium, with a loop, a jump, a steep wall and a bridge. Reach the finish as fast as you can.",
  breedte: 16,
  medailles: { goud: 33.5, zilver: 37, brons: 44 },   // in seconden
  blokken: [
    // 1. Start en grote schuine haarspeldbocht
    { blok: "recht", lengte: 120 },
    { blok: "recht", lengte: 60, boost: 0 },
    { blok: "bocht", hoek: 180, straal: 55, helling: 30 },
    // 2. Looping
    { blok: "recht", lengte: 40, checkpoint: true },
    { blok: "recht", lengte: 40, boost: 0 },
    { blok: "looping", straal: 15, zij: -20 },
    { blok: "recht", lengte: 170 },
    // 3. Dubbele bocht en de schans
    { blok: "bocht", hoek: -90, straal: 45, helling: 12 },
    { blok: "recht", lengte: 30 },
    { blok: "bocht", hoek: -90, straal: 45, helling: 12 },
    { blok: "recht", lengte: 30, checkpoint: true },
    { blok: "recht", lengte: 50 },
    { blok: "schans", hoog: 3.2, gat: 34 },
    { blok: "recht", lengte: 110 },
    // 4. Slinger en klim
    { blok: "bocht", hoek: 90, straal: 45, helling: 14 },
    { blok: "bocht", hoek: -90, straal: 45, helling: 14 },
    { blok: "recht", lengte: 40, boost: 4 },
    { blok: "bocht", hoek: -90, straal: 50, helling: 18 },
    { blok: "recht", lengte: 100, hoogte: 13 },
    { blok: "recht", lengte: 80, checkpoint: true },
    // 5. Steile wand, over de brug en terug naar beneden
    { blok: "bocht", hoek: -90, straal: 50, helling: 48 },
    { blok: "recht", lengte: 212 },
    { blok: "bocht", hoek: 90, straal: 45, helling: 14 },
    { blok: "recht", lengte: 40, checkpoint: true },
    { blok: "bocht", hoek: 90, straal: 45, helling: 14 },
    { blok: "recht", lengte: 100, hoogte: -13, boost: 0 },
    { blok: "recht", lengte: 100 },
    { blok: "recht", lengte: 30, finish: true },
    { blok: "recht", lengte: 110 },
  ],
};

// Alle plaatsen hieronder zijn in meter vanaf het begin van de ronde (een ronde is ongeveer 1300 m).
// Het verloop van de straten zelf staat in stad-route.js.
BANEN.stad = {
  naam: "Stadscircuit",
  wereld: "stad",
  naamEN: "City circuit",
  uitleg: "Twee rondes door de stad, over heuvels, langs krappe straathoeken en met een sprong over de tunnel.",
  uitlegEN: "Two laps through the city, over hills, around tight corners and with a jump over the tunnel.",
  rondes: 2,
  breedte: 14,
  medailles: { goud: 39, zilver: 43, brons: 51 },
  schansen: [{ op: 800, hoog: 2.2, gat: 35 }],      // gat = de open tunnel, niet groter of kleiner maken
  boosts: [{ op: 130, plek: 0 }, { op: 560, plek: 0 }, { op: 1010, plek: -3 }],
  checkpoints: [420, 660, 960],
};

BANEN.neon = {
  naam: "Neonstad",
  naamEN: "Neon city",
  wereld: "neon",
  uitleg: "Zweven tussen de wolkenkrabbers: vijf loopings, drie kurkentrekkers, een spiraal en drie sprongen over de diepte.",
  uitlegEN: "Floating between the skyscrapers: five loops, three corkscrews, a spiral and three jumps over the abyss.",
  breedte: 15,
  begin: { x: 282, z: 246, hoogte: 156, koers: 0 },      // plaats in de stad, past precies tussen de torens
  medailles: { goud: 63, zilver: 70, brons: 85 },
  blokken: [
    // 1. Duik en dubbele looping
    { blok: "recht", lengte: 90 },
    { blok: "recht", lengte: 110, hoogte: -22, boost: 0 },
    { blok: "looping", straal: 16, zij: 20 },
    { blok: "recht", lengte: 40 },
    { blok: "looping", straal: 16, zij: 20 },
    { blok: "recht", lengte: 60, checkpoint: true },
    // 2. Schuine haarspeldbocht en eerste kurkentrekker
    { blok: "bocht", hoek: 180, straal: 68, helling: 38, hoogte: 10 },
    { blok: "recht", lengte: 50, boost: 0 },
    { blok: "kurkentrekker", lengte: 120 },
    { blok: "recht", lengte: 40 },
    // 3. Sprong naar beneden
    { blok: "schans", hoog: 3.5, gat: 60, val: 10 },
    { blok: "recht", lengte: 130 },
    { blok: "recht", lengte: 30, checkpoint: true },
    // 4. Spiraal
    { blok: "bocht", hoek: -540, straal: 48, helling: 30, hoogte: -34 },
    { blok: "recht", lengte: 60, boost: 0 },
    // 5. Schuine wand, klim en grote looping
    { blok: "bocht", hoek: -90, straal: 62, helling: 45 },
    { blok: "recht", lengte: 120, hoogte: 26, boost: 0 },
    { blok: "recht", lengte: 30, checkpoint: true },
    { blok: "looping", straal: 21, zij: -23 },
    { blok: "recht", lengte: 60 },
    { blok: "bocht", hoek: 90, straal: 55, helling: 32 },
    // 6. Tweede sprong en kurkentrekker
    { blok: "recht", lengte: 40, boost: 0 },
    { blok: "schans", hoog: 3, gat: 55, val: 4 },
    { blok: "recht", lengte: 120, checkpoint: true },
    { blok: "kurkentrekker", lengte: 120 },
    { blok: "recht", lengte: 50 },
    // 7. Klimmen naar de daken
    { blok: "bocht", hoek: -90, straal: 62, helling: 36, hoogte: 12 },
    { blok: "recht", lengte: 90, hoogte: 14, boost: 0 },
    { blok: "looping", straal: 18, zij: -21 },
    { blok: "recht", lengte: 50, checkpoint: true },
    { blok: "bocht", hoek: -90, straal: 60, helling: 34 },
    // 8. Slinger en de grote duik
    { blok: "recht", lengte: 40 },
    { blok: "bocht", hoek: 50, straal: 70, helling: 24 },
    { blok: "bocht", hoek: -100, straal: 70, helling: 28 },
    { blok: "bocht", hoek: 50, straal: 70, helling: 24 },
    { blok: "recht", lengte: 160, hoogte: -38, boost: 0 },
    { blok: "looping", straal: 24, zij: 24 },
    { blok: "recht", lengte: 60, checkpoint: true },
    // 9. Verste sprong
    { blok: "schans", hoog: 3.5, gat: 70, val: 12 },
    { blok: "recht", lengte: 150 },
    { blok: "bocht", hoek: 90, straal: 60, helling: 34 },
    { blok: "kurkentrekker", lengte: 120 },
    { blok: "bocht", hoek: 90, straal: 60, helling: 34, hoogte: 10 },
    // 10. Sprint naar de finish
    { blok: "recht", lengte: 60, checkpoint: true },
    { blok: "recht", lengte: 90, boost: 0 },
    { blok: "recht", lengte: 150 },
    { blok: "recht", lengte: 30, finish: true },
    { blok: "recht", lengte: 130 },
  ],
};
