// Two modes.
// One page (variations, boards, previews): <dir>/src/main.tsx (+ every CSS it imports) -> <dir>/index.html, one file
// that opens from disk, images and JS inlined.
//   node build.mjs <variation-dir> [--title "..."] [--production] [--tune]
// A site (the real, multi-page site): every page shares one JS file, one CSS file and one copy of each image.
//   node build.mjs --site <dir> [--out <dir>/site] [--production] [--tune] [--logo <logo kit dir>] [--url https://…/]
//   Pages: <dir>/site.json if present, otherwise <dir>/pages/**/main.tsx (pages/main.tsx is the home page,
//   pages/crm/main.tsx becomes crm/index.html). See "Site mode" below for site.json and the per-page head.
// Install the kit once (npm install here), then any package a component needs (fetch.mjs prints them).
// The Scroll component is importable as "@design-mode/scroll"; the nearest assets/ folder as "@assets";
// "@design-mode/site" gives pageHref(route) for links between pages that work from disk.
//
// --production: the real site. Previews (the default) show full motion even under reduce motion; production never
//   does, and leaves the tuning panel out (useTune returns the values written in the code and never touches the
//   visitor's storage).
// --tune: keep the tuning panel in a production build (a separate tuning copy; never the shipped site).
import { build } from "esbuild"
import { createHash } from "node:crypto"
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, copyFileSync } from "node:fs"
import { join, resolve, dirname, relative, basename, extname, sep } from "node:path"

const args = process.argv.slice(2)
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const production = args.includes("--production")
const tune = !production || args.includes("--tune")
const kit = new URL(".", import.meta.url).pathname
const scroll = resolve(kit, "../../scrolling/library/src/scroll.tsx")
const scrollCss = readFileSync(resolve(kit, "../../scrolling/library/src/scroll.css"), "utf8")
const siteDir = opt("--site")
const dir = resolve(siteDir ?? args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && !["--production", "--tune"].includes(args[i - 1]))) ?? ".")

// "@assets/x.png" resolves to the nearest folder named assets above the variation, so imports survive a move
// between variations/, converged/ and the site (the AIMakingSpace test run broke its image paths that way).
let assetsDir = null
for (let d = dir; d !== dirname(d); d = dirname(d)) { if (existsSync(join(d, "assets")) && statSync(join(d, "assets")).isDirectory()) { assetsDir = join(d, "assets"); break } }

// GSAP keeps ScrollTrigger off window when it is imported as a module. PageScroll (scroll.tsx) needs it to point
// library parts that watch the window (React Bits SplitText, ScrollReveal…) at its viewport, so the build hands it
// over as window.__dmScrollTrigger and calls scroll.tsx's hook before any part makes a trigger. Pages without GSAP are
// unchanged.
const scrollTriggerPlugin = {
  name: "dm-scrolltrigger",
  setup(b) {
    b.onLoad({ filter: /[\\/]gsap[\\/]ScrollTrigger\.js$/ }, (a) => ({
      contents: readFileSync(a.path, "utf8") + '\n;if (typeof window !== "undefined") { window.__dmScrollTrigger = ScrollTrigger; Promise.resolve().then(function () { window.__dmOnScrollTrigger && window.__dmOnScrollTrigger(ScrollTrigger) }) }\n', loader: "js" }))
  },
}
const common = {
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", legalComments: "none",
  nodePaths: [join(kit, "node_modules")],
  // One React for everything: a component package that brings its own copy breaks hooks.
  alias: { "@design-mode/scroll": scroll, "@design-mode/tune": join(kit, "tune.tsx"), "@design-mode/motion": join(kit, "motion.tsx"), "@design-mode/site": join(kit, "site.ts"),
    ...(assetsDir ? { "@assets": assetsDir } : {}), react: join(kit, "node_modules/react"), "react-dom": join(kit, "node_modules/react-dom") },
  define: { "process.env.NODE_ENV": '"production"', __DM_PREVIEW__: production ? "false" : "true", __DM_TUNE__: tune ? "true" : "false" },
  plugins: [scrollTriggerPlugin],
}
const IMG = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg", ".ico", ".woff", ".woff2"]

