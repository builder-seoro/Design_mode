// Builds one catalog of components the run may use, from every source this session can reach.
//   node catalog.mjs <out-dir>      writes <out-dir>/catalog.json and <out-dir>/catalog.md
// Sources: React Bits (shadcn registry at reactbits.dev), shadcn/ui (ui.shadcn.com), Astryx (its CLI), and the motion
// sources in references/sources.json: Magic UI, Motion Primitives, Cult UI and Eldora UI from their registries (read from
// their GitHub repositories on raw.githubusercontent.com), Animata, Animate UI and Codrops from references/curated-parts.json.
// Sources marked "not usable" there (Aceternity UI) are listed in the status with the reason, never as parts.
// Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1 (Node >= 22.21): Node's fetch ignores HTTPS_PROXY otherwise.
// Node's fetch also needs the proxy's CA when the proxy re-signs HTTPS: NODE_EXTRA_CA_CERTS=<the environment's CA bundle>
// (the same file curl or git is configured with). Without it the sources show as unreachable with a certificate error.
// A source that cannot be reached is listed as unreachable, not skipped silently.
import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

// The Astryx CLI version is written in one place, references/mcp.json (its MCP server's npx line); read it from there.
const REFS = join(dirname(fileURLToPath(import.meta.url)), "../references")
const MCP = JSON.parse(readFileSync(join(REFS, "mcp.json"), "utf8"))
const SOURCES = JSON.parse(readFileSync(join(REFS, "sources.json"), "utf8"))
const CURATED = JSON.parse(readFileSync(join(REFS, "curated-parts.json"), "utf8")).parts
const ASTRYX_CLI = MCP.mcpServers.astryx.args.find((a) => a.startsWith("@astryxdesign/cli"))
const out = process.argv[2] || ".design/components"
mkdirSync(out, { recursive: true })

const ROLES = [
  ["sound", /^Sound/],
  ["background", /background|aurora|beams|galaxy|particles|plasma|silk|waves|noise|grain|veil|rays|lightning|threads|iridescence|dither|orb|prism|ether|hyperspeed|grid scan|field|mesh|backdrop/i],
  ["navigation", /nav|menu|dock|sidebar|breadcrumb|tabs?\b|header|app ?shell|command palette|pagination/i],
  ["text", /text|heading|letter|word|type|title|count ?up|counter/i],
  ["button", /button|toggle|switch|chip|check|radio|slider|segment|select|input|rating/i],
  ["card", /card|bento|tile|panel|profile/i],
  ["gallery", /gallery|carousel|masonry|slider|stack|posters|images?|logo ?loop|marquee/i],
  ["cursor", /cursor|crosshair|trail|spark|hover/i],
  ["scroll", /scroll/i],
  ["layout", /layout|grid|stack|container|divider|section|template/i],
  ["feedback", /toast|tooltip|dialog|modal|popover|alert|loader|progress|spinner|badge|status/i],
]
const roleOf = (t, d) => (ROLES.find(([, re]) => re.test(t) || re.test(d)) || ["other"])[0]

const get = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status}`)
  return r.json()
}
const items = []
const status = []
// fetch() hides the reason in e.cause; a certificate error means NODE_EXTRA_CA_CERTS, a refused host means the network.
const why = (e) => { const c = e?.cause?.code || e?.cause?.message || ""; return /CERT|SELF_SIGNED|UNABLE_TO_VERIFY/i.test(c) ? `${c}: set NODE_EXTRA_CA_CERTS to the proxy's CA bundle` : [e.message, c].filter(Boolean).join(": ") }

try {
  const reg = await get("https://reactbits.dev/r/registry.json")
  const seen = new Map()
  for (const i of reg.items) {
    const v = seen.get(i.title) || { source: "react-bits", name: i.title, description: i.description || "", variants: [], deps: new Set() }
    v.variants.push(i.name)
    for (const d of i.dependencies || []) v.deps.add(d)
    seen.set(i.title, v)
  }
  for (const v of seen.values())
    items.push({ ...v, deps: [...v.deps], role: roleOf(v.name, v.description), install: `@react-bits/${v.name}-TS-CSS`, demo: "https://reactbits.dev", redistribute: false, licence: "MIT + Commons Clause (use in a site or product is allowed; selling the component itself is not)" })
  status.push(`react-bits: ${seen.size} components`)
} catch (e) { status.push(`react-bits: unreachable (${why(e)})`) }

