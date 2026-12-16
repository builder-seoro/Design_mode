// The parts' asset gallery: one page that shows, part by part, the files each part of the site stands on (photos, logos,
// figures, marks, icons, video) as thumbnails, plus what is still waiting for the company and the proposal for each
// empty slot. Plain words for the owner: a picture, a short Korean name and one small chip (채움 / 기다림 / 제안); the
// file path, size and which versions use it open only on hover or a fold.
//   node part-assets.mjs <project> [--out <dir>] [--title "…"]
// Reads <project>/site/src:
//   parts/<part>/       every file but frame.tsx. section.tsx, _kit.tsx and index.tsx count for every version;
//                       vNN.tsx only for that version, so an asset used by some versions shows their numbers. The
//                       part's Korean name: the "# 부품별 시안: <name> (<part>)" title of .design/parts/<part>.md, else
//                       a small built-in map, else the subject of brief.md.
//   pages/<page>/main.tsx  sections that are not parts yet: each <section> block of the home page (pages/home, or the
//                       first page) becomes a group named by its <h2>, its assets.md row or a Korean prop; each other
//                       page becomes one group; <Page>/<Contact> chrome is one "모든 페이지 공통" group.
//   Assets are found from imports of image/video/svg files (`@assets/…` = <project>/assets, relative paths), followed
//   through named imports of local modules (the imported function's body and the top-level consts and functions it
//   uses, three levels deep; a literal `name="x"` prop keeps only the files whose name holds x), plus AssetSlot `src`.
// Reads <project>/.design: assets.md (rows whose Status starts "missing" become 기다림 tiles in the part or section
//   their "Page · section" names), asset-proposals.md (the slot's Korean title and its options' sketches; parsing as
//   asset-board.mjs) and asset-decisions.json (a chosen option = 기다림 with that option's sketch; none = 제안).
// Writes <out> (default <project>/.design/part-assets): index.html and files/ (used files copied once each by content
//   hash, nothing resized; a file over 3 MB is not copied and its tile says so). Plain HTML, no packages, opens from disk.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, copyFileSync } from "node:fs"
import { join, resolve, dirname, basename, extname, relative } from "node:path"
import { createHash } from "node:crypto"

const args = process.argv.slice(2)
const VALUED = ["--out", "--title"]
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined)
const project = resolve(args.find((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1])) ?? ".")
const src = join(project, "site", "src"), design = join(project, ".design")
if (!existsSync(src)) { console.error(`no ${src}`); process.exit(1) }
const out = resolve(opt("--out") ?? join(design, "part-assets"))
mkdirSync(join(out, "files"), { recursive: true })
const title = opt("--title") ?? "부품별 자료"
const warnings = []
const read = (f) => (existsSync(f) ? readFileSync(f, "utf8").replace(/\r\n/g, "\n") : "")
const MEDIA = /\.(png|jpe?g|webp|avif|gif|svg|mp4|webm|mov)$/i
const VIDEO = /\.(mp4|webm|mov)$/i
const MAX = 3 * 1024 * 1024

