// Runs the whole check suite on a set of pages in one go and prints only what fails.
//   node check-all.js [--quick] [--production] [--out DIR] [--map content-map.md] [--homes a.html,b.html] [--jobs N] <pages…>
// Scripts: layout, stray-lines, interactions, contrast, content (when a content map is found: --map, else
//   .design/content-map.md above the pages or the working folder), ../../scrolling/scripts/scrollers.js,
//   ../../component-sources/scripts/environments.js, and on home and landing pages only sections and
//   ../../motion/scripts/flick.js.
// --homes LIST   the home and landing pages, comma-separated (pages not in the set are added for those two scripts).
//                Default: the index.html files in the shallowest folder of the set (the other files there when it
//                has no index.html). Name them whenever the set is not a whole site: checking only inner pages would
//                otherwise take them for homes.
// HOVER=<item selector> HL=<highlight selector> are passed to interactions.js (hover highlight check) when set.
// --quick        720 and 390 wide only, and no environments.js: the per-round check while converging.
// --production   passes --production to environments.js (the built site follows reduce motion on purpose).
// --out DIR      where the raw output goes: DIR/<script>.txt, all pages in order. Default: a new temp folder.
//                Give each stage its own (.design/build-checks, .design/verify) so one never overwrites another.
// --jobs N       how many script runs at once (default: the number of CPUs, 2 to 6).
// One browser serves every script (PW_ENDPOINT); each script × page runs as its own process, N at a time, longest first.
// Prints per page the failing lines only (with the width), then one count line per script. Exit code 1 when any
// script found something, exited with any code but 0, crashed or was killed: a run that did not finish is a failure,
// never a pass. Raw output keeps everything, the passing lines and notes (UNSURE, HIDDEN, LEAVES).
const { spawn } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");
const { chromium } = require("playwright");
const { OPTIONS } = require("./_browser");

const HERE = __dirname;
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined };
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? (args.splice(i, 1), true) : false };
const quick = flag("--quick"), production = flag("--production");
const outDir = path.resolve(opt("--out") || fs.mkdtempSync(path.join(os.tmpdir(), "check-all-")));
const jobsN = Number(opt("--jobs")) || Math.max(2, Math.min(6, os.cpus().length));
let mapFile = opt("--map");
const homesArg = opt("--homes");
const pages = args;
if (!pages.length) { console.error("usage: node check-all.js [--quick] [--production] [--out DIR] [--map content-map.md] [--homes a.html,b.html] [--jobs N] <pages…>"); process.exit(2) }
const WIDTHS = quick ? [720, 390] : null;

if (!mapFile) {
  const starts = [process.cwd(), ...pages.filter((p) => !/^https?:/.test(p)).map((p) => path.dirname(path.resolve(p)))];
  for (const s of starts) for (let d = s; ; d = path.dirname(d)) {
    const f = path.join(d, ".design", "content-map.md");
    if (fs.existsSync(f)) { mapFile = f; break }
    if (d === path.dirname(d)) break;
  }
}
// home pages: --homes, else the index.html files in the topmost folder of the set
const dirs = pages.map((p) => (/^https?:/.test(p) ? new URL(p).pathname.replace(/[^/]*$/, "") : path.dirname(path.resolve(p))));
const top = Math.min(...dirs.map((d) => d.split(/[\\/]/).length));
const shallow = pages.filter((p, i) => dirs[i].split(/[\\/]/).length === top);
const isIndex = (p) => /(^|[\\/])(index\.html?)?$/.test(/^https?:/.test(p) ? new URL(p).pathname : p);
const homes = homesArg ? homesArg.split(",").map((s) => s.trim()).filter(Boolean)
  : shallow.some(isIndex) ? shallow.filter(isIndex) : shallow;

// script, extra arguments, which pages, lines that count as failing, relative cost (longest first)
const SCRIPTS = [
  { name: "environments", file: path.join(HERE, "../../component-sources/scripts/environments.js"), pre: production ? ["--production"] : [], fail: /^(DIFFERS|INCOMPLETE|FAILS)|: FAILED/, cost: 9, skip: quick },
  { name: "layout", file: path.join(HERE, "layout.js"), fail: /^(OUT|CUT|OVERLAP|TIGHT|COVERED) /, cost: 6 },
  { name: "interactions", file: path.join(HERE, "interactions.js"), fail: /^(DEAD|NO-TARGET|BROKEN|OFF) /, cost: 5 },
  { name: "scrollers", file: path.join(HERE, "../../scrolling/scripts/scrollers.js"), fail: /(NESTED|NOT-SCROLL|LEAKS|PAGE-X|TWO-BARS|could not be opened)/, cost: 4 },
  { name: "contrast", file: path.join(HERE, "contrast.js"), fail: /^LOW /, cost: 3 },
  { name: "stray-lines", file: path.join(HERE, "stray-lines.js"), fail: /^\d+\/\d+ /, cost: 3 },
  { name: "sections", file: path.join(HERE, "sections.js"), fail: /^SHORT /, cost: 3, only: homes },
  { name: "flick", file: path.join(HERE, "../../motion/scripts/flick.js"), fail: /^MOVES /, cost: 4, only: homes },
  { name: "content", file: path.join(HERE, "content.js"), post: mapFile ? [mapFile] : null, fail: /^(MISSING|NEVER) /, cost: 2, skip: !mapFile },
].filter((s) => !s.skip);

