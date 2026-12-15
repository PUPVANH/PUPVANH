// VLAGGENREIS — spelverloop.
// Toestanden: SETUP → ASKING → (correct | wrong | skip) → REVEAL → volgende vraag … → FINISHED
import { COUNTRIES, byCode, normalize, shuffle, flagUrl, mapRegion, findCountryByName } from './countries.js';
import { loadI18n, t, pick, applyI18n, getLang, setLang } from './i18n.js';
import { store, session } from './storage.js';
import { STAGE, ASSETS, PASSPORT, PAGES, EXPLORER, BALLOON } from './layout.config.js';
import { PROPS } from './props.config.js';
import { WorldMap } from './map.js';
import { InfoCards } from './cards.js';
import { Explorer } from './explorer.js';
import { playStamp, miniStampSVG } from './stamps.js';
import { startParallax, startDust, confetti, waveFlag } from './fx.js';
import { sound } from './sound.js';
import { initKip } from './kip.js';
import { answerExtras, clearExtras, preloadExtras } from './extras.js';
import { reducedMotion, isNarrow, onNarrowChange, rand } from './motion.js';

const $ = (id) => document.getElementById(id);
const MAX_SPEECH = 160;

// ============ STATE ============
const S = {
  phase: 'SETUP',
  count: 25, region: 'all', practice: false,
  pool: [], idx: 0, score: 0, streak: 0, roundBest: 0,
  allBest: parseInt(store.get('flags-best', '0'), 10) || 0,
  bestBeaten: false,          // al gemeld in deze reeks?
  mistakes: [], results: [],
  suggestions: [], highlighted: -1,
  canNext: false, timers: [], stampCtl: null, last: null,
};
let info = {}, facts = {};
let map, cards, explorer, parallax;

const savedMistakes = () => store.getJSON('flags-mistakes', []).filter((c) => byCode[c]);
const saveMistakes = (list) => store.setJSON('flags-mistakes', [...new Set(list)]);

// ============ TIMELINE (voor "nogmaals Enter = alles direct") ============
function sched(fn, ms) {
  const item = { fn, at: performance.now() + ms };
  item.id = setTimeout(() => { S.timers = S.timers.filter((x) => x !== item); fn(); }, ms);
  S.timers.push(item);
}
function flushTimers() {
  const list = S.timers.sort((a, b) => a.at - b.at); S.timers = [];
  list.forEach((x) => { clearTimeout(x.id); x.fn(); });
}
function cancelTimers() { S.timers.forEach((x) => clearTimeout(x.id)); S.timers = []; }
const busy = () => S.timers.length > 0 || explorer.typing || !!map.finalize || !!cards.finalize;
function finishAll() {
  flushTimers();
  S.stampCtl?.finish();
  map.finish(); cards.finish(); explorer.skip();
}

// ============ LAYOUT ============
function applyLayout() {
  const r = document.documentElement.style, ps = $('passport').style;
  ps.setProperty('--pp-x', PASSPORT.x + 'px');
  ps.setProperty('--pp-y', PASSPORT.y + 'px');
  ps.setProperty('--pp-w', PASSPORT.width + 'px');
  for (const [side, k] of [['left', 'pl'], ['right', 'pr']]) {
    const p = PAGES[side];
    r.setProperty(`--${k}-x`, p.x + '%'); r.setProperty(`--${k}-y`, p.y + '%');
    r.setProperty(`--${k}-w`, p.w + '%'); r.setProperty(`--${k}-h`, p.h + '%');
  }
  r.setProperty('--ex-x', EXPLORER.x + 'px'); r.setProperty('--ex-y', EXPLORER.y + 'px'); r.setProperty('--ex-h', EXPLORER.height + 'px');
  r.setProperty('--bl-x', BALLOON.x + 'px'); r.setProperty('--bl-bottom', (STAGE.height - BALLOON.bottom) + 'px');
  r.setProperty('--bl-w', BALLOON.width + 'px'); r.setProperty('--bl-tail', BALLOON.tailX + 'px');
  fitStage();
}
function fitStage() {
  const k = Math.min(innerWidth / STAGE.width, innerHeight / STAGE.height);
  document.documentElement.style.setProperty('--k', k.toFixed(4));
}

