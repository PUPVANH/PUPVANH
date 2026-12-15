// Zes infokaartjes: hoogste berg, hoofdstad, langste rivier, munteenheid, inwoners, bekendste gerecht.
import { t, getLang } from './i18n.js';
import { reducedMotion } from './motion.js';

// Iconen (34×34) als inline SVG-sprite.
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-berg" viewBox="0 0 34 34"><g fill="none" stroke="#6b4a2a" stroke-width="2" stroke-linejoin="round"><path d="M3 28 L13 10 L18 18 L22 12 L31 28 Z"/><path d="M10 15 L13 10 L16 15 L13 14Z" fill="#6b4a2a"/></g></symbol>
<symbol id="i-hoofdstad" viewBox="0 0 34 34"><g fill="none" stroke="#6b4a2a" stroke-width="2" stroke-linejoin="round"><circle cx="17" cy="17" r="13"/><path d="M17 8 L19.6 14.2 L26 14.8 L21.2 19 L22.6 25.4 L17 22 L11.4 25.4 L12.8 19 L8 14.8 L14.4 14.2Z" fill="#6b4a2a"/></g></symbol>
<symbol id="i-rivier" viewBox="0 0 34 34"><g fill="none" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"><path d="M3 10 q4-5 8 0 t8 0 t8 0 t4 0"/><path d="M3 18 q4-5 8 0 t8 0 t8 0 t4 0"/><path d="M3 26 q4-5 8 0 t8 0 t8 0 t4 0"/></g></symbol>
<symbol id="i-munt" viewBox="0 0 34 34"><g fill="none" stroke="#6b4a2a" stroke-width="2"><circle cx="17" cy="17" r="13"/><circle cx="17" cy="17" r="8.5"/><path d="M14 13.5 q3-3 6 0 M14 20.5 q3 3 6 0 M12.5 16 h7 M12.5 18 h7"/></g></symbol>
<symbol id="i-inwoners" viewBox="0 0 34 34"><g fill="none" stroke="#6b4a2a" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="11" r="4.5"/><path d="M4 27 q0-9 8-9 t8 9"/><circle cx="24" cy="12" r="3.5"/><path d="M21 20 q3-2 6 0 q4 2 4 7"/></g></symbol>
<symbol id="i-gerecht" viewBox="0 0 34 34"><g fill="none" stroke="#6b4a2a" stroke-width="2" stroke-linecap="round"><circle cx="21" cy="17" r="9"/><circle cx="21" cy="17" r="5.5"/><path d="M4 5 v8 q0 3 3 3 q3 0 3-3 v-8 M7 5 v24"/></g></symbol>
</defs></svg>`;

const ORDER = ['berg', 'hoofdstad', 'rivier', 'munt', 'inwoners', 'gerecht'];

const isNone = (v) => typeof v === 'string' && /^geen\b/i.test(v.trim());

// Schaal voor inwoners: miljard / miljoen / duizend / exact onder 10.000.
function popScale(n) {
  if (n >= 1e9) return { div: 1e9, key: 'pop_billion', digits: 1 };
  if (n >= 1e6) return { div: 1e6, key: 'pop_million', digits: n >= 1e8 ? 0 : 1 };
  if (n >= 1e4) return { div: 1e3, key: 'pop_thousand', digits: 0 };
  return { div: 1, key: 'pop_exact', digits: 0 };
}
export function formatPop(n, scale = popScale(n)) {
  const locale = getLang() === 'en' ? 'en-GB' : 'nl-BE';
  const v = new Intl.NumberFormat(locale, { maximumFractionDigits: scale.digits }).format(n / scale.div);
  return t(scale.key, { n: v });
}

export class InfoCards {
  constructor(el) {
    this.el = el;
    document.body.insertAdjacentHTML('afterbegin', SPRITE);
    this.timers = []; this.raf = 0; this.finalize = null;
  }

  clear() { this.timers.forEach(clearTimeout); this.timers = []; cancelAnimationFrame(this.raf); }

  card(key, valueHtml, cls = '') {
    return `<div class="card" data-key="${key}"><svg aria-hidden="true"><use href="#i-${key}"/></svg>
      <div><span class="label">${t('card_' + key)}</span><span class="val ${cls}">${valueHtml}</span></div></div>`;
  }

  // Lege kaartjes ("?") tijdens het raden.
  empty() {
    this.clear(); this.finalize = null;
    this.el.innerHTML = ORDER.map((k) => this.card(k, k === 'inwoners' ? '± —' : '?', 'empty')).join('');
  }

  // Kaartjes vullen: na elkaar (90 ms), 8px omhoog + fade-in; inwoners tellen op (900 ms).
  fill(info, delay = 0) {
    this.clear();
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const size = (s) => (s.length > 34 ? 'xlong' : s.length > 22 ? 'long' : '');
    const html = [];
    for (const k of ORDER) {
      const v = (getLang() === 'en' && info?.en?.[k]) || info?.[k];
      if (v === undefined || v === null || v === '') continue; // veld ontbreekt → kaartje weg
      if (k === 'berg') {
        const h = info.bergHoogte ? ` <small>${esc(t('meters', { n: new Intl.NumberFormat(getLang() === 'en' ? 'en-GB' : 'nl-BE').format(info.bergHoogte) }))}</small>` : '';
        html.push(this.card(k, esc(v) + h, size(String(v))));
      } else if (k === 'rivier' && isNone(v)) {
        html.push(this.card(k, esc(t('no_river')), 'muted'));
      } else if (k === 'inwoners') {
        html.push(this.card(k, esc(formatPop(v)), 'pop'));
      } else {
        html.push(this.card(k, esc(v), size(String(v))));
      }
    }
    this.el.innerHTML = html.join('');
    const cards = [...this.el.children];
    const popEl = this.el.querySelector('.val.pop');
    const pop = info?.inwoners;

    this.finalize = () => {
      this.clear();
      cards.forEach((c) => { c.classList.remove('enter'); c.classList.add('in'); });
      if (popEl && pop) popEl.textContent = formatPop(pop);
      this.finalize = null;
    };
    if (reducedMotion()) { this.finalize(); return; }

    cards.forEach((c) => c.classList.add('enter'));
    if (popEl && pop) popEl.textContent = formatPop(0, popScale(pop));
    cards.forEach((c, i) => {
      this.timers.push(setTimeout(() => {
        c.classList.add('in'); c.classList.remove('enter');
        if (c.contains(popEl) && pop) this.countUp(popEl, pop);
      }, delay + i * 90));
    });
    this.timers.push(setTimeout(() => { this.finalize = null; }, delay + cards.length * 90 + 950));
  }

  countUp(el, target) {
    const scale = popScale(target), t0 = performance.now(), dur = 900;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = formatPop(target * e, scale);
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  finish() { if (this.finalize) this.finalize(); }
}
