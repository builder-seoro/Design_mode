// Runs the whole check suite on a set of pages in one go and prints only what fails.
//   node check-all.js [--quick [--motion]] [--production] [--out DIR] [--map content-map.md] [--homes a.html,b.html]
//                     [--not-site a.html,b.html] [--no-rerun] [--allow-unbuilt] [--jobs N] [--quiet] <pages…>
// --quiet        suppress per-run progress lines on stderr.
// Each completed run appends immediately to DIR/<script>.txt so a timeout or SIGINT/SIGTERM never loses finished checks.
// --allow-unbuilt passed to interactions.js: links marked data-unbuilt (routes a diverge variation leaves for converge)
//                print UNBUILT instead of BROKEN. Diverge only; refused with --production.
// Scripts: layout, stray-lines, interactions, contrast, content (when a content map is found: --map, else
//   .design/content-map.md above the pages or the working folder), assets (when .design/assets.md is found beside that map or the same way; its
//   MISSING-ASSET lines fail only with --production, for assets marked required for launch, as do UNMAPPED and LABEL), ../../scrolling/scripts/scrollers.js,
//   ../../component-sources/scripts/environments.js, and on home and landing pages only sections and
//   ../../motion/scripts/flick.js.
// --homes LIST   the home and landing pages, comma-separated (pages not in the set are added for those two scripts).
//                Default: the index.html files in the shallowest folder of the set (the other files there when it
//                has no index.html). Name them whenever the set is not a whole site: checking only inner pages would
//                otherwise take them for homes.
// --not-site LIST pages that are not pages of the site (a component board, a gallery, a moodboard), comma-separated.
//                A local page whose HTML has <meta name="dm-page" content="board"> (any content but "site") counts too.
//                They get every general check, but never the home checks (sections, flick), never content (the map's
//                strings are for site pages) and no section-pager expectation, and they are never taken for a home.
// Section pager: when the content map's Presets table has SectionPager on, environments.js gets --pager for site
//                pages (a page with sections and no pager fails); otherwise it checks the pager only where it finds one.
// Re-run: a run that errored, or printed a failing line that timing can cause (environments, interactions, scrollers,
//                flick, COVERED in layout), is run once more, for that page at that width, at the
//                back of the queue. When both runs
//                exit non-zero, every failing line of either run is a failure: lines are matched across the runs by a
//                key (script, width, the line with its numbers taken out), so a measurement that moved by a pixel is
//                still the same failure. A crash or kill on either run is always a failure. Only when the second run
//                passes cleanly (exit 0, no failing line) are the first run's lines printed as FLAKY, not counted
//                (a click undone by a section glide). --no-rerun turns this off.
// HOVER=<item selector> HL=<highlight selector> are passed to interactions.js (hover highlight check) when set.
// --quick        720 and 390 wide only, and no environments.js or flick.js: the per-round check while converging.
// --motion       with --quick, runs flick.js too: for a round that changed motion, the pager or scrolling.
// --production   passes --production to environments.js (the built site follows reduce motion on purpose).
// --out DIR      where the raw output goes: DIR/<script>.txt, all pages in order. Default: a new temp folder.
//                Give each stage its own (.design/variations/_checks, .design/converged/checks, .design/build-checks, .design/verify) so one never overwrites another.
// --jobs N       how many script runs at once (default: twice the number of CPUs, 4 to 12: they mostly wait).
// One browser serves every script (PW_ENDPOINT); each script × page × width runs as its own process, N at a time, longest first.
// Prints per page the failing lines only (with the width), then one count line per script. Exit code 1 when any
// script found something, exited with any code but 0, crashed or was killed: a run that did not finish is a failure,
// never a pass. Raw output keeps everything, the passing lines and notes (UNSURE, HIDDEN, LEAVES).
const { spawn } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");
const { chromium, OPTIONS } = require("./_browser");

