// Measure a reference site's motion in numbers, so a part can be rebuilt from them instead of from a guess.
// It drives the page as a visitor does (hover a few things, then scroll with real wheel input at 1440×900, six
// notches then a 0.9 s rest, again and again) and logs, while it does:
//   1. every CSS transition and animation declared in the stylesheets (duration | curve)
//   2. every Web Animations call (duration, curve, properties): libraries hand springs to it as linear(...) lists
//   3. every inline style the page's scripts write, frame by frame (transform, opacity, scale, translate): springs
//      driven from JavaScript. Each burst of writes on one element is fitted: overshoot past the target gives the
//      damping ratio, time to the first peak gives the response (seconds), the same two numbers a spring solver takes
//   4. the page's scroll structure: elements wider than the window and sticky elements, their position at every rest.
//      A wide element that stays put while the page scrolls is a pinned section; if it also moves sideways, vertical
//      scroll drives a horizontal strip (px sideways per px scrolled)
// Motion that continues during the rests is time-driven; motion that stops with the scroll is scroll-linked.
// Usage: node measure.mjs <url> <outdir>   -> <outdir>/measure.json; then motion.mjs turns it into motion.json
//   SCROLLS=140  rests at most;  LIMIT=120000  style writes at most (a busy hero can fill it before the page ends)
import { writeFileSync, mkdirSync } from "node:fs"
import { launch, open } from "./browser.mjs"

