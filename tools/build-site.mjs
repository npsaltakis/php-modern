// Φτιάχνει HTML σελίδες από τα .md, για να ανοίγουν στον browser (ίδια λογική/UI με rn-learning, χωρίς PWA).
//   index.html                 ← από το PROGRAM.md (με την πρόοδο, αναζήτηση, streak, readstats)
//   weekXX/dayYY/index.html    ← από το README.md κάθε μέρας (με readbar, copy, quiz, platform.js)
//   review/index.html          ← επανάληψη λαθών από κουίζ
//   search-index.json          ← ευρετήριο αναζήτησης
// Τρέξιμο: npm run site  (ή PLATFORM=1 node tools/build-site.mjs)
import { readFile, writeFile, readdir, copyFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from "highlight.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PLATFORM = process.env.PLATFORM === "1";
const PLATFORM_JS = process.env.PLATFORM_JS || "/assets/platform.js";
const project = "php-modern";

const marked = new Marked(
  markedHighlight({
    emptyLangClass: "hljs",
    langPrefix: "hljs language-",
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : "plaintext";
      return hljs.highlight(code, { language }).value;
    },
  }),
  { gfm: true }
);

// Σύνδεσμοι .md → .html, φάκελοι μέρας → index.html
const fixLinks = (html) =>
  html.replace(/href="([^"#:]+?)"/g, (match, href) => {
    if (href.endsWith("README.md")) return `href="${href.replace(/README\.md$/, "index.html")}"`;
    if (href.endsWith("PROGRAM.md")) return `href="${href.replace(/PROGRAM\.md$/, "index.html")}"`;
    if (/(^|\/)(week\d\d\/(day\d\d|weekend))\/?$/.test(href)) return `href="${href.replace(/\/?$/, "/index.html")}"`;
    return match;
  });

const doneBox = (md, done, text = "") =>
  `<label class="done-box${done ? " is-done" : ""}" title="Ολοκληρώθηκε"><input type="checkbox" data-lesson="${md}"${done ? " checked" : ""}>${text}</label>`;

// Κοινά σε κάθε σελίδα (χωρίς PWA — η πλατφόρμα θα είναι PWA)
const common = (rootRel) => `<link rel="icon" href="${rootRel}tools/icons/icon.svg" type="image/svg+xml">
<script src="${rootRel}tools/store.js"></script>
${PLATFORM ? `<script src="${PLATFORM_JS}" defer></script>` : `<script src="${rootRel}tools/progress.js" defer></script>`}`;

const page = ({ title, body, nav, rootRel, box }) => `<!doctype html>
<html lang="el" data-root="${rootRel}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="${rootRel}tools/site.css">
${common(rootRel)}
<script src="${rootRel}tools/theme.js"></script>
<script src="${rootRel}tools/readbar.js"></script>
<script src="${rootRel}tools/copy.js" defer></script>
<script src="${rootRel}tools/quiz.js" defer></script>
</head>
<body>
<header class="top">${nav}</header>
<main>${body}<div class="lesson-done">${box}</div></main>
<footer class="bottom">${nav}</footer>
<p class="copyright">© 2026 - 2027 Webtechsolutions.gr</p>
</body>
</html>
`;

