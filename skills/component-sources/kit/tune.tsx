// Live knobs for a variation: the owner tunes a part by feel, the values are kept and can be copied into picks.md.
//   import { useTune, TunePanel } from "@design-mode/tune"
//   const bg = useTune("Antigravity", { count: [260, 50, 1500, 10], particleSize: [1.4, 0.4, 4, 0.1], color: "var(--dm-accent)", lightMode: true, particleShape: ["capsule", ["capsule", "sphere", "box", "tetrahedron"]] })
//   (optional third argument: plain names shown to the owner, { count: "점 개수" })
//   <Antigravity {...bg} />   ...   <TunePanel />   (once, anywhere)
// Language, accent colour and tab names come from the project (<project>/.design/kit/config.json: "locale",
// "accent", "partNames"; build.mjs passes them in), and TunePanel's props override them per page:
//   <TunePanel locale="en" accent="#0a7" partNames={{ Antigravity: "Dot ring" }} />
// The panel's own words exist in Korean ("ko", the default) and English ("en").
// Schema: [value, min, max, step] slider · "#rrggbb" colour · boolean switch · [value, [options]] choice · string text.
// Production builds (build.mjs --production) leave the panel out: useTune returns the values in the code and never
// touches storage, and TunePanel renders nothing. Write tuned values into the code (the schema's first value) before
// building the site; build.mjs --production --tune makes a separate tuning copy whose panel shows only with ?tune in
// the address (without it that copy behaves like the production build: no panel, no storage).
import { Fragment, useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"
import { Scroll } from "../../scrolling/library/src/scroll"
import { EASES, PAGER_PRESETS, PAGER_REPLAY_EVENT, easeInfo, presetInfo } from "../../motion/src/defaults"
// Preview override for the system's reduce-motion setting. Variations are previews the owner judges by their motion;
// with reduce motion on (some in-app browsers report it), parts switch their motion off and the knobs seem dead.
// The panel offers to ignore it for this preview only; the real site follows the visitor's setting unless the project
// chose to keep motion (config.json "reducedMotion": "show").
const IGNORE_KEY = "design-mode-ignore-reduce"
const RM = "(prefers-reduced-motion: reduce)"
const realMatchMedia: ((q: string) => MediaQueryList) | null = typeof window !== "undefined" ? ((window as any).__dmRealMatchMedia ?? window.matchMedia.bind(window)) : null
const systemReduces = () => !!realMatchMedia && realMatchMedia(RM).matches
// The choice lives in the address (?motion=full) as well as in storage: some embedded browsers block or wipe
// storage, and then a choice kept only there is lost on the reload that applies it.
// Previews (variations, the converged page) show full motion by default: the owner chooses by watching it, and
// Claude's built-in browser reports reduce motion when the Mac has it on. ?motion=reduced shows what visitors with
// that setting see. A production build (kit/build.mjs --production) follows the visitor's setting, unless the project
// chose "reducedMotion": "show" in .design/kit/config.json (recorded in DESIGN.md with the owner's words).
declare const __DM_PREVIEW__: boolean
declare const __DM_TUNE__: boolean
declare const __DM_CONFIG__: { locale?: string; accent?: string | null; partNames?: Record<string, string>; reducedMotion?: "follow" | "show" } | undefined
const CONFIG = typeof __DM_CONFIG__ === "undefined" ? {} : __DM_CONFIG__

/* ───────────── words ───────────── */

type Locale = "ko" | "en"
const STRINGS = {
  ko: {
    tune: "조정", panel: "부품 조정", close: "닫기", parts: "부품", colour: "색", adjust: (p: string) => `${p} 조정`,
    reduceOn: "동작 줄이기 켜짐", prev: "↑ 이전 섹션", next: "다음 섹션 ↓", reset: "처음 값", copy: "값 복사",
    copied: "값을 복사했습니다. 채팅에 붙여 넣어 주세요.", copyBlocked: "복사가 막혀 있어 아래 값을 직접 복사해 주세요.",
    resetDone: (p: string) => `${p}: 처음 값으로 돌렸습니다.`,
    rmIgnoring: "이 브라우저는 '동작 줄이기'가 켜져 있지만, 미리보기라서 원래 움직임으로 보여 주는 중입니다.", rmShowReduced: "동작 줄이기 사용자처럼 보기",
    rmOn: "이 브라우저는 '동작 줄이기'가 켜져 있어 움직임이 줄어 보입니다.", rmShowFull: "미리보기에서는 원래 움직임 보기",
    diag: "이 브라우저 진단", none: "없음", on: "켜짐", off: "꺼짐", onIgnored: "켜짐 (미리보기에서 무시 중)", focus: " · 포커스", noFocus: " · 포커스 없음",
    noHover: "hover 없음", last: "마지막", scale: "배율", writable: "쓸 수 있음", blocked: "막힘 (조정 값이 새로고침 때 사라짐)",
    dReduce: "동작 줄이기", dVisible: "화면 상태", dPointer: "마우스 종류", dGraphics: "그래픽", dSize: "창 크기", dStorage: "저장소", dBrowser: "브라우저",
    hints: { pointer: "마우스를 올리면 보여요", press: "누르면 보여요", time: "움직일 때 보여요" },
    partNames: { SectionPager: "섹션 이동", Antigravity: "점 고리", Particles: "떠다니는 점", DotGrid: "점 격자", Ballpit: "공 더미", Aurora: "오로라", PillNav: "메뉴" } as Record<string, string>,
    pager: { preset: "움직임 느낌", duration: "넘어가는 시간(초)", ease: "움직임 곡선" },
    replay: "다시 보기", custom: "프로젝트 값", softNote: "지금은 '동작 줄이기'로 보는 중이라 고른 느낌 대신 0.45초의 단순한 움직임이 나옵니다.",
  },
  en: {
    tune: "Tune", panel: "Tune parts", close: "Close", parts: "Parts", colour: "Colour", adjust: (p: string) => `Tune ${p}`,
    reduceOn: "Reduce motion on", prev: "↑ Previous section", next: "Next section ↓", reset: "Reset", copy: "Copy values",
    copied: "Values copied. Paste them into the chat.", copyBlocked: "Copying is blocked; copy the values below by hand.",
    resetDone: (p: string) => `${p}: back to the starting values.`,
    rmIgnoring: "This browser has reduce motion on; this preview shows the full motion anyway.", rmShowReduced: "See it as reduce-motion visitors do",
    rmOn: "This browser has reduce motion on, so motion looks reduced.", rmShowFull: "Show full motion in this preview",
    diag: "This browser", none: "none", on: "on", off: "off", onIgnored: "on (ignored in preview)", focus: " · focused", noFocus: " · not focused",
    noHover: "no hover", last: "last", scale: "scale", writable: "writable", blocked: "blocked (values are lost on reload)",
    dReduce: "Reduce motion", dVisible: "Visibility", dPointer: "Pointer", dGraphics: "Graphics", dSize: "Window", dStorage: "Storage", dBrowser: "Browser",
    hints: { pointer: "shows under the pointer", press: "shows when pressed", time: "shows while moving" },
    partNames: { SectionPager: "Section move" } as Record<string, string>,
    pager: { preset: "Feel", duration: "Move time (s)", ease: "Curve" },
    replay: "Replay", custom: "Project value", softNote: "You are seeing the reduce-motion view: a plain 0.45s move plays instead of the chosen feel.",
  },
}
let locale: Locale = CONFIG.locale === "en" ? "en" : "ko"
let accent = CONFIG.accent || "#3b5bdb"
let extraNames: Record<string, string> = CONFIG.partNames ?? {}
const T = () => STRINGS[locale]
/** The panel's language for parts that label their own knobs (kit/motion.tsx). */
export const tuneLocale = (): Locale => locale
export const tuneStrings = () => T()
const PREVIEW = typeof __DM_PREVIEW__ === "undefined" ? true : __DM_PREVIEW__
// Whether this build carries the panel: previews do; a production build only with build.mjs --production --tune.
// Without it useTune returns the values written in the code and never reads or writes storage: a visitor's browser
// that once held panel values (same path, same origin) must not change the live site (서로AI run 2, 2026-12-12).
// A production build made with --tune (the staging copy) is still a page others can open: there the panel, the
// storage and the listeners wake only when the address carries ?tune (run-seoro-3 gated it by hand; staging showed the
// panel to everyone). Previews carry it with or without ?tune.
const BUILT_TUNE = typeof __DM_TUNE__ === "undefined" ? PREVIEW : __DM_TUNE__
const askedTune = typeof location !== "undefined" && /[?&]tune(?:[=&#]|$)/.test(location.search)
const TUNE = BUILT_TUNE && (PREVIEW || askedTune)
const inUrl = typeof location !== "undefined" && /[?&]motion=full\b/.test(location.search)
const askedReduced = typeof location !== "undefined" && /[?&]motion=reduced\b/.test(location.search)
let ignoring = inUrl
if (TUNE) try { ignoring = ignoring || localStorage.getItem(IGNORE_KEY) === "1" } catch {}
if (PREVIEW && !askedReduced) ignoring = true
// A production build follows the visitor's setting unless the project chose to keep motion
// (.design/kit/config.json "reducedMotion": "show"; build.mjs then puts the same override in the page's head).
// Its tuning copy with ?tune is a preview while the panel is open: the owner judges the motion they pick, so it plays
// in full there too (build.mjs puts the same override in the head, TUNE_MOTION). 서로AI run 3, 2026-12-14: staging?tune
// in Claude's built-in browser played every section-move curve as the reduce-motion glide, so none felt different.
if (!PREVIEW && !inUrl) ignoring = (CONFIG.reducedMotion === "show" || TUNE) && !askedReduced
if (ignoring && realMatchMedia) {
  window.matchMedia = ((q: string) => {
    const m = realMatchMedia(q)
    if (!/prefers-reduced-motion:\s*reduce/.test(q)) return m
    // A plain object: the browser's MediaQueryList has a read-only `matches`, so it cannot be copied and changed.
    return { matches: false, media: q, onchange: null,
      addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } as unknown as MediaQueryList
  }) as typeof window.matchMedia
}
const setIgnore = (on: boolean) => {
  try { on ? localStorage.setItem(IGNORE_KEY, "1") : localStorage.removeItem(IGNORE_KEY) } catch {}
  const u = new URL(location.href)
  u.searchParams.set("motion", on ? "full" : "reduced")
  location.replace(u.toString())
}



type Num = [number, number, number, number]
type Choice = [string, string[]]
type Spec = Num | Choice | string | boolean
type Schema = Record<string, Spec>

const KEY = "design-mode-tune:" + (typeof location !== "undefined" ? location.pathname : "")
const isNum = (s: Spec): s is Num => Array.isArray(s) && typeof s[0] === "number"
const isChoice = (s: Spec): s is Choice => Array.isArray(s) && Array.isArray(s[1])
const initial = (s: Spec) => (Array.isArray(s) ? s[0] : s)

const schemas: Record<string, Schema> = {}
const labels: Record<string, Record<string, string>> = {}
let values: Record<string, Record<string, unknown>> = {}
if (TUNE) try { values = JSON.parse(localStorage.getItem(KEY) || "{}") } catch { values = {} }
const subs = new Set<() => void>()
let version = 0
const emit = () => { version++; if (TUNE) try { localStorage.setItem(KEY, JSON.stringify(values)) } catch {} ; subs.forEach((f) => f()) }
const subscribe = (f: () => void) => (subs.add(f), () => subs.delete(f))
const snap = () => version

export function useTune<T = Record<string, any>>(part: string, schema: Schema, names: Record<string, string> = {}): T {
  if (!TUNE) {
    // Always the values written in the code, so a part keyed on JSON.stringify(t) never restarts.
    const out: Record<string, unknown> = {}
    for (const [k, s] of Object.entries(schema)) out[k] = initial(s)
    return out as T
  }
  labels[part] = names
  useSyncExternalStore(subscribe, snap)
  if (!schemas[part]) schemas[part] = schema
  const out: Record<string, unknown> = {}
  for (const [k, s] of Object.entries(schema)) out[k] = values[part]?.[k] ?? initial(s)
  return out as T
}

/* A page that is not built with the kit (a Next.js site, plain scripts): tune-standalone.tsx registers its knobs here and
 * hears every change, instead of each part calling useTune. */
export type TuneSpec = Spec
type Standalone = { onReplay?: () => void; copyText?: () => string }
let standalone: Standalone | null = null
export function registerTune(parts: { part: string; schema: Schema; names?: Record<string, string> }[], start: Record<string, Record<string, unknown>>, opts: Standalone, onChange: (v: Record<string, Record<string, unknown>>) => void) {
  standalone = opts
  for (const { part, schema, names } of parts) { schemas[part] = schema; labels[part] = names ?? {} }
  values = start // the page holds the owner's values; what this browser kept for the panel alone does not count
  subscribe(() => onChange(current()))
}

function resetPart(part: string) { const { [part]: _, ...rest } = values; values = rest; emit() }
function set(part: string, k: string, v: unknown) { values = { ...values, [part]: { ...values[part], [k]: v } }; emit() }
function setMany(part: string, kv: Record<string, unknown>) { values = { ...values, [part]: { ...values[part], ...kv } }; emit() }
function current() {
  const o: Record<string, Record<string, unknown>> = {}
  for (const [p, sc] of Object.entries(schemas)) { o[p] = {}; for (const [k, s] of Object.entries(sc)) o[p][k] = values[p]?.[k] ?? initial(s) }
  return o
}


/* ───────────── how knobs are shown ───────────── */

// Hints written at the end of a name ("(마우스를 올리면 보여요)", "(shows under the pointer)") become an icon with a
// tooltip in the panel's language.
const HINT_KINDS = ["pointer", "press", "time"] as const
const reEsc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
function parseName(raw: string) {
  for (const kind of HINT_KINDS) for (const l of ["ko", "en"] as const) {
    const re = new RegExp(`\\s*\\(${reEsc(STRINGS[l].hints[kind])}\\)\\s*$`, "i")
    if (re.test(raw)) return { name: raw.replace(re, ""), hint: { kind, text: T().hints[kind] } }
  }
  return { name: raw.replace(/\s*[—-]\s.*$/, ""), hint: null as null | { kind: string; text: string } }
}

// Curves, drawn instead of named, with short plain names: the motion skill's list (skills/motion/src/defaults.ts),
// so a curve added there shows here as a drawn card too.
const CURVES: Record<string, { name: () => string; f: (t: number) => number }> =
  Object.fromEntries(EASES.map((e) => [e.id, { name: () => e.names[locale], f: e.f }]))
const isCurveChoice = (s: Spec) => isChoice(s) && s[1].every((o) => o in CURVES)
const isColor = (s: Spec) => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s)
// Motion presets (the section move): a feel that sets the curve and the time together (motion/src/defaults.ts
// PAGER_PRESETS). A choice whose options are preset ids is drawn as preset cards; picking one also sets the part's
// `ease` and `duration` knobs and replays the move, and the curve list is not shown beside it.
const isPresetChoice = (s: Spec) => isChoice(s) && s[1].every((o) => o === "custom" || !!presetInfo(o))
const easeF = (id: string) => easeInfo(id)?.f ?? EASES[0].f
// Time axis shared by every preset card, so a quicker feel reaches the top line sooner.
const AXIS = 1.2
function TimedCurve({ ease, duration }: { ease: string; duration: number }) {
  const f = easeF(ease)
  const pts = Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * AXIS, u = Math.min(1, t / duration); return `${4 + (t / AXIS) * 40},${34 - f(u) * 24}` }).join(" ")
  return <svg viewBox="0 0 48 44" aria-hidden="true"><path d="M4 34H44M4 10H44" className="dm-guide" /><polyline points={pts} /></svg>
}
// A dot that makes the chosen move across a short track: replays when the feel or the time changes, or on 다시 보기.
function MovePreview({ ease, duration, run }: { ease: string; duration: number; run: number }) {
  const [x, setX] = useState(1)
  useEffect(() => {
    const f = easeF(ease); let raf = 0; const t0 = performance.now()
    const tick = () => { const u = Math.min(1, (performance.now() - t0) / 1000 / duration); setX(f(u)); if (u < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ease, duration, run])
  return <div className="dm-move" aria-hidden="true"><i style={{ left: `calc((100% - 22px) * ${x.toFixed(4)})` }} /></div>
}

function CurveIcon({ f }: { f: (t: number) => number }) {
  const pts = Array.from({ length: 33 }, (_, i) => { const t = i / 32; return `${4 + t * 40},${36 - f(t) * 28}` }).join(" ")
  return <svg viewBox="0 0 48 44" aria-hidden="true"><path d="M4 36H44M4 8H44" className="dm-guide" /><polyline points={pts} /></svg>
}

const HintIcon = ({ kind }: { kind: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="dm-hint-i">
    {kind === "time" ? <><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3.2l2 1.3" /></>
      : kind === "press" ? <><circle cx="8" cy="8" r="2.2" /><circle cx="8" cy="8" r="5.5" /></>
      : <path d="M5 2.5v9.2l2.4-2.2 1.6 3.6 1.6-.7-1.6-3.5h3.2z" />}
  </svg>
)

function Row({ part, k, label, children, value }: { part: string; k: string; label: string; children: ReactNode; value?: string }) {
  const { name, hint } = parseName(label)
  return (
    <div className="dm-row-k" data-k={k}>
      <div className="dm-head-k">
        <span className="dm-name">{name}</span>
        {hint && (
          <Tooltip delay={200}>
            <TooltipTrigger render={<button type="button" className="dm-hint" aria-label={hint.text}><HintIcon kind={hint.kind} /></button>} />
            <TooltipContent className="dm-tip">{hint.text}</TooltipContent>
          </Tooltip>
        )}
        {value != null && <b className="dm-val">{value}</b>}
      </div>
      {children}
    </div>
  )
}

const fmt = (v: number, step: number) => (step < 1 ? v.toFixed(Math.min(3, String(step).split(".")[1]?.length ?? 2)) : String(Math.round(v)))

// Replays of the section move: the panel's 다시 보기 and a preset pick. The pager rebinds with the new values in its
// effect after the render, so the event goes out a moment later.
let replays = 0
function replaySoon() {
  replays++; emit()
  setTimeout(() => window.dispatchEvent(new Event(PAGER_REPLAY_EVENT)), 80)
}

function Knobs({ part }: { part: string }) {
  const sc = schemas[part] ?? {}, names = labels[part] ?? {}
  const entries = Object.entries(sc)
  const colors = entries.filter(([, s]) => isColor(s))
  const out: ReactNode[] = []
  let colorsDone = false
  const hasPresets = entries.some(([, s]) => isPresetChoice(s))
  for (const [k, s] of entries) {
    const v = values[part]?.[k] ?? initial(s), label = names[k] || k
    if (isColor(s)) {
      if (colorsDone) continue
      colorsDone = true
      out.push(
        <div className="dm-row-k" key="__colors"><div className="dm-head-k"><span className="dm-name">{T().colour}</span></div>
          <div className="dm-swatches">{colors.map(([ck, cs]) => { const cv = String(values[part]?.[ck] ?? initial(cs)); return (
            <label className="dm-sw" key={ck} title={names[ck] || ck}><span className="dm-dot" style={{ background: cv }} /><span className="dm-sw-name">{parseName(names[ck] || ck).name}</span>
              <input type="color" value={cv} onChange={(e) => set(part, ck, e.target.value)} aria-label={names[ck] || ck} /></label>) })}</div></div>)
      continue
    }
    if (isNum(s)) {
      out.push(<Row key={k} part={part} k={k} label={label} value={fmt(Number(v), s[3])}>
        <Slider value={Number(v)} min={s[1]} max={s[2]} step={s[3]} onValueChange={(x) => set(part, k, x as number)} className="dm-slider">
          <SliderControl><SliderTrack><SliderIndicator /><SliderThumb aria-label={parseName(label).name} /></SliderTrack></SliderControl>
        </Slider></Row>)
    } else if (isPresetChoice(s)) {
      const ease = String(values[part]?.ease ?? initial(sc.ease ?? "expo.out")), dur = Number(values[part]?.duration ?? initial(sc.duration ?? 0.85))
      out.push(<Row key={k} part={part} k={k} label={label} value={v === "custom" ? T().custom : undefined}>
        <div className="dm-curves" role="radiogroup" aria-label={parseName(label).name}>
          {(s as Choice)[1].filter((o) => o !== "custom").map((o) => { const p = presetInfo(o)!; return (
            <button key={o} type="button" role="radio" aria-checked={v === o} className="dm-curve dm-preset" data-preset={o} data-ease={p.ease} data-duration={p.duration}
              onClick={() => { setMany(part, { [k]: o, ease: p.ease, duration: p.duration }); replaySoon() }}>
              <TimedCurve ease={p.ease} duration={p.duration} /><span className="dm-pn">{p.names[locale]}</span><small>{p.duration.toFixed(2)}s</small></button>) })}
        </div>
        <MovePreview ease={ease} duration={dur} run={replays} /></Row>)
    } else if (hasPresets && k === "ease" && isCurveChoice(s)) {
      continue
    } else if (isCurveChoice(s)) {
      out.push(<Row key={k} part={part} k={k} label={label}>
        <div className="dm-curves" role="radiogroup" aria-label={parseName(label).name}>
          {(s as Choice)[1].map((o) => (
            <button key={o} type="button" role="radio" aria-checked={v === o} className="dm-curve" onClick={() => set(part, k, o)}>
              <CurveIcon f={CURVES[o].f} /><span>{CURVES[o].name()}</span></button>))}
        </div></Row>)
    } else if (isChoice(s)) {
      out.push(<Row key={k} part={part} k={k} label={label}>
        <SegmentedControl value={String(v)} onValueChange={(x) => x && set(part, k, x)} aria-label={parseName(label).name} className="dm-seg">
          <SegmentedControlIndicator className="dm-seg-ind" />
          {(s as Choice)[1].map((o) => <SegmentedControlItem key={o} value={o}>{o}</SegmentedControlItem>)}
        </SegmentedControl></Row>)
    } else if (typeof s === "boolean") {
      const { name, hint } = parseName(label)
      out.push(<div className="dm-row-k dm-row-sw" key={k}><div className="dm-head-k"><span className="dm-name">{name}</span>
        {hint && <Tooltip delay={200}><TooltipTrigger render={<button type="button" className="dm-hint" aria-label={hint.text}><HintIcon kind={hint.kind} /></button>} /><TooltipContent className="dm-tip">{hint.text}</TooltipContent></Tooltip>}
        <Switch checked={Boolean(v)} onCheckedChange={(x) => set(part, k, x)} className="dm-switch" aria-label={name}><SwitchThumb /></Switch></div></div>)
    } else {
      out.push(<Row key={k} part={part} k={k} label={label}><input className="dm-text" value={String(v)} onChange={(e) => set(part, k, e.target.value)} /></Row>)
    }
  }
  return <>{out}</>
}

// "Try it" for the section move: sends one wheel step to whatever scrolls the page.
function nudge(dir: number) {
  const el = document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') as HTMLElement | null
  const target: EventTarget = el ?? document.body
  target.dispatchEvent(new WheelEvent("wheel", { deltaY: 120 * dir, bubbles: true, cancelable: true }))
}

// Plain names for parts' tabs when the part was registered under its library name: the project's partNames (config or
// TunePanel prop) first, then the locale's own list.
const partName = (p: string) => extraNames[p] ?? T().partNames[p] ?? p

// What this browser reports, for when a part reacts in one browser and not in another.
let lastPointer = "—"
if (TUNE && typeof window !== "undefined") window.addEventListener("pointermove", (e) => { lastPointer = e.pointerType || "?" }, { passive: true })
function diagnose() {
  const mm = realMatchMedia ?? window.matchMedia.bind(window)
  const w = T()
  let webgl = w.none
  try { const c = document.createElement("canvas"); webgl = c.getContext("webgl2") ? "WebGL2" : c.getContext("webgl") ? "WebGL1" : w.none } catch {}
  return [
    [w.dReduce, mm(RM).matches ? (ignoring ? w.onIgnored : w.on) : w.off],
    [w.dVisible, document.visibilityState + (document.hasFocus() ? w.focus : w.noFocus)],
    [w.dPointer, `${mm("(hover: hover)").matches ? "hover" : w.noHover} · ${mm("(pointer: fine)").matches ? "fine" : "coarse"} · ${w.last} ${lastPointer}`],
    [w.dGraphics, webgl + ` · ${w.scale} ${window.devicePixelRatio}`],
    [w.dSize, `${innerWidth}×${innerHeight}`],
    [w.dStorage, (() => { try { localStorage.setItem("dm-probe", "1"); localStorage.removeItem("dm-probe"); return w.writable } catch { return w.blocked } })()],
    [w.dBrowser, navigator.userAgent.replace(/^Mozilla\/5.0 /, "").slice(0, 90)],
  ]
}

/* ───────────── look ───────────── */

const css = `
.dm-tune{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:16px;z-index:2147483646;font:13px/1.45 Pretendard,system-ui,sans-serif;color:#1d1d24;-webkit-font-smoothing:antialiased}
.dm-launch{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border:0;border-radius:999px;background:rgba(22,22,30,.86);color:#fff;font:600 13px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.22);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.dm-launch i{width:7px;height:7px;border-radius:50%;background:#f5b240}
.dm-panel{position:relative;width:min(340px,calc(100vw - 32px));height:min(560px,calc(100svh - 32px));display:flex;flex-direction:column;border-radius:22px;background:rgba(250,250,252,.82);border:1px solid rgba(255,255,255,.7);box-shadow:0 24px 60px -12px rgba(20,20,40,.35),0 0 0 1px rgba(20,20,40,.06);backdrop-filter:blur(24px) saturate(1.4);-webkit-backdrop-filter:blur(24px) saturate(1.4);overflow:hidden;animation:dm-in .28s cubic-bezier(.2,.9,.3,1.2)}
@keyframes dm-in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
.dm-top{display:flex;align-items:center;gap:8px;padding:14px 14px 8px 18px}
.dm-title{font-weight:700;font-size:15px;letter-spacing:-.01em;flex:1}
.dm-x{width:30px;height:30px;border-radius:999px;border:0;background:rgba(20,20,40,.06);cursor:pointer;display:grid;place-items:center}
.dm-x svg{width:12px;height:12px;stroke:#333;stroke-width:2;fill:none}
.dm-tabs{margin:0 12px 6px;position:relative;z-index:2}
.dm-seg,.dm-tabs-seg{position:relative;display:flex;padding:3px;gap:2px;border-radius:12px;background:rgba(20,20,40,.06)}
.dm-tabs-seg{box-shadow:0 6px 16px -8px rgba(20,20,40,.25)}
.dm-seg [role=radio],.dm-tabs-seg [role=radio]{position:relative;z-index:1;flex:1;min-width:0;height:30px;padding:0 8px;border:0;border-radius:9px;background:none;color:#6b6b78;font:600 12.5px/1 inherit;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.dm-seg [role=radio][aria-checked=true],.dm-tabs-seg [role=radio][aria-checked=true]{color:#16161e}
.dm-seg-ind{position:absolute;z-index:0;top:var(--segmented-control-indicator-top,3px);left:var(--segmented-control-indicator-left,3px);width:var(--segmented-control-indicator-width);height:var(--segmented-control-indicator-height);border-radius:9px;background:#fff;box-shadow:0 1px 3px rgba(20,20,40,.14),0 0 0 .5px rgba(20,20,40,.08);transition:left .28s cubic-bezier(.2,.9,.3,1.1),width .28s}
.dm-body{flex:1;min-height:0}
.dm-body .scroll{--scroll-thumb:rgba(20,20,40,.32);--scroll-thumb-active:rgba(20,20,40,.5)}
.dm-pad{padding:6px 18px 14px}
.dm-row-k{padding:12px 0;border-bottom:1px solid rgba(20,20,40,.06)}
.dm-row-k:last-child{border-bottom:0}
.dm-head-k{display:flex;align-items:center;gap:6px;min-height:22px}
.dm-name{color:#3a3a46;font-weight:500}
.dm-val{margin-left:auto;font:600 12.5px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#16161e;background:rgba(20,20,40,.05);padding:4px 7px;border-radius:6px;font-variant-numeric:tabular-nums}
.dm-row-sw .dm-switch{margin-left:auto}
.dm-hint{width:20px;height:20px;padding:0;border:0;border-radius:6px;background:color-mix(in srgb,var(--dm-accent) 10%,transparent);display:grid;place-items:center;cursor:help}
.dm-hint-i{width:12px;height:12px;fill:none;stroke:var(--dm-accent);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.dm-hint-i path:only-child{fill:var(--dm-accent);stroke:none}
.dm-tip{padding:6px 9px;border-radius:8px;background:#16161e;color:#fff;font:500 12px/1.3 Pretendard,system-ui,sans-serif;z-index:2147483647}
.dm-slider{padding:10px 0 2px}
.dm-slider [data-slot=slider-control]{display:flex;align-items:center;height:20px;touch-action:none;cursor:pointer}
.dm-slider [data-slot=slider-track]{position:relative;flex:1;height:5px;border-radius:999px;background:rgba(20,20,40,.1)}
.dm-slider [data-slot=slider-indicator]{position:absolute;height:100%;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--dm-accent) 72%,#fff),var(--dm-accent))}
.dm-slider [data-slot=slider-thumb]{position:absolute;top:50%;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 0 0 .5px rgba(20,20,40,.2),0 2px 6px rgba(20,20,40,.28);transition:transform .15s}
.dm-slider [data-slot=slider-thumb]:hover,.dm-slider [data-slot=slider-thumb][data-dragging]{transform:translate(-50%,-50%) scale(1.12)}
.dm-switch{position:relative;width:40px;height:24px;padding:2px;border:0;border-radius:999px;background:rgba(20,20,40,.14);cursor:pointer;transition:background-color .16s}
.dm-switch[data-checked]{background:var(--dm-accent)}
.dm-switch [data-slot=switch-thumb]{display:block;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s cubic-bezier(.2,.9,.3,1.2)}
.dm-switch[data-checked] [data-slot=switch-thumb]{transform:translateX(16px)}
.dm-seg{margin-top:10px;flex-wrap:wrap}
.dm-curves{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.dm-curve{display:grid;justify-items:center;gap:4px;padding:8px 4px 7px;border:1px solid rgba(20,20,40,.08);border-radius:12px;background:rgba(255,255,255,.7);cursor:pointer;font:600 12px/1 inherit;font-family:inherit;color:#55556a;transition:border-color .15s,box-shadow .15s,background .15s}
.dm-curve svg{width:48px;height:36px;overflow:visible}.dm-curve polyline{fill:none;stroke:#9a9aae;stroke-width:2;stroke-linecap:round}.dm-curve .dm-guide{stroke:rgba(20,20,40,.08);stroke-width:1}
.dm-curve[aria-checked=true]{border-color:var(--dm-accent);background:#fff;color:#16161e;box-shadow:0 0 0 3px color-mix(in srgb,var(--dm-accent) 14%,transparent)}
.dm-curve[aria-checked=true] polyline{stroke:var(--dm-accent)}
.dm-preset{gap:3px}.dm-preset small{font:500 10.5px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#8a8a98}
.dm-move{position:relative;height:22px;margin-top:10px;border-radius:999px;background:rgba(20,20,40,.06)}
.dm-move i{position:absolute;top:3px;width:16px;height:16px;margin-left:3px;border-radius:50%;background:var(--dm-accent);box-shadow:0 1px 4px rgba(20,20,40,.25)}
.dm-note{margin:10px 0 0;font-size:12px;color:#8a5a00}
.dm-swatches{display:flex;gap:14px;margin-top:10px}
.dm-sw{position:relative;display:grid;justify-items:center;gap:5px;cursor:pointer}
.dm-dot{width:30px;height:30px;border-radius:50%;box-shadow:0 0 0 3px #fff,0 0 0 4px rgba(20,20,40,.12)}
.dm-sw-name{font-size:11.5px;color:#6b6b78}
.dm-sw input{position:absolute;inset:0;opacity:0;cursor:pointer}
.dm-try{display:flex;gap:8px;margin:12px 0 2px}
.dm-try button,.dm-foot button{flex:1;height:36px;border:0;border-radius:10px;background:rgba(20,20,40,.06);color:#16161e;font:600 12.5px/1 inherit;font-family:inherit;cursor:pointer}
.dm-try button:hover,.dm-foot button:hover{background:rgba(20,20,40,.1)}
.dm-foot{display:flex;gap:8px;padding:10px 14px 14px;border-top:1px solid rgba(20,20,40,.06);background:rgba(250,250,252,.6)}
.dm-foot .dm-primary{background:#16161e;color:#fff}.dm-foot .dm-primary:hover{background:var(--dm-accent)}
.dm-msg{padding:0 18px 10px;color:var(--dm-accent);font-size:12px}
.dm-dump{margin:0 14px 12px;width:calc(100% - 28px);height:96px;border:1px solid rgba(20,20,40,.1);border-radius:10px;padding:8px;font:11.5px/1.4 ui-monospace,monospace;background:#fff;resize:none}
.dm-diag{margin:12px 0 2px;font-size:11.5px;color:#6b6b78}.dm-diag summary{cursor:pointer;font-weight:600;color:#55556a}.dm-diag dl{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:8px 0 0}.dm-diag dt{color:#8a8a98}.dm-diag dd{margin:0;color:#2a2a36;word-break:break-all}
.dm-rm{margin:4px 0 6px;padding:10px 12px;border-radius:12px;background:#fff8ec;border:1px solid #f6dcae;font-size:12.5px;color:#5a4520}
.dm-rm button{margin-top:8px;width:100%;height:32px;border:0;border-radius:8px;background:#16161e;color:#fff;font:600 12px/1 inherit;font-family:inherit;cursor:pointer}
@media (prefers-reduced-motion: reduce){.dm-panel{animation:none}.dm-seg-ind{transition:none}}
`

/* ───────────── panel ───────────── */

export type TunePanelProps = {
  /** The panel's language: "ko" (default) or "en". Default: the project's config.json "locale". */
  locale?: Locale
  /** Accent colour for the active controls. Default: the project's config.json "accent", else a neutral blue. */
  accent?: string
  /** Plain names for parts' tabs, by the name the part was registered under. */
  partNames?: Record<string, string>
  /** Open when the page loads: a copy made only for tuning. */
  defaultOpen?: boolean
}
export function TunePanel({ locale: l, accent: a, partNames, defaultOpen }: TunePanelProps = {}) {
  if (l) locale = l
  if (a) accent = a
  if (partNames) extraNames = { ...extraNames, ...partNames }
  return TUNE ? <Panel defaultOpen={defaultOpen} /> : null
}

function Panel({ defaultOpen = false }: { defaultOpen?: boolean }) {
  useSyncExternalStore(subscribe, snap)
  const [open, setOpen] = useState(defaultOpen)
  const parts = Object.keys(schemas)
  const [tab, setTab] = useState<string>(parts[0] ?? "")
  useEffect(() => { if (!parts.includes(tab) && parts[0]) setTab(parts[0]) }, [parts.join("|")])
  const [msg, setMsg] = useState("")
  const [dump, setDump] = useState("")
  const isPager = tab === "SectionPager"
  const w = T()
  const copy = async () => {
    const text = standalone?.copyText?.() ?? JSON.stringify(current(), null, 2); setDump(text)
    try { await navigator.clipboard.writeText(text); setMsg(w.copied) } catch { setMsg(w.copyBlocked) }
  }
  const reduce = systemReduces()
  return (
    <div className="dm-tune" style={{ "--dm-accent": accent } as CSSProperties}>
      <style>{css}</style>
      {!open ? (
        <button className="dm-launch" onClick={() => setOpen(true)}>{w.tune}{reduce && !ignoring && <><i />{w.reduceOn}</>}</button>
      ) : (
        <div className="dm-panel" role="dialog" aria-label={w.panel}>
          <div className="dm-top">
            <span className="dm-title">{w.tune}</span>
            <button className="dm-x" onClick={() => setOpen(false)} aria-label={w.close}><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" /></svg></button>
          </div>
          {parts.length > 1 && (
            <div className="dm-tabs">
              <SegmentedControl value={tab} onValueChange={(x) => x && setTab(x as string)} aria-label={w.parts} className="dm-tabs-seg">
                <SegmentedControlIndicator className="dm-seg-ind" />
                {parts.map((p) => <SegmentedControlItem key={p} value={p}>{partName(p)}</SegmentedControlItem>)}
              </SegmentedControl>
            </div>
          )}
          <div className="dm-body">
            <Scroll label={w.adjust(partName(tab))} fade>
              <div className="dm-pad">
                {reduce && !standalone && (
                  <div className="dm-rm">
                    {ignoring ? <>{w.rmIgnoring}<button onClick={() => setIgnore(false)}>{w.rmShowReduced}</button></>
                      : <>{w.rmOn}<button onClick={() => setIgnore(true)}>{w.rmShowFull}</button></>}
                  </div>
                )}
                <Knobs part={tab} />
                {isPager && reduce && !ignoring && <p className="dm-note">{w.softNote}</p>}
                {isPager && <div className="dm-try"><button onClick={() => nudge(-1)}>{w.prev}</button><button className="dm-replay" onClick={replaySoon}>{w.replay}</button><button onClick={() => nudge(1)}>{w.next}</button></div>}
                {standalone?.onReplay && <div className="dm-try"><button className="dm-replay" onClick={standalone.onReplay}>{w.replay}</button></div>}
                <details className="dm-diag"><summary>{w.diag}</summary>
                  <dl>{diagnose().map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
                </details>
              </div>
            </Scroll>
          </div>
          {msg && <div className="dm-msg" aria-live="polite">{msg}</div>}
          {dump && <textarea className="dm-dump" readOnly value={dump} onFocus={(e) => e.currentTarget.select()} />}
          <div className="dm-foot">
            <button onClick={() => { resetPart(tab); setMsg(w.resetDone(partName(tab))) }}>{w.reset}</button>
            <button className="dm-primary" onClick={copy}>{w.copy}</button>
          </div>
        </div>
      )}
    </div>
  )
}
