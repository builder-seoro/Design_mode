#!/usr/bin/env node
// Reads a part's source and lists every option it has as a knob, so none is forgotten; then checks the list is whole.
//   node part-knobs.mjs <part.jsx|tsx> --out <project>/.design/knobs/<Part>.json   draft the list, or add options new in the source
//   node part-knobs.mjs --check <folder or .json files> [--params .design/params.json]
// Run it from the project's root: "source" in the file is relative to it.
// The file is what the panel is built from:
//   { part, source, tab, tabMore?, knobs: { <option>: { label, more?, range:[min,max,step] | choices:{ "모여들기":"attract" } | switch:true | color:true } }, leftOut: { <option>: "why" } }
// A draft has empty labels and empty reasons on purpose: --check refuses them, so each option is either on the panel under
// a plain name or left out for a written reason. Exit 0 passes, 1 is refused, 2 could not run.
// kit/tune-standalone.mjs puts a copy of this file beside the panel it builds.
import fs from "node:fs"
import path from "node:path"

const stop = (m) => { console.error("could not run: " + m); process.exit(2) }
const read = (f) => { try { return fs.readFileSync(f, "utf8") } catch { stop(f + " cannot be read") } }
const PLUMBING = { className: "layout, not feel", style: "layout, not feel", children: "content", dpr: "drawing sharpness, not feel", pixelRatio: "drawing sharpness, not feel", maxDevicePixelRatio: "drawing sharpness, not feel", paused: "set by the page", rest: "passed through", ref: "passed through", key: "passed through" }

// Text from the bracket at i to its partner, strings and comments skipped.
function block(s, i) {
  let d = 0
  for (let k = i; k < s.length; k++) {
    const c = s[k]
    if (c === "'" || c === '"' || c === "`") { for (k++; k < s.length && s[k] !== c; k++) if (s[k] === "\\") k++ }
    else if (c === "/" && s[k + 1] === "/") { while (k < s.length && s[k] !== "\n") k++ }
    else if (c === "/" && s[k + 1] === "*") k = s.indexOf("*/", k + 2) + 1
    else if ("([{".includes(c)) d++
    else if (")]}".includes(c) && --d === 0) return s.slice(i + 1, k)
  }
  return ""
}
function split(s) {
  const out = []; let d = 0, from = 0
  for (let k = 0; k <= s.length; k++) {
    const c = s[k]
    if (c === "'" || c === '"' || c === "`") { for (k++; k < s.length && s[k] !== c; k++) if (s[k] === "\\") k++ }
    else if ("([{".includes(c ?? " ")) d++
    else if (")]}".includes(c ?? " ")) d--
    else if (k === s.length || (c === "," && !d)) { out.push(s.slice(from, k).trim()); from = k + 1 }
  }
  return out.filter(Boolean)
}

