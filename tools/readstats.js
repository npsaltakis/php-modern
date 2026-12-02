// Dashboard: δείχνει δίπλα σε κάθε μάθημα πόσο το έχεις διαβάσει (📖 45%).
(() => {
  const base = location.pathname.replace(/index\.html$/, "");
  const read = (key) => { try { return Number(window.rnStore ? window.rnStore.get(key) : localStorage.getItem(key)) || 0; } catch { return 0; } };

  document.querySelectorAll("[data-read]").forEach((el) => {
    const lesson = el.dataset.read.replace(/index\.html$/, "");
    const pct = read("php-modern/read" + base + lesson);
    if (!pct) return;
    el.textContent = pct >= 100 ? "📖 ✓" : `📖 ${pct}%`;
    el.title = pct >= 100 ? "Το διάβασες ως το τέλος" : `Το έχεις διαβάσει ως το ${pct}%`;
    el.classList.toggle("full", pct >= 100);
  });
})();
