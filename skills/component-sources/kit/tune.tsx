// Live knobs for a variation: the owner tunes a part by feel, the values are kept and can be copied into picks.md.
//   import { useTune, TunePanel } from "@design-mode/tune"
//   const bg = useTune("Antigravity", { count: [260, 50, 1500, 10], particleSize: [1.4, 0.4, 4, 0.1], color: "#2F5BFF", lightMode: true, particleShape: ["capsule", ["capsule", "sphere", "box", "tetrahedron"]] })
//   (optional third argument: plain names shown to the owner, { count: "점 개수" })
//   <Antigravity {...bg} />   ...   <TunePanel />   (once, anywhere)
// Schema: [value, min, max, step] slider · "#rrggbb" colour · boolean switch · [value, [options]] choice · string text.
import { useSyncExternalStore } from "react"

type Num = [number, number, number, number]
type Choice = [string, string[]]
type Spec = Num | Choice | string | boolean
type Schema = Record<string, Spec>

const KEY = "design-mode-tune:" + location.pathname
const isNum = (s: Spec): s is Num => Array.isArray(s) && typeof s[0] === "number"
const isChoice = (s: Spec): s is Choice => Array.isArray(s) && Array.isArray(s[1])
const initial = (s: Spec) => (Array.isArray(s) ? s[0] : s)

const schemas: Record<string, Schema> = {}
const labels: Record<string, Record<string, string>> = {}
let values: Record<string, Record<string, unknown>> = {}
try { values = JSON.parse(localStorage.getItem(KEY) || "{}") } catch { values = {} }
const subs = new Set<() => void>()
let version = 0
const emit = () => { version++; try { localStorage.setItem(KEY, JSON.stringify(values)) } catch {} ; subs.forEach((f) => f()) }
const subscribe = (f: () => void) => (subs.add(f), () => subs.delete(f))
const snap = () => version

export function useTune<T = Record<string, any>>(part: string, schema: Schema, names: Record<string, string> = {}): T {
  labels[part] = names
  useSyncExternalStore(subscribe, snap)
  if (!schemas[part]) schemas[part] = schema
  const out: Record<string, unknown> = {}
  for (const [k, s] of Object.entries(schema)) out[k] = values[part]?.[k] ?? initial(s)
  return out as T
}

function set(part: string, k: string, v: unknown) { values = { ...values, [part]: { ...values[part], [k]: v } }; emit() }
function current() {
  const o: Record<string, Record<string, unknown>> = {}
  for (const [p, sc] of Object.entries(schemas)) { o[p] = {}; for (const [k, s] of Object.entries(sc)) o[p][k] = values[p]?.[k] ?? initial(s) }
  return o
}

const css = `
.dm-tune{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:16px;z-index:2147483646;font:13px/1.4 system-ui,sans-serif;color:#111}
.dm-tune>button.dm-open{background:#111;color:#fff;border:0;border-radius:999px;padding:12px 16px;font-weight:600;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.2)}
.dm-tune .dm-box{width:min(320px,calc(100vw - 32px));max-height:min(70vh,560px);overflow:auto;background:#fff;border:1px solid #e3e4e8;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.18);padding:12px 14px}
.dm-tune h4{margin:12px 0 6px;font-size:13px}.dm-tune h4:first-child{margin-top:0}
.dm-tune label{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center;margin:6px 0}
.dm-tune label span{color:#555}.dm-tune label b{font-weight:600;font-variant-numeric:tabular-nums}
.dm-tune input[type=range]{grid-column:1/-1;width:100%;accent-color:#2F5BFF}
.dm-tune select,.dm-tune input[type=text]{font:inherit;padding:4px 6px;border:1px solid #ccc;border-radius:6px;max-width:150px}
.dm-tune .dm-row{display:flex;gap:6px;margin-top:10px}.dm-tune .dm-row button{flex:1;padding:8px;border:1px solid #ddd;background:#f6f7f9;border-radius:8px;cursor:pointer;font:inherit;font-weight:600}
.dm-tune .dm-msg{color:#2F5BFF;margin-top:6px;min-height:1em}`

import { useState } from "react"
export function TunePanel() {
  useSyncExternalStore(subscribe, snap)
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState("")
  const [dump, setDump] = useState("")
  const copy = async () => {
    const text = JSON.stringify(current(), null, 2)
    setDump(text)
    try { await navigator.clipboard.writeText(text); setMsg("값을 복사했습니다. 이 값을 채팅에 붙여 넣어 주세요") } catch { setMsg("복사가 막혀 있습니다. 아래 값을 직접 복사해 주세요") }
  }
  return (
    <div className="dm-tune">
      <style>{css}</style>
      {!open ? <button className="dm-open" onClick={() => setOpen(true)}>조정</button> : (
        <div className="dm-box" role="dialog" aria-label="부품 조정">
          {Object.entries(schemas).map(([part, sc]) => (
            <div key={part}>
              <h4>{part}</h4>
              {Object.entries(sc).map(([k, s]) => {
                const v = values[part]?.[k] ?? initial(s)
                if (isNum(s)) return <label key={k}><span>{labels[part]?.[k] || k}</span><b>{String(v)}</b><input type="range" min={s[1]} max={s[2]} step={s[3]} value={Number(v)} onChange={(e) => set(part, k, Number(e.target.value))} /></label>
                if (isChoice(s)) return <label key={k}><span>{labels[part]?.[k] || k}</span><select value={String(v)} onChange={(e) => set(part, k, e.target.value)}>{s[1].map((o) => <option key={o}>{o}</option>)}</select></label>
                if (typeof s === "boolean") return <label key={k}><span>{labels[part]?.[k] || k}</span><input type="checkbox" checked={Boolean(v)} onChange={(e) => set(part, k, e.target.checked)} /></label>
                if (/^#[0-9a-f]{6}$/i.test(s)) return <label key={k}><span>{labels[part]?.[k] || k}</span><input type="color" value={String(v)} onChange={(e) => set(part, k, e.target.value)} /></label>
                return <label key={k}><span>{labels[part]?.[k] || k}</span><input type="text" value={String(v)} onChange={(e) => set(part, k, e.target.value)} /></label>
              })}
            </div>
          ))}
          <div className="dm-row"><button onClick={() => { values = {}; emit(); setMsg("처음 값으로 돌렸습니다") }}>처음 값</button><button onClick={copy}>값 복사</button><button onClick={() => setOpen(false)}>닫기</button></div>
          <div className="dm-msg" aria-live="polite">{msg}</div>
          {dump && <textarea readOnly value={dump} rows={6} style={{ width: "100%", font: "12px ui-monospace,monospace" }} onFocus={(e) => e.currentTarget.select()} />}
        </div>
      )}
    </div>
  )
}
