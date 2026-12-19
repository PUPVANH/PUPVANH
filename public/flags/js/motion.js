// Gedeelde hulpjes voor beweging.
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => mq.matches;
export const onMotionChange = (fn) => mq.addEventListener?.('change', fn);

const narrowMq = window.matchMedia('(max-width: 899.98px)');
export const isNarrow = () => narrowMq.matches;
export const onNarrowChange = (fn) => narrowMq.addEventListener?.('change', fn);

export const rand = (a, b) => a + Math.random() * (b - a);
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