function buildProps() {
  const wrap = $('props');
  for (const p of PROPS) {
    const d = document.createElement('div');
    d.className = 'prop' + (p.hover ? ' hover-' + p.hover : '') + (p.swing && !reducedMotion() ? ' swing' : '');
    Object.assign(d.style, { left: p.x + '%', top: p.y + '%', width: p.w + '%', zIndex: p.z || 1 });
    d.style.setProperty('--rot', (p.rotate || 0) + 'deg');
    d.dataset.depth = p.depth || 6;
    const img = new Image();
    img.alt = ''; img.decoding = 'async'; img.loading = 'lazy'; img.draggable = false;
    img.onerror = () => d.remove();   // ontbrekend bestand: niets tonen
    img.src = p.file;
    d.appendChild(img); wrap.appendChild(d);
  }
  parallax?.refresh();
  initKip();
  preloadExtras();
}

// ============ TEKSTEN ============
function setNr() {
  $('nr').textContent = S.phase === 'SETUP' ? t('nr_empty')
    : t('nr', { n: String(Math.min(S.idx + 1, S.pool.length)).padStart(2, '0'), total: String(S.pool.length).padStart(2, '0') });
}
function setDiscovered(c) {
  $('discovered').textContent = c ? t('discovered', { land: c[getLang()].toUpperCase() }) : t('discovered_none');
  $('continent').textContent = c ? t('cont_' + mapRegion(c)) : '';
}
function setMainBtn() {
  const b = $('main-btn');
  if (S.phase === 'ASKING') { b.textContent = t('btn_check'); b.disabled = false; }
  else { b.textContent = S.idx + 1 >= S.pool.length ? t('btn_finish') : t('btn_next'); b.disabled = !S.canNext; }
}
function setPracticeButtons() {
  const n = savedMistakes().length;
  for (const id of ['practice-btn-setup', 'practice-btn']) {
    const b = $(id);
    b.textContent = n ? t('practice_count', { n }) : t('practice');
    b.disabled = n === 0;
  }
  $('practice-btn-setup').hidden = n === 0;
}
function regionName() { return S.practice ? t('practice') : t('reg_' + S.region); }

function speech(opening, c) {
  const lang = getLang();
  let fact = facts[c.code]?.[lang] || facts[c.code]?.nl;
  if (!fact) {
    d0 = info[c.code] || {}, d = (lang === 'en' && d0.en) ? { ...d0, ...d0.en } : d0, parts = [];
    if (d.hoofdstad) parts.push(t('fallback_fact_capital', { land: c[lang], hoofdstad: d.hoofdstad }));
    if (d.munt) parts.push(t('fallback_fact_money', { munt: d.munt }));
    fact = parts.join(' ');
  }
  let text = (opening + ' ' + (fact || '')).trim();
  if (text.length > MAX_SPEECH) { // inkorten; het volledige weetje staat in "Meer over dit land"
    const cut = text.slice(0, MAX_SPEECH);
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    text = end > opening.length ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '…';
  }
  return text;
}

// ============ SCHERMEN ============
function showViews(phase) {
  const setup = phase === 'SETUP', quiz = phase === 'ASKING' || phase === 'REVEAL', end = phase === 'FINISHED';
  $('view-setup').hidden = !setup;
  $('view-quiz').hidden = !quiz;
  $('view-end-left').hidden = !end;
  $('view-discover').hidden = end;
  $('view-end-right').hidden = !end;
  $('howto').hidden = !setup;
  $('cards').hidden = setup;
  if (setup || end) { $('more-btn').hidden = true; closeMore(); }
}

function toSetup() {
  cancelTimers(); S.phase = 'SETUP';
  showViews('SETUP'); setNr(); setDiscovered(null); setPracticeButtons();
  map.reset(true);
  explorer.react('idle');
  $('start-btn').focus({ preventScroll: true });
}

