// ============================================================
//  THEMA'S: wat er per proef anders is aan licht en landschap
//  In baan.js zegt "thema" welke van deze twee gebruikt wordt.
// ============================================================

const THEMAS = {
  ardennen: {
    sneeuw: false, map: "lucht/",
    lucht: { licht: 2.1, zon: 3.6, zonKleur: "#ffd2a0", zonHoogte: 15, nevel: "#aaa695", nevelZon: "#fbe8c2", nevelVan: 130, nevelTot: 880, hemel: "#a9b4c4", grond: "#6d6238", vul: .9 },
    landschap: { hoogte: 40, schaal: 330, lagen: 4, ruwheid: .36, kam: 0, vrij: 15 },       // glooiend
    stralen: 1, straalKleur: [1, .83, .56], stof: "#cdb48c", bermStof: "#8a7a4a", steen: ["#8d8272", "#b7aa95"], spoor: "#2b2118",
  },
  sneeuw: {
    sneeuw: true, map: "lucht-sneeuw/",
    lucht: { licht: 1.7, zon: 3.0, zonKleur: "#ffdcb4", zonHoogte: 14, nevel: "#b3bfce", nevelZon: "#f7eadb", nevelVan: 90, nevelTot: 760, hemel: "#93b0da", grond: "#b9c6da", vul: .62 },
    landschap: { hoogte: 74, schaal: 300, lagen: 5, ruwheid: .42, kam: .30, vrij: 15 },     // bergachtig
    stralen: .50, straalKleur: [1, .90, .74], stof: "#dde7f3", bermStof: "#f4f7fb", steen: ["#ffffff", "#dfe8f2"], spoor: "#4d5f78",
  },
};
let THEMA = THEMAS.ardennen;
function zetThema(naam) { THEMA = THEMAS[naam]; Object.assign(LUCHT, THEMA.lucht); Object.assign(LANDSCHAP, THEMA.landschap); }
