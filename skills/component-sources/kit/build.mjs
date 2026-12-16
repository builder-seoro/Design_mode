// Two modes.
// One page (variations, boards, previews): <dir>/src/main.tsx (+ every CSS it imports) -> <dir>/index.html, one file
// that opens from disk, images and JS inlined.
//   node build.mjs <variation-dir> [--title "..."] [--production] [--tune] [--kit <dir>] [--lang ko] [--board]
//   --board marks a page that is not a site page (the component board): <meta name="dm-page" content="board">.
// A site (the real, multi-page site): each page gets its own JS and CSS; the packages every page uses are one shared
// vendor file; each image is written once.
//   node build.mjs --site <dir> [--out <dir>/site] [--production] [--tune] [--logo <logo kit dir>] [--url https://…/]
//     [--machine <dir>]   (or site.json "machine": the agent version's markdown folder; see "The agent version" below)
//   Pages: <dir>/site.json if present, otherwise <dir>/pages/**/main.tsx (pages/main.tsx is the home page,
//   pages/crm/main.tsx becomes crm/index.html). See "Site mode" below for site.json and the per-page head.
//
// Packages: never installed here. They live in the project, <project>/.design/kit/ (package.json with exact versions,
// its lockfile, node_modules), created from kit/project/ on first build and installed with npm ci; --kit <dir> or
// DM_KIT points elsewhere (for a folder outside any project, such as kit/example). fetch.mjs adds parts' packages there.
// Per-project settings: <project>/.design/kit/config.json { "lang": "ko", "locale": "ko", "accent": "#…", "partNames": {},
// "reducedMotion": "follow" | "show" } (see --production below).
//
// Imports a page can use:
//   "@design-mode/scroll"  Scroll and PageScroll (skills/scrolling)    "@design-mode/motion"  motion parts + TunedSectionPager
//   "@design-mode/tune"    the tuning panel                            "@design-mode/site"    pageHref(route) between pages
//   "@design-mode/assets"  AssetSlot: a client's file, or its slot until it arrives (.design/assets.md)
//   "@assets/…"            the nearest assets/ folder above the page   "@vendor/<Name>/…"     <project>/.design/components/vendor
//   "@/…"                  the page's own src/ (shadcn's import style)
// CSS with @import "tailwindcss" is run through Tailwind (tailwindcss + @tailwindcss/postcss, added to the project's kit
// folder on first use), so shadcn/ui parts show as they do in a Tailwind project.
//
// --production: the real site. Previews (the default) show full motion even under reduce motion; production follows
//   the visitor's setting, unless config.json says "reducedMotion": "show" (a per-project choice on the owner's
//   recorded words, written in DESIGN.md; 서로AI chose it in run 3), and leaves the tuning panel and the back bar out
//   (useTune returns the values written in the code and never touches the visitor's storage). The page's <html> carries
//   data-dm-motion="follow" or "show", which environments.js --production reads.
// --tune: keep the tuning panel in a production build (a separate tuning copy, the staging build; never the shipped
//   site). The panel and its storage wake only when the address carries ?tune.
// Previews open with ?back=<url> show a "back to the list" bar linking there (the gallery uses it; nothing is patched).
import { createHash } from "node:crypto"
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, copyFileSync } from "node:fs"
import { join, resolve, dirname, relative, basename, extname, sep } from "node:path"
import { kitDirFor, ensureKit, kitRequire, addPackages, readConfig, findDesignDir } from "./deps.mjs"
import { PREVIEW_MOTION, TUNE_MOTION, PART_SCROLL } from "./preview-head.mjs"

const args = process.argv.slice(2)
const VALUED = ["--title", "--site", "--out", "--logo", "--url", "--kit", "--lang", "--machine"]
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const production = args.includes("--production")
const tune = !production || args.includes("--tune")
// --board: a page that is not a site page (the component board, a moodboard sheet). It carries
// <meta name="dm-page" content="board">, so the checks (layout-audit's check-all.js) can tell it from a site page and
// leave out what only a site page must pass (sections, the content map's strings) instead of reading it as home.
const board = args.includes("--board")
// The agent version is built per page of a site; a one-page real site is a --site build with one page.
if (opt("--machine") && !opt("--site")) { console.error("--machine is for --site builds (a one-page site: a site.json with one page)"); process.exit(1) }
if (board && opt("--site")) { console.error("--board is for one page (the component board), not --site"); process.exit(1) }
const kit = dirname(new URL(import.meta.url).pathname)
const scroll = resolve(kit, "../../scrolling/library/src/scroll.tsx")
const scrollCss = readFileSync(resolve(kit, "../../scrolling/library/src/scroll.css"), "utf8")
const siteDir = opt("--site")
const dir = resolve(siteDir ?? args.find((a, i) => !a.startsWith("--") && !(i > 0 && VALUED.includes(args[i - 1]))) ?? ".")

