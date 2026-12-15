// Losse voorwerpen op het bureau.
// x, y, w in % van het bureau (1920 × 1080, linkerbovenhoek vóór het draaien); rotate in graden;
// z = laag (hoger ligt bovenop). De volgorde bepaalt ook de laadvolgorde.
// Beweging staat uit: depth, hover en swing worden bewust niet gebruikt (zie fx.js om ze terug te zetten).
// Idee: het bureau is bijna helemaal bedekt (kaarten, polaroids, voorwerpen), net als in het voorbeeld.
// Polaroids met "-b" zijn gespiegelde kopieën (komen uit scripts/clean-captions.py), kaart-b/c zijn stukken van de wereldkaart.

const P = '/vlaggenreis/assets/props/';

export const PROPS = [
  // Kaarten: één groot stuk schuin over de rechterhelft, twee stukken links/onder en boven (gescheurde randen)
  { file: P + 'wereldkaart.webp',                x: 28.3, y: 1.4, w: 82, rotate: -10, depth: 0, hover: null, z: 1 },
  { file: P + 'kaart-b.webp',                    x: -8.85, y: 46.76, w: 52.08, rotate: 7, depth: 0, hover: null, z: 2 },
  { file: P + 'kaart-c.webp',                    x: 16.93, y: -24.61, w: 59.9, rotate: -4, depth: 0, hover: null, z: 2 },

  // Polaroids en postkaart langs de bovenrand (half onder het paspoort)
  { file: P + 'polaroid-sydney.webp',            x: 14.58, y: -0.93, w: 10.42, rotate: -9, depth: 0, hover: null, z: 4 },
  { file: P + 'postkaart-fuji.webp',             x: 36.72, y: 1.45, w: 9.9, rotate: 4, depth: 0, hover: null, z: 3 },
  { file: P + 'polaroid-lagune.webp',            x: 57.81, y: -2.11, w: 10.42, rotate: -5, depth: 0, hover: null, z: 4 },

  // Linkerrand: camera, polaroids, beeldje en munten
  { file: P + 'camera.webp',                     x: -1.56, y: 2.72, w: 15.62, rotate: -14, depth: 0, hover: null, z: 6 },
  { file: P + 'polaroid-kiribati-b.webp',        x: -0.81, y: 21.8, w: 9.11, rotate: -9, depth: 0, hover: null, z: 3 },
  { file: P + 'polaroid-namibie.webp',           x: -1.15, y: 43.96, w: 8.75, rotate: 8, depth: 0, hover: null, z: 4 },
  { file: P + 'beeldje.webp',                    x: 0.62, y: 78.27, w: 7.29, rotate: 0, depth: 0, hover: null, z: 6 },
  { file: P + 'munten.webp',                     x: 8.18, y: 90.42, w: 6.77, rotate: 8, depth: 0, hover: null, z: 6 },

  // Onderrand (half onder het paspoort)
  { file: P + 'polaroid-kiribati.webp',          x: 21.88, y: 80.95, w: 10.42, rotate: -6, depth: 0, hover: null, z: 3 },
  { file: P + 'stempel.webp',                    x: 33.72, y: 87.72, w: 5.99, rotate: 24, depth: 0, hover: null, z: 7 },
  { file: P + 'polaroid-lagune-b.webp',          x: 42.06, y: 82.41, w: 10.16, rotate: 6, depth: 0, hover: null, z: 4 },
  { file: P + 'polaroid-fjord.webp',             x: 62.24, y: 81.93, w: 10.42, rotate: -5, depth: 0, hover: null, z: 3 },

  // Rechterkant: kompas en polaroids boven de ontdekkingsreiziger
  { file: P + 'polaroid-armenie.webp',           x: 78.88, y: 5.78, w: 10.16, rotate: -8, depth: 0, hover: null, z: 4 },
  { file: P + 'kompas.webp',                     x: 86.72, y: -1.16, w: 14.06, rotate: 10, depth: 0, hover: null, z: 6 },
  { file: P + 'polaroid-namibie-b.webp',         x: 84.35, y: 25.25, w: 9.64, rotate: 8, depth: 0, hover: null, z: 5 },
  { file: P + 'polaroid-fjord-b.webp',           x: 76.82, y: 29.78, w: 7.81, rotate: -12, depth: 0, hover: null, z: 3 },

];
