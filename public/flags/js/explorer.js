// De ontdekkingsreiziger en zijn tekstballon (denkballon → groeien uit het staartje → uittypen).
import { reducedMotion } from './motion.js';
import { sound } from './sound.js';

export class Explorer {
  constructor({ root, balloon, assets }) {
    this.root = root;
    this.balloon = balloon;
    this.body = balloon.querySelector('#balloon-body');
    this.measure = balloon.querySelector('#balloon-measure');
    this.typed = balloon.querySelector('#balloon-typed');
    this.full = balloon.querySelector('#balloon-full');
    this.timers = []; this.typing = false; this.text = ''; this.onDone = null;

    // Afbeeldingen: idle is verplicht, happy/think vallen terug op idle.
    const breathe = document.createElement('div'); breathe.className = 'explorer-breathe';
    const talk = document.createElement('div'); talk.className = 'explorer-talk';
    breathe.appendChild(talk); root.appendChild(breathe);
    this.imgs = {};
    for (const mood of ['idle', 'happy', 'think']) {
      const src = assets.explorer[mood];
      if (!src) continue;
      const img = new Image();
      img.alt = ''; img.decoding = 'async'; img.src = src;
      if (mood !== 'idle') img.loading = 'lazy';
      talk.appendChild(img);
      this.imgs[mood] = img;
    }
    this.imgs.idle?.classList.add('on');
    if (assets.note) { balloon.classList.add('has-note'); balloon.style.setProperty('--note', `url("${assets.note}")`); }

    this.body.addEventListener('click', () => this.skip());
  }

  later(fn, ms) { const id = setTimeout(() => { this.timers = this.timers.filter((x) => x !== id); fn(); }, ms); this.timers.push(id); }
  clear() { this.timers.forEach(clearTimeout); this.timers = []; }

  setMood(mood) {
    const img = this.imgs[mood] || this.imgs.idle;
    Object.values(this.imgs).forEach((i) => i.classList.toggle('on', i === img));
  }

  react(kind) { // kleine hop bij juist, hoofdschud bij fout
    this.setMood(kind === 'correct' ? 'happy' : kind === 'idle' ? 'idle' : 'think');
    if (reducedMotion() || kind === 'idle') return;
    if (kind === 'correct') {
      this.root.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)', offset: 0.35 }, { transform: 'translateY(0)' }],
        { duration: 420, easing: 'cubic-bezier(.3,.7,.4,1)' });
    } else {
      this.root.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-1.5deg)' }, { transform: 'rotate(0)' }],
        { duration: 520, easing: 'ease-in-out' });
    }
  }

  /** Laat hem iets zeggen. delay = wachttijd voor de denkballon verschijnt. */
  say(text, { delay = 0 } = {}) {
    this.clear();
    this.text = text;
    this.measure.textContent = text;      // eindgrootte meteen vast: de ballon springt niet
    this.full.textContent = text;         // volledige tekst voor schermlezers
    this.typed.textContent = '';
    const b = this.balloon;
    b.hidden = true; b.classList.remove('out', 'typing', 'thinking');

    if (reducedMotion()) {
      this.later(() => { b.hidden = false; this.typed.textContent = text; }, Math.min(delay, 300));
      return;
    }
    this.later(() => {
      b.classList.add('thinking'); b.hidden = false;
      this.root.classList.add('talking');
      this.later(() => {
        b.classList.remove('thinking');
        this.later(() => this.type(0), 250);
      }, 500);
    }, delay);
  }

  type(i) {
    const b = this.balloon;
    this.typing = true; b.classList.add('typing');
    const text = this.text;
    if (i >= text.length) return this.done();
    let n = 1;
    if (text.startsWith('...', i)) n = 3;
    this.typed.textContent = text.slice(0, i + n);
    if (text[i] !== ' ') sound.tick();
    const ch = text[i + n - 1];
    let d = 32;
    if (n === 3 || ch === '…') d += 500;
    else if ('.!?'.includes(ch)) d += 180;
    else if (',:'.includes(ch)) d += 90;
    this.later(() => this.type(i + n), d);
  }

  done() {
    this.typing = false;
    this.balloon.classList.remove('typing', 'thinking');
    this.root.classList.remove('talking');
  }

  // Klik of Enter tijdens het typen: meteen de hele tekst.
  skip() {
    if (this.balloon.hidden && !this.timers.length) return false;
    const busy = this.typing || this.timers.length > 0;
    this.clear();
    this.balloon.hidden = false;
    this.balloon.classList.remove('thinking', 'out');
    this.typed.textContent = this.text;
    this.done();
    return busy;
  }

  hide() {
    this.clear(); this.done();
    if (this.balloon.hidden) return;
    if (reducedMotion()) { this.balloon.hidden = true; return; }
    this.balloon.classList.add('out');
    this.later(() => { this.balloon.hidden = true; this.balloon.classList.remove('out'); }, 200);
  }
}
