// Losse voorwerpen op het bureau.
// x, y, w in % van het bureau (1920 × 1080); rotate in graden;
// depth = parallax-diepte in px (4–14); hover = 'sway' (wiegen), 'glow' (gloeien) of null.
// z = laag (hoger ligt bovenop). De volgorde bepaalt ook de laadvolgorde.

const P = '/vlaggenreis/assets/props/';

export const PROPS = [
  { file: P + 'wereldkaart.webp',       x: 63,   y: -9,   w: 44,  rotate: 3,   depth: 5,  hover: null,    z: 1 },
  { file: P + 'camera.webp',            x: -3.5, y: -6,   w: 17,  rotate: -14, depth: 10, hover: null,    z: 3 },
  { file: P + 'polaroid-fjord.webp',    x: 16,   y: -9.5, w: 10,  rotate: -7,  depth: 8,  hover: 'sway',  z: 2 },
  { file: P + 'polaroid-sydney.webp',   x: 30,   y: -10,  w: 9.5, rotate: 5,   depth: 9,  hover: 'sway',  z: 2 },
  { file: P + 'polaroid-kiribati.webp', x: 44,   y: -11,  w: 9.5, rotate: -3,  depth: 8,  hover: 'sway',  z: 2 },
  { file: P + 'postkaart-fuji.webp',    x: 67,   y: 4,    w: 10,  rotate: -8,  depth: 11, hover: 'sway',  z: 4 },
  { file: P + 'polaroid-armenie.webp',  x: 88,   y: 2,    w: 10.5,rotate: 9,   depth: 12, hover: 'sway',  z: 4 },
  { file: P + 'polaroid-lagune.webp',   x: 78,   y: 13,   w: 9.5, rotate: -4,  depth: 10, hover: 'sway',  z: 3 },
  { file: P + 'polaroid-namibie.webp',  x: 90.5, y: 30,   w: 9.5, rotate: 12,  depth: 9,  hover: 'sway',  z: 3 },
  { file: P + 'beeldje.webp',           x: 65.5, y: 43,   w: 7.5, rotate: 0,   depth: 12, hover: 'glow',  z: 3 },
  { file: P + 'kompas.webp',            x: -3,   y: 80,   w: 13,  rotate: -12, depth: 13, hover: 'glow',  z: 5, swing: true },
  { file: P + 'stempel.webp',           x: 12,   y: 86,   w: 8,   rotate: 16,  depth: 12, hover: 'glow',  z: 5 },
  { file: P + 'munten.webp',            x: 64,   y: 83,   w: 12,  rotate: 6,   depth: 14, hover: 'glow',  z: 5 },
  { file: P + 'miniatuur.webp',         x: 38,   y: 87.5, w: 12,  rotate: -4,  depth: 11, hover: null,    z: 5 },
];
