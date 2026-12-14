// Taalbestanden laden en teksten invullen.
import { store } from './storage.js';

const dicts = {};
let lang = 'nl';

export async function loadI18n() {
  const [nl, en] = await Promise.all(
    ['nl', 'en'].map((l) => fetch(`/vlaggenreis/i18n/${l}.json`).then((r) => r.json())),
  );
  dicts.nl = nl; dicts.en = en;
  const saved = store.get('flags-lang');
  if (saved === 'nl' || saved === 'en') lang = saved;
  else if (navigator.language && !navigator.language.toLowerCase().startsWith('nl')) lang = 'en';
}

export const getLang = () => lang;
export function setLang(l) { lang = l; store.set('flags-lang', l); }

// t('key', {land: 'België'}) — arrays worden ongemoeid teruggegeven.
export function t(key, vars) {
  let v = dicts[lang]?.[key] ?? dicts.nl?.[key] ?? key;
  if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return v;
}

// Kies willekeurig een zin uit een lijst, zonder dezelfde direct te herhalen.
const lastPick = {};
export function pick(key, vars) {
  const list = t(key);
  if (!Array.isArray(list)) return t(key, vars);
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastPick[key]) i = (i + 1) % list.length;
  lastPick[key] = i;
  return list[i].replace(/\{(\w+)\}/g, (_, k) => (vars?.[k] ?? ''));
}

// Alle elementen met data-i18n (tekst), data-i18n-placeholder, data-i18n-aria, data-i18n-title.
export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
}
