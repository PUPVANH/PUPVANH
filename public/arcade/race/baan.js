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
  uitleg: "Kriskras door het stadion, met twee loopings, een steile wand en sprongen over je eigen parcours. Kerbstones remmen je af voor de muur.",
  uitlegEN: "All over the stadium, with two loops, a steep wall and jumps over your own track. Kerbs slow you down before the wall.",
  breedte: 16,
  kerb: 2.6,          // brede kerbstones naast de weg: ze remmen je af voor je de muur raakt
  medailles: { goud: 53, zilver: 59, brons: 71 },   // in seconden
  blokken: [
    // 1. Start en grote schuine haarspeldbocht
    { blok: "recht", lengte: 130 },
    { blok: "recht", lengte: 60, boost: 0 },
    { blok: "bocht", hoek: 180, straal: 60, helling: 28 },
    // 2. Eerste looping
    { blok: "recht", lengte: 40, checkpoint: true },
    { blok: "recht", lengte: 50, boost: 0 },
    { blok: "looping", straal: 15, zij: -25 },
    { blok: "recht", lengte: 190 },
    // 3. Dubbele bocht en de schans
    { blok: "bocht", hoek: -90, straal: 50, helling: 12 },
    { blok: "recht", lengte: 95 },
    { blok: "bocht", hoek: -90, straal: 50, helling: 12 },
    { blok: "recht", lengte: 60, checkpoint: true },
    { blok: "recht", lengte: 90 },
    { blok: "schans", hoog: 3.2, gat: 34 },
    { blok: "recht", lengte: 100 },
    // 4. Zuidkant: twee bochten en een slinger terug
    { blok: "bocht", hoek: 90, straal: 50, helling: 16 },
    { blok: "recht", lengte: 70 },
    { blok: "bocht", hoek: 90, straal: 50, helling: 16 },
    { blok: "bocht", hoek: 25, straal: 90, helling: 6 },
    { blok: "bocht", hoek: -50, straal: 90, helling: 8 },
    { blok: "bocht", hoek: 25, straal: 90, helling: 6 },
    { blok: "recht", lengte: 40, boost: 0 },
    { blok: "bocht", hoek: 90, straal: 50, helling: 16 },
    // 5. Sprong over het eerste deel van het parcours
    { blok: "recht", lengte: 75, hoogte: 9, checkpoint: true },
    { blok: "schans", hoog: 3, gat: 46 },
    { blok: "recht", lengte: 70 },
    { blok: "bocht", hoek: 90, straal: 42, helling: 18 },
    // 6. Middenveld met de tweede looping
    { blok: "recht", lengte: 60, boost: 0 },
    { blok: "looping", straal: 18, zij: 25 },
    { blok: "recht", lengte: 110, boost: 0 },
    { blok: "recht", lengte: 70, checkpoint: true },
    // 7. Klim en steile wand
    { blok: "bocht", hoek: -90, straal: 52, helling: 24 },
    { blok: "recht", lengte: 20 },
    { blok: "bocht", hoek: -90, straal: 52, helling: 36, hoogte: 4 },
    { blok: "recht", lengte: 60, checkpoint: true },
    { blok: "recht", lengte: 142 },
    // 8. Sprong over de start
    { blok: "bocht", hoek: 90, straal: 50, helling: 18 },
    { blok: "schans", hoog: 2.8, gat: 34 },
    { blok: "recht", lengte: 70 },
    { blok: "bocht", hoek: 90, straal: 48, helling: 16 },
    // 9. Afdaling en de sprint naar de finish
    { blok: "recht", lengte: 120, hoogte: -13 },
    { blok: "recht", lengte: 60, checkpoint: true },
    { blok: "recht", lengte: 80, boost: 0 },
    { blok: "recht", lengte: 110 },
    { blok: "recht", lengte: 30, finish: true },
    { blok: "recht", lengte: 115 },
  ],
};

// Alle plaatsen hieronder zijn in meter vanaf het begin van de ronde (een ronde is ongeveer 1300 m).
// Het verloop van de straten zelf staat in stad-route.js.
//  bruggen         stuk dat boven de straat uitkomt (hoog = meter, oprit = lengte van de helling)
//  wanden          schuin stuk in een bocht (helling in graden, - = naar links)
//  loopings        straal, en zij = hoeveel je opschuift (minstens 16)
BANEN.stad = {
  naam: "Stadscircuit",
  naamEN: "City circuit",
  wereld: "stad",
  uitleg: "Twee rondes door de stad, met twee loopings, een brug boven de straat, een steile wand en een sprong over de tunnel.",
  uitlegEN: "Two laps through the city, with two loops, a bridge above the street, a steep wall and a jump over the tunnel.",
  rondes: 2,
  breedte: 14,
  medailles: { goud: 44, zilver: 49, brons: 58 },
  loopings: [{ op: 185, straal: 13, zij: 16.5 }, { op: 955, straal: 14, zij: 16.5 }],
  bruggen: [{ van: 505, tot: 797, hoog: 13, oprit: 75 }],
  wanden: [{ van: 580, tot: 730, helling: -24 }, { van: 1085, tot: 1290, helling: -46 }],
  schansen: [{ op: 800, hoog: 2.2, gat: 35 }],      // gat = de open tunnel, niet groter of kleiner maken
  boosts: [{ op: 120, plek: 0 }, { op: 530, plek: 0 }, { op: 900, plek: 0 }, { op: 1060, plek: -3 }],
  checkpoints: [420, 745, 1045],
};