// ---- module resolution and asset collection ----
function resolveSpec(spec, from) {
  const clean = spec.replace(/\?.*$/, "")
  if (clean.startsWith("@assets/")) return join(project, "assets", clean.slice(8))
  if (clean.startsWith(".")) {
    const base = resolve(dirname(from), clean)
    if (MEDIA.test(base)) return base
    for (const c of [base, base + ".tsx", base + ".ts", base + ".jsx", base + ".js", join(base, "index.tsx"), join(base, "index.ts")])
      if (existsSync(c) && statSync(c).isFile()) return c
  }
  return null
}
const modCache = new Map()
function mod(file) {
  if (modCache.has(file)) return modCache.get(file)
  const text = read(file)
  const assets = {}, named = [] // ident -> absolute file; { names: [[local, imported]], file }
  for (const m of text.matchAll(/^import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/gm)) {
    const [, what, spec] = m
    const target = resolveSpec(spec, file)
    if (!target) continue
    if (MEDIA.test(target)) { const id = what.trim().match(/^[A-Za-z_$][\w$]*/); if (id) assets[id[0]] = target; continue }
    const names = []
    const def = what.match(/^([A-Za-z_$][\w$]*)/); if (def && !what.trim().startsWith("{") && !what.includes("* as")) names.push([def[1], "default"])
    const br = what.match(/\{([\s\S]*)\}/)
    if (br) for (const n of br[1].split(",")) { const p = n.trim().replace(/^type\s+/, "").split(/\s+as\s+/); if (p[0] && /^[A-Za-z_$]/.test(p[0])) names.push([(p[1] || p[0]).trim(), p[0].trim()]) }
    named.push({ names, file: target })
  }
  // top-level chunks: a name defined at column 0 to the next column-0 definition
  const chunks = {}
  const defs = [...text.matchAll(/^(?:export\s+)?(?:default\s+)?(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*))/gm)]
  defs.forEach((d, i) => { const name = d[1] || d[2]; chunks[name] = text.slice(d.index, i + 1 < defs.length ? defs[i + 1].index : text.length) })
  const dflt = text.match(/^export\s+default\s+(?:function\s+)?([A-Za-z_$][\w$]*)/m)
  const r = { file, text, assets, named, chunks, dflt: dflt ? dflt[1] : null }
  modCache.set(file, r)
  return r
}
/** Identifiers in code, leaving out comments and string literals (a comment or a CSS string naming a component is no use). */
const code = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/.*$/gm, "$1").replace(/`(?:\\[\s\S]|\$\{[^}]*\}|[^`\\])*`/g, (m) => " " + (m.match(/\$\{[^}]*\}/g) || []).join(" ") + " ").replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""')
// object keys ({ Laptop: "노트북" }) are names, not uses
const words = (t) => new Set(code(t).replace(/([{,]\s*)[A-Za-z_$][\w$]*\s*:(?!:)/g, "$1").match(/[A-Za-z_$][\w$]*/g) || [])
/** Assets reachable from `body` inside module `m`: its own asset idents, its top-level helpers, named imports. */
function reach(m, body, depth, seen = new Set()) {
  const found = new Map() // file -> name hint
  if (depth < 0) return found
  const w = words(body)
  for (const [id, f] of Object.entries(m.assets)) if (w.has(id)) found.set(f, nameNear(m.text, id) ?? found.get(f))
  for (const [name, chunk] of Object.entries(m.chunks)) {
    if (!w.has(name) || seen.has(m.file + "#" + name) || body === chunk) continue
    seen.add(m.file + "#" + name)
    for (const [f, n] of reach(m, chunk, depth - 1, seen)) if (!found.has(f)) found.set(f, n)
  }
  for (const imp of m.named) {
    if (MEDIA.test(imp.file) || /\/parts\/[^/]+\/v\d+\.\w+$/.test(imp.file)) continue // a version counts only for itself
    const im = mod(imp.file)
    for (const [local, imported] of imp.names) {
      if (!w.has(local)) continue
      const key = imp.file + "#" + imported
      if (seen.has(key)) continue
      seen.add(key)
      const realName = imported === "default" ? im.dflt : imported
      let got = new Map()
      if (realName && im.assets[realName]) got.set(im.assets[realName], null)
      else if (realName && im.chunks[realName]) got = reach(im, im.chunks[realName], depth - 1, seen)
      // a literal name="x" on the component keeps only files named for x
      const lits = [...body.matchAll(new RegExp(`<${local}\\b[^>]*?\\bname=["']([^"']+)["']`, "g"))].map((x) => x[1].toLowerCase().replace(/[^a-z0-9]/g, "") || x[1].toLowerCase())
      const allBare = lits.length && [...body.matchAll(new RegExp(`<${local}\\b`, "g"))].length === lits.length
      const keep = allBare && [...got.keys()].some((f) => lits.some((l) => basename(f).toLowerCase().includes(l)))
      for (const [f, n] of got) {
        if (keep && !lits.some((l) => basename(f).toLowerCase().includes(l))) continue
        if (!found.has(f)) found.set(f, n)
      }
    }
  }
  return found
}
/** A Korean name written beside the identifier in the code: alt, title or name on the same line, or a Korean literal. */
function nameNear(text, id) {
  for (const line of text.split("\n")) {
    if (!new RegExp(`[{:,\\[(=]\\s*${id}\\b|src=\\{${id}\\}`).test(line) || /^import/.test(line)) continue
    const at = line.search(new RegExp(`\\b${id}\\b`))
    const rest = line.slice(at)
    const k = rest.match(/\b(?:alt|title|name)\s*[:=]\s*["']([^"']+)["']/) || rest.match(/["']([^"']*[가-힣][^"']*)["']/) || line.slice(0, at).match(/["']?([가-힣][\w가-힣 ]*)["']?\s*:\s*$/)
    if (k && k[1].trim()) return k[1].trim()
  }
  return null
}
const slotIds = (t) => [...new Set([...t.matchAll(/data-asset-slot=["{]\s*["']?([\w-]+)/g), ...t.matchAll(/<AssetSlot\b[^>]*?\bid=["']([\w-]+)["']/g)].map((m) => m[1]))]

// ---- .design: assets.md, proposals, decisions ----
const rows = []
{
  const md = read(join(design, "assets.md"))
  const lines = md.split("\n"), head = lines.findIndex((l) => /^\|\s*Id\s*\|/i.test(l))
  if (head >= 0) {
    const cols = lines[head].split("|").slice(1, -1).map((c) => c.trim().toLowerCase())
    for (const l of lines.slice(head + 2)) {
      if (!l.startsWith("|")) break
      const c = l.split("|").slice(1, -1).map((x) => x.trim()), row = {}
      cols.forEach((k, i) => (row[k] = c[i] ?? ""))
      row.id = row.id.replace(/`/g, "")
      row.paths = [...(row.status || "").matchAll(/`([^`]+)`/g)].map((m) => m[1])
      rows.push(row)
    }
  }
}
const proposals = {}
{
  const md = read(join(design, "asset-proposals.md"))
  const fields = (chunk) => { const f = {}; for (const m of chunk.matchAll(/^\s*[-*]\s+([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/gm)) { const k = m[1].trim().toLowerCase(); if (!(k in f)) f[k] = m[2].trim() } return f }
  const cleanSvg = (svg) => svg.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "").replace(/(href\s*=\s*["'])\s*javascript:[^"']*/gi, "$1#")
  for (const sec of md.split(/^## /m).slice(1)) {
    const head = sec.split("\n")[0].trim(), id = (head.match(/^[A-Za-z0-9][\w-]*/) || [""])[0]
    if (!id) continue
    const [top, ...opts] = sec.split(/^### /m)
    const f = fields(top.slice(head.length))
    const options = opts.map((o) => {
      const h = o.split("\n")[0].trim(), m = h.match(/^([A-Z])[.)]\s*(.*)$/)
      if (!m) return null
      const body = o.slice(h.length), svg = body.match(/```svg[^\n]*\n([\s\S]*?)\n\s*```/), of = fields(body.replace(/```svg[\s\S]*?```/g, ""))
      return { key: m[1], title: m[2], shows: of.shows || "", sketch: svg ? cleanSvg(svg[1].trim()) : "" }
    }).filter(Boolean)
    proposals[id] = { title: f.title || "", where: f.where || "", pick: (f.pick || "").match(/^([A-Z])\b/)?.[1] || "", options }
  }
}
let decisions = {}
try { const d = JSON.parse(read(join(design, "asset-decisions.json")) || "{}"); decisions = d.slots || Object.fromEntries((d.decisions || []).map((x) => [x.id, { chosen: x.choice }])) } catch { warnings.push("asset-decisions.json is not JSON") }
// a row names its files outright, or as a run ("pain-1.webp … pain-4.webp"): numbers in a named file match any number
const rowOfFile = (f) => { const rel = relative(project, f); const re = (p) => new RegExp("(^|/)" + p.replace(/^\.?\//, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\d+/g, "\\d+") + "$"); return rows.find((r) => r.paths.some((p) => rel.endsWith(p.replace(/^\.?\//, "")))) || rows.find((r) => r.paths.some((p) => !p.includes("{") && re(p).test(rel))) }

// ---- groups: parts, home sections, other pages, chrome ----
const PART_NAMES = { hero: "첫 화면", "cta-button": "문의 버튼", cta: "문의 버튼", "case-cards": "함께한 곳 카드", cases: "함께한 곳", "fde-loop": "서로FDE 고리", nav: "위 메뉴", footer: "맨 아래", faq: "자주 묻는 질문", pricing: "가격", price: "가격", pains: "고충 카드", contact: "문의" }
const groups = []
const partsDir = join(src, "parts")
const partFolders = existsSync(partsDir) ? readdirSync(partsDir).filter((d) => statSync(join(partsDir, d)).isDirectory()).sort() : []
for (const part of partFolders) {
  const dir = join(partsDir, part)
  const t = read(join(design, "parts", part + ".md")).match(/^#\s*[^:\n]*:\s*(.+?)\s*\([\w-]+\)\s*$/m)
  const brief = read(join(dir, "brief.md")).trim().match(/^([가-힣A-Za-z0-9 ·]{2,14}?)(?:은|는|이|가)\s/)
  const name = t?.[1] || PART_NAMES[part] || brief?.[1] || part
  const files = readdirSync(dir).filter((f) => /\.(tsx|ts|jsx|js)$/.test(f) && f !== "frame.tsx")
  const versions = files.filter((f) => /^v\d+\./.test(f)).map((f) => Number(f.match(/^v(\d+)/)[1])).sort((a, b) => a - b)
  const vname = {}
  const items = new Map() // file -> { versions:Set, name }
  const slots = new Set()
  for (const f of files) {
    const m = mod(join(dir, f))
    slotIds(m.text).forEach((s) => slots.add(s))
    const v = f.match(/^v(\d+)\./)?.[1]
    if (v) vname[Number(v)] = (m.text.match(/^\/\/\s*@name\s+(.+)$/m) || [])[1] || ""
    const body = Object.keys(m.assets).join(" ") + "\n" + m.text.replace(/^import.*$/gm, "")
    for (const [file, n] of reach(m, body, 3)) {
      const it = items.get(file) || { versions: new Set(), name: null, all: false }
      if (v) it.versions.add(Number(v)); else it.all = true
      it.name ||= n
      items.set(file, it)
    }
  }
  groups.push({ kind: "part", id: part, name, versions, vname, items, slots: [...slots] })
}
const pagesDir = join(src, "pages")
const pages = existsSync(pagesDir) ? readdirSync(pagesDir).filter((d) => existsSync(join(pagesDir, d, "main.tsx"))).sort((a, b) => (a === "home" ? -1 : b === "home" ? 1 : a.localeCompare(b))) : []
const textOnly = []
const chrome = new Map()
const partFiles = (file) => file.startsWith(partsDir + "/")
for (const page of pages) {
  const file = join(pagesDir, page, "main.tsx"), m = mod(file)
  const pageTitle = ((m.text.match(/^\/\/\s*@title\s+(.+)$/m) || [])[1]?.split(/\s+[—–-]\s+/)[0] || page) + " 페이지"
  // chrome: Page and Contact (wherever they come from)
  for (const comp of ["Page", "Contact"]) if (new RegExp(`<${comp}\\b`).test(m.text)) for (const [f, n] of reach(m, `<${comp} />`, 3)) if (!chrome.has(f)) chrome.set(f, n)
  const strip = (body) => body.replace(/<(Page|Contact)\b[^>]*\/?>/g, "")
  if (page === pages[0]) {
    for (const sm of m.text.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)) {
      const body = sm[2], cls = (sm[1].match(/className=["']([^"']+)["']/) || [])[1] || ""
      const slots = slotIds(body)
      const row = rows.find((r) => slots.includes(r.id))
      const h2 = body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1].replace(/<[^>]+>/g, "").replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim()
      const rowName = row?.["page · section"]?.split("·")[1]?.replace(/^\s*\d+\.\s*/, "").replace(/[;,].*$/, "").trim()
      const prop = body.match(/\bname=["']([^"']*[가-힣][^"']*)["']/)?.[1]
      const name = rowName || (h2 && h2.length <= 24 ? h2 : null) || prop || h2 || PART_NAMES[cls.split(/\s+/).pop()] || cls
      const items = new Map()
      for (const [f, n] of reach(m, strip(body), 3)) if (!partFiles(f)) items.set(f, { versions: new Set(), all: true, name: n })
      if (items.size || slots.length) groups.push({ kind: "section", id: "home-" + (cls.split(/\s+/).pop() || groups.length), name, versions: [], vname: {}, items, slots, at: sm.index })
      else textOnly.push(name)
    }
  } else {
    const body = strip(m.text.replace(/^import.*$/gm, "") + "\n" + Object.keys(m.assets).join(" "))
    const items = new Map()
    for (const [f, n] of reach(m, body, 3)) if (!partFiles(f) && !chrome.has(f)) items.set(f, { versions: new Set(), all: true, name: n })
    if (items.size) groups.push({ kind: "page", id: "page-" + page, name: pageTitle.replace(/\s*\|.*$/, ""), versions: [], vname: {}, items, slots: slotIds(m.text) })
  }
}
if (chrome.size) groups.push({ kind: "chrome", id: "chrome", name: "모든 페이지 공통 (위 메뉴 · 맨 아래)", versions: [], vname: {}, items: new Map([...chrome].map(([f, n]) => [f, { versions: new Set(), all: true, name: n }])), slots: [] })

// page order: parts and sections as the first page shows them, then the other pages, then the chrome
if (pages.length) {
  const t = mod(join(pagesDir, pages[0], "main.tsx")).text
  for (const g of groups.filter((g) => g.kind === "part")) {
    const local = t.match(new RegExp(`^import\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+["'][^"']*parts/${g.id}["']`, "m"))?.[1]
    const at = local ? t.search(new RegExp(`<${local}\\b`)) : -1
    if (at >= 0) g.at = at
  }
}
const rank = (g) => (g.at != null ? g.at : g.kind === "part" ? 1e8 : g.kind === "page" ? 2e8 : 3e8)
groups.sort((a, b) => rank(a) - rank(b))

// ---- waiting rows and proposals -> the group whose name their "Page · section" mentions ----
const missing = rows.filter((r) => /^missing/i.test(r.status || ""))
const stem = (n) => n.replace(/\s*(카드|고리|버튼|부분|띠|칸)$/, "").trim()
for (const r of missing) {
  const where = (r["page · section"] || "") + " " + (proposals[r.id]?.where || "")
  let g = groups.find((g) => g.slots.includes(r.id)) || groups.find((g) => g.kind === "part" && stem(g.name).length > 1 && where.includes(stem(g.name))) || groups.find((g) => g.kind !== "part" && stem(g.name).length > 1 && where.includes(stem(g.name)))
  if (!g) { g = groups.find((x) => x.id === "unplaced") || (groups.push({ kind: "other", id: "unplaced", name: "자리를 정할 것", versions: [], vname: {}, items: new Map(), slots: [] }), groups.at(-1)) }
  ;(g.waiting ||= []).push(r)
}
for (const [id, p] of Object.entries(proposals)) if (!rows.some((r) => r.id === id) && !decisions[id]?.chosen) warnings.push(`${id}: a proposal with no assets.md row (not shown)`)

// ---- copy files, build the data ----
const copied = new Map()
function copy(f) {
  if (copied.has(f)) return copied.get(f)
  let r
  if (!existsSync(f)) { r = { missingFile: true }; warnings.push(`missing file ${relative(project, f)}`) }
  else {
    const size = statSync(f).size
    if (size > MAX) r = { tooBig: true, size }
    else {
      const buf = readFileSync(f), h = createHash("sha1").update(buf).digest("hex").slice(0, 8)
      const name = `${h}-${basename(f)}`
      if (!existsSync(join(out, "files", name))) copyFileSync(f, join(out, "files", name))
      const dark = /\.svg$/i.test(f) && (() => { const cols = [...buf.toString("utf8").matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?\s*(#[0-9a-f]{3,8}|white|black|[a-z]+)/gi)].map((m) => m[1].toLowerCase()).filter((c) => c !== "none" && c !== "currentcolor" && !c.startsWith("url")); return cols.length > 0 && cols.every((c) => /^(#fff(f{3})?|white|#fefefe)$/.test(c)) })()
      r = { src: "files/" + name, size, dark: dark || /(^|[-_.])(reverse|white|inverse|negative|on-dark)([-_.]|$)/i.test(basename(f)) }
    }
  }
  copied.set(f, r)
  return r
}
const KO_TOKENS = { logo: "로고", wordmark: "글자 로고", mark: "마크", photo: "사진", screen: "화면", shot: "화면", figure: "그림", icon: "아이콘", video: "영상", thumb: "썸네일", color: "컬러", reverse: "어두운 바탕용", black: "검정", short: "짧은", cover: "표지" }
const kindOf = (f) => (VIDEO.test(f) ? "video" : /\.svg$/i.test(f) ? "vector" : "image")
function niceName(f, hint, row) {
  let n = hint && !/^[a-z0-9-]+$/.test(hint) ? hint : null
  if (n && /^[A-Z0-9 ]+$/.test(n) && /logo|clients?/i.test(f)) n += " 로고"
  if (!n && row && proposals[row.id]?.title) {
    const same = row.paths.filter((p) => !p.includes("{") && !p.endsWith("/"))
    const num = basename(f).match(/(\d+)\.\w+$/)
    n = proposals[row.id].title.replace(/\s*(네|세|두|여러)\s*장$/, "") + (num && same.length !== 1 ? ` ${Number(num[1])}` : "")
  }
  if (!n) {
    const parts = basename(f, extname(f)).split(/[-_]/).filter(Boolean)
    n = parts.map((p) => KO_TOKENS[p.toLowerCase()] ?? p).join(" ")
  }
  if (n.length > 14 && row && proposals[row.id]?.title) n = proposals[row.id].title
  // say what kind of file it is when the name alone does not (서로CRM the mark, 서로CRM the screen)
  const KIND = [[/screens?|shots?/, "화면"], [/marks?/, "마크"], [/logos?|wordmark/, "로고"]]
  const kind = KIND.find(([re]) => relative(project, f).toLowerCase().split(/[\/\-_.]/).some((t) => re.test(t) && t.match(re)[0] === t))?.[1]
  if (kind && !n.includes(kind)) n += " " + kind
  if (/reverse|white/i.test(basename(f)) && !/어두운/.test(n)) n += " (어두운 바탕용)"
  return n.length > 22 ? n.slice(0, 21) + "…" : n
}
const data = groups.map((g) => {
  const tiles = []
  for (const [f, it] of g.items) {
    const c = copy(f), row = rowOfFile(f)
    const only = g.versions.length && !it.all && it.versions.size < g.versions.length ? [...it.versions].sort((a, b) => a - b) : null
    tiles.push({ state: "filled", name: niceName(f, it.name, row), path: relative(project, f), kind: kindOf(f), ...c, only })
  }
  tiles.sort((a, b) => (a.only ? 1 : 0) - (b.only ? 1 : 0))
  for (const r of g.waiting || []) {
    const p = proposals[r.id] || { options: [] }, chosen = decisions[r.id]?.chosen
    const o = p.options.find((x) => x.key === chosen) || p.options.find((x) => x.key === p.pick) || p.options[0]
    tiles.push({ state: chosen ? "waiting" : "proposal", name: p.title || r.id, sketch: o?.sketch || "", plan: o ? `${o.key}. ${o.title}` : "", shows: o?.shows || "", where: p.where || "" })
  }
  return { id: g.id, kind: g.kind, name: g.name, versions: g.versions.length, vname: g.vname, tiles }
})
// a part with no files still gets its place (the owner looks for it by name), with one quiet line
const textOnlyParts = []
const shown = data.filter((g) => g.tiles.length || g.kind === "part")

// ---- page ----
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB")
const CHIP = { filled: "채움", waiting: "기다림", proposal: "제안" }
const tileHtml = (g, t) => {
  const pic = t.state !== "filled" ? (t.sketch ? `<div class="sk" aria-hidden="true">${t.sketch}</div>` : `<div class="ph" aria-hidden="true"></div>`)
    : t.tooBig ? `<div class="ph">너무 큰 파일</div>` : t.missingFile ? `<div class="ph">파일 없음</div>`
    : t.kind === "video" ? `<video src="${esc(t.src)}" muted playsinline preload="metadata"></video>`
    : `<img src="${esc(t.src)}" alt="" loading="lazy">`
  const onlyTxt = t.only ? `${t.only.join(", ")}번 시안에서만` : ""
  const details = t.state === "filled"
    ? [onlyTxt && `<p>${esc(onlyTxt)}${t.only.length === 1 && g.vname[t.only[0]] ? ` · ${esc(g.vname[t.only[0]])}` : ""}</p>`, `<p class="path">${esc(t.path)}</p>`, t.size ? `<p class="dim">${kb(t.size)}${t.tooBig ? " · 3 MB가 넘어 여기엔 넣지 않았어요" : ""}</p>` : ""].join("")
    : [t.plan && `<p>정한 안: ${esc(t.plan)}</p>`, t.shows && `<p>${esc(t.shows)}</p>`, `<p class="dim">${t.state === "waiting" ? "회사에서 보내 주시면 바로 넣어요. 그림은 밑그림이에요." : "아직 고르지 않은 제안이에요. 그림은 밑그림이에요."}</p>`].join("")
  const hover = t.state === "filled" ? [onlyTxt, t.path].filter(Boolean).join(" · ") : t.plan
  return `<details class="tile ${t.state}${t.dark ? " dark" : ""}${t.only ? " only" : ""}"><summary title="${esc(hover)}"><div class="pic">${pic}${t.only ? `<span class="vbadge">${esc(t.only.length > 2 ? t.only.length + "개 시안" : t.only.join("·") + "번 시안")}</span>` : ""}</div><div class="cap"><span class="nm">${esc(t.name)}</span><span class="chip c-${t.state}">${CHIP[t.state]}</span></div></summary><div class="more">${details}</div></details>`
}
const count = (g, s) => g.tiles.filter((t) => t.state === s).length
const totalFiles = new Set(shown.flatMap((g) => g.tiles.filter((t) => t.state === "filled").map((t) => t.path))).size
const totalWait = shown.reduce((a, g) => a + count(g, "waiting") + count(g, "proposal"), 0)
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="dm-page" content="board"><title>${esc(title)}</title>
<style>
:root{--bg:#f6f6f8;--fg:#17171f;--muted:#6c6c78;--card:#fff;--line:rgba(20,20,40,.1);--tile:#eceef2;--accent:#2f5bff;--fill-bg:#e4f5ea;--fill-fg:#17703a;--wait-bg:#fff2d6;--wait-fg:#8a5a00;--prop-bg:#e6ecff;--prop-fg:#2f4fd0;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#121218;--fg:#ececf2;--muted:#9a9aa8;--card:#1b1b23;--line:rgba(255,255,255,.1);--tile:#262631;--accent:#7d97ff;--fill-bg:#183324;--fill-fg:#7ad79c;--wait-bg:#3a2d10;--wait-fg:#f3c766;--prop-bg:#1f2850;--prop-fg:#a9baff;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#121218;--fg:#ececf2;--muted:#9a9aa8;--card:#1b1b23;--line:rgba(255,255,255,.1);--tile:#262631;--accent:#7d97ff;--fill-bg:#183324;--fill-fg:#7ad79c;--wait-bg:#3a2d10;--wait-fg:#f3c766;--prop-bg:#1f2850;--prop-fg:#a9baff;color-scheme:dark}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 Pretendard,system-ui,-apple-system,sans-serif;word-break:keep-all;overflow-wrap:break-word}
.wrap{max-width:1180px;margin:0 auto;padding:0 16px}
header{padding:32px 0 8px}h1{margin:0 0 4px;font-size:26px;letter-spacing:-.02em}.sum{margin:0;color:var(--muted)}
nav{display:flex;flex-wrap:wrap;gap:6px;padding:14px 0 4px}nav a{font-size:13px;color:var(--fg);text-decoration:none;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:5px 11px}
section{padding:22px 0 6px;scroll-margin-top:12px}
.sh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 12px}.sh h2{margin:0;font-size:19px;letter-spacing:-.01em}.sh .n{font-size:13px;color:var(--muted)}.sh .tag{font-size:11.5px;font-weight:700;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:1px 6px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;align-self:start}
.tile summary{list-style:none;cursor:pointer;display:block}.tile summary::-webkit-details-marker{display:none}
.pic{position:relative;aspect-ratio:4/3;background:var(--tile);display:grid;place-items:center;overflow:hidden}
.pic img,.pic video{width:100%;height:100%;object-fit:contain;padding:10px;display:block}
.tile.dark .pic{background:#22222c}
.tile.waiting .pic,.tile.proposal .pic{background:repeating-linear-gradient(135deg,var(--tile) 0 10px,transparent 10px 20px)}
.sk{width:100%;height:100%;padding:8px;display:grid;place-items:center}.sk svg{width:100%;height:100%;max-height:100%;border-radius:8px;background:#fff}
.ph{font-size:12px;color:var(--muted)}
.vbadge{position:absolute;left:8px;top:8px;font-size:11px;font-weight:700;background:var(--card);color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:1px 6px}
.cap{display:flex;align-items:center;gap:6px;padding:8px 10px}.nm{flex:1;min-width:0;font-size:13.5px;font-weight:600;line-height:1.3}
.chip{flex:none;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px}.c-filled{background:var(--fill-bg);color:var(--fill-fg)}.c-waiting{background:var(--wait-bg);color:var(--wait-fg)}.c-proposal{background:var(--prop-bg);color:var(--prop-fg)}
.more{padding:0 10px 10px;font-size:12.5px;color:var(--muted)}.more p{margin:4px 0}.more .path{font:11.5px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}
.tile[open]{outline:2px solid var(--accent);outline-offset:-1px}
.none{margin:0;font-size:13.5px;color:var(--muted);background:var(--card);border:1px dashed var(--line);border-radius:12px;padding:12px 14px}
.textonly{margin:22px 0 40px;font-size:13.5px;color:var(--muted)}
@media (max-width:600px){h1{font-size:22px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
</style></head><body><div class="wrap">
<header><h1>${esc(title)}</h1><p class="sum">파일 ${totalFiles}개${totalWait ? ` · 기다리는 것 ${totalWait}개` : ""} · 그림을 누르면 자세히 보여요</p>
<nav aria-label="바로 가기">${shown.map((g) => `<a href="#${esc(g.id)}">${esc(g.name)}</a>`).join("")}</nav></header>
${shown.map((g) => { const f = count(g, "filled"), w = count(g, "waiting") + count(g, "proposal"); return `<section id="${esc(g.id)}"><div class="sh"><h2>${esc(g.name)}</h2>${g.kind === "part" ? `<span class="tag">부품 · 시안 ${g.versions}개</span>` : ""}<span class="n">${[f && `파일 ${f}`, w && `기다림 ${w}`].filter(Boolean).join(" · ")}</span></div>${g.tiles.length ? `<div class="grid">${g.tiles.map((t) => tileHtml(g, t)).join("")}</div>` : `<p class="none">그림 파일 없이 글자와 모양으로만 만들었어요.</p>`}</section>` }).join("\n")}
${[...textOnlyParts, ...textOnly].length ? `<p class="textonly">그림 파일 없이 글자와 모양으로만 만든 곳: ${esc([...textOnlyParts, ...textOnly].join(", "))}</p>` : ""}
</div></body></html>`
writeFileSync(join(out, "index.html"), html)
for (const w of warnings) console.warn("warning: " + w)
console.log(`wrote ${join(out, "index.html")}: ${shown.map((g) => `${g.name} ${count(g, "filled")}${count(g, "waiting") + count(g, "proposal") ? "+" + (count(g, "waiting") + count(g, "proposal")) + " waiting" : ""}`).join(", ")}${textOnlyParts.length + textOnly.length ? `; text only: ${[...textOnlyParts, ...textOnly].join(", ")}` : ""}`)
