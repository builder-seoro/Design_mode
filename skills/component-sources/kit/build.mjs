// Builds one variation: <dir>/src/main.tsx (+ every CSS it imports) -> <dir>/index.html, one file that opens from disk.
//   node build.mjs <variation-dir> [--title "..."]
// Install the kit once (npm install here), then any package a component needs (fetch.mjs prints them).
// The Scroll component is importable as "@design-mode/scroll"; the nearest assets/ folder as "@assets".
import { build } from "esbuild"
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { join, resolve, dirname } from "node:path"

const args = process.argv.slice(2)
const dir = resolve(args[0] || ".")
const title = args.includes("--title") ? args[args.indexOf("--title") + 1] : "Variation"
// --production: the real site. Previews (the default) show full motion even under reduce motion; production never does.
const production = args.includes("--production")
const kit = new URL(".", import.meta.url).pathname
const scroll = resolve(kit, "../../scrolling/library/src/scroll.tsx")
const entry = join(dir, "src/main.tsx")
// "@assets/x.png" resolves to the nearest folder named assets above the variation, so imports survive a move
// between variations/, converged/ and the site (the AIMakingSpace test run broke its image paths that way).
let assetsDir = null
for (let d = dir; d !== dirname(d); d = dirname(d)) { if (existsSync(join(d, "assets"))) { assetsDir = join(d, "assets"); break } }
if (!existsSync(entry)) { console.error(`no ${entry}`); process.exit(1) }

const res = await build({
  entryPoints: [entry],
  bundle: true, minify: true, write: false, outdir: "out", format: "iife", target: "es2020",
  jsx: "automatic", legalComments: "none", loader: { ".png": "dataurl", ".jpg": "dataurl", ".svg": "dataurl", ".woff2": "dataurl" },
  nodePaths: [join(kit, "node_modules")],
  // One React for everything: a component package that brings its own copy breaks hooks.
  alias: { "@design-mode/scroll": scroll, "@design-mode/tune": join(kit, "tune.tsx"), ...(assetsDir ? { "@assets": assetsDir } : {}), "@design-mode/motion": join(kit, "motion.tsx"), react: join(kit, "node_modules/react"), "react-dom": join(kit, "node_modules/react-dom") },
  define: { "process.env.NODE_ENV": '"production"', __DM_PREVIEW__: production ? "false" : "true" },
})
const js = res.outputFiles.find((f) => f.path.endsWith(".js"))?.text.replace(/<\/script/gi, "<\\/script") || ""
const css = res.outputFiles.filter((f) => f.path.endsWith(".css")).map((f) => f.text).join("\n")
const scrollCss = readFileSync(resolve(kit, "../../scrolling/library/src/scroll.css"), "utf8")
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>html,body{margin:0}\n${scrollCss}\n${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`
writeFileSync(join(dir, "index.html"), html)
console.log(`wrote ${join(dir, "index.html")}, ${(html.length / 1024).toFixed(0)} KB`)