/** Every option of the part: { name: { value, options? } } from its destructured props. */
function optionsOf(file, part) {
  const s = read(file), found = []
  const heads = [/(?:const|let|var)\s+([A-Z]\w*)[^=;{]*=\s*(?:[\w.]+(?:<[^>]*>)?\(\s*)*(?:async\s*)?(?:function\s*\w*\s*)?\(\s*(?=\{)/g, /function\s+([A-Z]\w*)\s*(?:<[^>]*>)?\(\s*(?=\{)/g, /(?:const|let)\s+()(?=\{[^;]*?\}\s*(?::[^=]+)?=\s*(?:props|\w*[pP]rops)\b)/g]
  for (const h of heads) for (const m of s.matchAll(h)) found.push({ name: m[1], props: split(block(s, m.index + m[0].length).replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/[^\n]*/g, "$1")) })
  const pick = (part && found.find((f) => f.name === part)) || found.sort((a, b) => b.props.length - a.props.length)[0]
  if (!pick || !pick.props.length) stop(`no options found in ${file}: list them by hand in the knobs file, or name the part with --part`)
  const out = {}
  for (const p of pick.props) {
    if (p.startsWith("...")) { out.rest = {}; continue }
    const m = p.match(/^(\w+)\s*(?::\s*(\w+)\s*)?(?:=\s*([\s\S]+))?$/); if (!m) stop("cannot read this option: " + p.slice(0, 80))
    const [, name, alias, raw] = m; let value
    if (raw !== undefined) { const r = raw.trim(); if (r !== "undefined") try { value = JSON.parse(r.replace(/^'([\s\S]*)'$/, (_, t) => JSON.stringify(t)).replace(/'/g, '"').replace(/^(-?)\./, "$10.")) } catch { value = { code: r } } }
    const v = alias ?? name, opts = new Set()
    // the kinds a text option can take: a lookup table (EFFECTS[hoverEffect]), a comparison (motion === 'orbit'), a TS union
    for (const x of s.matchAll(new RegExp(`\\b([A-Za-z_]\\w*)\\[\\s*(?:\\w+\\.)?${v}\\b`, "g"))) {
      const t = s.match(new RegExp(`(?:const|let|var)\\s+${x[1]}\\b[^=]*=\\s*(?=\\{)`))
      if (t) for (const e of split(block(s, t.index + t[0].length))) { const k = e.match(/^['"]?([\w-]+)['"]?\s*(:|$)/); if (k) opts.add(k[1]) }
    }
    if (typeof value === "string") {
      for (const x of s.matchAll(new RegExp(`\\b${v}\\s*[!=]==?\\s*['"]([\\w-]+)['"]`, "g"))) opts.add(x[1])
      const sw = s.match(new RegExp(`switch\\s*\\(\\s*(?:\\w+\\.)?${v}\\s*\\)\\s*(?=\\{)`))
      if (sw) for (const x of block(s, sw.index + sw[0].length).matchAll(/case\s+['"]([\w-]+)['"]/g)) opts.add(x[1])
    }
    const u = s.match(new RegExp(`\\b${name}\\??\\s*:\\s*\\|?\\s*((?:['"][\\w-]+['"]\\s*\\|?\\s*){2,})`)); if (u) for (const x of u[1].matchAll(/['"]([\w-]+)['"]/g)) opts.add(x[1])
    if (opts.size && typeof value === "string") opts.add(value)
    out[name] = { value, ...(opts.size && { options: [...opts] }) }
  }
  return out
}

const COLOR = /^#[0-9a-f]{3,8}$|^(rgb|hsl)a?\(/i
const nice = (x) => { const p = 10 ** Math.floor(Math.log10(x)); return Number(([1, 2, 5, 10].find((k) => k * p >= x) * p).toPrecision(3)) }
/** A first control for an option. The range is a guess to correct by looking: where the effect still reads as itself. */
function control({ value, options }, name) {
  if (options) return { choices: Object.fromEntries(options.map((o) => [o, o])) }
  if (typeof value === "boolean") return { switch: true }
  if (name === "opacity") return { range: [0, 1, 0.01] }
  if (typeof value === "number") {
    const a = Math.abs(value), max = a === 0 ? 1 : nice(a * (a < 1 ? 2 : 3)), step = Number.isInteger(value) && a >= 5 ? Math.max(1, nice(max / 200)) : nice(max / 100)
    return { range: [value < 0 ? -max : 0, max, step] }
  }
  if (typeof value === "string" && COLOR.test(value)) return { color: true }
  return null
}

const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1] }
const params = flag("--params"), out = flag("--out"), partName = flag("--part")

if (!args.includes("--check")) {
  const src = args[0]; if (!src || !out) stop("usage: part-knobs.mjs <part source> --out <.design/knobs/Part.json>  |  --check <folder or files> [--params file]")
  const part = partName ?? path.basename(out, ".json"), opts = optionsOf(src, part)
  const file = fs.existsSync(out) ? JSON.parse(read(out)) : { part, source: path.relative(process.cwd(), src), tab: "", knobs: {}, leftOut: {} }
  const added = [], kinds = {}
  for (const [name, o] of Object.entries(opts)) {
    if (file.knobs[name] || name in file.leftOut) continue
    const c = name in PLUMBING ? null : control(o, name)
    if (c) (c.choices ? kinds : (file._new ??= {}))[name] = { label: "", ...c, _default: o.value }
    else file.leftOut[name] = PLUMBING[name] ?? ""
    added.push(name)
  }
  file.knobs = { ...file.knobs, ...kinds, ...file._new }; delete file._new // which motion first, then how much
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, JSON.stringify(file, null, 2) + "\n")
  console.log(`${out}: ${Object.keys(opts).length} options, ${added.length} new${added.length ? ": " + added.join(", ") : ""}`)
  process.exit(0)
}

const bad = [], files = args.filter((a) => a !== "--check").flatMap((f) => (!fs.existsSync(f) ? stop(f + " does not exist") : fs.statSync(f).isDirectory() ? fs.readdirSync(f).filter((n) => n.endsWith(".json")).map((n) => path.join(f, n)) : [f]))
if (!files.length) stop("give the knobs folder or files")
const P = params && JSON.parse(read(params)), seen = new Set()
let knobs = 0
for (const f of files) {
  const k = JSON.parse(read(f)), say = (m) => bad.push(`${k.part}: ${m}`), opts = optionsOf(k.source, k.part); seen.add(k.part)
  if (!k.tab?.trim()) say("the tab has no plain name")
  for (const [name, o] of Object.entries(opts)) if (!k.knobs[name] && !(name in k.leftOut)) say(`"${name}" is an option of the part but is neither on the panel nor left out with a reason${o.options ? ` (kinds: ${o.options.join(", ")})` : ""}`)
  for (const [name, why] of Object.entries(k.leftOut)) {
    if (!(name in opts)) say(`"${name}" is left out but the part has no such option`)
    if (!why?.trim()) say(`"${name}" is left out without a reason`)
    if (k.knobs[name]) say(`"${name}" is both on the panel and left out`)
  }
  for (const [name, c] of Object.entries(k.knobs)) {
    knobs++
    const o = opts[name]; if (!o) { say(`"${name}" is on the panel but the part has no such option`); continue }
    if (!c.label?.trim()) say(`"${name}" has no plain name`)
    else if (c.label.trim() === name) say(`"${name}" shows its code name; say what it does`)
    if (!(c.range || c.choices || c.switch || c.color)) say(`"${name}" has no control`)
    if (c.choices) {
      const have = Object.values(c.choices), missing = (o.options ?? []).filter((x) => !have.includes(x) && !(c.notOffered && x in c.notOffered))
      if (missing.length) say(`"${name}" does not offer ${missing.join(", ")} (add it, or give a reason in notOffered)`)
      if (have.length < 2) say(`"${name}" offers one kind only`)
      const raw = Object.entries(c.choices).filter(([l, v]) => l === v).map(([l]) => l); if (raw.length) say(`"${name}" shows code names: ${raw.join(", ")}`)
    } else if (o.options) say(`"${name}" has kinds (${o.options.join(", ")}) but is not a choice`)
    if (P) {
      const v = P.parts?.[k.part]?.[name]
      if (v === undefined) say(`"${name}" has no value in ${params} (parts.${k.part}.${name})`)
      else if (c.range && (v < c.range[0] || v > c.range[1])) say(`"${name}" is ${v}, outside its slider ${c.range[0]}–${c.range[1]}`)
      else if (c.choices && !Object.values(c.choices).includes(v)) say(`"${name}" is "${v}", which its choice does not offer`)
      else if (c.switch && typeof v !== "boolean") say(`"${name}" is a switch but its value is ${JSON.stringify(v)}`)
    }
  }
}
if (P) for (const part of Object.keys(P.parts ?? {})) if (!part.startsWith("_") && !seen.has(part)) bad.push(`${part}: in ${params} but it has no knobs file`)
if (bad.length) { console.error("REFUSED\n" + bad.map((b) => "- " + b).join("\n")); process.exit(1) }
console.log(`ok: every option of ${seen.size} part${seen.size > 1 ? "s" : ""} is on the panel (${knobs} knobs) or left out with a reason`)
