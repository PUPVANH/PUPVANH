// ============================================================
//  DE COPILOOT: maakt zelf pacenotes uit de blokken in baan.js
//  1 = haarspeld … 6 = bijna rechtdoor. Met geluid aan leest hij ze voor.
// ============================================================

const NOTAS = [];
function maakNotas() {
  NOTAS.length = 0; let grond = route.grond[0].soort;
  const graad = r => r < 20 ? 1 : r < 28 ? 2 : r < 45 ? 3 : r < 62 ? 4 : r < 85 ? 5 : 6;
  for (const m of route.merken) {
    if (m.b.grond && m.b.grond !== grond) { grond = m.b.grond; NOTAS.push({ s: m.van, soort: grond }); }
    if (m.b.blok === "bocht") NOTAS.push({ s: m.van, soort: "bocht", kant: Math.sign(m.b.hoek), graad: graad(m.b.straal), lang: Math.abs(m.b.hoek) > 75 && m.b.straal > 30 });
    if (m.b.sprong) NOTAS.push({ s: m.van, soort: "sprong" });
    if (m.b.finish) NOTAS.push({ s: Math.round((m.van + m.tot) / 2), soort: "finish" });
  }
}
const PIJL = { 1: "M34 56V24a10 10 0 0 0-20 0v18M6 34l8 10 8-10", 2: "M42 56V22H16M26 10 14 22l12 12", 3: "M42 56V38Q42 22 18 20M28 8 15 20l11 13", 4: "M40 56V42Q38 26 20 16M35 11 18 14l5 16", 5: "M38 56V42Q36 26 25 14M39 15 23 11l-4 16", 6: "M35 56V38Q34 24 29 12M41 19 28 9 19 23" };
const KLEUR = { 1: "#c8261b", 2: "#c8261b", 3: "#d9760f", 4: "#c9a007", 5: "#4b8a2c", 6: "#2c7a4b" };
let gezegd = -1;
function toonNota() {
  const e = $("nota"), v = Math.max(18, auto.v.length()), i = NOTAS.findIndex(n => n.s > auto.s + 1);
  if (i < 0 || staat === "menu" || staat === "intro" || staat === "klaar" || staat === "wacht") { e.hidden = true; return; }
  e.hidden = false; const kort = [NOTAS[i], NOTAS[i + 1]].filter(Boolean), sleutel = i + taal;
  if (e.dataset.s !== sleutel) { e.dataset.s = sleutel; e.innerHTML = kort.map((n, k) => `<div class="${k ? "straks" : "nu"}" style="background:${n.soort === "bocht" ? KLEUR[n.graad] : n.soort === "sprong" ? "#6b2c91" : "#24303f"}">${n.soort === "bocht" ? `<svg viewBox="0 0 56 62" style="${n.kant > 0 ? "transform:scaleX(-1)" : ""}"><path d="${PIJL[n.graad]}"/></svg><b>${n.graad}</b>` : `<b class="w">${T("n_" + n.soort)}</b>`}${k ? "" : "<i></i>"}</div>`).join(""); }
  const m = Math.max(0, NOTAS[i].s - auto.s); const t = Math.round(m / 10) * 10 + " m", el = e.querySelector("i"); if (el && el.textContent !== t) el.textContent = t;
  if (i > gezegd && m < v * 2.6) { gezegd = i; zeg(NOTAS[i]); }
}
function zeg(n) {                                            // voorlezen, enkel als het geluid aanstaat
  if (!geluidAan || !window.speechSynthesis) return;
  try { const u = new SpeechSynthesisUtterance(n.soort === "bocht" ? `${T(n.kant > 0 ? "z_rechts" : "z_links")} ${n.graad === 1 ? T("z_haarspeld") : n.graad}${n.lang ? " " + T("z_lang") : ""}` : T("n_" + n.soort)); u.lang = taal === "nl" ? "nl-BE" : "en-GB"; u.rate = 1.35; speechSynthesis.speak(u); } catch (e) {}
}
