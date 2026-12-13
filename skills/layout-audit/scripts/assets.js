// Lists the client files still missing from built pages: every AssetSlot (kit/assets.tsx, data-asset-slot) with no file,
// and every row of .design/assets.md (content-map/references/assets-template.md) that no page renders.
//   node assets.js [--production] [--map .design/assets.md] <pages…>
// Give it every page of the site: a row no page renders counts as missing (a section that hides itself is still listed).
// The map is --map, else .design/assets.md above the pages or the working folder; without one it stops with exit 2.
// MISSING-ASSET <id> <page>: <kind> <ratio · size> → <goes to> (<status>, <launch>)   one per missing id, its worst
//                state across slots and pages; together they are the swap list (which file goes where). "<page>" is
//                "(no page)" for a row no page renders.
// UNMAPPED <id> <page>     a slot whose id has no row in the map (add the row)
// LABEL <id> <page>        a missing slot shows visible text (the debug label) in a --production build
// NOTE                     the count. Without --production the script always exits 0: missing files are expected
//                          until the owner sends them. With --production it exits 1 on a MISSING-ASSET marked
//                          `required` in the Launch column (the line ends "required for launch"), and on any UNMAPPED or
//                          LABEL line.
// The page is rendered (a built page holds its markup in its script), at 1440 wide (the first of WIDTHS when set).
const fs = require("fs"), path = require("path");
const { launch, open, url, widths } = require("./_browser");

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined };
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? (args.splice(i, 1), true) : false };
const production = flag("--production");
let mapFile = opt("--map");
const pages = args;
if (!pages.length) { console.error("usage: node assets.js [--production] [--map .design/assets.md] <pages…>"); process.exit(2) }
if (!mapFile) {
  const starts = [process.cwd(), ...pages.filter((p) => !/^https?:/.test(p)).map((p) => path.dirname(path.resolve(p)))];
  outer: for (const s of starts) for (let d = s; ; d = path.dirname(d)) {
    const f = path.join(d, ".design", "assets.md");
    if (fs.existsSync(f)) { mapFile = f; break outer }
    if (d === path.dirname(d)) break;
  }
}
if (!mapFile || !fs.existsSync(mapFile)) { console.error("assets.js: no .design/assets.md (--map); the content-map stage writes it"); process.exit(2) }

// the table whose header starts | Id |
const rows = new Map();
{
  const lines = fs.readFileSync(mapFile, "utf8").split("\n");
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.replace(/`/g, "").trim());
  const start = lines.findIndex((l) => /^\|\s*(id|아이디)\s*\|/i.test(l.trim()));
  if (start < 0) { console.error(`assets.js: ${mapFile} has no table whose header starts "| Id |"`); process.exit(2) }
  const head = cells(lines[start]).map((h) => h.toLowerCase());
  const col = (re) => head.findIndex((h) => re.test(h));
  const C = { kind: col(/kind|종류/), ratio: col(/ratio|비율/), status: col(/status|상태/), launch: col(/launch|출시/), to: col(/goes to|swap|위치/) };
  for (const l of lines.slice(start + 2)) {
    if (!l.trim().startsWith("|")) break;
    const c = cells(l), get = (k) => (C[k] >= 0 ? c[C[k]] || "" : "");
    if (c[0]) rows.set(c[0], { kind: get("kind"), ratio: get("ratio"), status: get("status"), launch: get("launch"), to: get("to") });
  }
}

const RANK = { filled: 0, hidden: 1, missing: 2 };
(async () => {
  const browser = await launch();
  const found = new Map(); // id -> { state, page, label }
  for (const target of pages) {
    const [w, h] = widths([[1440, 900]])[0];
    const page = await open(browser, w, h);
    await page.goto(url(target));
    await page.waitForTimeout(800);
    const slots = await page.evaluate(() => [...document.querySelectorAll("[data-asset-slot]")].map((e) => {
      const r = e.getBoundingClientRect();
      const text = r.width && r.height && getComputedStyle(e).visibility !== "hidden" ? (e.innerText || "").trim() : "";
      return { id: e.getAttribute("data-asset-slot"), state: e.getAttribute("data-asset-state") || "missing", text };
    }));
    await page.close();
    for (const s of slots) {
      const was = found.get(s.id);
      const label = s.state === "missing" && s.text ? s.text : "";
      if (!was || (RANK[s.state] ?? 2) > (RANK[was.state] ?? 2)) found.set(s.id, { state: s.state, page: target, label: label || was?.label || "", labelPage: label ? target : was?.labelPage });
      else if (label && !was.label) Object.assign(was, { label, labelPage: target });
    }
  }
  await browser.close();
  let missing = 0, failing = 0, filled = 0;
  const line = (id, where, r, extra) => {
    const required = /^(required|필수)/i.test(r.launch);
    if (production && required) failing++;
    console.log(`MISSING-ASSET ${id} ${where}: ${r.kind} ${r.ratio} → ${r.to || "?"} (${r.status || "?"}, ${r.launch || "?"}${extra})${production && required ? " required for launch" : ""}`);
  };
  for (const [id, f] of found) {
    if (f.label && production) { failing++; console.log(`LABEL ${id} ${f.labelPage}: a missing slot shows "${f.label.slice(0, 60)}" in a production build`) }
    if (f.state === "filled") { filled++; continue }
    missing++;
    const r = rows.get(id);
    if (!r) { if (production) failing++; console.log(`UNMAPPED ${id} ${f.page}: no row in ${path.basename(mapFile)}`); continue }
    line(id, f.page, r, `${f.state === "hidden" ? ", hidden" : ""}${/^(have|있음)\b/i.test(r.status) ? "; the file is supplied: pass it as src" : ""}`);
  }
  for (const [id, r] of rows) if (!found.has(id)) { missing++; line(id, "(no page)", r, ", not rendered on the pages checked") }
  console.log(`NOTE ${missing} missing, ${filled} filled, map ${mapFile}${production ? `; ${failing} failing` : "; staging: missing files are expected, not a failure"}`);
  if (production && failing) process.exitCode = 1;
})();
