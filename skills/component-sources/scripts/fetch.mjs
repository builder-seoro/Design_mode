// Fetches parts from a shadcn-style registry into the project, without the shadcn CLI.
//   node fetch.mjs <dir> Aurora PillNav BlurText ...        React Bits, TypeScript + plain CSS (no Tailwind)
//   node fetch.mjs <dir> shadcn:button shadcn:dialog          shadcn/ui (needs Tailwind; the kit's build runs it)
//   node fetch.mjs <dir> https://…/r/<item>.json              any registry item
//   node fetch.mjs <dir> npm:@astryxdesign/core               a package only (Astryx and other npm libraries)
//   node fetch.mjs <dir> magicui:marquee motion-primitives:text-effect cult:text-animate eldora:wavy-text
//                                                             the motion sources with a registry (references/sources.json),
//                                                             read from their GitHub repositories; need Tailwind
//   node fetch.mjs <dir> animata:WaveReveal animate-ui:BubbleBackground codrops:TextRepetitionEffect
//                                                             curated parts (references/curated-parts.json), by the name there.
//                                                             codrops: the demo's own code only (no images, fonts or bundled
//                                                             libraries), after checking its LICENSE reads MIT; it is plain
//                                                             JS/CSS to port into a part, not something to import.
//   options: --edit (copy the project's existing snapshot into <dir>/src/components/<Name>/ for an edit only this
//                    variation needs; nothing is fetched and the shared snapshot is not touched. shadcn:<name> copies
//                    components/ui/<name>.tsx into <dir>/src/components/ui/, which "@/components/ui/<name>" then finds
//                    before the snapshot. A part with no snapshot yet: fetch it without --edit first.)
//            --kit <dir> (the project's kit folder, when <dir> is not inside a project's .design)
// <dir> is any folder inside the project (a variation, the board). What it writes, all in the project:
//   .design/components/vendor/<Name>/          the part's files as fetched, plus SOURCE.md: registry address, fetch
//                                              date, SHA-256 of each file, its packages at their exact versions, licence
//   .design/components/vendor/shadcn/…         shadcn parts in shadcn's own layout (components/ui) + theme.css. The
//                                              new-york-v4 parts import cn from the npm package "cn" (shadcn-ui/cn),
//                                              pinned like any package, not from "@/lib/utils"; an item that still
//                                              imports @/lib/utils gets shadcn's utils item fetched beside it (lib/).
//   .design/kit/package.json + lockfile        the packages the parts import, added with --save-exact
// Variations import the snapshot, so a rerun builds what the owner saw:  import Aurora from "@vendor/Aurora/Aurora"
// The pack is never written to. Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1 (Node >= 22.21).
import { mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync, readdirSync, mkdtempSync, rmSync, statSync } from "node:fs"
import { join, basename, dirname, resolve, relative, extname } from "node:path"
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { tmpdir } from "node:os"
import { fileURLToPath } from "node:url"
import { kitDirFor, ensureKit, addPackages, findDesignDir, readKitPackage } from "../kit/deps.mjs"

const argv = process.argv.slice(2)
const kitArg = argv.includes("--kit") ? argv[argv.indexOf("--kit") + 1] : undefined
const edit = argv.includes("--edit")
const [dir, ...names] = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--kit")
if (!dir || !names.length) { console.error("usage: node fetch.mjs <dir inside the project> <Name|shadcn:name|url> [...] [--edit] [--kit <dir>]"); process.exit(1) }
// npm:<pkg> needs no registry.
const kitDir = ensureKit(kitDirFor(dir, kitArg))
const design = findDesignDir(dir) ?? dirname(kitDir)
const vendor = join(design, "components/vendor")