const kitDir = ensureKit(kitDirFor(dir, opt("--kit")))
const req = kitRequire(kitDir)
const { build } = req("esbuild")
const kitModules = join(kitDir, "node_modules")
const config = readConfig(kitDir)
const designDir = findDesignDir(dir) ?? dirname(kitDir)
const vendorDir = join(designDir, "components/vendor")

// "@assets/x.png" resolves to the nearest folder named assets above the variation, so imports survive a move
// between variations/, converged/ and the site (the AIMakingSpace test run broke its image paths that way).
let assetsDir = null
for (let d = dir; d !== dirname(d); d = dirname(d)) { if (existsSync(join(d, "assets")) && statSync(join(d, "assets")).isDirectory()) { assetsDir = join(d, "assets"); break } }

// A convenience only: GSAP keeps ScrollTrigger off window when it is imported as a module, so this build hands it to
// scroll.tsx (window.__dmScrollTrigger / __dmOnScrollTrigger) as soon as it loads. PageScroll does not need it: it
// takes ScrollTrigger from bindScrollTrigger() or its scrollTrigger prop, or finds it in GSAP's registry, which is how
// a real project (Vite, Next) wires it. See skills/scrolling/SKILL.md.
const scrollTriggerPlugin = {
  name: "dm-scrolltrigger",
  setup(b) {
    b.onLoad({ filter: /[\\/]gsap[\\/]ScrollTrigger\.js$/ }, (a) => ({
      contents: readFileSync(a.path, "utf8") + '\n;if (typeof window !== "undefined") { window.__dmScrollTrigger = ScrollTrigger; Promise.resolve().then(function () { window.__dmOnScrollTrigger && window.__dmOnScrollTrigger(ScrollTrigger) }) }\n', loader: "js" }))
  },
}

// shadcn/ui writes imports as "@/components/ui/button" (its new-york-v4 parts import cn from the npm package "cn"; older ones "@/lib/utils"): "@/" is the page's own src/ folder, then
// the project's shadcn snapshot (.design/components/vendor/shadcn, written by fetch.mjs).
const shadcnVendor = join(vendorDir, "shadcn")
const srcRootOf = (from) => { for (let d = from; d !== dirname(d); d = dirname(d)) if (basename(d) === "src") return d; return join(dir, "src") }
const shadcnAliasPlugin = {
  name: "dm-at-src",
  setup(b) {
    b.onResolve({ filter: /^@\// }, async (a) => {
      const from = a.importer ? dirname(a.importer) : dir
      const roots = (from + sep).startsWith(shadcnVendor + sep) ? [shadcnVendor] : [srcRootOf(from), shadcnVendor]
      let last
      for (const root of roots) {
        last = await b.resolve("./" + a.path.slice(2), { kind: a.kind, resolveDir: root })
        if (!last.errors.length) return last
      }
      return last
    })
  },
}