// Previews show full motion even where the browser reports reduce motion (Claude's built-in browser does when the
// Mac has it on), on every preview page, with or without the tuning panel. ?motion=reduced shows the visitor's view.
// The real setting stays at window.__dmRealMatchMedia for the panel's diagnostics. --production leaves it alone.
const PREVIEW_MOTION = `<script>(function(){if(/[?&]motion=reduced\\b/.test(location.search))return;var r=window.matchMedia.bind(window);window.__dmRealMatchMedia=r;window.matchMedia=function(q){if(!/prefers-reduced-motion:\\s*reduce/.test(q))return r(q);return{matches:false,media:q,onchange:null,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){},dispatchEvent:function(){return false}}}})()</script>`
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

if (!siteDir) {
  /* ───────────── one page ───────────── */
  const title = opt("--title") ?? "Variation"
  const entry = join(dir, "src/main.tsx")
  if (!existsSync(entry)) { console.error(`no ${entry}`); process.exit(1) }
  const res = await build({ ...common, entryPoints: [entry], outdir: "out",
    loader: Object.fromEntries(IMG.map((e) => [e, "dataurl"])) })
  // Inlined into <script>, so "</script" inside the bundle (React has it as a string) must not end the element.
  const js = res.outputFiles.find((f) => f.path.endsWith(".js"))?.text.replace(/<\/script/gi, "<\\/script") || ""
  const css = res.outputFiles.filter((f) => f.path.endsWith(".css")).map((f) => f.text).join("\n").replace(/<\/style/gi, "<\\/style")
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>html,body{margin:0}\n${scrollCss}\n${css}</style></head><body><div id="root"></div>${production ? "" : PREVIEW_MOTION}<script>${js}</script></body></html>`
  writeFileSync(join(dir, "index.html"), html)
  console.log(`wrote ${join(dir, "index.html")}, ${(html.length / 1024).toFixed(0)} KB`)
  process.exit(0)
}

// ───────────── Site mode ─────────────
// <dir>/site.json (all optional except pages):
// { "title": "서로AI", "description": "…", "lang": "ko", "themeColor": "#2F5BFF", "logo": "../logo/kit", "url": "https://…/",
// "out": "site",
// "pages": { "": { "entry": "page-home/src/main.tsx", "title": "서로AI" },
// "crm/": { "entry": "crm/src/main.tsx", "title": "서로CRM · 서로AI", "description": "…" } } }
// Without site.json, <dir>/pages/**/main.tsx; a page's first lines may carry  // @title …  and  // @description … .
// Each page becomes <out>/<route>index.html with <html data-dm-route="<route>" data-dm-root="../…">; the shared bundle
// runs only that page's main.tsx. Images imported from code or CSS are written once to <out>/assets/<name>-<hash>.<ext>.
// Script tags are classic (not type=module): Chrome refuses module scripts from file://, so the pages would not open
// from disk. That is also why there is one shared bundle rather than per-page chunks. 
const cfgFile = join(dir, "site.json")
const cfg = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, "utf8")) : {}
const siteTitle = opt("--title") ?? cfg.title ?? basename(dir)
const lang = cfg.lang ?? "ko"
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

// The out folder is wiped on every build; refuse a folder this script did not make.
if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, ".dm-site"))) { console.error(`${out} exists and was not made by build.mjs; pass --out`); process.exit(1) }
rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, "assets"), { recursive: true })
writeFileSync(join(out, ".dm-site"), "made by design-mode kit/build.mjs --site; wiped on every build\n")

// Images imported from code become a runtime path: the bundle lives in assets/, so __dmBase (the script's own folder)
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
const router = `const r = document.documentElement.getAttribute("data-dm-route") || ""
const pages = {${pages.map((p) => `\n  ${JSON.stringify(p.route)}: () => require(${JSON.stringify(p.entry)})`).join(",")}
}
if (pages[r]) pages[r](); else console.error("design-mode site: no page for route " + JSON.stringify(r))`
const res = await build({
  ...common,
  stdin: { contents: router, resolveDir: dir, sourcefile: "dm-site-router.js", loader: "js" },
  outdir: join(out, "assets"), entryNames: "site-[hash]", assetNames: "[name]-[hash]",
  loader: Object.fromEntries(IMG.map((e) => [e, "file"])),
  banner: { js: `var __dmBase=(function(){var s=document.currentScript;return s&&s.src?s.src.replace(/[^/]*$/,""):"assets/"})();function __dmAsset(n){return __dmBase+n}` },
  plugins: [scrollTriggerPlugin, assetPlugin],
})
let jsName = "", cssName = ""
for (const f of res.outputFiles) {
  const name = relative(join(out, "assets"), f.path)
  if (name.endsWith(".js")) { jsName = name; writeFileSync(f.path, f.contents) }
  else if (name.endsWith(".css")) {
    // The Scroll sheet goes into the same file, first, so one stylesheet serves every page.
    const css = "html,body{margin:0}\n" + scrollCss + "\n" + f.text
    cssName = name.replace(/-[A-Z0-9]+\.css$/i, "") + "-" + createHash("sha256").update(css).digest("hex").slice(0, 8).toUpperCase() + ".css"
    writeFileSync(join(out, "assets", cssName), css)
  } else { writeFileSync(f.path, f.contents); written.set(name, f.contents.length) }
}
if (!cssName) { const css = "html,body{margin:0}\n" + scrollCss; cssName = "site.css"; writeFileSync(join(out, "assets", cssName), css) }

// Logo kit files (favicon, touch icon, manifest icons, share image), when a logo kit folder is given.
const ICONS = ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "og-image.png"]
const have = new Set()
if (logo) for (const f of ICONS) if (existsSync(join(logo, f))) { copyFileSync(join(logo, f), join(out, "assets", f)); have.add(f) }
if (have.has("icon-192.png") || have.has("icon-512.png")) {
  const icons = [["icon-192.png", "192x192"], ["icon-512.png", "512x512"], ["icon-maskable-512.png", "512x512", "maskable"]].filter(([f]) => have.has(f))
    .map(([f, sizes, purpose]) => ({ src: `assets/${f}`, sizes, type: "image/png", ...(purpose ? { purpose } : {}) }))
  writeFileSync(join(out, "site.webmanifest"), JSON.stringify({ name: siteTitle, short_name: siteTitle, start_url: "./index.html", display: "browser",
    ...(cfg.themeColor ? { theme_color: cfg.themeColor } : {}), ...(cfg.background ? { background_color: cfg.background } : {}), icons }, null, 2))
  have.add("manifest")
}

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
    `<link rel="stylesheet" href="${a}${cssName}">`,
  ].filter(Boolean).join("")
  const html = `<!doctype html><html lang="${esc(lang)}" data-dm-route="${esc(p.route)}" data-dm-root="${up}"><head>${head}${production ? "" : PREVIEW_MOTION}</head><body><div id="root"></div><script src="${a}${jsName}"></script></body></html>`
  mkdirSync(join(out, p.route), { recursive: true })
  writeFileSync(join(out, p.route, "index.html"), html)
}
const total = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? total(join(d, e.name)) : statSync(join(d, e.name)).size), 0)
const kb = (n) => (n / 1024).toFixed(0) + " KB"
console.log(`wrote ${out}: ${pages.length} pages (${pages.map((p) => p.route || "/").join(" ")}), ${jsName} ${kb(statSync(join(out, "assets", jsName)).size)}, ${cssName} ${kb(statSync(join(out, "assets", cssName)).size)}, ${written.size} images/fonts ${kb([...written.values()].reduce((x, y) => x + y, 0))}, total ${kb(total(out))}${!baseUrl && have.has("og-image.png") ? " (no --url: og:image is relative)" : ""}${production ? "" : " [preview]"}${tune && production ? " [tuning panel on]" : ""}`)
