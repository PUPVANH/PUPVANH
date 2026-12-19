// Geluiden met de Web Audio API (geen bestanden). Standaard uit; de keuze wordt onthouden.
import { store } from './storage.js';

let ctx = null;
let enabled = store.get('flags-sound') === 'on';
let lastTick = 0;

function ac() {
  if (!enabled) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noise(c, dur) {
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf; return src;
}
function env(c, g, t, peak, a, r) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + r);
}
function tone(type, f0, f1, dur, peak) {
  const c = ac(); if (!c) return;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(c, g, t, peak, 0.005, dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}

export const sound = {
  get enabled() { return enabled; },
  // Pas na een klik aanzetten (autoplay-regels): de knop roept dit aan.
  setEnabled(v) { enabled = v; store.set('flags-sound', v ? 'on' : 'off'); if (v) ac(); },

  thump() { // doffe stempel: sinus 90→50 Hz + ruis
    const c = ac(); if (!c) return;
    tone('sine', 90, 50, 0.22, 0.9);
    const n = noise(c, 0.08), g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 900;
    env(c, g, c.currentTime, 0.35, 0.002, 0.07);
    n.connect(f).connect(g).connect(c.destination); n.start();
  },
  tick() { // zachte typ-tik, 5–10 ms, willekeurige toonhoogte
    const c = ac(); if (!c) return;
    const now = performance.now(); if (now - lastTick < 28) return; lastTick = now;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'square'; o.frequency.value = 1400 + Math.random() * 900;
    env(c, g, t, 0.025, 0.001, 0.006 + Math.random() * 0.004);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.02);
  },
  ding() { tone('sine', 1320, 1320, 0.5, 0.18); setTimeout(() => tone('sine', 1760, 1760, 0.45, 0.12), 90); },
  boom() { tone('triangle', 110, 55, 0.45, 0.5); },
};
