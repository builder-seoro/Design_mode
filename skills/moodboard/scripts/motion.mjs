// Turn one or more measure.json files (measure.mjs) into the moodboard's motion numbers: .design/moodboard/motion.json
// (machine form, read by the part-variations skill) and a draft of the "움직임 숫자" table for analysis.md.
// Usage: node motion.mjs <motion.json> <name>=<measure.json>[::<origin>] ...
//   name     how the table names the reference (family.co)
//   origin   where the numbers come from, in plain words; default "지금 잼 (<date>)". Numbers reused from an earlier
//            measurement say so here ("첫 사이트에서 잰 값 (2026-12-06), 대표 승인 2026-12-06")
// It only reads what was measured. Nothing is filled in for a reference that has no measure.json: that reference is
// listed under "unmeasured" with the reason you give as <name>=-::<reason>.
// The table's element column is a draft from the measured element; rewrite it in plain words of what it is on the page
// ("첫 화면 캐릭터 그림") after looking at the recording.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs"
import { dirname, relative, resolve } from "node:path"

const [, , outPath, ...refs] = process.argv
if (!outPath || !refs.length) { console.error("usage: node motion.mjs <motion.json> <name>=<measure.json>[::<origin>] ..."); process.exit(1) }
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null }
const PROP = { opacity: "투명도", filter: "흐림", transform: "위치·크기", scale: "크기", x: "가로 위치", y: "세로 위치", rot: "회전", translate: "위치", clipPath: "가림", "clip-path": "가림", height: "높이", width: "너비", color: "글자색", "background-color": "바탕색", fill: "채움색" }
const words = (props) => [...new Set(props.map((p) => PROP[p] || p))].join("·")
const entries = [], unmeasured = []

for (const arg of refs) {
  const [head, origin] = arg.split("::")
  const [name, file] = head.split("=")
  if (!file || file === "-") { unmeasured.push({ source: name, reason: origin || "재지 못함" }); continue }
  if (!existsSync(file)) { unmeasured.push({ source: name, reason: `${file} 없음` }); continue }
  const m = JSON.parse(readFileSync(file, "utf8"))
  const base = { source: name, url: m.url, measured: m.measured, origin: origin || `지금 잼 (${m.measured})`, evidence: relative(dirname(resolve(outPath)), resolve(file)) }
  const add = (o) => entries.push({ ...base, ...o })

  // springs from JavaScript style writes: bouncy (overshoots), gentle (a little), none (settles without passing)
  const sp = (m.bursts_time_driven || []).filter((x) => x.prop !== "opacity" && x.spring && x.spring.response_s)
  const bands = [["튐", (z) => z < 0.6], ["살짝 튐", (z) => z >= 0.6 && z < 0.9]]
  for (const [band, inBand] of bands) {
    const xs = sp.filter((x) => inBand(x.spring.dampingRatio))
    if (xs.length < 3) continue
    const els = {}; xs.forEach((x) => { const k = `${x.el?.tag?.toLowerCase() || "?"} ${x.el?.w}×${x.el?.h}`; els[k] = (els[k] || 0) + 1 })
    add({ kind: "spring", band, element: `${Object.entries(els).sort((a, b) => b[1] - a[1])[0][0]} (${words([...new Set(xs.map((x) => x.prop))])})`, count: xs.length,
      values: { dampingRatio: median(xs.map((x) => x.spring.dampingRatio)), response_s: median(xs.map((x) => x.spring.response_s)), overshoot_pct: median(xs.map((x) => x.overshoot_pct)), settle_ms: median(xs.map((x) => x.duration_ms)) } })
  }
  const ws = {}
  for (const w of (m.waapiSprings || []).filter((w) => w.spring && w.spring.dampingRatio < 0.9 && w.duration_ms)) {
    const k = `${w.spring.dampingRatio}|${w.spring.response_s}|${w.duration_ms}`
    if (ws[k]) { ws[k].count++; words(w.props).split("·").forEach((p) => ws[k].props.add(p)); continue }
    ws[k] = { band: w.spring.dampingRatio < 0.6 ? "튐" : "살짝 튐", el: w.el, props: new Set(words(w.props).split("·")), count: 1, values: { ...w.spring, overshoot_pct: w.overshoot_pct, settle_ms: w.duration_ms } }
  }
  for (const w of Object.values(ws)) add({ kind: "spring", band: w.band, element: `${w.el} (${[...w.props].join("·")})`, count: w.count, values: w.values })

  // timed curves: Web Animations calls first (exact), then stylesheet transitions, then other running animations
  const curves = {}
  const put = (dur, easing, props, n, via) => {
    if (!dur || dur < 80 || !easing || /^linear/.test(easing) || easing === "steps") return
    const k = `${Math.round(dur)}|${easing}`
    curves[k] ||= { duration_ms: Math.round(dur), easing, props: new Set(), count: 0, via }
    props.forEach((p) => curves[k].props.add(p)); curves[k].count += n
  }
  for (const w of m.waapi || []) put(w.duration, w.easing, w.props, 1, "Web Animations")
  for (const [k, n] of m.transitions || []) {
    const [d, e] = k.split(" | "); const ms = /ms$/.test(d) ? parseFloat(d) : parseFloat(d) * 1000
    if (!d.includes(",")) put(ms, e === "inherit" ? "" : e, ["transition"], n, "stylesheet")
  }
  for (const r of m.running || []) if (r.kind !== "Animation" || !(m.waapi || []).length) put(r.duration, r.easing, [r.name || r.kind], 0, r.kind)
  Object.values(curves).sort((a, b) => b.count - a.count).slice(0, 12).forEach((c) =>
    add({ kind: "easing", element: words([...c.props]), count: c.count, via: c.via, values: { duration_ms: c.duration_ms, easing: c.easing } }))

  // scroll structure
  for (const s of m.scroll_scenes || []) {
    const el = s.strip || s.el
    add({ kind: "scroll-scene", element: `${el?.text ? `"${el.text}"` : el?.tag?.toLowerCase() || "?"} (${el?.w}×${el?.h})`, count: 1,
      values: { what: s.kind, from_scrollY: s.from_scrollY, pinned_px: s.pinned_px, pinned_screens: s.pinned_screens, strip_scroll_px: s.strip_scroll_px || 0, sideways_px: s.sideways_px || 0, sideways_per_scroll_px: s.sideways_per_scroll_px || 0, direction: s.direction || null } })
  }
  if (m.bursts_scroll_linked != null) add({ kind: "share", element: "페이지 전체", count: 1, values: { scroll_linked: m.bursts_scroll_linked, time_driven: (m.bursts_time_driven || []).length, style_write_limit_hit: !!m.styleWriteLimitHit } })
}

