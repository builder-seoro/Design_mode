// Finds tuned values written into the source as literals instead of read from .design/params.json (build skill,
// Production step 2; principle-one-source-of-parameters). No browser.
//   node params-literals.js <params.json> <source dirs or files…> [--ignore a,b] [--all-colors]
// For every value in params.json (keys starting with "_" and the "presets" group left out):
//   a colour "#2f5bff"   the hex in any case, with or without an alpha pair (#2f5bff20), its #rgb short form, and the same colour written as rgb()/rgba()
//                        with commas or spaces: rgba(47,91,255,.12), rgb(47 91 255 / 20%). Tints derived from a tuned
//                        colour by hand are the case a search for the hex misses (run-seoro-3: the blue's tints).
//                        Pure white and black are left out unless --all-colors: every page has them.
//   a number list        [34, 8.6, 112] as that sequence with any units (clamp(34px, 8.6vw, 112px), moments lists)
//   a string ≥ 4 chars   "expo.out", "cubic-bezier(.2,.9,.2,1)": the string itself, spaces ignored; a plain word
//                        ("none", "sphere") only quoted beside its own key name, as a number below
//   a number             only beside its own key name (camelCase or kebab-case): duration: 0.85, duration={0.85},
//                        --pill-height: 60px, --pager-duration: .85s (a group prefix is allowed). A bare 0.85 elsewhere
//                        is too common to mean anything.
// Each find prints  LITERAL <file>:<line> <key> = <value> as "<text>". Derive tints from the token instead
// (color-mix(in srgb, var(--blue) 12%, transparent)) and read the rest from params.json or the token file generated
// from it. A line that must keep a literal (a generated token file, a test fixture) carries the comment params-ok, or
// its file is named in --ignore (paths or folder names). JSON files are searched only when named as a root. node_modules, .git, the params file itself and files other
// than source text are skipped. Exit 1 on any LITERAL line, 2 on bad arguments or an unreadable params file.
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const opts = { ignore: [], allColors: false }, pos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--ignore") opts.ignore.push(...(args[++i] || "").split(",").map((s) => s.trim()).filter(Boolean));
  else if (args[i] === "--all-colors") opts.allColors = true;
  else if (args[i].startsWith("--")) { console.error(`unknown option ${args[i]}`); process.exit(2) }
  else pos.push(args[i]);
}
const [paramsFile, ...roots] = pos;
if (!paramsFile || !roots.length) { console.error("usage: node params-literals.js <params.json> <source dirs or files…> [--ignore a,b] [--all-colors]"); process.exit(2) }
let params;
try { params = JSON.parse(fs.readFileSync(paramsFile, "utf8")) } catch (e) { console.error(`cannot read ${paramsFile}: ${e.message}`); process.exit(2) }

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const kebab = (k) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const NUM = (n) => `${String(n).startsWith("0.") ? `0?${esc(String(n).slice(1))}` : esc(String(n))}(?![\\d.])`;

// Flatten to [dotted key, leaf key, value].
const values = [];
const walk = (o, keys) => {
  for (const [k, v] of Object.entries(o)) {
    if (k.startsWith("_") || (!keys.length && k === "presets")) continue;
    const p = [...keys, k];
    if (v && typeof v === "object" && !Array.isArray(v)) walk(v, p);
    else values.push([p.join("."), k, v]);
  }
};
walk(params, []);