// ============ QUIZ ============
function startQuiz(practice = false) {
  S.practice = practice;
  let list;
  if (practice) list = shuffle(savedMistakes().map((c) => byCode[c])).slice(0, 100);
  else {
    const available = S.region === 'all' ? COUNTRIES : COUNTRIES.filter((c) => c.region === S.region);
    list = shuffle(available).slice(0, Math.min(S.count, available.length));
  }
  if (!list.length) return;
  Object.assign(S, { pool: list, idx: 0, score: 0, streak: 0, roundBest: 0, bestBeaten: false, mistakes: [], results: [] });
  $('total').textContent = list.length;
  buildDots();
  showViews('ASKING');
  explorer.hide();
  loadQuestion(true);
}

function buildDots() {
  const n = S.pool.length, ol = $('dots');
  const size = n <= 25 ? 14 : n <= 50 ? 12 : 10;
  ol.style.setProperty('--dot', size + 'px');
  ol.style.setProperty('--dot-gap', (n <= 25 ? 4.5 : n <= 50 ? 5 : 4) + 'px');
  ol.innerHTML = '<li></li>'.repeat(n);
}
function updateDots(just = false) {
  const lis = $('dots').children;
  S.results.forEach((r, i) => { lis[i].className = r.status === 'correct' ? 'correct' : 'wrong'; });
  if (just && S.results.length) lis[S.results.length - 1].classList.add('just');
  if (S.phase === 'ASKING' && lis[S.idx]) lis[S.idx].classList.add('current');
}
function updateStats(bump) {
  $('score').textContent = S.score;
  $('streak').textContent = S.streak;
  $('best').textContent = S.allBest;
  if (bump && !reducedMotion()) for (const id of ['score', 'streak']) {
    const el = $(id); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
}

function makePhoto(c) {
  const photo = document.createElement('div');
  photo.className = 'photo';
  const inner = document.createElement('div');
  inner.className = 'photo-inner';
  const img = new Image();
  img.alt = t('flag_alt'); img.decoding = 'async';
  img.onerror = () => {
    inner.innerHTML = `<div class="photo-missing"><div>${t('flag_missing')}<b>${c.code.toUpperCase()}</b></div></div>`;
  };
  img.src = flagUrl(c);
  inner.appendChild(img); photo.appendChild(inner);
  return photo;
}

function loadQuestion(first = false) {
  cancelTimers();
  S.phase = 'ASKING'; S.canNext = false; S.stampCtl = null; S.last = null;
  const c = S.pool[S.idx];
  const slot = $('photo-slot');

  // vorige vlag (met stempel) glijdt weg
  const old = slot.querySelector('.photo');
  if (old) {
    if (reducedMotion()) old.remove();
    else old.animate([{ opacity: 1, transform: 'rotate(-1.5deg)' }, { opacity: 0, transform: 'translate(-70px, 10px) rotate(-6deg)' }],
      { duration: 280, easing: 'ease-in', fill: 'forwards' }).finished.then(() => old.remove()).catch(() => old.remove());
  }
  // nieuwe vlag valt als pasfoto op de pagina
  const photo = makePhoto(c);
  slot.appendChild(photo);
  if (!reducedMotion()) {
    photo.animate([
      { opacity: 0, transform: 'translateY(-40px) rotate(6deg)' },
      { opacity: 1, transform: 'translateY(3px) rotate(-2.2deg)', offset: 0.72 },
      { opacity: 1, transform: 'translateY(0) rotate(-1.5deg)' },
    ], { duration: 450, delay: old ? 160 : 0, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' });
    setTimeout(() => waveFlag(photo), old ? 300 : 140);
  }
  // volgende vlag alvast voorladen
  const nxt = S.pool[S.idx + 1];
  if (nxt) { const pre = new Image(); pre.src = flagUrl(nxt); }

  map.reset(!first);
  cards.empty();
  setDiscovered(null); setNr(); setMainBtn();
  $('more-btn').hidden = true; closeMore();
  explorer.react('idle');
  if (first && !session.get('flags-welcomed')) {
    session.set('flags-welcomed', '1');
    explorer.say(t('welcome'), { delay: 500 });
  } else explorer.hide();

  const input = $('answer-input');
  input.value = ''; input.disabled = false;
  hideAutocomplete();
  updateStats(false); updateDots();
  input.focus({ preventScroll: true });
}

function submitAnswer(answer, isSkip = false) {
  if (S.phase !== 'ASKING') return;
  if (!isSkip && !answer.trim()) return;
  const c = S.pool[S.idx];
  const lang = getLang();
  // Vergelijken zoals de bestaande code (normalize); zowel de NL- als de EN-naam telt.
  const n = normalize(answer);
  const correct = !isSkip && (n === normalize(c[lang]) || n === normalize(c.nl) || n === normalize(c.en));
  const status = isSkip ? 'skip' : correct ? 'correct' : 'wrong';
  const guess = status === 'wrong' ? findCountryByName(answer) : null;

  S.phase = 'REVEAL'; S.canNext = false;
  const input = $('answer-input');
  input.disabled = true; hideAutocomplete();
  input.value = c[lang];   // altijd de volledige naam tonen

  // score, reeks, bolletje meteen bijwerken
  let milestone = null;
  if (correct) {
    S.score++; S.streak++; S.roundBest = Math.max(S.roundBest, S.streak);
    if (S.streak === 5) milestone = t('milestone_5');
    else if (S.streak === 10) milestone = t('milestone_10');
    else if (S.streak >= 20 && S.streak % 10 === 0) milestone = t('milestone_n', { n: S.streak });
    if (S.streak > S.allBest) {
      if (S.allBest >= 3 && !S.bestBeaten && !milestone) milestone = t('milestone_best', { n: S.streak });
      if (S.allBest >= 3) S.bestBeaten = true;
      S.allBest = S.streak; store.set('flags-best', String(S.allBest));
    }
    if (S.practice) saveMistakes(savedMistakes().filter((x) => x !== c.code));
  } else {
    S.streak = 0; S.bestBeaten = false;
    S.mistakes.push({ ...c, answered: answer });
    saveMistakes([...savedMistakes(), c.code]);
  }
  S.results.push({ code: c.code, status });
  S.last = { c, status, guess };
  updateStats(correct); updateDots(true);
  answerExtras({ c, correct, typedCode: correct ? c.code : (isSkip ? null : (findCountryByName(answer)?.code || null)), passport: $('passport'), lang, skip: isSkip });

  $('live').textContent = t(status === 'correct' ? 'live_correct' : status === 'wrong' ? 'live_wrong' : 'live_skip', { land: c[lang] });

  // 1. stempel
  const photo = $('photo-slot').querySelector('.photo:last-child');
  photo.querySelector('img')?.setAttribute('alt', c[lang]);
  S.stampCtl = playStamp({ photo, page: $('page-left'), passport: $('passport'), status, land: c[lang] });
  sched(() => (correct ? sound.ding() : sound.boom()), reducedMotion() ? 0 : 420);

  // 2. kaart inzoomen + oplichten (start zelf na 300 ms)
  setDiscovered(c);
  map.reveal({ code: c.code, label: c[lang], guess: guess?.code, guessLabel: guess ? t('you_said', { land: guess[lang] }) : '' });

  // 3. infokaartjes
  cards.fill(info[c.code], reducedMotion() ? 0 : 520);
  sched(() => { $('more-btn').hidden = false; }, reducedMotion() ? 0 : 1100);

  // 4. ontdekkingsreiziger reageert en vertelt het weetje
  const opening = milestone && correct ? milestone
    : pick(status === 'correct' ? 'open_correct' : status === 'wrong' ? 'open_wrong' : 'open_skip', { land: c[lang] });
  sched(() => explorer.react(correct ? 'correct' : 'wrong'), reducedMotion() ? 0 : 380);
  explorer.say(speech(opening, c), { delay: reducedMotion() ? 0 : 900 });

  // confetti bij mijlpalen en een nieuwe beste reeks
  if (milestone) sched(() => confetti($('confetti')), reducedMotion() ? 0 : 650);

  // 5. volgende vlag mag na de stempel (±0,6 s)
  setMainBtn();
  setTimeout(() => { if (S.phase === 'REVEAL') { S.canNext = true; setMainBtn(); } }, 600);
  $('main-btn').focus({ preventScroll: true });
}

function next() {
  if (S.phase !== 'REVEAL' || !S.canNext) return;
  finishAll();
  clearExtras();
  S.idx++;
  if (S.idx >= S.pool.length) endQuiz();
  else loadQuestion();
}

// ============ EINDE ============
function endQuiz(rerender = false) {
  cancelTimers();
  S.phase = 'FINISHED';
  const lang = getLang();
  const total = S.pool.length, pct = Math.round((S.score / total) * 100);
  showViews('FINISHED');
  $('photo-slot').replaceChildren();
  $('discovered').textContent = t('end_title');
  $('continent').textContent = regionName().toUpperCase();
  $('final-score').textContent = S.score;
  $('final-total').textContent = total;
  $('final-pct').textContent = pct;
  $('verdict').textContent = t(pct === 100 ? 'v_perfect' : pct >= 80 ? 'v_great' : pct >= 50 ? 'v_ok' : 'v_bad');
  $('final-streak').textContent = S.roundBest;
  $('final-region').textContent = regionName();

  // linkerpagina: raster van alle stempels van deze ronde
  const grid = $('stamp-grid');
  const n = S.results.length;
  const cols = n <= 6 ? 3 : n <= 16 ? 4 : n <= 25 ? 5 : n <= 49 ? 7 : 10;
  grid.style.setProperty('--cols', cols);
  grid.style.setProperty('--gap', (cols >= 10 ? 7 : cols >= 7 ? 9 : 14) + 'px');
  grid.innerHTML = S.results.map((r, i) => {
    const c = byCode[r.code];
    return `<div class="mini" style="--r:${rand(-3, 3).toFixed(1)}deg;--sr:${(r.status === 'correct' ? -rand(8, 16) : rand(4, 9)).toFixed(1)}deg;animation-delay:${Math.min(i * 40, 2000)}ms" title="${c[lang]}">
      <img src="${flagUrl(c)}" alt="${c[lang]}" loading="lazy" decoding="async">${miniStampSVG(r.status)}</div>`;
  }).join('');

  // rechterpagina: fouten om te onthouden
  const box = $('mistakes');
  box.innerHTML = S.mistakes.length
    ? S.mistakes.map((m) => `<div class="mistake"><img src="${flagUrl(m)}" alt="" loading="lazy" decoding="async"><span>${m[lang]}</span></div>`).join('')
    : `<div class="no-mistakes">${t('no_mistakes')}</div>`;
  setPracticeButtons();
  setNr();

  if (rerender) return;
  const key = pct === 100 ? 'end_perfect' : pct >= 90 ? 'end_great' : pct >= 70 ? 'end_good' : pct >= 50 ? 'end_ok' : 'end_low';
  explorer.react(pct >= 50 ? 'correct' : 'wrong');
  explorer.say(t(key), { delay: 500 });
  if (pct >= 90) setTimeout(() => confetti($('confetti'), { big: pct === 100 }), 400);
  $('restart-btn').focus({ preventScroll: true });
}

// ============ MEER OVER DIT LAND ============
function openMore() {
  const last = S.last; if (!last) return;
  const c = last.c, lang = getLang(), d0 = info[c.code] || {}, d = (lang === 'en' && d0.en) ? { ...d0, ...d0.en } : d0;
  const fact = facts[c.code]?.[lang] || facts[c.code]?.nl || speech('', c);
  const esc = (s) => String(s).replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x]));
  $('more-content').innerHTML = `
    ${d.talen ? `<h3 class="label">${t('more_langs')}</h3><p>${esc(d.talen)}</p>` : ''}
    ${fact ? `<h3 class="label">${t('more_fact')}</h3><p class="fact">${esc(fact)}</p>` : ''}`;
  $('more-panel').hidden = false;
  $('more-btn').setAttribute('aria-expanded', 'true');
  $('more-close').focus();
}
function closeMore() {
  if ($('more-panel').hidden) return;
  $('more-panel').hidden = true;
  $('more-btn').setAttribute('aria-expanded', 'false');
}

