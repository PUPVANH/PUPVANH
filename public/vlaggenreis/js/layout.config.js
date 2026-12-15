// Layout van het bureau — referentieschaal 1920 × 1080 (alles schaalt mee).
// Pas hier posities en afmetingen aan; waarden in px op referentieschaal,
// paginarechthoeken in % van de paspoort-afbeelding.

export const STAGE = { width: 1920, height: 1080 };

export const ASSETS = {
  desk: '/vlaggenreis/assets/bg-desk',            // .webp en .jpg ernaast
  passport: '/vlaggenreis/assets/passport-open.webp',
  // Optionele afbeeldingen: zet op null zolang ze er niet zijn (geen kapotte afbeelding, geen 404).
  explorer: {
    idle: '/vlaggenreis/assets/explorer/idle.webp',
    happy: null,   // bv. '/vlaggenreis/assets/explorer/happy.webp'
    think: null,   // bv. '/vlaggenreis/assets/explorer/think.webp'
  },
  note: null,      // bv. '/vlaggenreis/assets/note-blank.webp' (achtergrond van de tekstballon)
};

// Paspoort op het bureau: groot (±69% van de breedte; was 1196 px).
// De hoogte volgt uit de verhouding van de afbeelding (1398 × 887): bij 1330 px breed is dat ±844 px, dus tot y ≈ 874.
// De paginarechthoeken hieronder zijn procenten en schalen dus automatisch mee.
export const PASSPORT = { x: 84, y: 30, width: 1330 };

// Gemeten in passport-open.webp (1398 × 887): waar de twee pagina's liggen, in %.
// Binnenin komt nog een binnenmarge (CSS --page-pad).
export const PAGES = {
  left:  { x: 3.4,  y: 3.7, w: 46.2, h: 91.6 },
  right: { x: 50.6, y: 3.7, w: 46.1, h: 91.6 },
};

// Ontdekkingsreiziger rechtsonder, naast het paspoort (overlapt het niet).
// height in px op referentieschaal; de breedte volgt uit de afbeelding.
// (±349 px breed bij 480 hoog)
export const EXPLORER = { x: 1548, y: 600, height: 480 };

// Tekstballon boven zijn hoofd; tail = waar het staartje naar wijst (x binnen de ballon, px).
// Het staartje moet op zijn hoofd wijzen: hoofd ≈ EXPLORER.x + halve breedte ≈ 1722 → x + tailX.
// Ballon: ±y 430–590 (max ± 4 regels), recht onder de twee onderste polaroids rechts.
export const BALLOON = { x: 1470, bottom: 590, width: 350, tailX: 250 };
