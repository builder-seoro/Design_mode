// Builds index.html (서로 UI: every standard part, one page) and the plain-HTML Scroll for mocks.
// Run from library/:  npm run build   (or node build.mjs)
// Packages come from the same pinned set as every project's kit (skills/component-sources/kit/project/package.json
// and its lockfile), installed with npm ci into library/.kit/, so this page, the kit's previews and the plain-HTML
// Scroll are built from the same React, ui-sdk and GSAP.
import { readFileSync, writeFileSync } from "node:fs"
import { ensureKit, kitRequire } from "../skills/component-sources/kit/deps.mjs"

const here = (p) => new URL(p, import.meta.url)
const read = (p) => readFileSync(here(p), "utf8")
const kitDir = ensureKit(here(".kit").pathname)
const { build } = kitRequire(kitDir)("esbuild")
const mods = kitDir + "/node_modules"
const scrollTsx = read("../skills/scrolling/library/src/scroll.tsx")
const scrollCss = read("../skills/scrolling/library/src/scroll.css")
const motionTsx = read("../skills/motion/src/motion.tsx")
const motionDefaults = read("../skills/motion/src/defaults.ts")
const motionIntent = read("../skills/motion/src/wheel-intent.ts")
const ver = (pkg) => JSON.parse(readFileSync(`${mods}/${pkg}/package.json`, "utf8")).version
const common = {
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", legalComments: "none",
  nodePaths: [mods],
  alias: { react: `${mods}/react`, "react-dom": `${mods}/react-dom` },
}
const define = {
  "process.env.NODE_ENV": '"production"',
  __SCROLL_TSX__: JSON.stringify(scrollTsx), __SCROLL_CSS__: JSON.stringify(scrollCss),
  __MOTION_TSX__: JSON.stringify(motionTsx), __MOTION_DEFAULTS_TS__: JSON.stringify(motionDefaults),
  __MOTION_INTENT_TS__: JSON.stringify(motionIntent),
  __UI_SDK_VERSION__: JSON.stringify(ver("@ui-sdk/react")), __GSAP_VERSION__: JSON.stringify(ver("gsap")),
}
const banner = `/* React (MIT), ui-sdk ${ver("@ui-sdk/react")} (Apache-2.0, vercel-labs/ui) and GSAP ${ver("gsap")} (GreenSock standard licence, free to use) are bundled below. */\n`

const page = await build({ ...common, entryPoints: [here("src/main.tsx").pathname], define })
const js = page.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")
const html = read("template.html").replace("/*CSS*/", () => scrollCss + "\n" + read("src/app.css")).replace("/*JS*/", () => banner + js)
writeFileSync(here("index.html"), html)
console.log(`wrote library/index.html, ${(html.length / 1024).toFixed(0)} KB (packages from ${kitDir})`)

const solo = await build({ ...common, entryPoints: [here("../skills/scrolling/library/src/standalone.tsx").pathname], define: { "process.env.NODE_ENV": '"production"', __SCROLL_CSS__: JSON.stringify(scrollCss) } })
writeFileSync(here("../skills/scrolling/references/scroll-standalone.js"), `/* React (MIT) and ui-sdk ${ver("@ui-sdk/react")} (Apache-2.0) are bundled below. */\n` + solo.outputFiles[0].text)
console.log(`wrote skills/scrolling/references/scroll-standalone.js, ${(solo.outputFiles[0].text.length / 1024).toFixed(0)} KB`)
