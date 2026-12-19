// Sfeer: parallax, stofdeeltjes, confetti, vlaggolf.
import { reducedMotion, isNarrow, rand } from './motion.js';

/* ---------------- Parallax ---------------- */
// Elementen met data-depth (px) verschuiven licht met de muis / het kantelen van het toestel.
export function startParallax({ stage, passport }) {
  let tx = 0, ty = 0, x = 0, y = 0, running = false;
  const layers = () => [...document.querySelectorAll('[data-depth]')].map((el) => ({ el, d: parseFloat(el.dataset.depth) || 0 }));
  let list = layers();
  const set = (nx, ny) => { tx = Math.max(-1, Math.min(1, nx)); ty = Math.max(-1, Math.min(1, ny)); kick(); };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    set(e.gamma / 30, (e.beta - 40) / 30);
  }, { passive: true });

  function kick() { if (!running && !reducedMotion() && !isNarrow()) { running = true; requestAnimationFrame(tick); } }
  function tick() {
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;   // lerp: vloeiend
    for (const { el, d } of list) el.style.transform = `translate3d(${(-x * d).toFixed(2)}px, ${(-y * d).toFixed(2)}px, 0)`;
    // schaduw van het paspoort beweegt subtiel tegengesteld
    passport.style.setProperty('--sh-x', (x * 6).toFixed(1) + 'px');
    passport.style.setProperty('--sh-y', (18 + y * 4).toFixed(1) + 'px');
    if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) requestAnimationFrame(tick); else running = false;
  }
  return { refresh() { list = layers(); }, reset() { list.forEach(({ el }) => (el.style.transform = '')); } };
}

/* ---------------- Stofdeeltjes ---------------- */
export function startDust(canvas) {
  if (reducedMotion()) return;
  const W = 1920, H = 1080, dpr = 1;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  const parts = Array.from({ length: 30 }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: rand(1, 2.6),
    vx: rand(-0.08, 0.08), vy: rand(-0.12, -0.02), a: rand(0.15, 0.35), p: Math.random() * Math.PI * 2,
  }));
  let raf = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - last) / 16.7; last = now;
    ctx.clearRect(0, 0, W, H);
    for (const q of parts) {
      q.p += 0.01 * dt;
      q.x += (q.vx + Math.sin(q.p) * 0.06) * dt; q.y += q.vy * dt;
      if (q.y < -10) { q.y = H + 10; q.x = Math.random() * W; }
      if (q.x < -10) q.x = W + 10; if (q.x > W + 10) q.x = -10;
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r * 3);
      g.addColorStop(0, `rgba(255, 222, 150, ${q.a * (0.75 + 0.25 * Math.sin(q.p * 3))})`);
      g.addColorStop(1, 'rgba(255, 222, 150, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 3, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  start();
}

/* ---------------- Confetti (eigen, zonder bibliotheek) ---------------- */
const COLORS = ['#b98a2e', '#d9b45a', '#b3382c', '#2e7d4f', '#2a4d8f', '#f3e8c8'];
export function confetti(canvas, { big = false } = {}) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (reducedMotion()) { // alleen een korte glinstering
    let a = 0; const sparkle = () => {
      ctx.clearRect(0, 0, W, H);
      const o = Math.sin(a * Math.PI);
      for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(255,215,120,${o * 0.8})`; ctx.fillRect((i * 97) % W, (i * 53) % H, 3, 3); }
      a += 0.05; if (a < 1) requestAnimationFrame(sparkle); else ctx.clearRect(0, 0, W, H);
    }; sparkle(); return;
  }

  const n = big ? 220 : 150;
  const from = big ? [[0, H * 0.7, 1], [W, H * 0.7, -1]] : [[W * 0.42, H * 0.35, 0]];
  const ps = Array.from({ length: n }, (_, i) => {
    const [ox, oy, side] = from[i % from.length];
    const ang = side === 0 ? rand(-Math.PI, 0) : side > 0 ? rand(-1.35, -0.75) : rand(-2.4, -1.8);
    const sp = side === 0 ? rand(4, 12) : rand(10, 19);
    return {
      x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (side === 0 ? 3 : 0),
      w: rand(6, 11), h: rand(8, 15), r: rand(0, Math.PI), vr: rand(-0.25, 0.25),
      wob: Math.random() * 6, c: COLORS[i % COLORS.length],
    };
  });
  const t0 = performance.now();
  function frame(now) {
    const el = now - t0;
    ctx.clearRect(0, 0, W, H);
    const fade = el > 2400 ? Math.max(0, 1 - (el - 2400) / 600) : 1;
    for (const p of ps) {
      p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985;      // zwaartekracht + luchtweerstand
      p.wob += 0.12; p.x += p.vx + Math.sin(p.wob) * 1.2; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.scale(1, Math.abs(Math.cos(p.wob * 0.7)) * 0.8 + 0.2);   // wiebel: draait om zijn as
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (el < 3000) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);   // opruimen
  }
  requestAnimationFrame(frame);
}

/* ---------------- Vlaggolf ---------------- */
// SVG feTurbulence + feDisplacementMap; scale animeert van 6 naar 0 in ±1 s.
let waveOK = null;
export function waveFlag(photo) {
  if (reducedMotion()) return;
  if (waveOK === null) waveOK = (navigator.hardwareConcurrency || 4) >= 4 && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  if (!waveOK) return;
  const disp = document.getElementById('wave-disp'), turb = document.getElementById('wave-turb');
  if (!disp) return;
  photo.classList.add('waving');
  const t0 = performance.now(), dur = 1000;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    disp.setAttribute('scale', (6 * (1 - p)).toFixed(2));
    turb.setAttribute('baseFrequency', `${(0.012 + 0.004 * Math.sin(p * 9)).toFixed(4)} 0.05`);
    if (p < 1) requestAnimationFrame(step); else photo.classList.remove('waving');
  };
  requestAnimationFrame(step);
}
