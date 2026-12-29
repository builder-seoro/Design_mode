// The tuning panel for a site that is not built with the kit (Next.js, plain HTML and scripts): the same panel, as one
// script. Build it with tune-standalone.mjs, load it only in the tuning build, then:
//   DesignModeTune.mount({
//     parts: [{ part: "dot", title: "파란 점", schema: { "bounce.damping": [0.45, 0.1, 1, 0.01] }, names: { "bounce.damping": "튀는 정도" } }],
//     values: {},              // what the owner already changed, by knob key
//     onChange(all) {},        // every knob's value by key, on each move: put it on the page and keep it
//     onReplay() {},           // optional: a 다시 보기 button that plays the motion again
//     copyText() { return "" },// optional: what 값 복사 gives (default: every value)
//     accent: "#2F5BFF", locale: "ko", defaultOpen: true })
// Schema entries are useTune's (tune.tsx): slider, colour, switch, choice, text. A choice of curve ids from
// motion/src/defaults.ts EASES is drawn as curve cards; the page turns the id into its own curve.
import { createRoot } from "react-dom/client"
import { TunePanel, registerTune, type TunePanelProps, type TuneSpec } from "./tune"
import scrollCss from "../../scrolling/library/src/scroll.css" // as text (tune-standalone.mjs): the panel's own scroller needs it

export type StandaloneOptions = Pick<TunePanelProps, "locale" | "accent" | "defaultOpen"> & {
  parts: { part: string; title: string; schema: Record<string, TuneSpec>; names?: Record<string, string> }[]
  values?: Record<string, unknown>
  onChange: (all: Record<string, unknown>) => void
  onReplay?: () => void
  copyText?: () => string
}

export function mount(o: StandaloneOptions) {
  if (document.querySelector("[data-tune-panel]")) return
  const start: Record<string, Record<string, unknown>> = {}
  for (const p of o.parts) start[p.part] = Object.fromEntries(Object.keys(p.schema).filter((k) => k in (o.values ?? {})).map((k) => [k, o.values![k]]))
  registerTune(o.parts, start, { onReplay: o.onReplay, copyText: o.copyText }, (v) => o.onChange(Object.assign({}, ...Object.values(v))))
  document.head.appendChild(document.createElement("style")).textContent = scrollCss
  const host = document.body.appendChild(document.createElement("div"))
  host.dataset.tunePanel = "DESIGN_MODE_TUNE_PANEL" // tuning-panel/scripts/check-panel.mjs looks for this string in a production build
  createRoot(host).render(<TunePanel locale={o.locale} accent={o.accent} defaultOpen={o.defaultOpen} partNames={Object.fromEntries(o.parts.map((p) => [p.part, p.title]))} />)
}