try {
  const idx = await get("https://ui.shadcn.com/r/index.json")
  for (const i of idx.filter((x) => x.type === "registry:ui"))
    items.push({ source: "shadcn", name: i.name, description: i.description || "", role: roleOf(i.name, i.description || ""), install: i.name, deps: i.dependencies || [], licence: "MIT" })
  status.push(`shadcn: ${idx.filter((x) => x.type === "registry:ui").length} components`)
} catch (e) { status.push(`shadcn: unreachable (${why(e)}); allow ui.shadcn.com to include it`) }

try {
  const raw = execFileSync("npx", ["-y", ASTRYX_CLI, "component", "--list", "--detail", "compact", "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 180000 })
  const data = JSON.parse(raw).data
  const comps = data.components || data
  const list = Array.isArray(comps) ? comps : Object.values(comps).flat()
  for (const c of list)
    items.push({ source: "astryx", name: c.name, description: c.description || "", role: roleOf(c.name, c.description || ""), install: c.import || `@astryxdesign/core/${c.name}`, deps: ["@astryxdesign/core"], licence: "MIT" })
  status.push(`astryx: ${list.length} components`)
} catch (e) { status.push(`astryx: unreachable (${String(e.message).split("\n")[0]})`) }

// Motion sources with a shadcn-style registry. Install name is "<prefix>:<name>" for fetch.mjs.
const pascal = (n) => n.replace(/(^|[-_ ])(\w)/g, (_, __, c) => c.toUpperCase())
for (const s of SOURCES.sources.filter((x) => x.registry)) {
  try {
    const reg = await get(s.registry)
    const list = (reg.items || reg).filter((i) => (s.types || ["registry:ui"]).includes(i.type))
    for (const i of list)
      items.push({ source: s.id, name: pascal(i.name), description: i.description || "", role: roleOf(i.name.replace(/-/g, " "), i.description || ""), install: `${s.prefix}:${i.name}`, deps: i.dependencies || [], licence: s.licence, redistribute: s.redistribute, needs: s.needs })
    status.push(`${s.id}: ${list.length} components (${s.verdict}; ${s.licenceLine.split(" / ")[0]})`)
  } catch (e) { status.push(`${s.id}: unreachable (${why(e)}); allow raw.githubusercontent.com to include it`) }
}
// Curated parts (no registry): names and addresses only; fetch.mjs downloads them at use.
for (const s of SOURCES.sources.filter((x) => x.curated)) {
  const list = CURATED.filter((p) => p.source === s.id)
  for (const p of list)
    items.push({ source: s.id, name: p.name, description: p.ko, role: p.role, install: `${s.prefix}:${p.name}`, deps: (p.needs || []).filter((d) => d !== "tailwind"), licence: s.licence, redistribute: s.redistribute, needs: (p.needs || []).join(", "), url: p.repo || s.raw + p.path })
  status.push(`${s.id}: ${list.length} curated parts (${s.verdict}; ${s.licenceLine.split(" / ")[0]}; fetched at use)`)
}
for (const s of SOURCES.sources.filter((x) => !x.registry && !x.curated))
  status.push(`${s.id}: ${s.verdict} — ${s.terms}`)

writeFileSync(join(out, "catalog.json"), JSON.stringify({ built: new Date().toISOString(), status, items }, null, 2))
const byRole = {}
for (const i of items) (byRole[i.role] ||= []).push(i)
let md = `# Component catalog\n\nBuilt ${new Date().toISOString().slice(0, 10)}.\n\n${status.map((s) => `- ${s}`).join("\n")}\n`
for (const [role, list] of Object.entries(byRole).sort()) {
  md += `\n## ${role} (${list.length})\n\n`
  for (const i of list.sort((a, b) => a.name.localeCompare(b.name))) md += `- **${i.name}** · ${i.source}${i.redistribute === false ? " (fetch at use; never into the pack)" : ""} · \`${i.install}\` · ${i.description.replace(/\s+/g, " ").slice(0, 110)}\n`
}
writeFileSync(join(out, "catalog.md"), md)
console.log(status.join("\n"))
console.log(`wrote ${join(out, "catalog.json")} and catalog.md, ${items.length} items`)
