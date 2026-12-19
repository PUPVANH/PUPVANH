// Instellingen voor de wereldkaart (assets/world.svg).
// Eenheden zijn SVG-eenheden van de kaart (0 0 1009.67 665.96).

export const MAP_SIZE = { width: 1009.6727, height: 665.96301 };

// Beeld per continent: [x, y, breedte, hoogte]. De verhouding wordt bij het tonen
// aangepast aan de kaartcontainer. Afgestemd met ?debug=map.
// Laat een regio weg (of zet null) om hem automatisch te laten berekenen via getBBox().
export const VIEWS = {
  world:        [0, 0, 1009.67, 665.96],
  europe:       [398, 168, 310, 213],   // startwaarde was 405 205 250 172; iets groter zodat Scandinavië past
  northAmerica: [60, 215, 330, 228],
  southAmerica: [150, 420, 290, 235],
  asia:         [555, 268, 345, 238],
  africa:       [345, 340, 355, 256],
  oceania:      [770, 405, 250, 235],
};

// Gebieden die een continentbeeld ongewenst oprekken, worden bij de automatische
// berekening genegeerd en krijgen een vast "focus"-vak: [x, y, w, h].
// (Alaska/Hawaï, Russisch Verre Oosten, Canarische Eilanden/Azoren, Kiribati over de datumgrens.)
export const FOCUS = {
  US: [110.4, 283.4, 193.6, 139.7],   // de 48 aaneengesloten staten
  RU: [540, 200, 110, 110],           // Europees Rusland (in het Europabeeld)
  KI: [950.6, 454.1, 14.8, 12.3],     // Gilberteilanden met Tarawa
  ES: [449, 328.2, 35.2, 26.9],       // zonder Canarische Eilanden
  PT: [448.3, 333, 9.2, 18.6],        // zonder Azoren en Madeira
  CL: [262, 528, 24, 123],            // zonder Paaseiland
  EC: [248, 459, 16, 18],             // zonder Galápagos
  NO: [475, 175, 86, 48],
  FM: [862, 436, 70, 12.1],
  ZA: [514.8, 527, 52.4, 63.2],       // zonder Prins Edwardeilanden
  AU: [800, 488, 110, 112],           // zonder Heard/Macquarie
  NZ: [940, 566.4, 35.6, 63],         // zonder subantarctische eilanden
  CA: [110, 120, 265, 180],           // zonder de hoge Arctische eilanden
};

// Landen die niet als pad in de kaart staan: handmatige positie (x, y) voor een pulserende stip.
// Momenteel staan alle 197 landen in world.svg, dus deze lijst is leeg.
// Voorbeeld:  XX: [512.3, 300.1],
export const MANUAL_POINTS = {};

// "Klein land" → vergrootglas. Wereldschaal: kleiner dan dit in beide richtingen.
export const SMALL_WORLD_UNITS = 12;
// ...of kleiner dan dit aantal pixels op het continentbeeld.
export const SMALL_SCREEN_PX = 14;
// Venster van het vergrootglas rond het midden van het land.
export const LOUPE_UNITS = 38;
// Heel kleine landen (eilandjes) krijgen bovendien een stip, zodat ze altijd zichtbaar zijn.
export const DOT_BELOW_UNITS = 2.5;