// The motion sources (Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata, Animate UI, Codrops): their licence, the
// line it was read from and the date, from references/sources.json; curated parts from references/curated-parts.json.
const REFS = join(dirname(fileURLToPath(import.meta.url)), "../references")
const SOURCES = JSON.parse(readFileSync(join(REFS, "sources.json"), "utf8"))
const CURATED = JSON.parse(readFileSync(join(REFS, "curated-parts.json"), "utf8")).parts
const SRC = Object.fromEntries(SOURCES.sources.filter((x) => x.prefix).map((x) => [x.prefix, x]))
// A registry's own namespace in registryDependencies ("@magicui/marquee") maps to its prefix here.
const NAMESPACE = { "@magicui": "magicui", "@eldoraui": "eldora", "@cult-ui": "cult", "@motion-primitives": "motion-primitives" }
const LICENCE = {
  reactbits: "MIT + Commons Clause (reactbits.dev). Use in a site or product, paid included, is allowed; selling the component itself is not. Keep this notice with the files.",
  shadcn: "MIT (ui.shadcn.com).",
  other: "Check the registry's licence before shipping.",
  ...Object.fromEntries(Object.values(SRC).map((x) => [x.prefix, `${x.licence} Licence file: ${x.licenceFile} ("${x.licenceLine}"), read ${SOURCES.checked}; re-read it before shipping.`])),
}
const pascal = (n) => n.replace(/(^|[-_ ])(\w)/g, (_, __, c) => c.toUpperCase())
// A folder per part; a name another source already took (React Bits' Marquee, Magic UI's Marquee) gets the source added.
const folderFor = (title, prefix, url) => {
  const f = join(vendor, title, "SOURCE.md")
  if (!existsSync(f) || readFileSync(f, "utf8").includes(`- Source: ${url}`)) return title
  return `${title}-${prefix}`
}
const sha = (s) => createHash("sha256").update(s).digest("hex")
const pkgName = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0])
const BUILTIN = new Set(["react", "react-dom"])

