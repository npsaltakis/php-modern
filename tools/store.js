// Κοινή αποθήκευση για όλα τα scripts του site (localStorage + χρονοσφραγίδες).
// Κάθε αλλαγή σε κλειδί που συγχρονίζεται γράφει και πότε έγινε (php-modern/sync-meta),
// ώστε το platform.js να ξέρει ποια τιμή είναι η πιο πρόσφατη ανάμεσα σε συσκευές.
(() => {
  const SLUG = "php-modern";
  const META = `${SLUG}/sync-meta`;
  const NEVER_SYNC = new Set([`${SLUG}/api-key`, `${SLUG}/sync-last`, META, "theme"]);

  const raw = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  // Συγχρονίζονται: πρόοδος διαβάσματος, θέση, σημειώσεις, σελιδοδείκτες, επανάληψη (php-modern/…) και σκορ κουίζ αυτού του course (quiz:php-modern/…)
  const syncable = (k) => typeof k === "string" && !NEVER_SYNC.has(k) && (k.startsWith(`${SLUG}/`) || k.startsWith(`quiz:${SLUG}/`));

  const meta = () => { try { return JSON.parse(raw.get(META)) || {}; } catch { return {}; } };
  const setMeta = (m) => raw.set(META, JSON.stringify(m));

  const touch = (k, t = Date.now()) => {
    if (!syncable(k)) return;
    const m = meta();
    m[k] = t;
    setMeta(m);
    window.dispatchEvent(new CustomEvent("rn-store-change", { detail: { key: k } }));
  };

  // ── Μέρες μελέτης (για τη «Σειρά ημερών» στο dashboard) ──
  const DAYS = `${SLUG}/days`;
  const MAX_DAYS = 800;
  const today = () => new Date().toLocaleDateString("sv-SE");
  const parseDays = (s) => {
    try {
      const a = JSON.parse(s);
      return Array.isArray(a) ? a.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) : [];
    } catch { return []; }
  };
  const days = () => parseDays(raw.get(DAYS));
  const unionDays = (...lists) => [...new Set(lists.flat())].sort().slice(-MAX_DAYS);
  const markDay = () => {
    const list = days();
    const d = today();
    if (list.includes(d)) return;
    raw.set(DAYS, JSON.stringify(unionDays(list, [d])));
    touch(DAYS);
  };
  const isActivity = (k, s) =>
    k.startsWith("quiz:") ||
    /\/weekend\/guide$/.test(k) ||
    (k.startsWith(`${SLUG}/read/`) && Number(s) >= 10);

  window.rnStore = {
    get: (k) => raw.get(k),
    set(k, v) {
      const s = String(v);
      if (raw.get(k) === s) return;
      raw.set(k, s);
      touch(k);
      if (isActivity(k, s)) markDay();
    },
    remove(k) {
      if (raw.get(k) === null) return;
      raw.del(k);
      touch(k);
    },
    applyRemote(k, v, t) {
      if (!syncable(k)) return false;
      if (k === DAYS) {
        const local = days();
        const remote = parseDays(v);
        const merged = unionDays(local, remote);
        raw.set(DAYS, JSON.stringify(merged));
        const m = meta();
        m[k] = t;
        setMeta(m);
        if (merged.length !== remote.length) touch(DAYS);
        return merged.length !== local.length;
      }
      if (v === null) raw.del(k); else raw.set(k, String(v));
      const m = meta();
      m[k] = t;
      setMeta(m);
      return true;
    },
    markDay,
    days,
    today,
    syncable,
    meta,
  };
})();