const [, , url, out] = process.argv
if (!url || !out) { console.error("usage: node measure.mjs <url> <outdir>"); process.exit(1) }
mkdirSync(out, { recursive: true })
const LIMIT = Number(process.env.LIMIT || 120000), SCROLLS = Number(process.env.SCROLLS || 140)
const b = await launch()
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
await p.addInitScript((LIMIT) => {
  window.__waapi = []; window.__st = []; window.__ids = new WeakMap(); window.__desc = {}; let n = 0
  window.__idOf = (el) => { let i = window.__ids.get(el); if (!i) { i = ++n; window.__ids.set(el, i); const r = el.getBoundingClientRect()
    const cls = el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || ""
    window.__desc[i] = { tag: el.tagName, cls: String(cls).slice(0, 40), text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) } } return i }
  const start = () => new MutationObserver((ms) => { const t = Math.round(performance.now() * 10) / 10; const y = Math.round(scrollY)
    for (const m of ms) { if (window.__st.length > LIMIT) return; const el = m.target; const s = el.style; if (!s) continue
      if (!s.transform && !s.opacity && !s.translate && !s.scale) continue
      window.__st.push([t, window.__idOf(el), s.transform || "", s.opacity || "", y, s.scale || "", s.translate || ""]) } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["style"], subtree: true })
  if (document.documentElement) start(); else document.addEventListener("readystatechange", start, { once: true })
  const orig = Element.prototype.animate
  Element.prototype.animate = function (kf, opt) {
    try {
      const o = typeof opt === "number" ? { duration: opt } : (opt || {})
      const props = Array.isArray(kf) ? [...new Set(kf.flatMap((k) => Object.keys(k)))] : Object.keys(kf || {})
      const cls = this.className && this.className.baseVal !== undefined ? this.className.baseVal : this.className || ""
      window.__waapi.push({ tag: this.tagName, cls: String(cls).slice(0, 60), duration: o.duration, delay: o.delay || 0, easing: (o.easing || "linear").slice(0, 400), props: props.filter((k) => !["offset", "easing", "composite"].includes(k)), kf: JSON.stringify(kf).slice(0, 300) })
    } catch (e) {}
    return orig.call(this, kf, opt)
  }
}, LIMIT)
const blocked = await open(p, url); await p.waitForTimeout(6000)
await p.evaluate(() => {
  // running animations, sampled every frame
  window.__seen = new Map(); const t0 = performance.now()
  const tick = () => {
    const t = Math.round(performance.now() - t0)
    for (const a of document.getAnimations()) {
      const el = a.effect && a.effect.target; if (!el) continue
      const tm = a.effect.getComputedTiming(); const kind = a.constructor.name
      const cls = el.className && el.className.baseVal === undefined ? String(el.className).slice(0, 50) : ""
      const key = kind + "|" + (a.animationName || a.transitionProperty || "") + "|" + el.tagName + "." + cls + "|" + tm.duration + "|" + tm.easing
      if (!window.__seen.has(key)) window.__seen.set(key, { kind, name: a.animationName || a.transitionProperty || "", el: el.tagName, cls, duration: tm.duration, delay: tm.delay, easing: (tm.easing || "").slice(0, 400), iterations: tm.iterations, firstSeen: t, count: 0 })
      window.__seen.get(key).count++
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  // scroll structure: every visible block (not position:fixed), its place on screen at each rest
  window.__scene = []; const fixed = new WeakMap()
  const isFixed = (el) => { if (!fixed.has(el)) { let f = false; for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed") { f = true; break } fixed.set(el, f) } return fixed.get(el) }
  window.__sample = () => {
    const vh = innerHeight, vw = innerWidth, y = Math.round(scrollY), row = { y, els: [] }
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect()
      if (r.width < 200 || r.height < 120 || r.bottom < 0 || r.top > vh || r.right < -2 * vw || r.left > 3 * vw || isFixed(el)) continue
      row.els.push([window.__idOf(el), Math.round(r.top), Math.round(r.left), Math.round(r.width), Math.round(r.height)])
      if (row.els.length > 2000) break
    }
    window.__scene.push(row)
  }
})
// hover only what is on the first screen: hovering something lower scrolls the page to it, and the scroll pass
// below must start at the top
for (const sel of ["a[href]", "button", "[role=button]"]) {
  const els = p.locator(sel); const n = Math.min(await els.count(), 30); let done = 0
  for (let i = 0; i < n && done < 6; i++) { const box = await els.nth(i).boundingBox().catch(() => null)
    if (!box || box.y < 0 || box.y + box.height > 900 || box.width < 4) continue
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 }); await p.waitForTimeout(350); done++ }
}
await p.mouse.move(720, 620)
await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1500)
const total = await p.evaluate(() => document.documentElement.scrollHeight)
await p.evaluate(() => window.__sample())
for (let i = 0; i < SCROLLS; i++) {
  for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(16) }
  await p.waitForTimeout(900)
  await p.evaluate(() => window.__sample())
  if (await p.evaluate(() => window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4)) break
}
await p.waitForTimeout(1200)
const result = await p.evaluate(() => {
  const cs = (el) => getComputedStyle(el)
  const pick = (sel, n = 8) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent && e.innerText && e.innerText.trim()).slice(0, n)
  const type = pick("h1,h2,h3", 14).map((e) => ({ tag: e.tagName, text: e.innerText.trim().replace(/\s+/g, " ").slice(0, 50), size: cs(e).fontSize, weight: cs(e).fontWeight, lh: cs(e).lineHeight, ls: cs(e).letterSpacing, family: cs(e).fontFamily.split(",")[0], color: cs(e).color }))
  const body = pick("p", 6).map((e) => ({ size: cs(e).fontSize, weight: cs(e).fontWeight, lh: cs(e).lineHeight, color: cs(e).color, family: cs(e).fontFamily.split(",")[0] }))
  const buttons = pick("button, a[class*=utton], a[class*=btn], [role=button]", 10).map((e) => ({ text: e.innerText.trim().slice(0, 24), radius: cs(e).borderRadius, pad: cs(e).padding, bg: cs(e).backgroundColor, color: cs(e).color, size: cs(e).fontSize, weight: cs(e).fontWeight, h: Math.round(e.getBoundingClientRect().height), transition: cs(e).transition.slice(0, 200) }))
  const trans = {}, anims = {}, eases = {}
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules } catch (e) { continue }
    const walk = (rs) => { for (const r of rs) { if (r.cssRules) walk(r.cssRules); const st = r.style; if (!st) continue
      const d = st.transitionDuration, f = st.transitionTimingFunction
      if (d && d !== "0s") { const k = d + " | " + (f || "ease"); trans[k] = (trans[k] || 0) + 1 }
      if (f) eases[f.slice(0, 160)] = (eases[f.slice(0, 160)] || 0) + 1
      if (st.animationName && st.animationName !== "none") { const k = st.animationName + " | " + st.animationDuration + " | " + (st.animationTimingFunction || ""); anims[k] = (anims[k] || 0) + 1 }
      if (st.animationTimingFunction) eases[st.animationTimingFunction.slice(0, 160)] = (eases[st.animationTimingFunction.slice(0, 160)] || 0) + 1
    } }; walk(rules) }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 25)
  const radii = {}, bgs = {}
  for (const e of document.querySelectorAll("div,section,a,button,img,article,li")) { const s = cs(e); const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 24) continue
    if (s.borderRadius !== "0px") radii[s.borderRadius] = (radii[s.borderRadius] || 0) + 1
    if (s.backgroundColor !== "rgba(0, 0, 0, 0)" && r.width > 200) bgs[s.backgroundColor] = (bgs[s.backgroundColor] || 0) + 1 }
  return { title: document.title, height: document.documentElement.scrollHeight, bodyBg: cs(document.body).backgroundColor, type, body, buttons, transitions: top(trans), animations: top(anims), easings: top(eases), radii: top(radii).slice(0, 10), backgrounds: top(bgs).slice(0, 10),
    styleWrites: window.__st, styleDesc: window.__desc, scene: window.__scene,
    running: [...window.__seen.values()].sort((a, b) => b.count - a.count).slice(0, 60), waapi: window.__waapi.slice(0, 600), waapiCount: window.__waapi.length,
    libs: { motion: !!document.querySelector("[data-framer-name],[data-projection-id]") || !!window.__framer_importFromPackage, gsap: !!window.gsap, lenis: !!document.querySelector(".lenis,[data-lenis-prevent]") || !!window.lenis, canvas: document.querySelectorAll("canvas").length, video: document.querySelectorAll("video").length, lottie: !!document.querySelector("lottie-player,[class*=lottie]"), svgAnim: document.querySelectorAll("svg animate, svg animateTransform").length } }
})