// Tailwind, for shadcn/ui parts: a stylesheet with @import "tailwindcss" goes through @tailwindcss/postcss, scanning
// the page's folder for classes. The packages are added to the project's kit folder the first time one is seen.
const TAILWIND = ["tailwindcss@4.3.5", "@tailwindcss/postcss@4.3.5", "postcss@8.5.34"]
let tw = null
const tailwindPlugin = {
  name: "dm-tailwind",
  setup(b) {
    b.onLoad({ filter: /\.css$/ }, async (a) => {
      const src = readFileSync(a.path, "utf8")
      if (!/@import\s+["']tailwindcss|@tailwind\s+(base|components|utilities)/.test(src)) return
      if (!tw) {
        addPackages(kitDir, TAILWIND)
        tw = { postcss: req("postcss"), plugin: req("@tailwindcss/postcss") }
      }
      // Tailwind resolves "tailwindcss" from the stylesheet's folder; the package lives in the kit folder.
      const css = src.replace(/@import\s+["']tailwindcss["']/g, `@import ${JSON.stringify(join(kitModules, "tailwindcss/index.css"))}`)
      const out = await tw.postcss([tw.plugin({ base: dir, optimize: false })]).process(css, { from: a.path })
      return { contents: out.css, loader: "css", resolveDir: dirname(a.path) }
    })
  },
}

const ALIASES = { "@design-mode/scroll": scroll, "@design-mode/tune": join(kit, "tune.tsx"), "@design-mode/motion": join(kit, "motion.tsx"), "@design-mode/site": join(kit, "site.ts"), "@design-mode/assets": join(kit, "assets.tsx"),
  "@vendor": vendorDir, ...(assetsDir ? { "@assets": assetsDir } : {}), react: join(kitModules, "react"), "react-dom": join(kitModules, "react-dom") }
const common = {
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", legalComments: "none",
  nodePaths: [kitModules],
  // One React for everything: a component package that brings its own copy breaks hooks.
  alias: ALIASES,
  define: { "process.env.NODE_ENV": '"production"', __DM_PREVIEW__: production ? "false" : "true", __DM_TUNE__: tune ? "true" : "false",
    __DM_CONFIG__: JSON.stringify({ locale: config.locale, accent: config.accent, partNames: config.partNames, reducedMotion: config.reducedMotion }) },
}
const PLUGINS = [scrollTriggerPlugin, shadcnAliasPlugin, tailwindPlugin]
const IMG = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg", ".ico", ".woff", ".woff2", ".mp4", ".webm", ".pdf"]
// Video and documents are never inlined: a one-page build writes them beside index.html (media/<name>-<hash>.<ext>),
// which still opens from disk; a site writes them to assets/ like images.
const MEDIA = [".mp4", ".webm", ".pdf"]

// Cascade layers rank by the order they are first declared, so the order of imports used to decide whether Tailwind's
// preflight (layer base) beat Astryx's own layers: astryx.css imported before "@vendor/shadcn/theme.css" made every
// Astryx button bare text (서로AI run 3, 2026-12). Every page, one-page or --site, now declares this order before any
// stylesheet: resets and themes lowest, the libraries' own layers above Tailwind's preflight, Tailwind's components
// and utilities on top. Import order no longer matters. A layer not named here follows in the page's own order.
const LAYER_ORDER = ["ui-sdk", "reset", "theme", "base", "astryx-base", "astryx-theme", "components", "utilities"]
// PREVIEW_MOTION (kit/preview-head.mjs): previews show full motion even where the browser reports reduce motion.
// Previews opened with ?back=<url> (the gallery's links) show a small bar back to it. Only relative, file: and http(s)
// addresses are followed. Built into every preview, so the gallery never edits a variation's files.
const BACK_TEXT = { ko: "← 목록으로", en: "← Back to the list" }
const BACK_BAR = `<script>(function(){var m=/[?&]back=([^&#]*)/.exec(location.search);if(!m)return;var u;try{u=new URL(decodeURIComponent(m[1]),location.href)}catch(e){return}if(!/^(file|https?):$/.test(u.protocol))return;function add(){if(document.getElementById("dm-back"))return;var a=document.createElement("a");a.id="dm-back";a.href=u.href;a.textContent=${JSON.stringify(BACK_TEXT[config.locale] ?? BACK_TEXT.en)};a.setAttribute("style","position:fixed;left:16px;bottom:16px;z-index:2147483645;display:inline-flex;align-items:center;height:40px;padding:0 16px;border-radius:999px;background:rgba(22,22,30,.86);color:#fff;font:600 13px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.22);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)");document.body.appendChild(a)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",add):add()})()</script>`
// A production build carries the motion override only for a project that chose "reducedMotion": "show"; its tuning copy
// (--tune) carries it while the address has ?tune, so the panel's choices play as chosen (TUNE_MOTION).
// Previews, boards and the staging copy (--tune) also answer the part board's "스크롤해 보기" (PART_SCROLL); the shipped
// site does not.
const PREVIEW_HEAD = (production ? (config.reducedMotion === "show" ? PREVIEW_MOTION : tune ? TUNE_MOTION : "") : PREVIEW_MOTION + BACK_BAR) + (tune ? PART_SCROLL : "")
const MOTION_ATTR = production ? ` data-dm-motion="${config.reducedMotion}"` : ""
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

if (!siteDir) {
  /* ───────────── one page ───────────── */
  const title = opt("--title") ?? "Variation"
  const lang = opt("--lang") ?? config.lang
  const entry = join(dir, "src/main.tsx")
  if (!existsSync(entry)) { console.error(`no ${entry}`); process.exit(1) }
  const res = await build({ ...common, plugins: PLUGINS, entryPoints: [entry], outdir: dir, entryNames: "[name]", assetNames: "media/[name]-[hash]",
    loader: Object.fromEntries(IMG.map((e) => [e, MEDIA.includes(e) ? "file" : "dataurl"])) })
  for (const f of res.outputFiles) if (!/\.(js|css)$/.test(f.path)) { mkdirSync(dirname(f.path), { recursive: true }); writeFileSync(f.path, f.contents) }
  // Inlined into <script>, so "</script" inside the bundle (React has it as a string) must not end the element.
  const js = res.outputFiles.find((f) => f.path.endsWith(".js"))?.text.replace(/<\/script/gi, "<\\/script") || ""
  const css = res.outputFiles.filter((f) => f.path.endsWith(".css")).map((f) => f.text).join("\n").replace(/<\/style/gi, "<\\/style")
  const html = `<!doctype html><html lang="${esc(lang)}"${MOTION_ATTR}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${board ? '<meta name="dm-page" content="board">' : ""}<title>${esc(title)}</title><style>@layer ${LAYER_ORDER.join(",")};\nhtml,body{margin:0}\n${scrollCss}\n${css}</style>${PREVIEW_HEAD}</head><body><div id="root"></div><script>${js}</script></body></html>`
  writeFileSync(join(dir, "index.html"), html)
  console.log(`wrote ${join(dir, "index.html")}, ${(html.length / 1024).toFixed(0)} KB (packages from ${kitDir})`)
  process.exit(0)
}

// ───────────── Site mode ─────────────
// <dir>/site.json (all optional except pages):
// { "title": "…", "description": "…", "lang": "ko", "themeColor": "#…", "logo": "../logo/kit", "url": "https://…/",
// "out": "site",
// "pages": { "": { "entry": "page-home/src/main.tsx", "title": "…" },
// "crm/": { "entry": "crm/src/main.tsx", "title": "…", "description": "…", "machine": "crm.md" } },
// "machine": "machine" }   (the agent version's folder; a page's "machine" names its file there, or false for none)
// Without site.json, <dir>/pages/**/main.tsx; a page's first lines may carry  // @title …  and  // @description … .
// Each page becomes <out>/<route>index.html with <html data-dm-route="<route>" data-dm-root="../…">.
// Files, all in <out>/assets/ with hashed names:
//   base-….css          the Scroll sheet, linked from every page
//   vendor-….js/.css    the packages every page uses (React, ui-sdk, GSAP…) and their own stylesheets, one copy
//   <page>-….js/.css    that page's own code and styles; a package only some pages use stays in those pages' files
//   images and fonts    written once, whichever page imports them
// Script tags are classic, not type=module: Chrome refuses module scripts (and so esbuild's code splitting) from
// file://. The vendor file sets window.__dmVendor; page files read their shared packages from it, so there is still one
// React on the page.
const cfgFile = join(dir, "site.json")
const cfg = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, "utf8")) : {}
const siteTitle = opt("--title") ?? cfg.title ?? basename(dir)
const lang = opt("--lang") ?? cfg.lang ?? config.lang
const baseUrl = (opt("--url") ?? cfg.url ?? "").replace(/\/?$/, (m) => (opt("--url") ?? cfg.url) ? "/" : "")
const logo = opt("--logo") ? resolve(opt("--logo")) : cfg.logo ? resolve(dir, cfg.logo) : null
const out = resolve(dir, opt("--out") ?? cfg.out ?? "site")

const header = (file) => {
  const head = readFileSync(file, "utf8").split("\n").slice(0, 8).join("\n")
  return { title: head.match(/^\s*\/\/\s*@title\s+(.+)$/m)?.[1].trim(), description: head.match(/^\s*\/\/\s*@description\s+(.+)$/m)?.[1].trim() }
}
let pages = []
if (cfg.pages) {
  for (const [route0, p] of Object.entries(cfg.pages)) {
    const route = route0.replace(/^\/+/, "").replace(/\/?$/, route0.replace(/^\/+/, "") ? "/" : "")
    const entry = resolve(dir, typeof p === "string" ? p : p.entry)
    pages.push({ route, entry, ...header(entry), ...(typeof p === "object" ? Object.fromEntries(Object.entries(p).filter(([k]) => k !== "entry")) : {}) })
  }
} else {
  const root = join(dir, "pages")
  if (!existsSync(root)) { console.error(`no ${cfgFile} and no ${root}/**/main.tsx`); process.exit(1) }
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "node_modules" || e.name === "components" ? [] : walk(join(d, e.name))) : e.name === "main.tsx" ? [join(d, e.name)] : []))
  for (const entry of walk(root)) {
    let r = relative(root, dirname(entry)).split(sep).join("/")
    if (r === "index") r = ""
    pages.push({ route: r ? r + "/" : "", entry, ...header(entry) })
  }
}
if (!pages.length) { console.error("no pages"); process.exit(1) }
for (const p of pages) if (!existsSync(p.entry)) { console.error(`no ${p.entry}`); process.exit(1) }
pages.sort((a, b) => a.route.localeCompare(b.route))
for (const p of pages) p.slug = p.route ? p.route.replace(/\/$/, "").replace(/[^\w-]+/g, "-") : "home"

