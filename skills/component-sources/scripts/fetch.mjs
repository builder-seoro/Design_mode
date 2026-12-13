// Fetches parts from a shadcn-style registry into the project, without the shadcn CLI.
//   node fetch.mjs <dir> Aurora PillNav BlurText ...        React Bits, TypeScript + plain CSS (no Tailwind)
//   node fetch.mjs <dir> shadcn:button shadcn:dialog          shadcn/ui (needs Tailwind; the kit's build runs it)
//   node fetch.mjs <dir> https://…/r/<item>.json              any registry item
//   node fetch.mjs <dir> npm:@astryxdesign/core               a package only (Astryx and other npm libraries)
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
import { mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync, readdirSync } from "node:fs"
import { join, basename, dirname, resolve } from "node:path"
import { createHash } from "node:crypto"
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

const LICENCE = {
  reactbits: "MIT + Commons Clause (reactbits.dev). Use in a site or product, paid included, is allowed; selling the component itself is not. Keep this notice with the files.",
  shadcn: "MIT (ui.shadcn.com).",
  other: "Check the registry's licence before shipping.",
}
const sha = (s) => createHash("sha256").update(s).digest("hex")
const pkgName = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0])
const BUILTIN = new Set(["react", "react-dom"])

const seen = new Set()
const deps = new Set()
const report = []
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status} at ${url}`)
  return r.json()
}
async function fetchItem(name) {
  const source = name.startsWith("shadcn:") ? "shadcn" : name.startsWith("http") ? (/ui\.shadcn\.com/.test(name) ? "shadcn" : "other") : "reactbits"
  const url = source === "reactbits" ? `https://reactbits.dev/r/${name.includes("/") ? name : `${name}-TS-CSS`}.json`
    : name.startsWith("shadcn:") ? `https://ui.shadcn.com/r/styles/new-york-v4/${name.slice(7)}.json` : name
  if (seen.has(url)) return
  seen.add(url)
  const item = await get(url)
  const title = item.title || item.name || basename(url, ".json")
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
  for (const d of itemDeps) deps.add(d)
  report.push({ title, source, url, files, itemDeps: [...itemDeps], folder: source === "shadcn" ? join(vendor, "shadcn") : join(vendor, title) })
  // shadcn parts need the parts they list, and shadcn's utils item only if a file still imports "@/lib/utils".
  if (source === "shadcn") {
    const reg = new Set(item.registryDependencies || [])
    if (item.files.some((f) => f.content.includes("@/lib/utils"))) reg.add("utils")
    for (const r of reg) await fetchItem(r.startsWith("http") ? r : r.startsWith("@") ? r : `shadcn:${r}`)
  }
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
    const base = name.startsWith("http") ? basename(name, ".json") : name.split("/").pop()
    const title = [base, base.replace(/-(TS|JS)-(CSS|TW)$/, "")].find((t) => existsSync(join(vendor, t)))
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
if (report.some((r) => r.source === "shadcn") && !existsSync(join(vendor, "shadcn/theme.css")))
  writeFileSync(join(vendor, "shadcn/theme.css"), `/* shadcn/ui's neutral tokens (new-york v4) and Tailwind. Import once on a page that shows shadcn parts. */
@import "tailwindcss";
@source "./";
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

const today = new Date().toISOString().slice(0, 10)
for (const r of report) {
  const lines = [
    `# ${r.title}`, "",
    `- Source: ${r.url}`,
    `- Fetched: ${today}`,
    `- Licence: ${LICENCE[r.source]}`,
    `- Packages (exact, as installed in .design/kit/package.json): ${r.itemDeps.length ? [...new Set(r.itemDeps.map(exact))].join(", ") : "none beyond React"}`,
    ...(r.source === "shadcn" ? [`- Imports: ${r.files.some((f) => f.imports?.cn) ? 'cn from the npm package "cn" (shadcn-ui/cn, pinned above), not "@/lib/utils"; ' : ""}other "@/…" imports resolve from the page's src/ first, then this snapshot (kit/build.mjs).`] : []),
    "- Files (SHA-256 as fetched; a later edit changes it, which is how an edit is noticed):",
    ...r.files.map((f) => `  - ${f.to.slice(r.folder.length + 1)}  ${f.hash}`),
    "",
    "This folder is the version the owner saw. Build from it; to update, fetch again and compare.",
  ]
  const note = r.source === "shadcn" ? join(r.folder, `SOURCE-${r.title}.md`) : join(r.folder, "SOURCE.md")
  writeFileSync(note, lines.join("\n") + "\n")
  const main = r.files.find((f) => /\.(t|j)sx$/.test(f.to))
  const imp = r.source === "shadcn" ? `"@vendor/shadcn/${main?.to.slice(r.folder.length + 1).replace(/\.tsx?$/, "")}"` : `"@vendor/${r.title}/${main ? basename(main.to).replace(/\.(t|j)sx?$/, "") : ""}"`
  console.log(`${r.title} (${r.source}): ${r.files.map((f) => basename(f.to)).join(", ")} -> ${r.folder}${main ? `\n  import from ${imp}` : ""}`)
}
console.log(want.length ? `packages pinned in ${join(kitDir, "package.json")}: ${want.map(exact).join(" ")}` : "no extra packages")
if (report.some((r) => r.source === "shadcn")) console.log(`shadcn parts need Tailwind: import "@vendor/shadcn/theme.css" once on the page; kit/build.mjs runs Tailwind on it.`)
