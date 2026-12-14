// Capture a reference site for the moodboard: scroll frames at 1440×900 and as a phone (iPhone 13, 390 wide), plus
// the fonts, colours, heading sizes and animation libraries the page reports, and the hosts that failed to load (a
// capture with blocked hosts is incomplete: say so in analysis.md).
// Usage: node capture.mjs <url> <outdir>   -> <outdir>/desktop-NN.jpg, phone-NN.jpg, info.json
import { writeFileSync, mkdirSync } from "node:fs"
import { launch, open, devices } from "./browser.mjs"

const [, , url, out] = process.argv
if (!url || !out) { console.error("usage: node capture.mjs <url> <outdir>"); process.exit(1) }
mkdirSync(out, { recursive: true })
const b = await launch()
const failed = new Set()
async function run(name, ctxOpts, frames) {
  const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage()
  const blocked = await open(p, url)
  await p.waitForTimeout(9000) // let the intro animation finish
  for (const h of blocked) failed.add(h)
  const h = await p.evaluate(() => document.documentElement.scrollHeight)
  const vh = p.viewportSize().height
  const n = Math.min(frames, Math.ceil(h / vh))
  for (let i = 0; i < n; i++) {
    const y = Math.round((h - vh) * i / Math.max(1, n - 1))
    await p.mouse.wheel(0, 0); await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y)
    await p.waitForTimeout(1800)
    await p.screenshot({ path: `${out}/${name}-${String(i + 1).padStart(2, "0")}.jpg`, type: "jpeg", quality: 72 })
  }
  let info = null
  if (name === "desktop") info = await p.evaluate(() => {
    const fonts = new Set(), colors = {}, sizes = new Set()
    for (const el of document.querySelectorAll("h1,h2,h3,p,a,button,li,span")) {
      const cs = getComputedStyle(el); fonts.add(cs.fontFamily.split(",")[0].trim())
      colors[cs.color] = (colors[cs.color] || 0) + 1; if (/H1|H2/.test(el.tagName)) sizes.add(el.tagName + " " + cs.fontSize + "/" + cs.fontWeight + " ls " + cs.letterSpacing)
    }
    const libs = ["gsap", "ScrollTrigger", "Lenis", "THREE", "lottie", "barba", "Swiper", "LocomotiveScroll"].filter((k) => k in window)
    return {
      title: document.title, height: document.documentElement.scrollHeight, bg: getComputedStyle(document.body).backgroundColor,
      fonts: [...fonts], sizes: [...sizes].slice(0, 12), colors: Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 8), libs,
      canvases: document.querySelectorAll("canvas").length, videos: document.querySelectorAll("video").length,
      heads: [...document.querySelectorAll("h1,h2")].map((e) => e.innerText.trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 30),
      nav: [...document.querySelectorAll("nav a, header a")].map((a) => a.innerText.trim()).filter(Boolean).slice(0, 20),
    }
  })
  await ctx.close(); return { h, n, info }
}
const d = await run("desktop", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, 14)
const m = await run("phone", { ...devices["iPhone 13"] }, 8)
writeFileSync(`${out}/info.json`, JSON.stringify({ url, captured: new Date().toISOString().slice(0, 10), desktop: d, phone: { h: m.h, n: m.n }, blocked_hosts: [...failed] }, null, 1))
console.log(JSON.stringify({ desktop: [d.h, d.n], phone: [m.h, m.n], blocked: [...failed] }))
await b.close()