// One pattern per value.
const patterns = [];
for (const [key, leaf, v] of values) {
  if (typeof v === "string") {
    const hex = v.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})([0-9a-f]{2})?$/i);
    if (hex) {
      let h = hex[1].toLowerCase();
      if (h.length === 3) h = h.split("").map((c) => c + c).join("");
      if (!opts.allColors && (h === "ffffff" || h === "000000")) continue;
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
      const short = h[0] === h[1] && h[2] === h[3] && h[4] === h[5] ? `|#${h[0]}${h[2]}${h[4]}(?![0-9a-f])` : "";
      patterns.push([key, v, new RegExp(`#${h}(?:[0-9a-f]{2})?(?![0-9a-f])${short}|rgba?\\(\\s*${r}\\s*[,\\s]\\s*${g}\\s*[,\\s]\\s*${b}(?![\\d.])`, "gi")]);
    } else if (/^[A-Za-z][A-Za-z-]*$/.test(v.trim())) {
      // a plain word ("none", "sphere", "joined") means something only beside its own key
      const names = [...new Set([leaf, kebab(leaf)])].map(esc).join("|");
      patterns.push([key, v, new RegExp(`(?<![\\w-])(?:${names})["']?\\s*[:=]\\s*\\{?\\s*["'\`]${esc(v.trim())}["'\`]`, "g")]);
    } else if (v.trim().length >= 4) {
      patterns.push([key, v, new RegExp(v.trim().split(/\s+/).join("").split("").map(esc).join("\\s*"), "g")]);
    }
  } else if (Array.isArray(v) && v.length >= 2 && v.every((n) => typeof n === "number")) {
    patterns.push([key, JSON.stringify(v), new RegExp(`(?<![\\d.])${v.map((n) => NUM(n) + "[a-z%]*").join("\\s*,\\s*")}`, "gi")]);
  } else if (typeof v === "number") {
    // opacity 0 and 1 are universal show/hide states in CSS and JS, like #fff/#000 above
    if (leaf === "opacity" && (v === 0 || v === 1)) continue;
    const names = [...new Set([leaf, kebab(leaf)])].map(esc).join("|");
    patterns.push([key, String(v), new RegExp(`(?<![\\w-])(?:--(?:[a-z0-9]+-)*)?(?:${names})["']?\\s*[:=]\\s*\\{?\\s*["']?(?<![\\d.])${NUM(v)}`, "g")]);
  }
}

// One search per distinct pattern: a value shared by several keys (the blue as colour and as highlight) prints once.
const merged = new Map();
for (const [key, v, re] of patterns) {
  const id = re.source + "/" + re.flags;
  if (merged.has(id)) merged.get(id)[0] += ", " + key; else merged.set(id, [key, v, re]);
}
patterns.splice(0, patterns.length, ...merged.values());

// JSON is not searched unless a JSON file is named as a root: config and site files (site.json, config.json) hold
// values a build writes from params.json, and a JSON line cannot carry params-ok.
const TEXT = /\.(m?[jt]sx?|cjs|css|scss|sass|less|html?|vue|svelte|astro)$/i;
const ignored = (f) => opts.ignore.some((g) => f === path.resolve(g) || f.startsWith(path.resolve(g) + path.sep) || f.split(path.sep).includes(g));
const self = path.resolve(paramsFile);
const files = [];
const collect = (p, named = false) => {
  const f = path.resolve(p);
  if (f === self || ignored(f) || !fs.existsSync(f)) return;
  const st = fs.statSync(f);
  if (st.isDirectory()) { for (const e of fs.readdirSync(f)) if (e !== "node_modules" && e !== ".git") collect(path.join(f, e)); }
  else if ((named || TEXT.test(f)) && st.size < 2e6) files.push(f);
};
for (const r of roots) { if (!fs.existsSync(r)) { console.error(`no ${r}`); process.exit(2) } collect(r, true) }

let found = 0;
for (const f of files) {
  const lines = fs.readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (/params-ok/.test(line)) return;
    for (const [key, v, re] of patterns) {
      re.lastIndex = 0;
      for (const m of line.matchAll(re)) {
        found++;
        console.log(`LITERAL ${path.relative(process.cwd(), f)}:${i + 1} ${key} = ${v} as "${m[0].slice(0, 60)}"`);
      }
    }
  });
}
console.log(`${values.length} values from ${paramsFile}, ${patterns.length} searched in ${files.length} files: ${found ? `${found} literal${found > 1 ? "s" : ""}` : "no literal"}`);
if (found) process.exitCode = 1;
