#!/usr/bin/env node
// Refuses a tuning copy whose panel is not Design mode's own, and a production build that still carries one.
//   node check-panel.mjs <tuning copy: folder or URL> [--always-on]   the panel must be ours and work
//        [--knobs <.design/knobs>]   and every knob in those files (part-knobs.mjs) must be on it, by its plain name
//   node check-panel.mjs <production build: folder or URL> --production   no panel may be left
//   node check-panel.mjs --file <tune-panel.js>                       the built panel is unchanged since it was built
// --always-on: the copy shows the panel without ?tune (a page where the address's query does not reach the script).
// Exit 0 passes, 1 is refused (each reason on its own line), 2 could not run. "Could not run" is not a pass.
// kit/tune-standalone.mjs puts a copy of this file beside the panel it builds, so a project can run it on its own.
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import http from "node:http"
import fs from "node:fs"
import path from "node:path"

const MARK = "DESIGN_MODE_TUNE_PANEL" // a string in the panel's code (kit/tune-standalone.tsx), so bundlers keep it
const args = process.argv.slice(2)
const has = (f) => args.includes(f)
const bad = []
const finish = () => { if (bad.length) { console.error("REFUSED\n" + bad.map((b) => "- " + b).join("\n")); process.exit(1) } console.log("ok: " + what) }
const stop = (m) => { console.error("could not run: " + m); process.exit(2) }
let what = ""

if (has("--file")) {
  const f = args[args.indexOf("--file") + 1], side = f + ".sha256"
  what = "the panel file is as built"
  if (!fs.existsSync(f)) bad.push(`${f} is missing: build it with kit/tune-standalone.mjs`)
  else if (!fs.existsSync(side)) bad.push(`${side} is missing: this file was not made by kit/tune-standalone.mjs`)
  else if (fs.readFileSync(side, "utf8").trim() !== createHash("sha256").update(fs.readFileSync(f)).digest("hex")) bad.push(`${f} was changed by hand: rebuild it with kit/tune-standalone.mjs`)
  finish(); process.exit(0)
}

const ki = args.indexOf("--knobs"), knobsAt = ki < 0 ? null : args.splice(ki, 2)[1]
let wanted = []
if (knobsAt !== null) try {
  const fs1 = fs.statSync(knobsAt).isDirectory() ? fs.readdirSync(knobsAt).filter((n) => n.endsWith(".json")).map((n) => path.join(knobsAt, n)) : [knobsAt]
  wanted = fs1.flatMap((f) => Object.values(JSON.parse(fs.readFileSync(f, "utf8")).knobs).map((k) => ({ label: k.label, choices: Object.keys(k.choices ?? {}) })))
  if (!wanted.length) stop("no knobs in " + knobsAt)
} catch (e) { stop("--knobs: " + e.message) }
const target = args.find((a) => !a.startsWith("--"))
if (!target) stop("give a folder or a URL")
const production = has("--production")
what = production ? "no tuning panel in the production build" : "the tuning copy uses Design mode's panel and it works"
const isUrl = /^https?:/.test(target)
if (!isUrl && !fs.existsSync(target)) stop(target + " does not exist")

if (production && !isUrl) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
  const files = walk(target).filter((f) => /\.(m?js|html)$/.test(f))
  if (!files.length) stop("no .js or .html files in " + target)
  for (const f of files) if (fs.readFileSync(f, "utf8").includes(MARK)) bad.push(`the panel's code is in ${path.relative(target, f)}`)
  if (!fs.existsSync(path.join(target, "index.html"))) { finish(); process.exit(0) } // a script folder such as .next/static
}

let chromium
for (const from of [path.join(process.cwd(), "x.js"), import.meta.url, ...(process.env.NODE_PATH ?? "").split(":").filter(Boolean).map((p) => path.join(p, "x.js"))]) {
  for (const n of ["playwright", "@playwright/test"]) if (!chromium) try { chromium = createRequire(from)(n).chromium } catch {}
}
if (!chromium) stop("Playwright not found (install it in the project, or set NODE_PATH)")

let base = target, server
if (!isUrl) {
  const T = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", svg: "image/svg+xml", webp: "image/webp", png: "image/png", jpg: "image/jpeg", woff2: "font/woff2", json: "application/json" }
  const root = path.resolve(target)
  server = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(new URL(q.url, "http://x").pathname))
    if (f.endsWith(path.sep)) f = path.join(f, "index.html")
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end() }
    r.setHeader("content-type", T[f.split(".").pop()] ?? "application/octet-stream"); fs.createReadStream(f).pipe(r)
  })
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok))
  base = `http://127.0.0.1:${server.address().port}/`
}
const withTune = (u) => { const x = new URL(u); x.searchParams.set("tune", ""); return x.toString() }