// ---- 3. style-write bursts -> fitted springs ----
const num = (str, re) => { const m = str.match(re); return m ? parseFloat(m[1]) : null }
const chan = (r) => { const tf = r[2]; const o = {}
  let m = tf.match(/matrix\(([^)]+)\)/); if (m) { const v = m[1].split(",").map(Number); o.scale = Math.hypot(v[0], v[1]); o.x = v[4]; o.y = v[5]; o.rot = Math.atan2(v[1], v[0]) * 180 / Math.PI }
  m = tf.match(/translate3d\(([^,]+),([^,]+)/); if (m) { o.x = parseFloat(m[1]); o.y = parseFloat(m[2]) }
  m = tf.match(/translate\(([^,)]+),?([^)]*)\)/); if (m) { o.x = parseFloat(m[1]); o.y = parseFloat(m[2] || "0") }
  for (const [k, re] of [["x", /translateX\(([-\d.]+)/], ["y", /translateY\(([-\d.]+)/], ["scale", /scale\(([-\d.]+)/], ["rot", /rotate\(([-\d.]+)/]]) { const v = num(tf, re); if (v !== null) o[k] = v }
  if (r[3] !== "") o.opacity = parseFloat(r[3]); if (r[5]) o.scale = parseFloat(r[5]); return o }
const fitSpring = (over, tPeak, dur) => {
  if (over > 0.015) { const L = Math.log(over); const zeta = -L / Math.sqrt(Math.PI ** 2 + L ** 2); return { dampingRatio: +zeta.toFixed(2), response_s: +(2 * tPeak * Math.sqrt(1 - zeta ** 2) / 1000).toFixed(2) } }
  return { dampingRatio: 1, response_s: dur == null ? null : +(0.946 * dur / 1000).toFixed(2) }
}
const byEl = {}; for (const r of result.styleWrites) (byEl[r[1]] ||= []).push(r)
const bursts = []
for (const [id, rows] of Object.entries(byEl)) { let cur = [rows[0]]
  const flush = () => { if (cur.length < 6) return; const t0 = cur[0][0]
    for (const k of ["x", "y", "scale", "rot", "opacity"]) { const s = cur.map((r) => [r[0] - t0, chan(r)[k], r[4]]).filter((v) => v[1] !== undefined && !Number.isNaN(v[1])); if (s.length < 6) continue
      const a = s[0][1], z = s[s.length - 1][1]; const d = z - a; if (Math.abs(d) < (k === "opacity" ? 0.2 : k === "scale" ? 0.03 : 4)) continue
      const lastScrollChange = s.reduce((acc, v, i) => (i && v[2] !== s[i - 1][2] ? v[0] : acc), 0); const dur = s[s.length - 1][0]
      const prog = s.map((v) => [v[0], (v[1] - a) / d]); const peak = prog.reduce((m, v) => (v[1] > m[1] ? v : m), prog[0])
      const t90 = (prog.find((v) => v[1] >= 0.9) || [dur])[0]; const t50 = (prog.find((v) => v[1] >= 0.5) || [dur])[0]
      const over = peak[1] - 1
      bursts.push({ el: result.styleDesc[id], prop: k, from: +a.toFixed(3), to: +z.toFixed(3), duration_ms: Math.round(dur), t50_ms: Math.round(t50), t90_ms: Math.round(t90), overshoot_pct: +(Math.max(over, 0) * 100).toFixed(1),
        spring: fitSpring(over, peak[0], dur), scroll_linked: lastScrollChange > dur * 0.6, at_scrollY: s[0][2], samples: s.length,
        curve: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((f) => { const v = prog.find((q) => q[0] >= dur * f); return v ? +v[1].toFixed(2) : null }) }) } }
  for (let i = 1; i < rows.length; i++) { if (rows[i][0] - rows[i - 1][0] > 140) { flush(); cur = [] } cur.push(rows[i]) } flush() }

// ---- 4. scroll structure -> pinned sections and scroll-driven horizontal strips ----
// A block whose top stays put while the page scrolls on is pinned for that stretch; if it also moves sideways, the
// scroll is driving it across. Stretches are grouped, and each group keeps its tallest still block and its
// fastest sideways block. A block pinned for most of the page is a backdrop, not a scene, and is dropped.
const series = {}
result.scene.forEach((row) => row.els.forEach(([id, top, left, w, h]) => (series[id] ||= []).push({ y: row.y, top, left, w, h })))
const runs = []
for (const [id, s] of Object.entries(series)) {
  let i = 0
  while (i < s.length - 1) {
    let j = i
    while (j + 1 < s.length && Math.abs(s[j + 1].top - s[i].top) <= 4 && s[j + 1].y > s[j].y) j++
    const pinned = s[j].y - s[i].y
    if (j > i + 1 && pinned >= 450 && pinned < total * 0.8) {
      let side = 0, m0 = -1, m1 = -1
      for (let k = i; k < j; k++) { const dx = Math.abs(s[k + 1].left - s[k].left); side += dx; if (dx > 2) { if (m0 < 0) m0 = k; m1 = k + 1 } }
      // the stretch where it actually moves sideways (a strip often stays pinned, still, under the next section)
      const moving = m0 < 0 ? 0 : s[m1].y - s[m0].y
      runs.push({ id, from: s[i].y, to: s[j].y, pinned, side: Math.round(side), moving, movingFrom: m0 < 0 ? null : s[m0].y, net: s[j].left - s[i].left, w: s[i].w, h: s[i].h })
    }
    i = Math.max(j, i + 1)
  }
}
runs.sort((a, b) => a.from - b.from || b.pinned - a.pinned)
const groups = []
for (const r of runs) { const g = groups.find((g) => r.from < g.to - 300 && r.to > g.from + 300); if (g) { g.runs.push(r); g.from = Math.min(g.from, r.from); g.to = Math.max(g.to, r.to) } else groups.push({ from: r.from, to: r.to, runs: [r] }) }
const scenes = groups.map((g) => {
  const still = g.runs.reduce((m, r) => (r.h * Math.min(r.w, 1440) > m.h * Math.min(m.w, 1440) ? r : m))
  const mover = g.runs.reduce((m, r) => (r.side > m.side ? r : m))
  const pinned = g.to - g.from, sideways = mover.side > 200
  return { el: result.styleDesc[still.id], from_scrollY: g.from, to_scrollY: g.to, pinned_px: pinned, pinned_screens: +(pinned / 900).toFixed(1),
    kind: sideways ? "pinned, vertical scroll moves a horizontal strip" : "pinned",
    ...(sideways ? { strip: result.styleDesc[mover.id], strip_from_scrollY: mover.movingFrom, strip_scroll_px: mover.moving, sideways_px: mover.side, sideways_per_scroll_px: +(mover.side / mover.moving).toFixed(2), direction: mover.net < 0 ? "right to left" : "left to right" } : {}) }
})

result.styleWriteCount = result.styleWrites.length
result.styleWriteLimitHit = result.styleWrites.length > LIMIT
delete result.styleWrites; if (!process.env.DEBUG) { delete result.styleDesc; delete result.scene }
result.bursts_time_driven = bursts.filter((x) => !x.scroll_linked).sort((a, b) => a.at_scrollY - b.at_scrollY).slice(0, 200)
result.bursts_scroll_linked = bursts.filter((x) => x.scroll_linked).length
result.scroll_scenes = scenes
result.waapiSprings = result.waapi.filter((w) => /^linear\(/.test(w.easing)).slice(0, 30).map((w) => {
  const pts = w.easing.slice(7).split(",").map((s) => parseFloat(s)); const mx = Math.max(...pts); const i = pts.indexOf(mx)
  return { el: w.tag + "." + w.cls, props: w.props, duration_ms: w.duration == null ? null : Math.round(w.duration), overshoot_pct: +(Math.max(mx - 1, 0) * 100).toFixed(1), spring: fitSpring(mx - 1, (w.duration || 0) * i / (pts.length - 1), w.duration) }
})
writeFileSync(`${out}/measure.json`, JSON.stringify({ url, measured: new Date().toISOString().slice(0, 10), viewport: [1440, 900], page_height: total, blocked_hosts: [...blocked], ...result }, null, 1))
console.log(out, "height", total, "waapi", result.waapiCount, "transitions", result.transitions.length, "styleWrites", result.styleWriteCount + (result.styleWriteLimitHit ? " (limit hit: lower parts not measured)" : ""),
  "time-driven bursts", result.bursts_time_driven.length, "scroll-linked", result.bursts_scroll_linked, "scroll scenes", result.scroll_scenes.length, blocked.size ? `blocked hosts: ${[...blocked].join(", ")}` : "")
await b.close()
