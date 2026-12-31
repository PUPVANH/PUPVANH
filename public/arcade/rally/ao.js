// ============================================================
//  AMBIENT OCCLUSION: donkerder waar weinig licht bij kan
//  Vier soorten samen, allemaal vooraf berekend. Dat kost tijdens
//  het rijden bijna niets, ook niet op een gsm.
//    dalen       tussen heuvels en onderaan hellingen
//    voet        de grond onder bomen, hagen, huizen en strobalen
//    voorwerpen  onderkant van bomen en muren
//    spleten     tussen de steentjes, in voegen en barsten
//  0 = uit, 1 = normaal, hoger = sterker
// ============================================================

const AO = { dalen: 1.0, voet: 1.0, voorwerpen: 1.0, spleten: 1.0 };
let aoAan = true;
try { aoAan = localStorage.getItem("maptest-ao") !== "uit"; } catch (e) {}
const aoMaat = deel => aoAan ? AO[deel] : 0;

// Dalen: kijk vanaf elk punt in 8 richtingen hoe hoog de horizon staat. Hoe hoger, hoe minder hemel je ziet.
function aoTerrein(punten, breed, diep, cel) {
  const uit = new Float32Array(breed * diep).fill(1), sterkte = aoMaat("dalen"); if (!sterkte) return uit;
  const Y = (i, j) => punten[(klem(j, 0, diep - 1) * breed + klem(i, 0, breed - 1)) * 3 + 1];
  for (let j = 0; j < diep; j++) for (let i = 0; i < breed; i++) {
    const y = Y(i, j); let dicht = 0;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { let top = 0; for (const s of [1, 2, 4, 8]) { const h = Y(i + a * s, j + b * s) - y, l = s * cel * Math.hypot(a, b); if (h > 0) top = Math.max(top, h / Math.hypot(h, l)); } dicht += top; }
    uit[j * breed + i] = Math.max(.25, 1 - dicht / 8 * 1.7 * sterkte);
  }
  return uit;
}

// Voet: één groot beeld van bovenaf, met een zachte donkere vlek onder elk voorwerp
function aoVoetkaart(doos, rand) {
  const x0 = doos.min.x - rand, z0 = doos.min.z - rand, bx = doos.max.x - doos.min.x + 2 * rand, bz = doos.max.z - doos.min.z + 2 * rand, M = 2048;
  const c = document.createElement("canvas"); c.width = c.height = M; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, M, M);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4;
  const sterkte = aoMaat("voet");
  return {
    beeld: t, plaats: new THREE.Vector4(x0, z0, 1 / bx, 1 / bz),
    // b en d = straal in x en z (in meter), hoek = draaiing, kracht = 0 tot 1
    vlek(x, z, b, d, hoek, kracht, hoekig) {
      if (!sterkte) return; g.save(); g.translate((x - x0) / bx * M, (z - z0) / bz * M); g.scale(M / bx, M / bz); g.rotate(-hoek); const a = Math.min(.9, kracht * sterkte);
      if (hoekig) { for (let i = 7; i > 0; i--) { const r = i * .42; g.fillStyle = `rgba(0,0,0,${a * .24})`; g.beginPath(); g.roundRect ? g.roundRect(-b - r, -d - r, 2 * (b + r), 2 * (d + r), r) : g.rect(-b - r, -d - r, 2 * (b + r), 2 * (d + r)); g.fill(); } }
      else { g.scale(b, d); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(.45, `rgba(0,0,0,${a * .62})`); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); }
      g.restore();
    },
  };
}

// Voorwerpen: donker onderaan en aan de onderkant van takken en daken
function aoVoorwerp(mat, hoog = 1.6) {
  const s0 = aoMaat("voorwerpen"); if (!s0) return mat;
  mat.onBeforeCompile = s => {
    s.vertexShader = "varying float vOy; varying float vOn;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vOy = position.y; vOn = normal.y;");
    s.fragmentShader = "varying float vOy; varying float vOn;\n" + s.fragmentShader.replace("#include <aomap_fragment>", `#include <aomap_fragment>
      { float a = mix(.42, 1., smoothstep(-.1, ${hoog.toFixed(2)}, vOy)) * mix(.45, 1., smoothstep(-.9, .35, vOn)); a = mix(1., a, ${Math.min(1, s0).toFixed(2)}); a = pow(a, ${Math.max(1, s0).toFixed(2)});
        reflectedLight.indirectDiffuse *= a; reflectedLight.indirectSpecular *= a; reflectedLight.directDiffuse *= mix(1., a, .45); }`);
  };
  mat.customProgramCacheKey = () => "ao" + hoog + s0; return mat;
}

// Spleten: een puntje dat lager ligt dan zijn omgeving wordt donkerder. Omgeving = hetzelfde beeld, maar wazig.
function aoSpleten(hoogte, ruw) {
  const m = hoogte.width, klein = document.createElement("canvas"); klein.width = klein.height = m / 16; const kg = klein.getContext("2d"); kg.imageSmoothingQuality = "high"; kg.drawImage(hoogte, 0, 0, m / 16, m / 16);
  const wazig = document.createElement("canvas"); wazig.width = wazig.height = m; const wg = wazig.getContext("2d", { willReadFrequently: true }); wg.imageSmoothingQuality = "high"; wg.drawImage(klein, 0, 0, m, m);
  const H = hoogte.getContext("2d").getImageData(0, 0, m, m).data, W = wg.getImageData(0, 0, m, m).data, rg = ruw.getContext("2d"), uit = rg.getImageData(0, 0, m, m), d = uit.data;
  for (let i = 0; i < d.length; i += 4) d[i] = klem(255 - Math.max(0, W[i] - H[i] + 6) * 2.6 * AO.spleten, 45, 255);      // rood = AO, groen = ruwheid: twee maps in één beeld
  rg.putImageData(uit, 0, 0);
}