const browser = await chromium.launch()
const open = async (url) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  page.setDefaultTimeout(5000)
  const res = await page.goto(url, { waitUntil: "load", timeout: 30000 })
  if (res && res.status() >= 400) throw new Error(url + " answered " + res.status())
  await page.waitForSelector(".dm-tune", { timeout: 4000 }).catch(() => {})
  return page
}
// Controls floating over the page that are not in our panel: a panel someone drew.
const foreign = (page) => page.evaluate(() => {
  const n = new Map()
  for (const i of document.querySelectorAll('input[type=range],input[type=number],[role=slider]')) {
    if (i.closest(".dm-tune")) continue
    for (let e = i; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed") { n.set(e, (n.get(e) ?? 0) + 1); break }
  }
  return [...n].filter(([, c]) => c >= 2).map(([e, c]) => `<${e.tagName.toLowerCase()} class="${e.className}"> with ${c} controls`)
})

try {
  if (!production && !has("--always-on")) {
    const p = await open(base)
    if (await p.locator(".dm-tune").count()) bad.push("the panel shows without ?tune in the address")
    await p.close()
  }
  const p = await open(withTune(base))
  for (const f of await foreign(p)) bad.push(`a tuning panel that is not Design mode's: ${f}`)
  const ours = await p.locator(".dm-tune").count()
  if (production) { if (ours) bad.push("the panel opens in the production build") }
  else if (ours !== 1) bad.push(`Design mode's panel is on the page ${ours} times, not once: use @design-mode/tune, or kit/tune-standalone.mjs outside the kit`)
  else {
    const launch = p.locator(".dm-launch")
    if (await launch.count()) await launch.click()
    const tabs = p.locator(".dm-tabs-seg [role=radio]"), n = await tabs.count()
    const shown = []
    if (n > 5) bad.push(`${n} tabs; at most 5 fit`)
    for (let i = 0; i < Math.max(1, n); i++) {
      if (n) { await tabs.nth(i).click(); await p.waitForTimeout(150) }
      const name = n ? (await tabs.nth(i).textContent()).trim() : "the panel"
      const r = await p.evaluate((i) => {
        const at = (sel) => { const e = document.querySelector(sel); if (!e) return false; const b = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) }
        const rows = [...document.querySelectorAll(".dm-tune .dm-row-k")], last = rows.at(-1), foot = document.querySelector(".dm-foot")
        const tab = document.querySelectorAll(".dm-tabs-seg [role=radio]")[i]
        const buttons = at(".dm-foot .dm-primary") && at(".dm-foot button")
        last?.scrollIntoView({ block: "end" })
        return {
          rows: rows.length, buttons, reach: !last || !foot || last.getBoundingClientRect().bottom <= foot.getBoundingClientRect().top + 1,
          cut: !!tab && tab.scrollWidth > tab.clientWidth,
          text: rows.map((x) => ({ name: x.querySelector(".dm-name")?.textContent ?? "", all: [...x.querySelectorAll("[role=radio]")].map((b) => b.textContent.trim()), cut: [...x.querySelectorAll("[role=radio]")].some((b) => b.scrollWidth > b.clientWidth + 1) })),
          raw: rows.map((x) => x.querySelector(".dm-name")?.textContent ?? "").filter((t) => /^[a-z][\w]*(\.\w+)+$/i.test(t)),
          curves: [...document.querySelectorAll(".dm-tune .dm-text")].filter((x) => /cubic-bezier|^\s*[\d.]+\s*,/.test(x.value)).length,
        }
      }, i)
      shown.push(...r.text)
      for (const t of r.text) if (t.cut) bad.push(`"${name}" › "${t.name}": a choice's name is cut off; shorten it`)
      if (!r.rows) bad.push(`"${name}" has no controls`)
      if (!r.buttons) bad.push(`"${name}": the buttons at the bottom are covered`)
      if (!r.reach) bad.push(`"${name}": the last control cannot be scrolled to`)
      if (r.cut) bad.push(`the tab name "${name}" is cut off`)
      if (r.raw.length) bad.push(`"${name}" shows code names: ${r.raw.join(", ")}`)
      if (r.curves) bad.push(`"${name}" shows a curve as text; offer curve ids so it is drawn`)
    }
    // the panel moves a note in brackets out of the name, so compare the part before it
    const bare = (t) => t.replace(/\s*\(.*$/, "").trim()
    for (const w of wanted) {
      const on = shown.find((t) => bare(t.name) === bare(w.label))
      if (!on) bad.push(`"${w.label}" is in the knobs file but not on the panel`)
      else for (const c of w.choices) if (!on.all.includes(c)) bad.push(`"${w.label}" does not offer "${c}" on the panel`)
    }
    if (n) await tabs.first().click()
    const val = p.locator(".dm-tune .dm-val").first()
    if (!bad.length && await val.count()) {
      const before = await val.textContent()
      await p.locator(".dm-tune input[type=range]").first().focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(150)
      if ((await val.textContent()) === before) bad.push("the first slider does not move its value")
      await p.locator(".dm-foot .dm-primary").click(); await p.waitForTimeout(150)
      if (!(await p.locator(".dm-dump").inputValue()).trim().replace(/^\[\]$/, "")) bad.push("copy gives nothing after a change")
    }
  }
} catch (e) { await browser.close(); server?.close(); stop(e.message.split("\n")[0]) }
await browser.close(); server?.close()
finish()
