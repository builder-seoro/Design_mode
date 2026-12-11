// Builds ../references/library.html: React + ui-sdk bundled into one page with the styles inlined.
// Run from library/:  npm install && npm run build
import { build } from "esbuild"
import { readFileSync, writeFileSync } from "node:fs"

const here = (p) => new URL(p, import.meta.url)
const tsx = readFileSync(here("src/scroll.tsx"), "utf8")
const css = readFileSync(here("src/scroll.css"), "utf8")
const version = JSON.parse(readFileSync(here("node_modules/@ui-sdk/react/package.json"), "utf8")).version

const out = await build({
  entryPoints: [new URL("src/main.tsx", import.meta.url).pathname],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  legalComments: "none",
  define: {
    "process.env.NODE_ENV": '"production"',
    __SCROLL_TSX__: JSON.stringify(tsx),
    __SCROLL_CSS__: JSON.stringify(css),
    __UI_SDK_VERSION__: JSON.stringify(version),
  },
})
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")
const styles = css + "\n" + readFileSync(here("src/app.css"), "utf8")
const banner = `/* React (MIT) and ui-sdk ${version} (Apache-2.0, vercel-labs/ui) are bundled below. */\n`
const page = readFileSync(here("template.html"), "utf8").replace("/*CSS*/", () => styles).replace("/*JS*/", () => banner + js)
writeFileSync(here("../references/library.html"), page)
console.log(`wrote references/library.html, ${(page.length / 1024).toFixed(0)} KB`)

// ../references/scroll-standalone.js: the same Scroll for plain HTML mocks.
const solo = await build({
  entryPoints: [new URL("src/standalone.tsx", import.meta.url).pathname],
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"', __SCROLL_CSS__: JSON.stringify(css) },
})
writeFileSync(here("../references/scroll-standalone.js"), banner + solo.outputFiles[0].text)
console.log(`wrote references/scroll-standalone.js, ${(solo.outputFiles[0].text.length / 1024).toFixed(0)} KB`)
