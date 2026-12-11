// Builds index.html (서로 UI: every standard part, one page) and the plain-HTML Scroll for mocks.
// Run from library/:  npm install && npm run build
import { build } from "esbuild"
import { readFileSync, writeFileSync } from "node:fs"

const here = (p) => new URL(p, import.meta.url)
const read = (p) => readFileSync(here(p), "utf8")
const scrollTsx = read("../skills/scrolling/library/src/scroll.tsx")
const scrollCss = read("../skills/scrolling/library/src/scroll.css")
const motionTsx = read("../skills/motion/src/motion.tsx")
const ver = (pkg) => JSON.parse(read(`node_modules/${pkg}/package.json`)).version
const common = {
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", legalComments: "none",
  nodePaths: [new URL("node_modules", import.meta.url).pathname],
  alias: { react: here("node_modules/react").pathname, "react-dom": here("node_modules/react-dom").pathname },
}
const define = {
  "process.env.NODE_ENV": '"production"',
  __SCROLL_TSX__: JSON.stringify(scrollTsx), __SCROLL_CSS__: JSON.stringify(scrollCss),
  __MOTION_TSX__: JSON.stringify(motionTsx), __UI_SDK_VERSION__: JSON.stringify(ver("@ui-sdk/react")), __GSAP_VERSION__: JSON.stringify(ver("gsap")),
}
const banner = `/* React (MIT), ui-sdk ${ver("@ui-sdk/react")} (Apache-2.0, vercel-labs/ui) and GSAP ${ver("gsap")} (GreenSock standard licence, free to use) are bundled below. */\n`

const page = await build({ ...common, entryPoints: [here("src/main.tsx").pathname], define })
const js = page.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")
const html = read("template.html").replace("/*CSS*/", () => scrollCss + "\n" + read("src/app.css")).replace("/*JS*/", () => banner + js)
writeFileSync(here("index.html"), html)
console.log(`wrote library/index.html, ${(html.length / 1024).toFixed(0)} KB`)

const solo = await build({ ...common, entryPoints: [here("../skills/scrolling/library/src/standalone.tsx").pathname], define: { "process.env.NODE_ENV": '"production"', __SCROLL_CSS__: JSON.stringify(scrollCss) } })
writeFileSync(here("../skills/scrolling/references/scroll-standalone.js"), `/* React (MIT) and ui-sdk ${ver("@ui-sdk/react")} (Apache-2.0) are bundled below. */\n` + solo.outputFiles[0].text)
console.log(`wrote skills/scrolling/references/scroll-standalone.js, ${(solo.outputFiles[0].text.length / 1024).toFixed(0)} KB`)