BANEN.neon = {
  naam: "Neonstad",
  naamEN: "Neon city",
  wereld: "neon",
  uitleg: "Zweven tussen de wolkenkrabbers: vijf loopings, slingers, een spiraal en drie sprongen over de diepte.",
  uitlegEN: "Floating between the skyscrapers: five loops, chicanes, a spiral and three jumps over the abyss.",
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
    // 2. Schuine haarspeldbocht en slinger
    { blok: "bocht", hoek: 180, straal: 68, helling: 38, hoogte: 10 },
    { blok: "recht", lengte: 50, boost: 0 },
    { blok: "bocht", hoek: 20, straal: 80, helling: 14 },
    { blok: "bocht", hoek: -40, straal: 80, helling: 20 },
    { blok: "bocht", hoek: 20, straal: 80, helling: 14 },
    { blok: "recht", lengte: 11 },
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
    // 6. Tweede sprong en slinger
    { blok: "recht", lengte: 40, boost: 0 },
    { blok: "schans", hoog: 3, gat: 55, val: 4 },
    { blok: "recht", lengte: 120, checkpoint: true },
    { blok: "bocht", hoek: 20, straal: 80, helling: 14 },
    { blok: "bocht", hoek: -40, straal: 80, helling: 20 },
    { blok: "bocht", hoek: 20, straal: 80, helling: 14 },
    { blok: "recht", lengte: 11 },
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
    { blok: "recht", lengte: 142 },
    { blok: "bocht", hoek: 90, straal: 60, helling: 34 },
    { blok: "bocht", hoek: 20, straal: 80, helling: 14 },
    { blok: "bocht", hoek: -40, straal: 80, helling: 20 },
    { blok: "bocht", hoek: 20, straal: 80, helling: 14 },
    { blok: "recht", lengte: 11 },
    { blok: "bocht", hoek: 90, straal: 60, helling: 34, hoogte: 10 },
    // 10. Sprint naar de finish
    { blok: "recht", lengte: 60, checkpoint: true },
    { blok: "recht", lengte: 90, boost: 0 },
    { blok: "recht", lengte: 142 },
    { blok: "recht", lengte: 30, finish: true },
    { blok: "recht", lengte: 130 },
  ],
};

// Spa-Francorchamps op 62% van de echte grootte, dwars door een neonstad.
// Het verloop van de weg staat in spa-route.js. Plaatsen hieronder zijn in meter vanaf de start.
BANEN.spa = {
  naam: "Neon Spa",
  naamEN: "Neon Spa",
  wereld: "spa",
  uitleg: "Eén ronde Francorchamps door een neonstad: rem voor La Source, vol gas door de Raidillon en hoog langs de daken naar Les Combes.",
  uitlegEN: "One lap of Francorchamps through a neon city: brake for La Source, flat out through Raidillon and up past the rooftops to Les Combes.",
  rondes: 1,
  breedte: 14,
  kerb: 2,             // kerbstones naast de weg
  autoHelling: 16,     // hoe schuin de scherpste bochten liggen, in graden
  medailles: { goud: 65, zilver: 72, brons: 88 },
  boosts: [{ op: 300, plek: 0 }, { op: 860, plek: 0 }, { op: 2500, plek: 0 }, { op: 3240, plek: 0 }],
  checkpoints: [480, 1180, 2060, 2600, 3180, 3860],
  namen: [{ op: 90, tekst: "LA SOURCE" }, { op: 500, tekst: "EAU ROUGE" }, { op: 610, tekst: "RAIDILLON" }, { op: 960, tekst: "KEMMEL" }, { op: 1320, tekst: "LES COMBES" }, { op: 1480, tekst: "MALMEDY" }, { op: 1700, tekst: "BRUXELLES" }, { op: 2200, tekst: "POUHON" }, { op: 2650, tekst: "FAGNES" }, { op: 2890, tekst: "CAMPUS" }, { op: 3050, tekst: "STAVELOT" }, { op: 3460, tekst: "BLANCHIMONT" }, { op: 4000, tekst: "BUS STOP" }],
};
