// Losse voorwerpen op het bureau.
// x, y, w in % van het bureau (1920 × 1080, linkerbovenhoek vóór het draaien); rotate in graden;
// z = laag (hoger ligt bovenop). De volgorde bepaalt ook de laadvolgorde.
// Beweging staat uit: depth, hover en swing worden bewust niet gebruikt (zie fx.js om ze terug te zetten).
// Alle 7 polaroids/postkaarten liggen één keer en volledig in beeld; kompas en fototoestel mogen aan de rand buiten beeld lopen.

const P = '/vlaggenreis/assets/props/';

export const PROPS = [
  // Kaart: één groot stuk schuin over het hele bureau
  { file: P + 'wereldkaart.webp',                x: 1.56, y: -11.27, w: 104.17, rotate: -9, depth: 0, hover: null, z: 1 },

  // Rechterkant: 4 polaroids/postkaart in twee rijen, hoog genoeg dat de tekstballon eronder past (ballon: ±y 430–590), groot kompas in de hoek (mag buiten beeld lopen)
  { file: P + 'polaroid-armenie.webp',           x: 74.32, y: 1.52, w: 8.85, rotate: -7, depth: 0, hover: null, z: 3 },
  { file: P + 'polaroid-lagune.webp',            x: 83.49, y: 2.26, w: 8.85, rotate: 5, depth: 0, hover: null, z: 4 },
  { file: P + 'polaroid-sydney.webp',            x: 74.48, y: 21.18, w: 8.85, rotate: 5, depth: 0, hover: null, z: 3 },
  { file: P + 'postkaart-fuji.webp',             x: 83.7, y: 21.38, w: 8.85, rotate: -6, depth: 0, hover: null, z: 4 },
  { file: P + 'kompas.webp',                     x: 92.14, y: 0.32, w: 11.98, rotate: 10, depth: 0, hover: null, z: 6 },

  // Onderrand: groot fototoestel linksonder (mag buiten beeld lopen), 3 polaroids, stempel, huisje rechts
  { file: P + 'camera.webp',                     x: -1.04, y: 83.44, w: 16.15, rotate: -8, depth: 0, hover: null, z: 6 },
  { file: P + 'polaroid-fjord.webp',             x: 17.45, y: 82.49, w: 8.85, rotate: -6, depth: 0, hover: null, z: 3 },
  { file: P + 'stempel.webp',                    x: 27.99, y: 87.65, w: 4.95, rotate: 22, depth: 0, hover: null, z: 6 },
  { file: P + 'polaroid-kiribati.webp',          x: 35.16, y: 81.79, w: 8.85, rotate: 5, depth: 0, hover: null, z: 3 },
  { file: P + 'polaroid-namibie.webp',           x: 46.61, y: 82.75, w: 8.85, rotate: -4, depth: 0, hover: null, z: 4 },
  { file: P + 'miniatuur.webp',                  x: 58.59, y: 83.12, w: 15.62, rotate: -4, depth: 0, hover: null, z: 5 },

  // Links van het paspoort: munten als opvulling (half onder het paspoort)
  { file: P + 'munten.webp',                     x: -1.15, y: 39.63, w: 6.25, rotate: 8, depth: 0, hover: null, z: 2 },

  // Tussen paspoort en ontdekkingsreiziger
  { file: P + 'beeldje.webp',                    x: 73.02, y: 63.85, w: 6.25, rotate: 0, depth: 0, hover: null, z: 6 },


  // Opvulling: half onder het paspoort, links en boven (alleen een stukje zichtbaar)
  { file: P + 'paspoort-dicht.webp', x: -2.24, y: 8.83, w: 10.94, rotate: -7, depth: 0, hover: null, z: 2 },
  { file: P + 'polaroid-bergdorp.webp', x: -2.21, y: 50.65, w: 9.11, rotate: 9, depth: 0, hover: null, z: 2 },
  { file: P + 'polaroid-bergmeer.webp', x: 12.63, y: -10.86, w: 9.11, rotate: -6, depth: 0, hover: null, z: 2 },
  { file: P + 'polaroid-machu.webp', x: 36.59, y: -11.72, w: 9.11, rotate: 4, depth: 0, hover: null, z: 2 },
  { file: P + 'polaroid-groenland.webp', x: 56.9, y: -11.09, w: 9.11, rotate: -5, depth: 0, hover: null, z: 2 },

  // Dartpijl: punt in Nieuw-Zeeland (ver rechtsonder op de bureaukaart; staat buiten het 16:9-beeld, zichtbaar op bredere vensters)
  { file: P + 'dartpijl.webp', x: 98.31, y: 58.77, w: 14.58, rotate: -70, depth: 0, hover: null, z: 6 },
];