// The agent version (machine-page skill), when site.json names "machine": "<folder>" (or --machine <folder>). Each
// page's markdown is, in this order: the page's own "machine": "<file>" in site.json (relative to that folder), then
// <folder>/<route>index.md, then <folder>/<slug>.md (home.md, crm.md, portfolio-jungwon.md). "machine": false on a page
// gives it none. Every other page must have one: the build stops and names what is missing, so no route ships without
// its document. Each document is written to <out>/<route>index.md, linked from the page's head
// (<link rel="alternate" type="text/markdown" href="index.md">) and embedded in the page, JSON-encoded, as
// <script type="application/json" id="machine-page"> for the copy control (machineMarkdown() in kit/site.ts), which
// cannot fetch a file from disk. <folder>/llms.txt is copied to <out>/llms.txt; a site of two or more pages must have
// one. Nothing is patched after the build (build skill, Production step 6).
let machine = null
{
  const m = opt("--machine") ? resolve(opt("--machine")) : cfg.machine ? resolve(dir, cfg.machine) : null
  if (m) {
    if (!existsSync(m) || !statSync(m).isDirectory()) { console.error(`machine: no folder ${m}`); process.exit(1) }
    machine = { dir: m, docs: new Map(), llms: existsSync(join(m, "llms.txt")) ? join(m, "llms.txt") : null }
    const lost = []
    for (const p of pages) {
      if (p.machine === false) continue
      const tries = typeof p.machine === "string" ? [join(m, p.machine)] : [join(m, p.route, "index.md"), join(m, `${p.slug}.md`)]
      const f = tries.find((t) => existsSync(t))
      if (f) machine.docs.set(p.route, readFileSync(f, "utf8"))
      else lost.push(`${p.route || "/"} (looked for ${tries.map((t) => relative(dir, t)).join(" or ")})`)
    }
    if (pages.length > 1 && !machine.llms) lost.push(`llms.txt (${relative(dir, join(m, "llms.txt"))}; a site of several pages needs the index)`)
    if (lost.length) { console.error(`machine: missing ${lost.join("; ")}. Write them, or mark a page "machine": false in site.json.`); process.exit(1) }
  }
}