// ============ AUTOCOMPLETE (bestaande logica) ============
function updateSuggestions() {
  const input = $('answer-input');
  const val = normalize(input.value);
  if (!val) { hideAutocomplete(); return; }
  const lang = getLang();
  S.suggestions = COUNTRIES
    .map((c) => ({ c, name: c[lang], norm: normalize(c[lang]) }))
    .filter((x) => x.norm.includes(val))
    .sort((a, b) => (a.norm.startsWith(val) ? 0 : 1) - (b.norm.startsWith(val) ? 0 : 1) || a.name.localeCompare(b.name))
    .slice(0, 7);
  S.highlighted = S.suggestions.length ? 0 : -1;
  renderSuggestions();
}
function renderSuggestions() {
  const ac = $('autocomplete'), input = $('answer-input');
  if (!S.suggestions.length) { hideAutocomplete(); return; }
  ac.innerHTML = S.suggestions.map((s, i) => {
    const hi = i === S.highlighted;
    return `<li id="ac-${i}" role="option" aria-selected="${hi}" class="${hi ? 'highlighted' : ''}" data-idx="${i}"><span>${s.name}</span>${hi ? '<span class="hint">↵ ENTER</span>' : ''}</li>`;
  }).join('');
  ac.classList.add('open');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-activedescendant', S.highlighted >= 0 ? 'ac-' + S.highlighted : '');
  ac.querySelectorAll('li').forEach((el) => el.addEventListener('mousedown', (e) => {
    e.preventDefault();
    const sug = S.suggestions[+el.dataset.idx];
    if (sug) submitAnswer(sug.name);
  }));
  ac.querySelector('.highlighted')?.scrollIntoView({ block: 'nearest' });
}
function hideAutocomplete() {
  $('autocomplete').classList.remove('open');
  $('answer-input').setAttribute('aria-expanded', 'false');
  $('answer-input').removeAttribute('aria-activedescendant');
  S.suggestions = []; S.highlighted = -1;
}

