// localStorage/sessionStorage met try/catch rond elke toegang (privémodus, volle opslag…).
function wrap(area) {
  return {
    get(key, fallback = null) {
      try { const v = window[area].getItem(key); return v === null ? fallback : v; } catch { return fallback; }
    },
    set(key, value) {
      try { window[area].setItem(key, value); } catch { /* negeren */ }
    },
    getJSON(key, fallback) {
      try { const v = window[area].getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    },
    setJSON(key, value) {
      try { window[area].setItem(key, JSON.stringify(value)); } catch { /* negeren */ }
    },
  };
}
export const store = wrap('localStorage');
export const session = wrap('sessionStorage');