// The out folder is wiped on every build; refuse a folder this script did not make.
if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, ".dm-site"))) { console.error(`${out} exists and was not made by build.mjs; pass --out`); process.exit(1) }
rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, "assets"), { recursive: true })
writeFileSync(join(out, ".dm-site"), "made by design-mode kit/build.mjs --site; wiped on every build\n")

// Images imported from code become a runtime path: the bundles live in assets/, so __dmBase (the script's own folder)
// finds them from any page depth, file:// included. Images in CSS url() are left to esbuild's file loader, which writes
// them beside the stylesheet in assets/.
const written = new Map()
const hashed = (file) => {
  const buf = readFileSync(file)
  const name = `${basename(file, extname(file)).replace(/[^\w.-]+/g, "-")}-${createHash("sha256").update(buf).digest("hex").slice(0, 8)}${extname(file).toLowerCase()}`
  if (!written.has(name)) { writeFileSync(join(out, "assets", name), buf); written.set(name, buf.length) }
  return name
}
const assetPlugin = {
  name: "dm-assets",
  setup(b) {
    const re = new RegExp(`(${IMG.map((e) => e.replace(".", "\\.")).join("|")})$`, "i")
    b.onResolve({ filter: re }, async (a) => {
      if (a.kind === "url-token" || a.kind === "import-rule" || a.pluginData?.dm) return
      const r = await b.resolve(a.path, { kind: a.kind, resolveDir: a.resolveDir, importer: a.importer, pluginData: { dm: true } })
      if (r.errors.length) return { errors: r.errors }
      return { path: r.path, namespace: "dm-asset" }
    })
    b.onLoad({ filter: /.*/, namespace: "dm-asset" }, (a) => ({ contents: `export default __dmAsset(${JSON.stringify(hashed(a.path))})`, loader: "js" }))
  },
}
const banner = { js: `var __dmBase=(function(){var s=document.currentScript;return s&&s.src?s.src.replace(/[^/]*$/,""):"assets/"})();function __dmAsset(n){return __dmBase+n}` }
const siteBuild = (o) => build({ ...common, outdir: join(out, "assets"), assetNames: "[name]-[hash]", loader: Object.fromEntries(IMG.map((e) => [e, "file"])), banner, ...o })

