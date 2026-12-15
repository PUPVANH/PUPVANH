// Wereldkaart: inline SVG, inzoomen op het continent, land laten oplichten, label, ping, vergrootglas.
import { COUNTRIES, byCode, mapRegion } from './countries.js';
import {
  VIEWS, FOCUS, MANUAL_POINTS, SMALL_WORLD_UNITS, SMALL_SCREEN_PX, LOUPE_UNITS, DOT_BELOW_UNITS,
} from './map.config.js';
import { reducedMotion } from './motion.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class WorldMap {
  constructor({ el, overlay, loupe, youSaid }) {
    this.el = el; this.overlay = overlay; this.loupeEl = loupe; this.youSaidEl = youSaid;
    this.svg = null; this.paths = {}; this.view = [...VIEWS.world];
    this.timers = []; this.raf = 0; this.finalize = null;
    this.ready = this.load();
  }

  async load() {
    const res = await fetch('/vlaggenreis/assets/world.svg');
    const text = await res.text();
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const src = doc.documentElement;
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', src.getAttribute('viewBox') || VIEWS.world.join(' '));
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    let g = src.querySelector('#world');
    if (!g) { // bestand zonder <g id="world">: alle paden erin zetten
      g = doc.createElementNS(SVGNS, 'g'); g.id = 'world';
      src.querySelectorAll('path').forEach((p) => g.appendChild(p));
    }
    g = document.importNode(g, true);
    svg.appendChild(g);
    this.el.prepend(svg);
    this.svg = svg; this.group = g;

    const known = new Set(COUNTRIES.map((c) => c.code.toUpperCase()));
    g.querySelectorAll('path').forEach((p) => {
      p.removeAttribute('width'); p.removeAttribute('height');
      this.paths[p.id] = p;
      if (!known.has(p.id)) p.classList.add('terr');
    });

    // Vergrootglas hergebruikt dezelfde kaart via <use>.
    const ls = document.createElementNS(SVGNS, 'svg');
    ls.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const use = document.createElementNS(SVGNS, 'use');
    use.setAttribute('href', '#world');
    ls.appendChild(use);
    this.loupeEl.appendChild(ls);
    this.loupeSvg = ls;

    this.setView(this.fit(VIEWS.world));
  }

  // ---------- geometrie ----------
  size() {
    const w = this.el.clientWidth || 357, h = this.el.clientHeight || 244;
    return { w, h };
  }
  fit(vb) { // verhouding aanpassen aan de container, rond het midden
    const { w, h } = this.size();
    const r = w / h;
    let [x, y, vw, vh] = vb;
    if (vw / vh > r) { const nh = vw / r; y -= (nh - vh) / 2; vh = nh; }
    else { const nw = vh * r; x -= (nw - vw) / 2; vw = nw; }
    return [x, y, vw, vh];
  }
  setView(vb) { this.view = vb; this.svg?.setAttribute('viewBox', vb.map((n) => n.toFixed(2)).join(' ')); }

  countryBox(code) {
    const id = code.toUpperCase();
    if (FOCUS[id]) return FOCUS[id];
    if (MANUAL_POINTS[id]) { const [x, y] = MANUAL_POINTS[id]; return [x - 1, y - 1, 2, 2]; }
    const p = this.paths[id];
    if (!p) return null;
    const b = p.getBBox();
    return [b.x, b.y, b.width, b.height];
  }
  hasCountry(code) { const id = code.toUpperCase(); return !!(this.paths[id] || MANUAL_POINTS[id]); }

  regionBox(region) {
    if (VIEWS[region]) return VIEWS[region];
    const boxes = COUNTRIES.filter((c) => mapRegion(c) === region).map((c) => this.countryBox(c.code)).filter(Boolean);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y, w, h] of boxes) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
    const mx = (x1 - x0) * 0.06, my = (y1 - y0) * 0.06;
    return [x0 - mx, y0 - my, x1 - x0 + 2 * mx, y1 - y0 + 2 * my];
  }

  // Continentbeeld voor dit land; als het land erbuiten valt, wordt het beeld vergroot.
  viewFor(code) {
    const c = byCode[code];
    let vb = this.fit(this.regionBox(mapRegion(c)));
    const b = this.countryBox(code);
    if (b) {
      const pad = 6;
      const x0 = Math.min(vb[0], b[0] - pad), y0 = Math.min(vb[1], b[1] - pad);
      const x1 = Math.max(vb[0] + vb[2], b[0] + b[2] + pad), y1 = Math.max(vb[1] + vb[3], b[1] + b[3] + pad);
      if (x0 < vb[0] || y0 < vb[1] || x1 > vb[0] + vb[2] || y1 > vb[1] + vb[3]) vb = this.fit([x0, y0, x1 - x0, y1 - y0]);
    }
    return vb;
  }

  toScreen([x, y], vb = this.view) {
    const { w, h } = this.size();
    return [(x - vb[0]) / vb[2] * w, (y - vb[1]) / vb[3] * h];
  }

  // ---------- animatie ----------
  animateTo(target, ms = 1200) {
    cancelAnimationFrame(this.raf);
    if (reducedMotion() || ms <= 0) { this.setView(target); return Promise.resolve(); }
    const from = [...this.view];
    const t0 = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms), e = ease(t);
        this.setView(from.map((v, i) => v + (target[i] - v) * e));
        if (t < 1) this.raf = requestAnimationFrame(step); else resolve();
      };
      this.raf = requestAnimationFrame(step);
    });
  }
  later(fn, ms) { const id = setTimeout(() => { this.timers = this.timers.filter((x) => x !== id); fn(); }, ms); this.timers.push(id); }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; cancelAnimationFrame(this.raf); }

  clearMarks() {
    this.svg?.classList.remove('revealed');
    this.group?.querySelectorAll('.target, .guess').forEach((p) => p.classList.remove('target', 'guess'));
    this.overlay.replaceChildren();
    this.loupeEl.classList.remove('show');
    this.youSaidEl.hidden = true;
  }

  // Terug naar het hele wereldbeeld (bij een nieuwe vraag).
  async reset(animated = true) {
    await this.ready;
    this.clearTimers(); this.finalize = null;
    this.clearMarks();
    const world = this.fit(VIEWS.world);
    if (animated) this.animateTo(world, 700); else this.setView(world);
  }

  /**
   * Toon het land: inzoomen (na 300 ms, 1,2 s), oplichten, ping, label, vergrootglas.
   * guess = code van het land dat de speler intypte (bij een fout), of null.
   */
  async reveal({ code, label, guess = null, guessLabel = '' }) {
    await this.ready;
    this.clearTimers(); this.clearMarks();
    this.setView(this.fit(VIEWS.world)); // start altijd op het wereldbeeld
    const id = code.toUpperCase();
    const path = this.paths[id];
    const box = this.countryBox(code);
    const target = this.viewFor(code);
    const center = box ? [box[0] + box[2] / 2, box[1] + box[3] / 2] : null;
    const { w: W } = this.size();
    const realBox = path ? (() => { const b = path.getBBox(); return [b.x, b.y, b.width, b.height]; })() : box;
    const worldSmall = realBox && realBox[2] < SMALL_WORLD_UNITS && realBox[3] < SMALL_WORLD_UNITS;
    const screenSmall = realBox && Math.max(realBox[2], realBox[3]) * (W / target[2]) < SMALL_SCREEN_PX;
    const needsDot = !path || (realBox && Math.max(realBox[2], realBox[3]) < DOT_BELOW_UNITS);
    const guessPath = guess && guess !== code ? this.paths[guess.toUpperCase()] : null;

    const light = () => {
      this.svg.classList.add('revealed');
      if (guessPath) { guessPath.classList.add('guess'); this.group.appendChild(guessPath); }
      if (path) { path.classList.add('target'); this.group.appendChild(path); }
    };
    const marks = (animatePing) => {
      if (!center) return;
      const [sx, sy] = this.toScreen(center, target);
      if (needsDot) { const d = document.createElement('span'); d.className = 'pin-dot'; d.style.left = sx + 'px'; d.style.top = sy + 'px'; this.overlay.appendChild(d); }
      if (animatePing && !reducedMotion()) this.ping(sx, sy);
      this.placeLabel(label, sx, sy);
      if (worldSmall || screenSmall) this.showLoupe(center);
      if (guessPath) { this.youSaidEl.textContent = guessLabel; this.youSaidEl.hidden = false; }
    };

    this.finalize = () => {
      this.clearTimers();
      this.overlay.replaceChildren();
      this.setView(target); light(); marks(false);
      this.finalize = null;
    };

    if (reducedMotion()) { this.finalize(); return; }
    this.later(() => {
      this.animateTo(target, 1200).then(() => {
        if (!this.finalize) return;
        marks(true);
        this.finalize = null;
      });
    }, 300);
    this.later(light, 300 + 700);
  }

  // Alles direct naar de eindtoestand (tweede Enter).
  finish() { if (this.finalize) this.finalize(); }

  ping(x, y) {
    for (let i = 0; i < 2; i++) {
      const r = document.createElement('span');
      r.className = 'ping'; r.style.left = x + 'px'; r.style.top = y + 'px';
      this.overlay.appendChild(r);
      r.animate([{ transform: 'scale(.3)', opacity: .95 }, { transform: 'scale(2.4)', opacity: 0 }],
        { duration: 900, delay: i * 380, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' })
        .finished.then(() => r.remove()).catch(() => {});
    }
  }

  placeLabel(text, sx, sy) {
    if (!text) return;
    const { w, h } = this.size();
    const lab = document.createElement('span');
    lab.className = 'map-label'; lab.textContent = text;
    this.overlay.appendChild(lab);
    const lw = lab.offsetWidth, lh = lab.offsetHeight;
    // standaard rechtsboven; omdraaien als het buiten de kaart zou vallen
    let dx = sx > w * 0.58 ? -1 : 1, dy = sy < h * 0.32 ? 1 : -1;
    let lx = dx > 0 ? sx + 26 : sx - 26 - lw;
    let ly = dy > 0 ? sy + 22 : sy - 22 - lh;
    lx = Math.max(4, Math.min(w - lw - 4, lx));
    ly = Math.max(4, Math.min(h - lh - 4, ly));
    lab.style.left = lx + 'px'; lab.style.top = ly + 'px';
    // korte lijn van het land naar het label
    const ax = lx + (dx > 0 ? 0 : lw), ay = ly + lh / 2;
    const len = Math.hypot(ax - sx, ay - sy), ang = Math.atan2(ay - sy, ax - sx);
    const line = document.createElement('span');
    line.className = 'map-line';
    line.style.left = sx + 'px'; line.style.top = sy + 'px'; line.style.width = Math.max(0, len - 4) + 'px';
    line.style.transform = `rotate(${ang}rad)`;
    this.overlay.appendChild(line);
    requestAnimationFrame(() => { lab.classList.add('show'); line.classList.add('show'); });
  }

  showLoupe([cx, cy]) {
    const u = LOUPE_UNITS;
    this.loupeSvg.setAttribute('viewBox', `${cx - u / 2} ${cy - u / 2} ${u} ${u}`);
    this.loupeEl.classList.add('show');
  }
}