// Cache busting: κάθε tools/*.css|js παίρνει ?v=<hash>
const assetHash = new Map();
const hashOf = async (name) => {
  if (!assetHash.has(name)) {
    const file = path.join(root, "tools", name);
    const text = existsSync(file) ? (await readFile(file, "utf8")).split("\r\n").join("\n") : "";
    const h = text ? createHash("sha256").update(text).digest("hex").slice(0, 10) : "";
    assetHash.set(name, h);
  }
  return assetHash.get(name);
};
const bust = async (html) => {
  const names = [...new Set([...html.matchAll(/tools\/([\w.-]+\.(?:css|js))"/g)].map((m) => m[1]))];
  for (const n of names) {
    const h = await hashOf(n);
    if (h) html = html.replaceAll(`tools/${n}"`, `tools/${n}?v=${h}"`);
  }
  return html;
};
const writeHtml = async (file, html) => writeFile(file, await bust(html));

const titleOf = (md) => (md.match(/^#\s+(.+)$/m)?.[1] ?? "Μάθημα").replace(/`/g, "");

await copyFile(path.join(root, "node_modules/highlight.js/styles/github-dark.css"), path.join(root, "tools/hljs.css"));

// ───────────── Το PROGRAM.md: εβδομάδες, μέρες και τι έχει τσεκαριστεί ─────────────
const program = await readFile(path.join(root, "PROGRAM.md"), "utf8");

const weeks = [];
for (const line of program.split(/\r?\n/)) {
  const w = line.match(/^## Εβδ\. (\d+): (.+)$/);
  if (w) {
    weeks.push({ n: Number(w[1]), title: w[2].trim(), items: [] });
    continue;
  }
  const it = line.match(/^- \[([ xX])\] \[(.+)\]\(([^)]+)\)\s*$/);
  if (it && weeks.length) {
    if (/QUIZ\.md$/.test(it[3])) {
      weeks.at(-1).quiz = { done: it[1] !== " ", md: it[3] };
      continue;
    }
    const href = it[3].replace(/README\.md$/, "index.html");
    weeks.at(-1).items.push({ done: it[1] !== " ", label: it[2], md: it[3], href, exists: existsSync(path.join(root, it[3])) });
  }
}
if (PLATFORM) for (const i of weeks.flatMap((w) => [...w.items, ...(w.quiz ? [w.quiz] : [])])) i.done = false;
const doneByMd = new Map(weeks.flatMap((w) => [...w.items, ...(w.quiz ? [w.quiz] : [])].map((i) => [i.md, i.done])));

const days = [];
for (const week of (await readdir(root)).filter((d) => /^week\d\d$/.test(d)).sort()) {
  const subs = (await readdir(path.join(root, week))).filter((d) => /^(day\d\d|weekend)$/.test(d)).sort();
  for (const sub of subs) {
    const md = path.join(root, week, sub, "README.md");
    if (existsSync(md)) days.push({ dir: `${week}/${sub}`, md });
  }
  const quizMd = path.join(root, week, "QUIZ.md");
  if (existsSync(quizMd)) days.push({ dir: `${week}/quiz`, md: quizMd, quiz: week });
}

// ───────────── Κουίζ εβδομάδας + Επανάληψη λαθών ─────────────
const parseQuiz = (text, file) => {
  const qs = [];
  let q = null;
  let fence = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fence = !fence;
    if (!fence) {
      const h = line.match(/^##\s+(.+)$/);
      if (h) { q = { title: h[1].trim(), body: [], opts: [], expl: [] }; qs.push(q); continue; }
      const o = line.match(/^- \[([ xX])\]\s+(.+)$/);
      if (o && q) { q.opts.push({ ok: o[1] !== " ", text: o[2].trim() }); continue; }
      const e = line.match(/^>\s?(.*)$/);
      if (e && q && q.opts.length) { q.expl.push(e[1]); continue; }
    }
    if (q && !q.opts.length) q.body.push(line);
  }
  for (const [i, x] of qs.entries()) {
    const right = x.opts.filter((o) => o.ok).length;
    if (x.opts.length < 2 || right !== 1) throw new Error(`${file}: η ερώτηση ${i + 1} θέλει ≥2 απαντήσεις και ακριβώς 1 σωστή`);
  }
  return qs;
};
const reviewItems = [];
const quizBody = async (text, week, file) => {
  const qs = parseQuiz(text, file);
  const title = text.match(/^#\s+(.+)$/m)?.[1] ?? "Κουίζ";
  const items = [];
  for (const q of qs) {
    const tf = q.opts.length === 2 && q.opts.every((o) => /^(Σωστό|Λάθος)$/.test(o.text));
    const body = q.body.join("\n").trim();
    let seed = [...q.title].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
    const order = tf ? q.opts : q.opts.map((o) => [rnd(), o]).sort((a, b) => a[0] - b[0]).map(([, o]) => o);
    const opts = order
      .map((o) => `<button type="button" class="opt"${o.ok ? ' data-ok="1"' : ""}>${marked.parseInline(o.text)}</button>`)
      .join("");
    const qid = `${week}-${createHash("sha256").update(`${q.title}\n${body}`).digest("hex").slice(0, 10)}`;
    const inner = `${body ? await marked.parse(body) : ""}<div class="opts${tf ? " tf" : ""}">${opts}</div><div class="expl" hidden>${await marked.parse(q.expl.join("\n").trim() || "")}</div>`;
    const tag = `<span class="q-tag">${tf ? "Σ/Λ" : "Πολλαπλής"}</span>`;
    items.push(`<li class="q" data-qid="${qid}"><div class="q-title">${tag} ${marked.parseInline(q.title)}</div>${inner}</li>`);
    reviewItems.push(`<li class="q" data-qid="${qid}"><div class="q-title"><span class="q-tag">Εβδ. ${Number(week.slice(4))}</span> ${marked.parseInline(q.title)}</div>${inner}</li>`);
  }
  return {
    title,
    count: qs.length,
    html: `<h1>${marked.parseInline(title)}</h1>
<p class="muted">${qs.length} ερωτήσεις, Σωστό/Λάθος και πολλαπλής επιλογής. Διάλεξε μια απάντηση για να δεις αν είναι σωστή και γιατί. Δεν μετράει στην πρόοδο, είναι για να δεις τι θυμάσαι.</p>
<ol class="quiz" data-quiz="${project}/${week}">${items.join("\n")}</ol>`,
  };
};

let count = 0;
let quizCount = 0;
for (const [i, day] of days.entries()) {
  const text = await readFile(day.md, "utf8");
  const prev = days[i - 1];
  const next = days[i + 1];
  const rootRel = "../../";
  const nav = [
    prev ? `<a href="${rootRel}${prev.dir}/index.html">← Προηγούμενη</a>` : `<span></span>`,
    `<span class="nav-mid"><a href="${rootRel}index.html">📋 Πρόγραμμα</a> · <a href="${rootRel}glossary.html">📖 Λεξικό</a></span>`,
    next ? `<a href="${rootRel}${next.dir}/index.html">Επόμενη →</a>` : `<span></span>`,
  ].join("");
  if (day.quiz) {
    const qz = await quizBody(text, day.quiz, day.md);
    await mkdir(path.join(root, day.dir), { recursive: true });
    const qMd = `${day.quiz}/QUIZ.md`;
    const qDone = doneByMd.get(qMd) ?? false;
    const result = `<div class="quiz-result" hidden></div>` + (doneByMd.has(qMd) ? doneBox(qMd, qDone, qDone ? " Ολοκληρώθηκε ✅" : " Το ολοκλήρωσα") : "");
    await writeHtml(path.join(root, day.dir, "index.html"), page({ title: qz.title.replace(/`/g, ""), body: fixLinks(qz.html), nav, rootRel, box: result }));
    quizCount++;
    continue;
  }
  const body = fixLinks(await marked.parse(text));
  const mdRel = `${day.dir}/README.md`;
  const isDone = doneByMd.get(mdRel) ?? false;
  const box = doneByMd.has(mdRel) ? doneBox(mdRel, isDone, isDone ? " Ολοκληρώθηκε ✅" : " Το ολοκλήρωσα") : "";
  await writeHtml(path.join(root, day.dir, "index.html"), page({ title: titleOf(text), body, nav, rootRel, box }));
  count++;
}

// ───────────── Επανάληψη λαθών: review/index.html ─────────────
{
  const rootRel = "../";
  const nav = `<a href="${rootRel}index.html">← Πρόγραμμα</a><span class="nav-mid"><a href="${rootRel}glossary.html">📖 Λεξικό</a></span><span></span>`;
  const body = `<h1>🔁 Επανάληψη λαθών</h1>
<p class="muted" id="review-info">Εδώ μαζεύονται οι ερωτήσεις των κουίζ που απάντησες λάθος. Όταν απαντήσεις μία σωστά, φεύγει από τη λίστα.</p>
<div class="quiz-result" hidden></div>
<ol class="quiz" data-quiz="${project}/review" data-review>${reviewItems.join("\n")}</ol>`;
  await mkdir(path.join(root, "review"), { recursive: true });
  await writeHtml(path.join(root, "review", "index.html"), page({ title: "Επανάληψη λαθών", body, nav, rootRel, box: "" }));
}

// ───────────── Αναζήτηση: search-index.json ─────────────
{
  const plain = (md) =>
    md
      .replace(/^```.*$/gm, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;/g, " ")
      .replace(/[#*_`>|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const labelByMd = new Map(weeks.flatMap((w) => w.items.map((i) => [i.md, { label: i.label.replace(/`/g, ""), week: w.n }])));
  const docs = [];
  for (const day of days) {
    if (day.quiz) continue;
    const md = `${day.dir}/README.md`;
    const text = await readFile(day.md, "utf8");
    const info = labelByMd.get(md);
    docs.push({ u: `${day.dir}/index.html`, t: info?.label ?? titleOf(text), w: info?.week ?? Number(day.dir.slice(4, 6)), x: plain(text) });
  }
  await writeFile(path.join(root, "search-index.json"), JSON.stringify(docs));
  console.log(`🔎 Αναζήτηση: ${docs.length} σελίδες`);
}

// ───────────── Αρχική: dashboard με την πορεία ─────────────
const all = weeks.flatMap((w) => w.items.map((i) => ({ ...i, week: w.n })));
const done = all.filter((i) => i.done).length;
const total = all.length;
const pct = total ? Math.round((done / total) * 100) : 0;
const next = all.find((i) => !i.done);
const currentWeek = next?.week ?? weeks.at(-1)?.n ?? 1;
const doneWeeks = weeks.filter((w) => w.items.length && w.items.every((i) => i.done)).length;

const phases = [
  { name: "PHP 8.0 – 8.1", from: 1, to: 1, icon: "🐘" },
  { name: "PHP 8.2 – 8.6", from: 2, to: 2, icon: "✨" },
  { name: "Composer, PSR, δομή", from: 3, to: 3, icon: "📦" },
  { name: "Καλές πρακτικές & tests", from: 4, to: 4, icon: "🧪" },
  { name: "Web, βάση, ασφάλεια", from: 5, to: 5, icon: "🔐" },
  { name: "Symfony", from: 6, to: 6, icon: "🎼" },
];
const inRange = (p) => all.filter((i) => i.week >= p.from && i.week <= p.to);

const weeksLeft = Math.ceil((total - done) / 6);
const finish = new Date(Date.now() + weeksLeft * 7 * 24 * 3600 * 1000);
const fmtDate = (d) => d.toLocaleDateString("el-GR", { day: "numeric", month: "long", year: "numeric" });

const inline = (s) => marked.parseInline(s);
const R = 54;
const C = 2 * Math.PI * R;
const ring = `<svg class="ring" viewBox="0 0 120 120" aria-label="${pct}%">
  <circle cx="60" cy="60" r="${R}" class="ring-bg"/>
  <circle cx="60" cy="60" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/>
  <text x="60" y="58" class="ring-pct">${pct}%</text>
  <text x="60" y="78" class="ring-sub">${done} / ${total}</text>
</svg>`;

const hero = next
  ? `<section class="hero">
  ${ring}
  <div class="hero-text">
    <div class="eyebrow">Είσαι εδώ · Εβδομάδα ${next.week} από ${weeks.length}</div>
    <h2>${inline(next.label)}</h2>
    <p class="muted">${inline(weeks.find((w) => w.n === next.week).title)}</p>
    ${next.exists ? `<a class="btn" href="${next.href}">▶ Συνέχισε το μάθημα</a>` : `<span class="btn disabled">Το μάθημα γράφεται…</span>`}
    <div class="streak" id="streak" hidden></div>
  </div>
</section>`
  : `<section class="hero">${ring}<div class="hero-text"><h2>🎉 Τελείωσες όλο το πρόγραμμα!</h2><div class="streak" id="streak" hidden></div></div></section>`;

const stats = `<section class="stats">
  <div class="stat"><b>${done}</b><span>μαθήματα έγιναν</span></div>
  <div class="stat"><b>${total - done}</b><span>μένουν</span></div>
  <div class="stat"><b>${doneWeeks}<small>/${weeks.length}</small></b><span>εβδομάδες ολοκληρώθηκαν</span></div>
  <div class="stat"><b>${done === total ? "✓" : fmtDate(finish)}</b><span>εκτίμηση τέλους (6 μαθήματα/εβδ.)</span></div>
</section>`;

const timeline = `<section>
  <h2 class="section-title">Η διαδρομή</h2>
  <div class="phases">
    ${phases
      .map((p) => {
        const items = inRange(p);
        const d = items.filter((i) => i.done).length;
        const ppct = items.length ? Math.round((d / items.length) * 100) : 0;
        const state = ppct === 100 ? "done" : currentWeek >= p.from && currentWeek <= p.to ? "current" : "";
        return `<div class="phase ${state}">
      <div class="phase-icon">${p.icon}</div>
      <div class="phase-body">
        <div class="phase-name">${p.name}</div>
        <div class="phase-weeks">Εβδ. ${p.from === p.to ? p.from : `${p.from}–${p.to}`}</div>
        <div class="mini-bar"><div style="width:${ppct}%"></div></div>
      </div>
    </div>`;
      })
      .join("\n")}
  </div>
</section>`;

const weekCard = (w) => {
  const d = w.items.filter((i) => i.done).length;
  const wpct = w.items.length ? Math.round((d / w.items.length) * 100) : 0;
  const state = wpct === 100 ? "done" : w.n === currentWeek ? "current" : "";
  const dots = w.items.map((i) => `<span class="dot ${i.done ? "on" : next && i.href === next.href ? "now" : ""}"></span>`).join("");
  const list = w.items
    .map((i) => {
      const cls = i.done ? "done" : next && i.href === next.href ? "now" : "";
      const mark = doneBox(i.md, i.done) + (cls === "now" ? " ▶️" : "");
      const label = inline(i.label);
      return `<li class="${cls}">${mark} ${i.exists ? `<a href="${i.href}">${label}</a> <span class="read-pct" data-read="${i.href}"></span>` : `<span class="muted">${label}</span>`}</li>`;
    })
    .join("");
  const wk = `week${String(w.n).padStart(2, "0")}`;
  const quizLi = existsSync(path.join(root, wk, "QUIZ.md"))
    ? `<li class="quiz-li${w.quiz?.done ? " done" : ""}">${w.quiz ? doneBox(w.quiz.md, w.quiz.done) + " " : ""}📝 <a href="${wk}/quiz/index.html">Κουίζ εβδομάδας</a> <span class="quiz-score" data-quiz-score="${project}/${wk}"></span></li>`
    : "";
  return `<details class="week ${state}"${w.n === currentWeek ? " open" : ""}>
  <summary>
    <span class="week-n">${w.n}</span>
    <span class="week-title">${inline(w.title)}</span>
    <span class="dots">${dots}</span>
  </summary>
  <ul>${list}${quizLi}</ul>
</details>`;
};

const weeksHtml = `<section>
  <h2 class="section-title">Οι εβδομάδες</h2>
  <div class="weeks">${weeks.map(weekCard).join("\n")}</div>
</section>`;

const dashboard = `<!doctype html>
<html lang="el" data-root="">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Σύγχρονη PHP · Η πορεία μου</title>
<link rel="stylesheet" href="tools/site.css">
${common("")}
<script src="tools/theme.js"></script>
<link rel="stylesheet" href="tools/dashboard.css">
<script src="tools/quiz.js" defer></script>
<script src="tools/readstats.js" defer></script>
<script src="tools/search.js" defer></script>
<script src="tools/streak.js" defer></script>
</head>
<body class="dash">
<header class="dash-head">
  <h1><img class="brand-logo" src="tools/icons/icon.svg" alt="" width="40" height="40"> Σύγχρονη PHP · Η πορεία μου</h1>
  <p class="muted">1 ώρα τη μέρα · ${weeks.length} εβδομάδες · ενημερώθηκε ${fmtDate(new Date())} · <a href="glossary.html">📖 Λεξικό όρων</a> · <a href="review/index.html" data-review-link>🔁 Επανάληψη λαθών <span data-review-count></span></a></p>
</header>
${hero}
<section class="search" role="search">
  <input id="site-search" type="search" placeholder="🔎 Αναζήτηση σε όλα τα μαθήματα… (π.χ. match, readonly, enum, SOLID, Symfony)" autocomplete="off" aria-label="Αναζήτηση σε όλα τα μαθήματα">
  <p id="search-status" class="muted" aria-live="polite"></p>
  <ol id="search-results"></ol>
</section>
${stats}
${timeline}
${weeksHtml}
<footer class="dash-foot muted">© 2026 - 2027 Webtechsolutions.gr</footer>
</body>
</html>
`;
await writeHtml(path.join(root, "index.html"), dashboard);

// ───────────── course.json (μόνο με PLATFORM=1) ─────────────
if (PLATFORM) {
  const course = {
    schema: 1,
    slug: project,
    title: "Σύγχρονη PHP · Η πορεία μου",
    icon: "tools/icons/icon.svg",
    lessons: total,
    lessonsPerWeek: 6,
    phases,
    weeks: weeks.map((w) => {
      const wk = `week${String(w.n).padStart(2, "0")}`;
      return {
        n: w.n,
        title: inline(w.title),
        part: null,
        items: w.items.map((i) => ({ path: i.md, label: inline(i.label), href: i.href, exists: i.exists, lesson: true })),
        quiz: w.quiz && existsSync(path.join(root, wk, "QUIZ.md")) ? { path: w.quiz.md, href: `${wk}/quiz/index.html`, lesson: false } : null,
      };
    }),
  };
  await writeFile(path.join(root, "course.json"), JSON.stringify(course, null, 2) + "\n");
  console.log(`🧩 course.json: ${total} μαθήματα, ${course.weeks.filter((w) => w.quiz).length} κουίζ`);
}

// ───────────── Λεξικό: glossary.html από το GLOSSARY.md, με αναζήτηση ─────────────
const glossaryMd = await readFile(path.join(root, "GLOSSARY.md"), "utf8");
const cats = [];
let term = null;
for (const line of glossaryMd.split(/\r?\n/)) {
  const c = line.match(/^## (.+)$/);
  const t = line.match(/^### (.+)$/);
  if (c) { cats.push({ name: c[1].trim(), terms: [] }); term = null; continue; }
  if (t && cats.length) { term = { name: t[1].trim(), body: [] }; cats.at(-1).terms.push(term); continue; }
  if (term) term.body.push(line);
}
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9\u0370-\u03ff]+/g, "-").replace(/^-|-$/g, "");
const termCount = cats.reduce((n, c) => n + c.terms.length, 0);

const catHtml = [];
for (const c of cats) {
  const cards = [];
  for (const t of c.terms) {
    const bodyMd = t.body.join("\n").trim();
    const body = fixLinks(await marked.parse(bodyMd));
    const search = norm(`${t.name} ${bodyMd}`).replace(/"/g, "");
    cards.push(`<article class="term" id="${slug(t.name)}" data-search="${search}"><h3>${inline(t.name)}</h3>${body}</article>`);
  }
  catHtml.push(`<section class="cat" id="${slug(c.name)}"><h2>${c.name}</h2>${cards.join("\n")}</section>`);
}

const glossary = `<!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Λεξικό όρων · Σύγχρονη PHP</title>
<link rel="stylesheet" href="tools/site.css">
${common("")}
<script src="tools/theme.js"></script>
<link rel="stylesheet" href="tools/glossary.css">
</head>
<body>
<header class="top"><a href="index.html">← Πρόγραμμα</a><span>📖 Λεξικό</span><span></span></header>
<main class="glossary">
  <h1>📖 Λεξικό όρων</h1>
  <input id="q" type="search" placeholder="Αναζήτηση… (π.χ. match, readonly, enum, SOLID)" aria-label="Αναζήτηση στο λεξικό" autofocus autocomplete="off">
  <nav class="chips">${cats.map((c) => `<a href="#${slug(c.name)}">${c.name}</a>`).join("")}</nav>
  <p id="count" class="muted">${termCount} όροι</p>
  ${catHtml.join("\n")}
  <p id="empty" class="muted" hidden>Δεν βρέθηκε τίποτα. Ρώτα με και το προσθέτουμε!</p>
</main>
<p class="copyright">© 2026 - 2027 Webtechsolutions.gr</p>
<script>
const norm = (s) => s.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
const q = document.getElementById("q");
const terms = [...document.querySelectorAll(".term")];
const filter = () => {
  const words = norm(q.value.trim()).split(/\\s+/).filter(Boolean);
  let shown = 0;
  for (const t of terms) {
    const ok = words.every((w) => t.dataset.search.includes(w));
    t.hidden = !ok;
    if (ok) shown++;
  }
  for (const s of document.querySelectorAll(".cat")) s.hidden = !s.querySelector(".term:not([hidden])");
  document.getElementById("count").textContent = words.length ? shown + " από ${termCount} όρους" : "${termCount} όροι";
  document.getElementById("empty").hidden = shown > 0;
  history.replaceState(null, "", q.value ? "#q=" + encodeURIComponent(q.value) : location.pathname);
};
q.addEventListener("input", filter);
if (location.hash.startsWith("#q=")) { q.value = decodeURIComponent(location.hash.slice(3)); filter(); }
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  if (e.key === "Escape") { q.value = ""; filter(); }
});
</script>
</body>
</html>
`;
await writeHtml(path.join(root, "glossary.html"), glossary);

console.log(`📖 Λεξικό: ${termCount} όροι`);
console.log(`📝 Κουίζ: ${quizCount}`);
console.log(`✅ ${count} μαθήματα + dashboard (πρόοδος ${done}/${total}, επόμενο: ${next?.label ?? "—"})`);
