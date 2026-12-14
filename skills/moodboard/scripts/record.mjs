// Record a reference site as video, so its motion can be watched frame by frame: load, wait for the intro, hover a
// few interactive things, then scroll down with real wheel input (so scroll-driven scenes, pinned sections and smooth
// scrolling run as they do for a visitor) at 1440×900. A log of the scroll position against the recording time goes
// beside the video, so a frame at 0:42 can be tied to the part of the page it shows.
// Usage: node record.mjs <url> <outdir> [seconds-per-screen=1.6] [startY=0] [name=recording]
//   NOHOVER=1   skip the hover step (some sites keep a hover menu open over the whole page)
//   MAXSEC=100  stop scrolling after this many seconds of scrolling
// -> <outdir>/<name>.webm and <outdir>/<name>-log.json. Read frames from the video (any frame extractor, at the times
// the log names); do not commit the video, it is large.
import { mkdirSync, renameSync, writeFileSync } from "node:fs"
import { launch, open } from "./browser.mjs"

const [, , url, out, pace = "1.6", startY = "0", name = "recording"] = process.argv
if (!url || !out) { console.error("usage: node record.mjs <url> <outdir> [seconds-per-screen] [startY] [name]"); process.exit(1) }
mkdirSync(out, { recursive: true })
const W = 1440, H = 900, MAX = 1000 * Number(process.env.MAXSEC || 100)
const b = await launch()
const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: out, size: { width: W, height: H } } })
const p = await ctx.newPage()
const t0 = Date.now(); const log = []; const mark = (m) => log.push({ t: +((Date.now() - t0) / 1000).toFixed(1), event: m })
const blocked = await open(p, url); mark("loaded (domcontentloaded)")
await p.waitForTimeout(7000); mark("intro wait over, start hovering")
await p.mouse.move(W / 2, H / 2, { steps: 20 }); await p.mouse.move(W * 0.75, H * 0.35, { steps: 25 }); await p.mouse.move(W * 0.3, H * 0.6, { steps: 25 })
// hover by moving the mouse, and only over things on the first screen: a locator hover scrolls the page to its element
for (const sel of process.env.NOHOVER ? [] : ["header a", "nav a", "a[class*=btn]", "button"]) {
  const box = await p.locator(sel).first().boundingBox({ timeout: 1500 }).catch(() => null)
  if (box && box.y >= 0 && box.y + box.height <= H) { await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 }); await p.waitForTimeout(700) }
}
if (+startY > 0) { for (let y = 0; y < +startY; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(120) } await p.waitForTimeout(1500); mark(`jumped to about ${startY}`) }
await p.mouse.move(720, 620); await p.waitForTimeout(600) // leave any hover menu before the scroll starts
if (!(+startY > 0)) { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800) }
mark("start scrolling"); const tScroll = Date.now()
const total = await p.evaluate(() => document.documentElement.scrollHeight)
const stepPx = 90, stepMs = Math.round(+pace * 1000 * stepPx / H)
let last = -1, same = 0
for (let i = 0; i < 1200; i++) {
  await p.mouse.wheel(0, stepPx); await p.waitForTimeout(stepMs)
  if (i % 12 === 0) {
    const y = await p.evaluate(() => Math.round(window.scrollY)); mark(`scrollY ${y}`)
    if (y === last) { if (++same >= 4) break } else same = 0
    last = y
  }
  if (Date.now() - tScroll > MAX) break
}
mark("end of scroll"); await p.waitForTimeout(1500)
const v = p.video(); await ctx.close(); const path = await v.path(); renameSync(path, `${out}/${name}.webm`)
writeFileSync(`${out}/${name}-log.json`, JSON.stringify({ url, recorded: new Date().toISOString().slice(0, 10), viewport: [W, H], page_height: total, blocked_hosts: [...blocked], log }, null, 1))
console.log("saved", `${out}/${name}.webm`, "page height", total, "events", log.length, blocked.size ? `blocked hosts: ${[...blocked].join(", ")}` : "")
await b.close()