// ============ TAAL ============
function refreshLanguage() {
  applyI18n();
  document.title = t('doc_title');
  document.querySelectorAll('.lang-switch .tool-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === getLang());
    b.setAttribute('aria-pressed', String(b.dataset.lang === getLang()));
  });
  setSoundBtn();
  setNr(); setPracticeButtons();
  if (S.phase === 'ASKING') { setMainBtn(); setDiscovered(null); cards.empty(); }
  if (S.phase === 'REVEAL') { setMainBtn(); setDiscovered(S.last.c); cards.fill(info[S.last.c.code], 0); cards.finish(); }
  if (S.phase === 'FINISHED') endQuiz(true);
  if (S.suggestions.length) updateSuggestions();
}
function setSoundBtn() {
  const b = $('sound-btn'), on = sound.enabled;
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', t(on ? 'sound_on' : 'sound_off'));
  b.title = t(on ? 'sound_on' : 'sound_off');
}

// ============ EVENTS ============
function bindEvents() {
  // reisplan
  const radio = (groupId, attr, apply) => {
    const btns = [...$(groupId).querySelectorAll('.chip')];
    const select = (b) => { btns.forEach((x) => x.setAttribute('aria-checked', String(x === b))); apply(b.dataset[attr]); };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', (e) => { // pijltjes binnen de groep
        if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
        e.preventDefault();
        const nb = btns[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length];
        nb.focus(); select(nb);
      });
    });
    const cur = btns.find((b) => b.dataset[attr] === String(attr === 'count' ? S.count : S.region));
    if (cur) select(cur);
  };
  S.count = parseInt(store.get('flags-count', '25'), 10) || 25;
  S.region = store.get('flags-region', 'all');
  radio('count-chips', 'count', (v) => { S.count = parseInt(v, 10); store.set('flags-count', v); });
  radio('region-chips', 'region', (v) => { S.region = v; store.set('flags-region', v); });

  $('start-btn').addEventListener('click', () => startQuiz(false));
  $('practice-btn-setup').addEventListener('click', () => startQuiz(true));
  $('practice-btn').addEventListener('click', () => startQuiz(true));
  $('restart-btn').addEventListener('click', toSetup);
  $('skip-btn').addEventListener('click', () => { if (S.phase === 'ASKING') submitAnswer('', true); });
  $('main-btn').addEventListener('click', () => {
    if (S.phase === 'ASKING') submitAnswer($('answer-input').value.trim());
    else if (S.phase === 'REVEAL') next();
  });
  $('more-btn').addEventListener('click', () => ($('more-panel').hidden ? openMore() : closeMore()));
  $('more-close').addEventListener('click', () => { closeMore(); $('more-btn').focus(); });

  // invoerveld + autocomplete (pijltjes, Enter, Tab, Esc)
  const input = $('answer-input');
  input.addEventListener('input', updateSuggestions);
  input.addEventListener('keydown', (e) => {
    if (S.phase !== 'ASKING') { e.preventDefault(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (S.suggestions.length) {
        const d = e.key === 'ArrowDown' ? 1 : -1;
        S.highlighted = (S.highlighted + d + S.suggestions.length) % S.suggestions.length;
        renderSuggestions();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault(); e.stopPropagation();
      if (e.repeat) return;
      if (S.highlighted >= 0 && S.suggestions[S.highlighted]) submitAnswer(S.suggestions[S.highlighted].name);
      else if (input.value.trim()) submitAnswer(input.value.trim());
    } else if (e.key === 'Tab') {
      if (S.suggestions.length) {
        e.preventDefault();
        input.value = S.suggestions[Math.max(0, S.highlighted)].name;
        updateSuggestions();
      }
    } else if (e.key === 'Escape') hideAutocomplete();
  });
  input.addEventListener('blur', () => setTimeout(hideAutocomplete, 150));

  // Enter na het antwoord: eerst animaties versnellen, daarna volgende vlag.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('more-panel').hidden) { closeMore(); $('more-btn').focus(); return; }
    if (e.key !== 'Enter' || S.phase !== 'REVEAL') return;
    const tgt = e.target;
    if (tgt !== document.body && tgt !== $('main-btn') && tgt !== $('answer-input') && tgt !== $('balloon-body')) return;
    e.preventDefault();
    if (e.repeat) return;
    if (busy()) finishAll();
    else next();
  });

  // taal en geluid
  document.querySelectorAll('.lang-switch .tool-btn').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.lang === getLang()) return;
    setLang(b.dataset.lang); refreshLanguage();
  }));
  $('sound-btn').addEventListener('click', () => { sound.setEnabled(!sound.enabled); setSoundBtn(); if (sound.enabled) sound.ding(); });

  window.addEventListener('resize', fitStage);
  onNarrowChange(() => { parallax.reset(); fitStage(); });
}