const HERE = __dirname;
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined };
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? (args.splice(i, 1), true) : false };
const quick = flag("--quick"), production = flag("--production"), noRerun = flag("--no-rerun"), motion = flag("--motion"), allowUnbuilt = flag("--allow-unbuilt"), quiet = flag("--quiet");
if (allowUnbuilt && production) { console.error("--allow-unbuilt is for diverge variations, not a --production build"); process.exit(2) }
const outDir = path.resolve(opt("--out") || fs.mkdtempSync(path.join(os.tmpdir(), "check-all-")));
const jobsN = Number(opt("--jobs")) || Math.max(4, Math.min(12, os.cpus().length * 2)); // most of a run is waiting for the page, not computing;
let mapFile = opt("--map");
const homesArg = opt("--homes"), notSiteArg = opt("--not-site");
const pages = args;
if (!pages.length) { console.error("usage: node check-all.js [--quick [--motion]] [--production] [--out DIR] [--map content-map.md] [--homes a.html,b.html] [--not-site a.html,b.html] [--no-rerun] [--allow-unbuilt] [--jobs N] [--quiet] <pages…>"); process.exit(2) }
const WIDTHS = quick ? [720, 390] : null;

if (!mapFile) {
  const starts = [process.cwd(), ...pages.filter((p) => !/^https?:/.test(p)).map((p) => path.dirname(path.resolve(p)))];
  for (const s of starts) for (let d = s; ; d = path.dirname(d)) {
    const f = path.join(d, ".design", "content-map.md");
    if (fs.existsSync(f)) { mapFile = f; break }
    if (d === path.dirname(d)) break;
  }
}
// the asset list (.design/assets.md beside the content map, else found as the map is): assets.js lists missing client files, failing only with
// --production for an asset the list marks required for launch
const assetsFile = (() => {
  if (mapFile) { const f = path.join(path.dirname(mapFile), "assets.md"); return fs.existsSync(f) ? f : null }
  const starts = [process.cwd(), ...pages.filter((p) => !/^https?:/.test(p)).map((p) => path.dirname(path.resolve(p)))];
  for (const s of starts) for (let d = s; ; d = path.dirname(d)) {
    const f = path.join(d, ".design", "assets.md");
    if (fs.existsSync(f)) return f;
    if (d === path.dirname(d)) break;
  }
  return null;
})();
// pages that are not site pages: --not-site, or <meta name="dm-page" content="…"> (anything but "site") in a local file
const same = (a, b) => (/^https?:/.test(a) ? a === b : path.resolve(a) === path.resolve(b));
const notSiteList = (notSiteArg || "").split(",").map((s) => s.trim()).filter(Boolean);
const metaKind = (p) => {
  if (/^https?:/.test(p)) return "";
  try {
    const html = fs.readFileSync(path.resolve(p.split("?")[0]), "utf8").slice(0, 200000);
    const tag = (html.match(/<meta\b[^>]*\bname\s*=\s*["']dm-page["'][^>]*>/i) || [])[0];
    const kind = tag && ((tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i) || [])[1] || "").trim().toLowerCase();
    return kind && kind !== "site" ? kind : "";
  } catch { return "" }
};
const notSite = new Set(pages.filter((p) => notSiteList.some((n) => same(n, p)) || metaKind(p)));
const sitePages = pages.filter((p) => !notSite.has(p));
// section-pager preset from the content map's Presets table (`| SectionPager | on |`)
const pagerPreset = (() => {
  if (!mapFile) return false;
  try { const m = fs.readFileSync(mapFile, "utf8").match(/^\|\s*`?(?:section[- ]?pager|섹션 ?이동)`?\s*\|\s*(on|off|켬|끔)(?![\p{L}\p{N}_])/imu); return !!m && /^(on|켬)$/i.test(m[1]) } catch { return false }
})();
// home pages: --homes, else the index.html files in the topmost folder of the site pages
const dirs = sitePages.map((p) => (/^https?:/.test(p) ? new URL(p).pathname.replace(/[^/]*$/, "") : path.dirname(path.resolve(p))));
const top = Math.min(...dirs.map((d) => d.split(/[\\/]/).length));
const shallow = sitePages.filter((p, i) => dirs[i].split(/[\\/]/).length === top);
const isIndex = (p) => /(^|[\\/])(index\.html?)?$/.test(/^https?:/.test(p) ? new URL(p).pathname : p);
const homes = (homesArg ? homesArg.split(",").map((s) => s.trim()).filter(Boolean)
  : shallow.some(isIndex) ? shallow.filter(isIndex) : shallow).filter((h) => !notSite.has(h) && !notSiteList.some((n) => same(n, h)) && !metaKind(h));

// script, extra arguments, which pages, lines that count as failing, relative cost (longest first)
const SCRIPTS = [
  { name: "environments", file: path.join(HERE, "../../component-sources/scripts/environments.js"), pre: (p) => [...(production ? ["--production"] : []), ...(pagerPreset && !notSite.has(p) ? ["--pager"] : [])], fail: /^(DIFFERS|INCOMPLETE|FAILS)|: FAILED/, cost: 9, skip: quick },
  { name: "layout", file: path.join(HERE, "layout.js"), fail: /^(OUT|CUT|OVERLAP|TIGHT|COVERED) /, cost: 6, widths: [1440, 1024, 720, 390, 360] },
  { name: "interactions", file: path.join(HERE, "interactions.js"), pre: allowUnbuilt ? ["--allow-unbuilt"] : [], fail: /^(DEAD|NO-TARGET|BROKEN|OFF) /, cost: 7, widths: [1440, 720, 390] },
  { name: "scrollers", file: path.join(HERE, "../../scrolling/scripts/scrollers.js"), fail: /(NESTED|NOT-SCROLL|LEAKS|PAGE-X|TWO-BARS|could not be opened)/, cost: 4, widths: [1440, 720, 390] },
  { name: "contrast", file: path.join(HERE, "contrast.js"), fail: /^LOW /, cost: 3, widths: [1440, 720, 390] },
  { name: "stray-lines", file: path.join(HERE, "stray-lines.js"), fail: /^\d+\/\d+ /, cost: 3, widths: [1440, 720, 390] },
  { name: "sections", file: path.join(HERE, "sections.js"), fail: /^SHORT /, cost: 3, only: homes, widths: [1440, 1024, 720, 390] },
  { name: "flick", file: path.join(HERE, "../../motion/scripts/flick.js"), pre: () => (pagerPreset ? ["--pager"] : []), fail: /^(MOVES|STUCK|SLOW|COUNT) /, cost: 10, only: homes, widths: [1440, 720], skip: quick && !motion },
  // one run over every site page (a row no page renders is missing), reported under the first
  { name: "assets", file: path.join(HERE, "assets.js"), pre: [...(production ? ["--production"] : []), "--map", assetsFile], post: sitePages.slice(1), fail: production ? /^(UNMAPPED |LABEL |MISSING-ASSET .*required for launch$)/ : /(?!)/, cost: 1, skip: !assetsFile || !sitePages.length, only: sitePages.slice(0, 1) },
  { name: "content", file: path.join(HERE, "content.js"), post: mapFile ? ["--map", mapFile] : null, fail: /^(MISSING|NEVER|UNINDEXED|BROKEN) /, cost: 2, skip: !mapFile, only: sitePages },
].filter((s) => !s.skip);

const jobs = [];
// one job per page and window width, so the widths run side by side instead of one after another
for (const s of SCRIPTS) for (const p of s.only || pages) {
  const ws = s.widths && !process.env.WIDTHS ? s.widths.filter((w) => !WIDTHS || WIDTHS.includes(w)) : [null];
  ws.forEach((w, i) => jobs.push({ s, p, w, first: i === 0 }));
}
const order = [...jobs]; // as listed: pages in the order given, widths wide to narrow
jobs.sort((a, b) => b.s.cost - a.s.cost);

(async () => {
  const t0 = Date.now();
  fs.mkdirSync(outDir, { recursive: true });
  for (const s of SCRIPTS) fs.writeFileSync(path.join(outDir, `${s.name}.txt`), "");
  const server = await chromium.launchServer(OPTIONS());
  const env = { ...process.env, PW_ENDPOINT: server.wsEndpoint(), ...(WIDTHS ? { WIDTHS: WIDTHS.join(",") } : {}) };
  const active = new Set();
  const formatRaw = (s, p, r, second) =>
    `\n# ${s.name} ${p}${second ? " second run" : ""} (exit ${r.signal || r.code})\n${r.out}${r.err ? "\n[stderr]\n" + r.err : ""}`;
  const run = ({ s, p, w, first }) => new Promise((resolve) => {
    const pre = typeof s.pre === "function" ? s.pre(p) : s.pre || [];
    const child = spawn(process.execPath, [s.file, ...pre, p, ...(s.post || [])], { env: { ...env, ...(w ? { WIDTHS: String(w) } : {}), ...(first === false ? { LINKS_ELSEWHERE: "1" } : {}) }, stdio: ["ignore", "pipe", "pipe"] });
    active.add(child);
    const t1 = Date.now(); let out = "", err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), 10 * 60 * 1000);
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      active.delete(child);
      const ms = Date.now() - t1;
      times.push([ms, `${s.name}${w ? " @" + w : ""}`]);
      resolve({ out, err, code, signal, ms });
    });
  });
  const times = [], results = new Map();
  // failing lines of one run (width-tagged), and whether the run itself failed (crash, kill, odd exit)
  const read = (s, r) => {
    const lines = []; let width = "";
    for (const line of r.out.split("\n")) {
      const head = line.match(/^## .* @(\d+)/);
      if (head) { width = head[1]; continue }
      if (WIDTHS && width && !WIDTHS.includes(+width)) continue; // a width this run skips (about:blank)
      if (s.fail.test(line.trim())) lines.push(`${s.name}${width ? " @" + width : ""}: ${line.trim()}`);
    }
    // Any exit but 0 with nothing to show for it, any exit but 0 or 1 (2: could not run), a kill, or an uncaught
    // error is a failure of its own, whatever lines were printed before it.
    const crashed = !!(r.signal || (r.code !== 0 && (r.code !== 1 || !lines.length)) || /^\s*(\w*Error|Uncaught|node:internal)/m.test(r.err));
    const why = r.err.split("\n").find((l) => /Error|content\.js:/.test(l)) || r.err.split("\n").find((l) => l.trim()) || "";
    return { lines, crashed, error: `${s.name}: ERROR ${r.signal ? "killed " + r.signal : `exit ${r.code}${why ? ": " + why.trim().slice(0, 160) : ""}`}` };
  };
  // the same failure in two runs: its script and width, and the line with its numbers taken out (a measurement that
  // moved by a pixel between runs, "0 → 853" against "0 → 852", is still the same failure)
  const key = (l) => { const i = l.indexOf(": "); return l.slice(0, i + 2) + l.slice(i + 2).replace(/-?\d+(?:\.\d+)?/g, "#").replace(/\s+/g, " ") };
  // Second runs only where timing can decide the result: a click, a glide, a jump to a link (COVERED), an animation. Sizes,
  // overlaps, contrast and line breaks are measured on a page at rest and come out the same twice. That page at that width
  // goes to the back of the queue, where the load is falling: a failure caused by a busy machine does not come back.
  const TIMED = /^(environments|interactions|scrollers|flick)\b|: COVERED /;
  const reruns = new Map(), queue = jobs.map((j) => ({ j }));
  let busy = 0, done = 0, totalScheduled = jobs.length, stopping = false;
  const onStop = async (sig) => {
    if (stopping) return;
    stopping = true;
    for (const c of active) { try { c.kill("SIGTERM") } catch {} }
    if (!quiet) process.stderr.write(`\n[check-all] interrupted (${sig}) after ${done}/${totalScheduled} runs; completed raw outputs preserved in ${outDir}\n`);
    try { await server.close() } catch {}
    process.exit(130);
  };
  process.on("SIGINT", () => onStop("SIGINT"));
  process.on("SIGTERM", () => onStop("SIGTERM"));

  if (!quiet) process.stderr.write(`[check-all] starting ${jobs.length} runs (${pages.length} pages, ${jobsN} workers) → ${outDir}\n`);
  await Promise.all(Array.from({ length: Math.min(jobsN, jobs.length) }, async () => {
    while (!stopping && (queue.length || busy)) {
      const q = queue.shift();
      if (!q) { await new Promise((r) => setTimeout(r, 100)); continue } // a run still going may send one back
      busy++;
      const r = await run(q.j);
      // Append raw output immediately so a timeout or signal never loses finished checks.
      fs.appendFileSync(path.join(outDir, `${q.j.s.name}.txt`), formatRaw(q.j.s, q.j.p, r, !!q.again));
      const f = read(q.j.s, r);
      done++;
      if (q.again) reruns.set(q.j, r);
      else {
        results.set(q.j, r);
        if (!noRerun && (f.crashed || f.lines.some((l) => TIMED.test(l)))) {
          queue.push({ j: q.j, again: true });
          totalScheduled++;
        }
      }
      if (!quiet) {
        const label = `${q.j.s.name}${q.j.w ? " @" + q.j.w : ""}${q.again ? " (rerun)" : ""}`;
        const status = f.crashed ? "ERROR" : f.lines.length ? `${f.lines.length} fail` : "ok";
        process.stderr.write(`[${done}/${totalScheduled}] ${label} ${q.j.p} (${Math.round(r.ms / 1000)}s) ${status}\n`);
      }
      busy--;
    }
  }));
  await server.close();

  // rewrite raw output cleanly in deterministic page/width order now that all jobs completed
  const fails = new Map([...new Set([...pages, ...homes])].map((p) => [p, []])), counts = {};
  const flakes = new Map([...fails.keys()].map((p) => [p, []]));
  for (const s of SCRIPTS) {
    let raw = "";
    counts[s.name] = { lines: 0, pages: 0, errors: 0, flaky: 0 };
    const pagesHit = new Set();
    for (const job of jobs.filter((j) => j.s === s).sort((a, b) => order.indexOf(a) - order.indexOf(b))) {
      const p = job.p, r = results.get(job), r2 = reruns.get(job);
      raw += formatRaw(s, p, r, false);
      if (r2) raw += formatRaw(s, p, r2, true);
      const a = read(s, r), b = r2 ? read(s, r2) : null;
      // FLAKY only when the second run passed cleanly; otherwise both runs' failing lines count, one per key
      const clean = (x, rr) => !x.crashed && !x.lines.length && rr.code === 0 && !rr.signal;
      const flakyRun = !!b && !a.crashed && clean(b, r2);
      const failing = [], flaky = [];
      if (flakyRun) flaky.push(...a.lines);
      else {
        const keys = new Set();
        for (const l of [...a.lines, ...(b ? b.lines : [])]) { const k = key(l); if (!keys.has(k)) { keys.add(k); failing.push(l) } }
      }
      fails.get(p).push(...failing);
      flakes.get(p).push(...flaky.map((l) => `FLAKY ${l}`));
      if (a.crashed || (b && b.crashed)) { fails.get(p).push(...new Set([a.crashed && a.error, b && b.crashed && b.error].filter(Boolean))); counts[s.name].errors++ }
      const hits = failing.length;
      counts[s.name].lines += hits; if (hits) pagesHit.add(p);
      counts[s.name].flaky += new Set(flaky).size;
    }
    counts[s.name].pages = pagesHit.size;
    fs.writeFileSync(path.join(outDir, `${s.name}.txt`), raw.trimStart());
  }
  for (const [p, lines] of fails) {
    const all = [...new Set(lines), ...new Set(flakes.get(p))];
    if (all.length) console.log(`\n## ${p}${notSite.has(p) ? " (not a site page)" : ""}\n${all.join("\n")}`);
  }
  console.log(`\n${pages.length} pages${quick ? ` (quick: 720 and 390, no environments${motion ? "" : " or flick; add --motion when motion or scrolling changed"})` : ""}, ${jobs.length} runs, ${jobsN} at a time, ${Math.round((Date.now() - t0) / 1000)}s`);
  for (const s of SCRIPTS) {
    const c = counts[s.name];
    console.log(`${s.name.padEnd(13)} ${c.lines ? `${c.lines} failing lines on ${c.pages} page${c.pages > 1 ? "s" : ""}` : "clean"}${c.errors ? `, ${c.errors} script error${c.errors > 1 ? "s" : ""}` : ""}${c.flaky ? `, ${c.flaky} flaky (not counted)` : ""}`);
  }
  if (notSite.size) console.log(`not site pages (no home checks, no content, no pager expected): ${[...notSite].join(", ")}`);
  console.log(`homes: ${homes.length ? homes.join(", ") : "none"}${pagerPreset ? "; section-pager preset on (environments --pager on site pages)" : ""}${noRerun ? "; no re-run" : `; ${reruns.size} failing run${reruns.size === 1 ? "" : "s"} re-run`}`);
  if (!mapFile) console.log("content       not run: no content map found (--map)");
  if (!assetsFile) console.log("assets        not run: no .design/assets.md found");
  console.log(`slowest: ${times.sort((a, b) => b[0] - a[0]).slice(0, 5).map(([t, n]) => `${n} ${Math.round(t / 1000)}s`).join(", ")}`);
  console.log(`raw output: ${outDir}`);
  if ([...fails.values()].some((l) => l.length)) process.exitCode = 1;
})();