const seen = new Set()
const deps = new Set()
const report = []
const partCss = []
let needTwAnimate = false
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status} at ${url}`)
  return r.json()
}
async function fetchItem(name) {
  const prefix = name.match(/^([a-z-]+):/)?.[1]
  if (prefix && SRC[prefix]?.curated) return fetchCurated(prefix, name.slice(prefix.length + 1))
  const source = prefix && SRC[prefix]?.item ? prefix : name.startsWith("shadcn:") ? "shadcn" : name.startsWith("http") ? (/ui\.shadcn\.com/.test(name) ? "shadcn" : "other") : "reactbits"
  const url = source === "reactbits" ? `https://reactbits.dev/r/${name.includes("/") ? name : `${name}-TS-CSS`}.json`
    : name.startsWith("shadcn:") ? `https://ui.shadcn.com/r/styles/new-york-v4/${name.slice(7)}.json`
    : SRC[source]?.item ? SRC[source].item.replace("{name}", name.slice(source.length + 1)) : name
  if (seen.has(url)) return
  seen.add(url)
  const item = await get(url)
  const motionSource = !!SRC[source]
  // Registry titles carry spaces ("Magic Card"); a motion source's part is named in PascalCase from its id (MagicCard).
  const title = motionSource ? folderFor(pascal(item.name), source, url) : item.title || item.name || basename(url, ".json")
  // shadcn keeps its own layout (components/ui/x.tsx; "@/…" imports resolve against it); everything else gets a folder per part.
  const place = (f) => {
    if (source !== "shadcn") return join(vendor, title, basename(f.path))
    const rel = f.path.replace(/^registry\/[^/]+\//, "").replace(/^ui\//, "components/ui/").replace(/^blocks\/[^/]+\//, "components/")
    return join(vendor, "shadcn", rel)
  }
  const files = []
  const itemDeps = new Set()
  for (const f of item.files) {
    const to = place(f)
    mkdirSync(dirname(to), { recursive: true })
    writeFileSync(to, f.content)
    files.push({ to, hash: sha(f.content), imports: { cn: /from\s+['"]cn['"]/.test(f.content) } })
    // The registry does not always list what a file imports; read the imports too.
    for (const m of f.content.matchAll(/(?:from|import)\s+['"]([^'".@][^'"]*|@[^/'"]+\/[^'"]+)['"]/g)) {
      if (m[1].startsWith("@/")) continue
      if (!BUILTIN.has(pkgName(m[1]))) itemDeps.add(pkgName(m[1]))
    }
  }
  for (const d of item.dependencies || []) if (!BUILTIN.has(pkgName(d.replace(/(.)@.*$/, "$1")))) itemDeps.add(d)
  const notes = motionSource ? await followImports(item.files.map((f) => f.content), itemDeps) : []
  for (const d of itemDeps) deps.add(d)
  const css = motionSource ? cssFromRegistry(item) : ""
  if (css) partCss.push({ title, css })
  report.push({ title, source, url, files, itemDeps: [...itemDeps], notes, tailwind: source === "shadcn" || motionSource, folder: source === "shadcn" ? join(vendor, "shadcn") : join(vendor, title) })
  if (motionSource) for (const r of item.registryDependencies || []) {
    const ns = r.match(/^(@[^/]+)\/(.+)$/)
    await fetchItem(r.startsWith("http") ? r : ns ? (NAMESPACE[ns[1]] ? `${NAMESPACE[ns[1]]}:${ns[2]}` : r) : `shadcn:${r}`)
  }
  // shadcn parts need the parts they list, and shadcn's utils item only if a file still imports "@/lib/utils".
  if (source === "shadcn") {
    const reg = new Set(item.registryDependencies || [])
    if (item.files.some((f) => f.content.includes("@/lib/utils"))) reg.add("utils")
    for (const r of reg) await fetchItem(r.startsWith("http") ? r : r.startsWith("@") ? r : `shadcn:${r}`)
  }
}

// A motion part's "@/…" imports: shadcn's (lib/utils, components/ui/*) come from the shadcn snapshot like shadcn's own parts;
// anything else in "@/…" belongs to the library's own site and needs an edit, and so does next/*, which no kit page has.
async function followImports(contents, itemDeps) {
  const notes = []
  for (const c of contents) {
    for (const m of c.matchAll(/(?:from|import)\s+['"](@\/[^'"]+|next\/[^'"]+)['"]/g)) {
      const spec = m[1]
      if (spec === "@/lib/utils") await fetchItem("shadcn:utils")
      else if (spec.startsWith("@/components/ui/")) await fetchItem(`shadcn:${spec.slice(16)}`)
      else notes.push(`imports "${spec}", which this snapshot does not provide: edit it (or pick another part)`)
    }
  }
  for (const d of [...itemDeps]) if (pkgName(d.replace(/(.)@.*$/, "$1")) === "next") { itemDeps.delete(d); notes.push("written for Next.js (next/*): replace those imports in an --edit copy") }
  return [...new Set(notes)]
}
// Registry cssVars/css (a part's keyframes and Tailwind animation names) as a block for theme.css.
function cssFromRegistry(item) {
  const decl = (k, v, asVar) => `  ${asVar && !k.startsWith("--") ? `--${k}` : k}: ${v};`
  const block = (sel, o, asVar = false) => `${sel} {\n${Object.entries(o).map(([k, v]) => typeof v === "object" ? block(k, v).replace(/^/gm, "  ") : decl(k, v, asVar)).join("\n")}\n}`
  const out = []
  const v = item.cssVars || {}
  if (v.theme && Object.keys(v.theme).length) out.push(block("@theme inline", v.theme, true))
  if (v.light && Object.keys(v.light).length) out.push(block(":root", v.light, true))
  if (v.dark && Object.keys(v.dark).length) out.push(block('[data-theme="dark"], .dark', v.dark, true))
  for (const [k, x] of Object.entries(item.css || {})) out.push(typeof x === "object" ? block(k, x) : `${k} ${x};`)
  return out.join("\n")
}
// The animation names and keyframes inside a stylesheet's @theme blocks (brace-matched), as one @theme block.
function animationsFrom(css, from) {
  const out = []
  for (const m of css.matchAll(/@theme\s*(?:inline\s*)?\{/g)) {
    let i = m.index + m[0].length, depth = 1, body = ""
    for (; i < css.length && depth; i++) { const c = css[i]; if (c === "{") depth++; if (c === "}") depth--; if (depth) body += c }
    for (let j = 0; j < body.length;) {
      const kf = body.slice(j).match(/^\s*@keyframes\s+[\w-]+\s*\{/)
      if (kf) { let k = j + kf[0].length, d = 1; for (; k < body.length && d; k++) { if (body[k] === "{") d++; if (body[k] === "}") d-- } out.push(body.slice(j, k).trim()); j = k; continue }
      const decl = body.slice(j).match(/^\s*(--(?:animate|ease)-[\w-]+\s*:[^;]+;)/)
      if (decl) { out.push(decl[1].trim()); j += decl[0].length; continue }
      const skip = body.indexOf("\n", j + 1); j = skip < 0 ? body.length : skip
    }
  }
  return `/* from ${from} */\n@theme {\n  ${out.join("\n  ")}\n}`
}
// Curated parts: files read straight from the repository (Animata, Animate UI), or a Codrops demo's own code.
async function fetchCurated(prefix, partName) {
  const s = SRC[prefix]
  const p = CURATED.find((x) => x.source === s.id && x.name.toLowerCase() === partName.toLowerCase())
  if (!p) throw new Error(`no curated part "${partName}" for ${prefix} in references/curated-parts.json`)
  if (p.repo) return fetchCodrops(s, p)
  const url = s.raw + p.path
  if (seen.has(url)) return
  seen.add(url)
  const title = folderFor(p.name, prefix, url)
  const files = [], itemDeps = new Set(), contents = []
  for (const rel of [p.path, ...(p.extra || [])]) {
    const r = await fetch(s.raw + rel, { signal: AbortSignal.timeout(20000) })
    if (!r.ok) throw new Error(`${r.status} at ${s.raw + rel}`)
    const content = await r.text()
    const to = join(vendor, title, basename(rel))
    mkdirSync(dirname(to), { recursive: true })
    writeFileSync(to, content)
    files.push({ to, hash: sha(content) })
    contents.push(content)
    for (const m of content.matchAll(/(?:from|import)\s+['"]([^'".@][^'"]*|@[^/'"]+\/[^'"]+)['"]/g))
      if (!m[1].startsWith("@/") && !BUILTIN.has(pkgName(m[1]))) itemDeps.add(pkgName(m[1]))
  }
  const notes = await followImports(contents, itemDeps)
  // Animata's parts name animations (animate-[reveal-up]) whose keyframes live in its site's globals.css: copy the
  // --animate-*/--ease-* names and @keyframes from its @theme blocks into theme.css, once per run.
  if (s.theme && !seen.has(s.theme)) {
    seen.add(s.theme)
    const r = await fetch(s.theme, { signal: AbortSignal.timeout(20000) })
    if (!r.ok) throw new Error(`${r.status} at ${s.theme}`)
    partCss.push({ title: `${s.name} animations`, css: animationsFrom(await r.text(), s.theme) })
  }
  // Animata's parts use tw-animate-css utilities (fill-mode-forwards…), which its globals.css imports.
  if (s.twAnimate) { itemDeps.add("tw-animate-css"); needTwAnimate = true }
  for (const d of itemDeps) deps.add(d)
  report.push({ title, source: prefix, url, files, itemDeps: [...itemDeps], notes, tailwind: (p.needs || []).includes("tailwind"), folder: join(vendor, title) })
}
// Codrops: shallow clone without blobs, check LICENSE, then check out only the demo's own code paths.
async function fetchCodrops(s, p) {
  if (seen.has(p.repo)) return
  seen.add(p.repo)
  const tmp = mkdtempSync(join(tmpdir(), "dm-codrops-"))
  try {
    const git = (...a) => execFileSync("git", ["-C", tmp, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120000 })
    execFileSync("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", p.repo, tmp], { stdio: ["ignore", "ignore", "pipe"], timeout: 120000 })
    const licenceName = git("ls-tree", "--name-only", "HEAD").split("\n").find((f) => /^licen[cs]e(\.md|\.txt)?$/i.test(f))
    if (!licenceName) throw new Error(`${p.repo} has no LICENSE file; not usable`)
    const licence = git("show", `HEAD:${licenceName}`)
    if (!/^\s*MIT License/.test(licence) || /commons clause|non-commercial|do not (re)?distribute/i.test(licence)) throw new Error(`${p.repo} LICENSE is not plain MIT ("${licence.split("\n")[0]}"); not usable`)
    const commit = git("rev-parse", "HEAD").trim()
    git("checkout", "-q", "HEAD", "--", licenceName, ...p.code)
    const title = p.name, files = []
    const CODE = /\.(m?js|ts|css|html|glsl|frag|vert)$/
    const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])
    for (const f of [licenceName, ...p.code].flatMap((c) => statSync(join(tmp, c)).isDirectory() ? walk(join(tmp, c)) : [join(tmp, c)])) {
      const rel = relative(tmp, f)
      if (rel !== licenceName && (!CODE.test(rel) || /\.min\.js$/.test(rel))) continue
      const to = join(vendor, title, rel)
      mkdirSync(dirname(to), { recursive: true })
      copyFileSync(f, to)
      files.push({ to, hash: sha(readFileSync(f)) })
    }
    report.push({ title, source: "codrops", url: `${p.repo} @ ${commit}`, files, itemDeps: [], tailwind: false, folder: join(vendor, title),
      notes: [`LICENSE checked at fetch: "${licence.split("\n")[0].trim()}" (${licenceName}, kept beside the code)`,
        "the demo's own code only: images, video, fonts and bundled libraries (*.min.js) were not copied; they often carry other terms",
        `plain JS and CSS, not a React part: port the effect into a part. It used ${(p.needs || []).join(", ")}; GSAP is in the kit, add others with npm:<package>`] })
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

// --edit: copy the snapshot the project already has into this variation; the shared snapshot is the record of what the
// registry gave and other variations build from it, so it is never re-fetched or rewritten here (서로AI run 3: --edit
// re-fetched CardNav and rewrote the shared folder with a new date).
if (edit) {
  for (const name of names) {
    if (name.startsWith("npm:")) { console.error(`${name}: a package, nothing to copy for an edit`); continue }
    if (name.startsWith("shadcn:")) {
      const n = name.slice(7), from = join(vendor, "shadcn/components/ui", `${n}.tsx`), to = join(dir, "src/components/ui", `${n}.tsx`)
      if (!existsSync(from)) { console.error(`${name}: no snapshot at ${from}; fetch it without --edit first`); process.exitCode = 1; continue }
      if (existsSync(to)) { console.error(`${name}: ${to} exists; leaving this variation's edit alone`); continue }
      mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to)
      console.log(`${name}: copied ${from} -> ${to}\n  "@/components/ui/${n}" now resolves to this copy for this variation only`)
      continue
    }
    // A motion source's part: its folder is the PascalCase id (magicui:marquee -> Marquee, or Marquee-magicui when taken).
    const pre = name.match(/^([a-z-]+):(.+)$/)
    const base = pre && SRC[pre[1]] ? (SRC[pre[1]].curated ? pre[2] : pascal(pre[2])) : name.startsWith("http") ? basename(name, ".json") : name.split("/").pop()
    const title = [base, base.replace(/-(TS|JS)-(CSS|TW)$/, ""), ...(pre ? [`${base}-${pre[1]}`] : [])].find((t) => existsSync(join(vendor, t)))
    if (!title) { console.error(`${name}: no snapshot in ${vendor}; fetch it without --edit first`); process.exitCode = 1; continue }
    const from = join(vendor, title), to = join(dir, "src/components", title)
    if (existsSync(to) && readdirSync(to).length) { console.error(`${name}: ${to} exists; leaving this variation's edit alone`); continue }
    mkdirSync(to, { recursive: true })
    // SOURCE.md travels with the copy: its hashes are the snapshot's, so a later diff shows what this variation changed.
    for (const f of readdirSync(from, { withFileTypes: true })) if (f.isFile()) copyFileSync(join(from, f.name), join(to, f.name))
    console.log(`${title}: copied ${from} -> ${to}\n  import from "./components/${title}/${title}" in this variation; the shared snapshot is unchanged`)
  }
  process.exit()
}

for (const name of names) {
  if (name.startsWith("npm:")) { deps.add(name.slice(4)); continue }
  try { await fetchItem(name) } catch (e) {
    // fetch() hides the reason in e.cause: a certificate error needs the proxy's CA, as in catalog.mjs
    const c = e?.cause?.code || e?.cause?.message || ""
    console.error(`${name}: ${e.message}${c ? ` (${c})` : ""}${/CERT|SELF_SIGNED|UNABLE_TO_VERIFY/i.test(c) ? "; set NODE_EXTRA_CA_CERTS to the proxy's CA bundle" : ""}`)
    process.exitCode = 1
  }
}

// Packages: exact versions in the project's kit folder (a spec's range, such as gsap@^3.13.0, is resolved then pinned).
const byName = new Map()
for (const d of deps) { const n = d.replace(/(.)@.*$/, "$1"); if (!BUILTIN.has(pkgName(n)) && (!byName.has(n) || d.length > byName.get(n).length)) byName.set(n, d) }
const want = [...byName.values()]
addPackages(kitDir, want)
const pinned = { ...readKitPackage(kitDir).dependencies }
const exact = (d) => { const n = d.startsWith("@") ? "@" + d.slice(1).replace(/@.*$/, "") : d.replace(/@.*$/, ""); return `${n}@${pinned[n] ?? "?"}` }

// shadcn's tokens and Tailwind, so a page shows the parts as a Tailwind project would: import "@vendor/shadcn/theme.css".
const themeFile = join(vendor, "shadcn/theme.css")
if (report.some((r) => r.tailwind) && !existsSync(themeFile)) {
  mkdirSync(dirname(themeFile), { recursive: true })
  writeFileSync(themeFile, `/* shadcn/ui's neutral tokens (new-york v4) and Tailwind. Import once on a page that shows shadcn parts. */
@import "tailwindcss";
/* The whole vendor folder: shadcn's parts and the Tailwind parts of the motion sources (Magic UI, Animata…) beside it. */
@source "../";
/* Preflight's img { height: auto } overrides an image's own height attribute (a logo's height="28" rendered at full
   width; 서로AI run 3). An image with a height and no width keeps its height; with both it stays responsive, and any
   CSS height (inline, a class) still wins. */
@layer base {
  img[height]:not([width]), video[height]:not([width]) { height: revert-layer; }
}
:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0); --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0); --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0); --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0); --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0); --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0); --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0); --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0); --input: oklch(0.922 0 0); --ring: oklch(0.708 0 0);
}
[data-theme="dark"], .dark {
  --background: oklch(0.145 0 0); --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0); --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0); --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0); --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0); --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0); --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0); --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%); --input: oklch(1 0 0 / 15%); --ring: oklch(0.556 0 0);
}
@custom-variant dark (&:is([data-theme="dark"] *, .dark *));
@theme inline {
  --radius-sm: calc(var(--radius) - 4px); --radius-md: calc(var(--radius) - 2px); --radius-lg: var(--radius); --radius-xl: calc(var(--radius) + 4px);
  --color-background: var(--background); --color-foreground: var(--foreground);
  --color-card: var(--card); --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover); --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary); --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary); --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted); --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent); --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border); --color-input: var(--input); --color-ring: var(--ring);
}
`)
}
// A theme.css written before the motion sources scanned only shadcn's folder; Tailwind parts elsewhere in vendor/ need "../".
if (report.some((r) => r.tailwind && r.source !== "shadcn") && existsSync(themeFile)) {
  let t = readFileSync(themeFile, "utf8")
  if (!/@source\s+["']\.\.\/["']/.test(t)) t = t.replace(/@source\s+["']\.\/["'];/, '@source "../";')
  // tw-animate-css (MIT) is a Tailwind stylesheet, so it is imported inside theme.css, from the project's kit folder.
  if (needTwAnimate && !t.includes("tw-animate-css")) {
    const rel = relative(dirname(themeFile), join(kitDir, "node_modules/tw-animate-css/dist/tw-animate.css")).split("\\").join("/")
    t = t.replace(/(@import\s+["']tailwindcss["'];)/, `$1\n@import "${rel}"; /* tw-animate-css (MIT), for Animata's fill-mode-* and similar utilities */`)
  }
  // Each registry part's keyframes and animation names, once, between markers (a refetch replaces its block).
  for (const { title, css } of partCss) {
    const start = `/* part: ${title} */`, end = `/* end part: ${title} */`
    const blockRe = new RegExp(`\\n?${start.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}[\\s\\S]*?${end.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\\n?`)
    t = t.replace(blockRe, "\n") + `\n${start}\n${css}\n${end}\n`
  }
  writeFileSync(themeFile, t)
}

const today = new Date().toISOString().slice(0, 10)
for (const r of report) {
  const lines = [
    `# ${r.title}`, "",
    `- Source: ${r.url}`,
    `- Fetched: ${today}`,
    `- Licence: ${LICENCE[r.source]}`,
    `- Packages (exact, as installed in .design/kit/package.json): ${r.itemDeps.length ? [...new Set(r.itemDeps.map(exact))].join(", ") : "none beyond React"}`,
    ...(r.source === "shadcn" ? [`- Imports: ${r.files.some((f) => f.imports?.cn) ? 'cn from the npm package "cn" (shadcn-ui/cn, pinned above), not "@/lib/utils"; ' : ""}other "@/…" imports resolve from the page's src/ first, then this snapshot (kit/build.mjs).`] : []),
    ...(r.notes?.length ? r.notes.map((n) => `- Note: ${n}`) : []),
    ...(r.tailwind && r.source !== "shadcn" ? ['- Needs Tailwind: import "@vendor/shadcn/theme.css" once on the page (it also carries this part\'s keyframes, if it has any).'] : []),
    ...(SRC[r.source]?.redistribute === false || r.source === "reactbits" ? ["- Never copy this part into the design-mode pack: its licence forbids redistributing the component itself. It lives in the project, fetched at use."] : []),
    "- Files (SHA-256 as fetched; a later edit changes it, which is how an edit is noticed):",
    ...r.files.map((f) => `  - ${f.to.slice(r.folder.length + 1)}  ${f.hash}`),
    "",
    "This folder is the version the owner saw. Build from it; to update, fetch again and compare.",
  ]
  const note = r.source === "shadcn" ? join(r.folder, `SOURCE-${r.title}.md`) : join(r.folder, "SOURCE.md")
  writeFileSync(note, lines.join("\n") + "\n")
  const main = r.files.find((f) => /\.(t|j)sx$/.test(f.to))
  const imp = r.source === "codrops" ? "(plain JS/CSS: port it; nothing to import)" : r.source === "shadcn" ? `"@vendor/shadcn/${main?.to.slice(r.folder.length + 1).replace(/\.tsx?$/, "")}"` : `"@vendor/${r.title}/${main ? basename(main.to).replace(/\.(t|j)sx?$/, "") : ""}"`
  console.log(`${r.title} (${r.source}): ${r.files.map((f) => basename(f.to)).join(", ")} -> ${r.folder}${main ? `\n  import from ${imp}` : ""}`)
}
console.log(want.length ? `packages pinned in ${join(kitDir, "package.json")}: ${want.map(exact).join(" ")}` : "no extra packages")
for (const r of report) for (const n of r.notes || []) console.log(`  ${r.title}: ${n}`)
if (report.some((r) => r.tailwind)) console.log(`shadcn and Tailwind parts need Tailwind: import "@vendor/shadcn/theme.css" once on the page; kit/build.mjs runs Tailwind on it.`)