const jobs = [];
for (const s of SCRIPTS) for (const p of s.only || pages) jobs.push({ s, p });
jobs.sort((a, b) => b.s.cost - a.s.cost);

(async () => {
  const t0 = Date.now();
  fs.mkdirSync(outDir, { recursive: true });
  const server = await chromium.launchServer(OPTIONS());
  const env = { ...process.env, PW_ENDPOINT: server.wsEndpoint(), ...(WIDTHS ? { WIDTHS: WIDTHS.join(",") } : {}) };
  const run = ({ s, p }) => new Promise((resolve) => {
    const child = spawn(process.execPath, [s.file, ...(s.pre || []), p, ...(s.post || [])], { env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), 10 * 60 * 1000);
    child.on("close", (code, signal) => { clearTimeout(timer); resolve({ out, err, code, signal }) });
  });
  const results = new Map();
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobsN, jobs.length) }, async () => {
    while (next < jobs.length) { const j = jobs[next++]; results.set(j, await run(j)) }
  }));
  await server.close();

  // raw output, one file per script, pages in the order given
  const fails = new Map([...new Set([...pages, ...homes])].map((p) => [p, []])), counts = {};
  for (const s of SCRIPTS) {
    let raw = "";
    counts[s.name] = { lines: 0, pages: 0, errors: 0 };
    for (const p of s.only || pages) {
      const job = jobs.find((j) => j.s === s && j.p === p), r = results.get(job);
      raw += `\n# ${s.name} ${p} (exit ${r.signal || r.code})\n${r.out}${r.err ? "\n[stderr]\n" + r.err : ""}`;
      let width = "", hits = 0;
      for (const line of r.out.split("\n")) {
        const head = line.match(/^## .* @(\d+)/);
        if (head) { width = head[1]; continue }
        if (WIDTHS && width && !WIDTHS.includes(+width)) continue; // a width this run skips (about:blank)
        if (s.fail.test(line.trim())) { fails.get(p).push(`${s.name}${width ? " @" + width : ""}: ${line.trim()}`); hits++ }
      }
      // Any exit but 0 with nothing to show for it, any exit but 0 or 1 (2: could not run), a kill, or an uncaught
      // error is a failure of its own, whatever lines were printed before it.
      const crashed = r.signal || (r.code !== 0 && (r.code !== 1 || !hits)) || /^\s*(\w*Error|Uncaught|node:internal)/m.test(r.err);
      if (crashed) {
        const why = r.err.split("\n").find((l) => /Error|content\.js:/.test(l)) || r.err.split("\n").find((l) => l.trim()) || "";
        fails.get(p).push(`${s.name}: ERROR ${r.signal ? "killed " + r.signal : `exit ${r.code}${why ? ": " + why.trim().slice(0, 160) : ""}`}`);
        counts[s.name].errors++;
      }
      counts[s.name].lines += hits; if (hits) counts[s.name].pages++;
    }
    fs.writeFileSync(path.join(outDir, `${s.name}.txt`), raw.trimStart());
  }
  for (const [p, lines] of fails) if (lines.length) console.log(`\n## ${p}\n${[...new Set(lines)].join("\n")}`);
  console.log(`\n${pages.length} pages${quick ? " (quick: 720 and 390, no environments)" : ""}, ${jobs.length} runs, ${jobsN} at a time, ${Math.round((Date.now() - t0) / 1000)}s`);
  for (const s of SCRIPTS) {
    const c = counts[s.name];
    console.log(`${s.name.padEnd(13)} ${c.lines ? `${c.lines} failing lines on ${c.pages} page${c.pages > 1 ? "s" : ""}` : "clean"}${c.errors ? `, ${c.errors} script error${c.errors > 1 ? "s" : ""}` : ""}`);
  }
  if (!mapFile) console.log("content       not run: no content map found (--map)");
  console.log(`raw output: ${outDir}`);
  if ([...fails.values()].some((l) => l.length)) process.exitCode = 1;
})();