// Cascade layers rank by the order they are first declared. A site build links the shared package sheets (vendor CSS,
// e.g. astryx.css) before the page's own CSS, so without a declaration the link order would set the layer order
// (서로AI run 3, 2026-12: Tailwind's preflight then beat Astryx's layers in the site and not in the variations). Each
// page gets one <style>@layer …;</style> before its stylesheets: LAYER_ORDER, then any other layer the page's CSS
// declares, in the page's own import order. Unlayered rules still follow link order: shared package sheets first.
function layerOrder(css) {
  const names = [], stack = []
  let i = 0
  while (i < css.length) {
    const c = css[i]
    if (c === "\\") { i += 2; continue } // an escaped character (\" \{ \}) is never a quote or a brace
    if (c === '"' || c === "'") { let j = i + 1; while (j < css.length && css[j] !== c && css[j] !== "\n") j += css[j] === "\\" ? 2 : 1; i = j + 1; continue }
    if (c === "/" && css[i + 1] === "*") { const j = css.indexOf("*/", i + 2); i = j < 0 ? css.length : j + 2; continue }
    if (c === "{") { stack.push(null); i++; continue }
    if (c === "}") { stack.pop(); i++; continue }
    if (c === "@" && css.startsWith("@layer", i) && /[\s{]/.test(css[i + 6] ?? "")) {
      // the prelude up to its { or ;, comments left out (`@layer /* note */ base;`)
      let j = i + 6, prelude = ""
      while (j < css.length && css[j] !== "{" && css[j] !== ";") {
        if (css[j] === "/" && css[j + 1] === "*") { const k = css.indexOf("*/", j + 2); j = k < 0 ? css.length : k + 2; prelude += " "; continue }
        prelude += css[j++]
      }
      if (j >= css.length) break
      const nested = stack.some((x) => x !== null) // inside another layer: a sublayer, ordered within its parent
      const list = prelude.split(",").map((x) => x.trim()).filter(Boolean)
      if (!nested) for (const n of list) { const top = n.split(".")[0]; if (/^[\w-]+$/.test(top) && !names.includes(top)) names.push(top) }
      if (css[j] === "{") stack.push(list[0] ?? "")
      i = j + 1
      continue
    }
    i++
  }
  return names
}

// Pass 1: which packages each page pulls in (from the bundle's own input list). Those used by every page are vendor.
const pkgOf = (p) => { const m = p.split(/node_modules[\\/]/).pop(); return m.startsWith("@") ? m.split(/[\\/]/).slice(0, 2).join("/") : m.split(/[\\/]/)[0] }
// The same pass also reads the order the page's CSS declares its cascade layers in, as a one-page build would see it.
const used = []
for (const p of pages) {
  const r = await build({ ...common, plugins: PLUGINS, entryPoints: [p.entry], outdir: "out", metafile: true, loader: Object.fromEntries(IMG.map((e) => [e, "empty"])) })
  used.push(new Set(Object.keys(r.metafile.inputs).filter((f) => /node_modules[\\/]/.test(f)).map(pkgOf)))
  p.layers = layerOrder(r.outputFiles.filter((f) => f.path.endsWith(".css")).map((f) => f.text).join("\n"))
}
const vendor = new Set([...used[0]].filter((k) => used.every((s) => s.has(k))))

// Pass 2: each page, reading its vendor packages from window.__dmVendor.
const vendorSpecs = new Set(), vendorCss = new Set()
const LOCAL = /^([./]|@\/|@design-mode\/|@assets(\/|$)|@vendor(\/|$)|node:|data:)/
const vendorPlugin = {
  name: "dm-vendor",
  setup(b) {
    b.onResolve({ filter: /^[^./]/ }, (a) => {
      if (LOCAL.test(a.path) || a.path.includes("?")) return
      const name = a.path.startsWith("@") ? a.path.split("/").slice(0, 2).join("/") : a.path.split("/")[0]
      if (!vendor.has(name) || /\.json$/i.test(a.path) || IMG.includes(extname(a.path).toLowerCase())) return
      // A shared package's own stylesheet (astryx.css…) goes into the shared vendor stylesheet, once.
      if (/\.css$/i.test(a.path)) { vendorCss.add(a.path); return { path: a.path, namespace: "dm-vendor-css" } }
      vendorSpecs.add(a.path)
      return { path: a.path, namespace: "dm-vendor" }
    })
    b.onLoad({ filter: /.*/, namespace: "dm-vendor-css" }, () => ({ contents: "", loader: "css" }))
    b.onLoad({ filter: /.*/, namespace: "dm-vendor" }, (a) => ({ contents: `module.exports = window.__dmVendor[${JSON.stringify(a.path)}]`, loader: "js" }))
  },
}
const files = {}
const kb = (n) => (n / 1024).toFixed(0) + " KB"
for (const p of pages) {
  const res = await siteBuild({ plugins: [vendorPlugin, ...PLUGINS, assetPlugin], entryPoints: { [p.slug]: p.entry }, entryNames: "[name]-[hash]" })
  for (const f of res.outputFiles) {
    const name = relative(join(out, "assets"), f.path)
    writeFileSync(f.path, f.contents)
    // One entry and no splitting: its one .js and one .css are the page's; anything else is an image from CSS url().
    if (name.endsWith(".js")) p.js = name
    else if (name.endsWith(".css")) p.css = name
    else written.set(name, f.contents.length)
  }
}
// The vendor file: one copy of each shared package, exposed by the exact specifiers the pages import.
if (vendorSpecs.size || vendorCss.size) {
  const contents = [...vendorCss].sort().map((s) => `require(${JSON.stringify(s)})\n`).join("") +
    `window.__dmVendor = {${[...vendorSpecs].sort().map((s) => `\n  ${JSON.stringify(s)}: require(${JSON.stringify(s)})`).join(",")}\n}`
  const res = await siteBuild({ plugins: [...PLUGINS, assetPlugin], stdin: { contents, resolveDir: dir, sourcefile: "dm-vendor.js", loader: "js" }, entryNames: "vendor-[hash]" })
  for (const f of res.outputFiles) {
    const name = relative(join(out, "assets"), f.path)
    writeFileSync(f.path, f.contents)
    if (name.endsWith(".js")) files.vendor = name; else if (name.endsWith(".css")) files.vendorCss = name; else written.set(name, f.contents.length)
  }
}
{
  const css = "html,body{margin:0}\n" + scrollCss
  files.base = `base-${createHash("sha256").update(css).digest("hex").slice(0, 8).toUpperCase()}.css`
  writeFileSync(join(out, "assets", files.base), css)
}

// Logo kit files (favicon, touch icon, manifest icons, share image), when a logo kit folder is given.
const ICONS = ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "og-image.png"]
const have = new Set()
if (logo) for (const f of ICONS) if (existsSync(join(logo, f))) { copyFileSync(join(logo, f), join(out, "assets", f)); have.add(f) }
if (have.has("icon-192.png") || have.has("icon-512.png")) {
  const icons = [["icon-192.png", "192x192"], ["icon-512.png", "512x512"], ["icon-maskable-512.png", "512x512", "maskable"]].filter(([f]) => have.has(f))
    .map(([f, sizes, purpose]) => ({ src: `assets/${f}`, sizes, type: "image/png", ...(purpose ? { purpose } : {}) }))
  writeFileSync(join(out, "site.webmanifest"), JSON.stringify({ name: siteTitle, short_name: siteTitle, start_url: "./", display: "browser",
    ...(cfg.themeColor ? { theme_color: cfg.themeColor } : {}), ...(cfg.background ? { background_color: cfg.background } : {}), icons }, null, 2))
  have.add("manifest")
}

