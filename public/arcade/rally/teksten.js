// ============================================================
//  DE TEKSTEN in het Nederlands en het Engels
//  Links van de dubbelepunt niets wijzigen, rechts mag je alles aanpassen.
// ============================================================
const TEKST = {
  nl: {
    naam: "Djappe Rally", n_grind: "Grind", n_sneeuw: "Sneeuw", n_ijs: "IJs", n_beton: "Beton", n_sprong: "Sprong", n_finish: "Finish", z_links: "links", z_rechts: "rechts", z_haarspeld: "haarspeld", z_lang: "lang", start: "Start", laden: "Laden…", mb: "Laden", mislukt: "Laden mislukt",
    toetsen: "Pijltjes of ZQSD: rijden. Rem of spatie + sturen: driften. Rem als je stilstaat: achteruit. Enter: terug naar checkpoint. R: herstart. C: camera. Esc: menu.",
    herstart: "Herstart", rem: "Rem", gas: "Gas", kmu: "km/u", nogeens: "Nog eens", over: "Overslaan", geluidAan: "Geluid aan", geluidUit: "Geluid uit",
    goud: "goud", zilver: "zilver", brons: "brons", wonGoud: "Goud!", wonZilver: "Zilver", wonBrons: "Brons", klaar: "Gefinisht",
    beste: "Beste", eerste: "Eerste rit", ronde: "Ronde",
    record: "Nieuw record, {s} s sneller. ", trager: "{s} s trager dan je ghost. ", ghost: "Je ghost staat klaar voor de volgende rit. ", nog: "Nog {s} s tot {m}.",
    makers: "Makers van de 3D-modellen", van: "van", autoFout: "Deze auto kon niet geladen worden. Kies een andere of herlaad de pagina.",
    baanFout: "Deze baan kon niet geladen worden. Herlaad de pagina.", geen3d: "Dit toestel kan het 3D-beeld niet starten. Probeer een andere browser of zet hardwareversnelling aan.",
  },
  en: {
    naam: "Djappe Rally", n_grind: "Gravel", n_sneeuw: "Snow", n_ijs: "Ice", n_beton: "Concrete", n_sprong: "Jump", n_finish: "Finish", z_links: "left", z_rechts: "right", z_haarspeld: "hairpin", z_lang: "long", start: "Start", laden: "Loading…", mb: "Loading", mislukt: "Loading failed",
    toetsen: "Arrow keys or WASD: drive. Brake or space + steer: drift. Brake when stopped: reverse. Enter: back to checkpoint. R: restart. C: camera. Esc: menu.",
    herstart: "Restart", rem: "Brake", gas: "Go", kmu: "km/h", nogeens: "Again", over: "Skip", geluidAan: "Sound on", geluidUit: "Sound off",
    goud: "gold", zilver: "silver", brons: "bronze", wonGoud: "Gold!", wonZilver: "Silver", wonBrons: "Bronze", klaar: "Finished",
    beste: "Best", eerste: "First run", ronde: "Lap",
    record: "New record, {s} s faster. ", trager: "{s} s slower than your ghost. ", ghost: "Your ghost is ready for the next run. ", nog: "{s} s to go for {m}.",
    makers: "Makers of the 3D models", van: "by", autoFout: "This car could not be loaded. Pick another one or reload the page.",
    baanFout: "This track could not be loaded. Reload the page.", geen3d: "This device can't start the 3D view. Try another browser or turn on hardware acceleration.",
  },
};
let taal = (navigator.language || "nl").startsWith("nl") ? "nl" : "en";
try { const t = localStorage.getItem("arcade-taal"); if (t in TEKST) taal = t; } catch (e) {}
const T = (sleutel, vul = {}) => TEKST[taal][sleutel].replace(/\{(\w)\}/g, (_, k) => vul[k]);