mkdirSync(dirname(resolve(outPath)), { recursive: true })
writeFileSync(outPath, JSON.stringify({ made_with: "skills/moodboard/scripts/measure.mjs + motion.mjs", written: new Date().toISOString().slice(0, 10), entries, unmeasured }, null, 1))

const val = (e) => {
  const v = e.values
  if (e.kind === "spring") return `감쇠비 ${v.dampingRatio}, response ${v.response_s}초, ${v.overshoot_pct}% 넘었다 돌아옴, ${(v.settle_ms / 1000).toFixed(1)}초에 멎음`
  if (e.kind === "easing") return `${v.duration_ms}ms \`${v.easing}\``
  if (e.kind === "scroll-scene") return v.sideways_px && Math.abs(v.sideways_px) > 200 ? `화면 ${v.pinned_screens}개 길이(${v.pinned_px}px) 동안 붙잡힘, 그중 스크롤 ${v.strip_scroll_px}px 동안 띠가 ${v.direction === "left to right" ? "왼쪽에서 오른쪽으로" : "오른쪽에서 왼쪽으로"} ${Math.abs(v.sideways_px)}px (스크롤 1px에 ${v.sideways_per_scroll_px}px)` : `화면 ${v.pinned_screens}개 길이(${v.pinned_px}px) 동안 붙잡힘`
  return `스크롤에 묶인 움직임 ${v.scroll_linked}건, 시간으로 가는 움직임 ${v.time_driven}건${v.style_write_limit_hit ? " (기록 상한에 걸려 아래쪽은 못 잼)" : ""}`
}
const KIND = { spring: "스프링", easing: "곡선", "scroll-scene": "스크롤 장면", share: "비율" }
console.log("| 출처 | 요소 | 종류 | 값 | 어디서 |\n|---|---|---|---|---|")
for (const e of entries) console.log(`| ${e.source} | ${e.element} | ${KIND[e.kind]}${e.band ? ` (${e.band})` : ""} | ${val(e)} | ${e.origin} |`)
for (const u of unmeasured) console.log(`| ${u.source} | | 못 잼 | ${u.reason} | |`)
console.error(`wrote ${outPath}: ${entries.length} entries, ${unmeasured.length} unmeasured`)
