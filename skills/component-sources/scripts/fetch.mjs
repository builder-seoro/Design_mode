// Copies React Bits (or any shadcn-registry) components into a variation, without the shadcn CLI.
//   node fetch.mjs <variation-dir> Aurora PillNav BlurText ...
// Takes the TypeScript + plain CSS variant (no Tailwind), writes src/components/<Name>/, and prints the npm packages to install.
// Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1 (Node >= 22.21).
import { mkdirSync, writeFileSync } from "node:fs"
import { join, basename } from "node:path"

const [dir, ...names] = process.argv.slice(2)
if (!dir || !names.length) { console.error("usage: node fetch.mjs <variation-dir> <Name> [Name...]"); process.exit(1) }
const deps = new Set()
for (const name of names) {
  const id = name.includes("/") ? name : `${name}-TS-CSS`
  const url = name.startsWith("http") ? name : `https://reactbits.dev/r/${id}.json`
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) { console.error(`${name}: ${r.status} at ${url}`); process.exitCode = 1; continue }
  const item = await r.json()
  const to = join(dir, "src/components", item.title || name)
  mkdirSync(to, { recursive: true })
  for (const f of item.files) writeFileSync(join(to, basename(f.path)), f.content)
  for (const d of item.dependencies || []) deps.add(d)
  // The registry does not always list what a file imports; read the imports too.
  for (const f of item.files)
    for (const m of f.content.matchAll(/from\s+['"]([^'".][^'"]*)['"]/g)) {
      const pkg = m[1].startsWith("@") ? m[1].split("/").slice(0, 2).join("/") : m[1].split("/")[0]
      if (!["react", "react-dom"].includes(pkg)) deps.add(pkg)
    }
  console.log(`${item.title}: ${item.files.map((f) => basename(f.path)).join(", ")}`)
}
const pkgs = [...new Set([...deps].map((d) => d.replace(/(.)@.*$/, "$1")))]
console.log(pkgs.length ? `install: npm --prefix <kit> install ${pkgs.join(" ")}` : "no extra packages")