// Addresses: a hosted page is its folder (https://…/crm/), which is what canonical and og:url say and what pageHref
// (kit/site.ts) links to over http(s). From disk a folder does not open its index.html, so there pageHref names the file.
for (const p of pages) {
  const depth = p.route.split("/").filter(Boolean).length
  const up = "../".repeat(depth), a = up + "assets/"
  const title = p.title ?? siteTitle, desc = p.description ?? cfg.description ?? ""
  const abs = (path) => (baseUrl ? baseUrl + path : up + path)
  const head = [
    `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width,initial-scale=1">`, `<title>${esc(title)}</title>`,
    desc && `<meta name="description" content="${esc(desc)}">`,
    cfg.themeColor && `<meta name="theme-color" content="${esc(cfg.themeColor)}">`,
    baseUrl && `<link rel="canonical" href="${esc(baseUrl + p.route)}">`,
    have.has("favicon.ico") && `<link rel="icon" href="${a}favicon.ico" sizes="any">`,
    have.has("favicon.svg") && `<link rel="icon" type="image/svg+xml" href="${a}favicon.svg">`,
    have.has("apple-touch-icon.png") && `<link rel="apple-touch-icon" href="${a}apple-touch-icon.png">`,
    have.has("manifest") && `<link rel="manifest" href="${up}site.webmanifest">`,
    `<meta property="og:type" content="website">`, `<meta property="og:title" content="${esc(title)}">`,
    desc && `<meta property="og:description" content="${esc(desc)}">`,
    baseUrl && `<meta property="og:url" content="${esc(baseUrl + p.route)}">`,
    // Share previews need an absolute address; without --url the relative one only works for local checks.
    have.has("og-image.png") && `<meta property="og:image" content="${esc(abs("assets/og-image.png"))}">`,
    have.has("og-image.png") && `<meta name="twitter:card" content="summary_large_image">`,
    `<style>@layer ${[...LAYER_ORDER, ...p.layers.filter((n) => !LAYER_ORDER.includes(n))].join(",")};</style>`,
    `<link rel="stylesheet" href="${a}${files.base}">`,
    files.vendorCss && `<link rel="stylesheet" href="${a}${files.vendorCss}">`,
    p.css && `<link rel="stylesheet" href="${a}${p.css}">`,
    machine?.docs.has(p.route) && `<link rel="alternate" type="text/markdown" href="index.md">`,
  ].filter(Boolean).join("")
  const scripts = (files.vendor ? `<script src="${a}${files.vendor}"></script>` : "") + `<script src="${a}${p.js}"></script>`
  const md = machine?.docs.get(p.route)
  // JSON-encoded with every < > & and line separator as a \u escape, so no text in the document (</script, <!--
  // <script) can end or re-open the element; machineMarkdown() parses it back exactly.
  const embed = md != null ? `<script type="application/json" id="machine-page">${JSON.stringify(md).replace(/[<>&\u2028\u2029]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))}</script>` : ""
  const html = `<!doctype html><html lang="${esc(lang)}" data-dm-route="${esc(p.route)}" data-dm-root="${up}"${MOTION_ATTR}><head>${head}${PREVIEW_HEAD}</head><body><div id="root"></div>${embed}${scripts}</body></html>`
  mkdirSync(join(out, p.route), { recursive: true })
  writeFileSync(join(out, p.route, "index.html"), html)
  if (md != null) writeFileSync(join(out, p.route, "index.md"), md)
}
if (machine?.llms) copyFileSync(machine.llms, join(out, "llms.txt"))
const total = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? total(join(d, e.name)) : statSync(join(d, e.name)).size), 0)
const size = (f) => (f ? statSync(join(out, "assets", f)).size : 0)
console.log(`wrote ${out}: ${pages.length} pages (${pages.map((p) => p.route || "/").join(" ")})`)
console.log(`  vendor ${files.vendor ?? "-"} ${kb(size(files.vendor))}${files.vendorCss ? `, ${files.vendorCss} ${kb(size(files.vendorCss))}` : ""} [${[...vendor].sort().join(" ")}]`)
for (const p of pages) console.log(`  ${(p.route || "/").padEnd(22)} ${p.js} ${kb(size(p.js))}${p.css ? `, ${p.css} ${kb(size(p.css))}` : ""}`)
if (machine) console.log(`  agent version: ${machine.docs.size} documents${machine.llms ? " + llms.txt" : ""} (${relative(dir, machine.dir) || "."})`)
console.log(`  ${written.size} images/fonts ${kb([...written.values()].reduce((x, y) => x + y, 0))}, total ${kb(total(out))}${!baseUrl && have.has("og-image.png") ? " (no --url: og:image is relative)" : ""}${production ? "" : " [preview]"}${tune && production ? " [tuning panel with ?tune]" : ""}${production && config.reducedMotion === "show" ? " [reduced motion: show]" : ""}`)
