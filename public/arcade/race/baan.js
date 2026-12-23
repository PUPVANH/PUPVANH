// ============================================================
//  DE BANEN
//  Dit is het bestand waar je zelf in mag knutselen.
//  Het stadion is een rij blokken, van start naar finish.
//  De stad volgt bestaande straten: daar kies je enkel waar iets ligt.
// ============================================================
//
//  recht    lengte (meter), hoogte (stijgen + of dalen -)
//  bocht    hoek (graden, + = rechts, - = links), straal (kleiner = scherper),
//           helling (hoe schuin de bocht ligt, in graden), hoogte
//  looping  straal, zij (hoeveel meter je opschuift, minstens 18)
//  schans   hoog (hoogte van de schans), gat (lengte van het gat)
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