// ============ START ============
async function init() {
  applyLayout();
  const passportImg = $('passport-img');
  const dataP = Promise.all([
    fetch('/vlaggenreis/data/landen-info.json').then((r) => r.json()).catch(() => ({})),
    fetch('/vlaggenreis/data/weetjes.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
  ]);
  await loadI18n();
  refreshLanguage();

  map = new WorldMap({ el: $('map'), overlay: $('map-overlay'), loupe: $('loupe'), youSaid: $('you-said') });
  cards = new InfoCards($('cards'));
  explorer = new Explorer({ root: $('explorer'), balloon: $('balloon'), assets: ASSETS });
  bindEvents();
  [info, facts] = await dataP;

  // intro: paspoort opent, daarna props, stof en parallax
  const reveal = () => {
    if (!document.body.classList.contains('is-loading')) return;
    document.body.classList.remove('is-loading');
    if (!reducedMotion()) $('passport').classList.add('intro');
    setTimeout(() => {
      buildProps();
      // stofdeeltjes staan uit; startDust($('dust')) in fx.js blijft beschikbaar voor later
    }, 250);
  };
  if (passportImg.complete) reveal(); else { passportImg.addEventListener('load', reveal, { once: true }); setTimeout(reveal, 1500); }
  parallax = { refresh() {}, reset() {} };   // parallax staat uit (rustig bureau); startParallax() in fx.js blijft beschikbaar voor later

  toSetup();
  if (!session.get('flags-hello')) { session.set('flags-hello', '1'); explorer.say(t('welcome_setup'), { delay: 900 }); }

  if (new URLSearchParams(location.search).get('debug') === 'map') {
    const { runMapDebug } = await import('./debug.js');
    runMapDebug(map);
  }
}

init();
