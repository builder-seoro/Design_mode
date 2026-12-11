import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react"
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog"
import { Input } from "@ui-sdk/react/input"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Toast, ToastDescription, ToastRegion, ToastTitle, createToaster } from "@ui-sdk/react/toast"
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"
import { Scroll } from "../../skills/scrolling/library/src/scroll"
import type { Entry } from "./entries/types"
import { scroll } from "./entries/scroll"
import { sectionPager, reveal } from "./entries/motion"


/* ───────────── icons (inline, so the page needs nothing from the network) ───────────── */

const P: Record<string, ReactNode> = {
  eye: <><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.8" /></>,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" /></>,
  down: <path d="M6 9l6 6 6-6" />,
  right: <path d="M9 6l6 6-6 6" />,
  braces: <path d="M8 4c-2 0-3 1-3 3v2.5c0 1.3-.8 2.2-2 2.5 1.2.3 2 1.2 2 2.5V17c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2.5c0 1.3.8 2.2 2 2.5-1.2.3-2 1.2-2 2.5V17c0 2-1 3-3 3" />,
  terminal: <path d="M4 7l5 5-5 5M12 18h8" />,
  doc: <><path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  spark: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z" /></>,
  bookmark: <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" />,
  desktop: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  tablet: <><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M11 17.5h2" /></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 17.5h2" /></>,
  expand: <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />,
  reload: <path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19" /></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  motion: <><path d="M4 17c3 0 4-10 8-10s5 10 8 10" /><circle cx="4" cy="17" r="1.4" /><circle cx="20" cy="17" r="1.4" /></>,
  grip: <><circle cx="10" cy="7" r="1" /><circle cx="14" cy="7" r="1" /><circle cx="10" cy="12" r="1" /><circle cx="14" cy="12" r="1" /><circle cx="10" cy="17" r="1" /><circle cx="14" cy="17" r="1" /></>,
}
const Icon = ({ n }: { n: keyof typeof P }) => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{P[n]}</svg>
)


const ENTRIES: Entry[] = [scroll, sectionPager, reveal]
const CATEGORIES = ["Components", "Motion"] as const
const ICONS = { Components: "grid", Motion: "motion" } as const

function copyTexts(e: Entry, s: Record<string, any>) {
  const fileBlocks = e.files.flatMap((f) => [`## ${f.path}`, "```" + f.lang, f.code, "```", ""])
  return {
    config: JSON.stringify({ component: e.name, category: e.category, description: e.description, props: s, files: e.files.map((f) => f.path), dependencies: e.deps }, null, 2),
    install: [e.install, "mkdir -p components", ...e.files.flatMap((f) => [`cat > ${f.path} <<'EOF'`, f.code, "EOF"])].join("\n"),
    markdown: [`# ${e.name}`, "", e.description, "", "## Install", "```bash", e.install, "```", "", "## Usage", "```tsx", e.usage(s), "```", "", "## Props", "| Prop | Type | Default | 설명 |", "|---|---|---|---|",
      ...e.props.map((p) => `| ${p.name} | \`${p.type}\` | ${p.def} | ${p.desc} |`), "", ...fileBlocks].join("\n"),
    prompt: [e.promptTask, "", "## 규칙", ...e.rules.map((r, i) => `${i + 1}. ${r}`), "", "## 설치", "```bash", e.install, "```", "", "## 지금 설정으로 쓰는 법", "```tsx", e.usage(s), "```", "", ...fileBlocks, e.promptAfter].join("\n"),
  }
}

const fromHash = () => ENTRIES.find((e) => "#" + e.slug === location.hash) ?? ENTRIES[0]
/* ───────────── small parts ───────────── */

function Tip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip delay={400}>
      <TooltipTrigger render={children} aria-label={label} />
      <TooltipContent className="tip">{label}</TooltipContent>
    </Tooltip>
  )
}

function CodeBlock({ title, code, onCopy }: { title: string; code: string; onCopy: () => void }) {
  return (
    <div className="codeblock">
      <div className="codeblock-head">
        <span>{title}</span>
        <Tip label="Copy"><button type="button" className="icon-btn sm" onClick={onCopy}><Icon n="copy" /></button></Tip>
      </div>
      <Scroll axis="x" fade={false} className="codeblock-scroll">
        <pre><code>{code}</code></pre>
      </Scroll>
    </div>
  )
}

const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem("seoro-ui:" + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k: string, v: unknown) { try { localStorage.setItem("seoro-ui:" + k, JSON.stringify(v)) } catch { /* private window */ } },
}

/* ───────────── the page ───────────── */

const DEVICES = { desktop: null, tablet: 768, phone: 390 } as const
type Device = keyof typeof DEVICES

export function App() {
  const [toaster] = useState(() => createToaster())
  const [entry, setEntry] = useState<Entry>(fromHash)
  const [all, setAll] = useState<Record<string, Record<string, any>>>(() => store.get("settings", {}))
  const s = { ...entry.defaults, ...(all[entry.slug] ?? {}) }
  const setS = (v: Record<string, any>) => setAll((a) => ({ ...a, [entry.slug]: v }))
  const [tab, setTab] = useState("preview")
  const [device, setDevice] = useState<Device>("desktop")
  const [width, setWidth] = useState<number | null>(null)
  const [savedList, setSavedList] = useState<string[]>(() => store.get("saved", []))
  const saved = savedList.includes(entry.slug)
  const setSaved = (p: boolean) => setSavedList((l) => (p ? [...new Set([...l, entry.slug])] : l.filter((x) => x !== entry.slug)))
  const [theme, setTheme] = useState<"dark" | "light">(() => store.get("theme", "dark"))
  const [filter, setFilter] = useState("")
  const [full, setFull] = useState(false)
  const [run, setRun] = useState(0)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => { document.documentElement.dataset.theme = theme; store.set("theme", theme) }, [theme])
  useEffect(() => { store.set("settings", all) }, [all])
  useEffect(() => { store.set("saved", savedList) }, [savedList])
  useEffect(() => {
    const on = () => { setEntry(fromHash()); setRun((r) => r + 1) }
    addEventListener("hashchange", on); return () => removeEventListener("hashchange", on)
  }, [])
  useEffect(() => { document.title = entry.name + " · 서로 UI" }, [entry])

  const texts = useMemo(() => copyTexts(entry, s), [entry, JSON.stringify(s)])
  const set = (k: string, v: any) => setS({ ...s, [k]: v })
  const Demo = entry.Demo

  async function copy(text: string, what: string) {
    let ok = true
    try { await navigator.clipboard.writeText(text) } catch {
      const ta = document.createElement("textarea")
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:0;top:0;opacity:.01"
      document.body.appendChild(ta); ta.select()
      try { ok = document.execCommand("copy") } catch { ok = false }
      ta.remove()
    }
    toaster(ok ? "Copied" : "복사하지 못했습니다", { description: ok ? what : "코드를 직접 선택해 복사해 주세요." })
  }

  // drag the handle at the stage's right edge to try any width
  function startResize(e: React.PointerEvent) {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    e.preventDefault()
    const target = e.currentTarget as HTMLElement
    target.setPointerCapture(e.pointerId)
    const centre = box.left + box.width / 2
    const move = (ev: PointerEvent) => setWidth(Math.round(Math.max(320, Math.min(box.width - 32, (ev.clientX - centre) * 2))))
    const up = () => { target.removeEventListener("pointermove", move); target.removeEventListener("pointerup", up) }
    target.addEventListener("pointermove", move)
    target.addEventListener("pointerup", up)
  }
  const frameWidth = width ?? DEVICES[device]
  const q = filter.trim().toLowerCase()
  const shown = ENTRIES.filter((e) => !q || (e.name + " " + e.keywords).toLowerCase().includes(q))

  return (
    <div className="app">
      <header className="top">
        <a className="brand" href={"#" + ENTRIES[0].slug} aria-label="서로 UI">
          <span className="brand-mark">서로</span><span className="brand-ui">UI</span><i />
        </a>
        <div className="top-end">
          <Tip label={theme === "dark" ? "밝은 화면" : "어두운 화면"}>
            <button type="button" className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              <Icon n={theme === "dark" ? "moon" : "sun"} />
            </button>
          </Tip>
        </div>
      </header>

      <div className="body">
        <aside className="side">
          <div className="side-head">
            <span className="side-badge"><Icon n="grid" /></span>
            <b>서로 UI</b>
            <span className="side-count">{ENTRIES.length}</span>
            <Icon n="right" />
          </div>
          <label className="filter">
            <Icon n="search" />
            <Input placeholder="Filter..." value={filter} onValueChange={(v) => setFilter(v)} aria-label="Filter" />
          </label>
          <Scroll className="side-scroll" label="목록">
            <nav className="side-nav">
              {CATEGORIES.map((c) => {
                const items = shown.filter((e) => e.category === c)
                if (!items.length) return null
                return (
                  <div key={c}>
                    <p className="side-group"><Icon n={ICONS[c]} />{c} <span>{items.length}</span></p>
                    {items.map((e) => (
                      <a key={e.slug} className="side-link" aria-current={e.slug === entry.slug ? "page" : undefined} href={"#" + e.slug}>
                        {e.name}{savedList.includes(e.slug) && <Icon n="bookmark" />}
                      </a>
                    ))}
                  </div>
                )
              })}
              {!shown.length && <p className="side-none">찾는 항목이 없습니다.</p>}
            </nav>
          </Scroll>
        </aside>

        <Scroll className="main" label={entry.name + " 문서"}>
          <main className="doc" id={entry.slug}>
            <nav className="crumbs" aria-label="Breadcrumb">
              <span>Docs</span><Icon n="right" /><span>{entry.category}</span><Icon n="right" /><b>{entry.name}</b>
            </nav>
            <h1>{entry.name}</h1>
            <p className="lede">{entry.description}</p>

            <Tabs value={tab} onValueChange={(v) => setTab(v as string)} className="tabs">
              <div className="bar">
                <TabsList className="seg" aria-label="View">
                  <TabsIndicator className="seg-ind" />
                  <TabsTab value="preview"><Icon n="eye" />Preview</TabsTab>
                  <TabsTab value="code"><Icon n="code" />Code</TabsTab>
                </TabsList>
                <span className="slug">{entry.slug}</span>
                <Tip label="Copy name"><button type="button" className="icon-btn bare" onClick={() => copy(entry.slug, "이름")}><Icon n="copy" /></button></Tip>
                <span className="grow" />
                <Menu onAction={(v) => copy(texts[v as keyof typeof texts], { config: "설정", install: "설치 명령", markdown: "마크다운", prompt: "프롬프트" }[v as string] ?? "")}>
                  <MenuTrigger className="btn">Copy for AI<Icon n="down" /></MenuTrigger>
                  <MenuContent className="menu" align="end">
                    <MenuItem value="config"><Icon n="braces" />Copy configuration</MenuItem>
                    <MenuItem value="install"><Icon n="terminal" />Copy install command</MenuItem>
                    <MenuItem value="markdown"><Icon n="doc" />Copy as markdown</MenuItem>
                    <MenuItem value="prompt"><Icon n="spark" />Copy prompt</MenuItem>
                  </MenuContent>
                </Menu>
                <Tip label={saved ? "Saved" : "Save"}>
                  <Toggle className="icon-btn" pressed={saved} onPressedChange={(p) => { setSaved(p); toaster(p ? "Saved" : "Removed", { description: entry.name }) }}>
                    <Icon n="bookmark" />
                  </Toggle>
                </Tip>
                <ToggleGroup className="group" aria-label="Preview size" value={[device]}
                  onValueChange={(v) => { const d = (v as string[])[0] as Device | undefined; if (d) { setDevice(d); setWidth(null) } }}>
                  <Tip label="Desktop"><Toggle value="desktop" className="icon-btn"><Icon n="desktop" /></Toggle></Tip>
                  <Tip label="Tablet · 768"><Toggle value="tablet" className="icon-btn"><Icon n="tablet" /></Toggle></Tip>
                  <Tip label="Phone · 390"><Toggle value="phone" className="icon-btn"><Icon n="phone" /></Toggle></Tip>
                </ToggleGroup>
                <div className="group">
                  <Tip label="Fullscreen"><button type="button" className="icon-btn" onClick={() => setFull(true)}><Icon n="expand" /></button></Tip>
                  <Tip label="Replay"><button type="button" className="icon-btn" onClick={() => setRun((r) => r + 1)}><Icon n="reload" /></button></Tip>
                </div>
              </div>

              <TabsPanel value="preview">
                {entry.hint && <p className="hint">{entry.hint}</p>}
                <div className="stage" ref={stage}>
                  <div className="frame" data-scroll-demo="" style={{ width: frameWidth ? `min(${frameWidth}px, 100%)` : "100%" }}>
                    <Demo key={entry.slug + run} s={s} />
                  </div>
                  <button type="button" className="handle" aria-label="Drag to resize the preview" onPointerDown={startResize}
                    onDoubleClick={() => setWidth(null)}><Icon n="grip" /></button>
                  {frameWidth && <span className="frame-size">{frameWidth}px</span>}
                </div>
              </TabsPanel>
              <TabsPanel value="code">
                <div className="codes">
                  <CodeBlock title="Install" code={entry.install} onCopy={() => copy(entry.install, "설치 명령")} />
                  <CodeBlock title="Usage" code={entry.usage(s)} onCopy={() => copy(entry.usage(s), "사용 예")} />
                  {entry.files.map((f) => <CodeBlock key={f.path} title={f.path} code={f.code} onCopy={() => copy(f.code, f.path)} />)}
                </div>
              </TabsPanel>
            </Tabs>

            <section className="section">
              <h2>Customize</h2>
              <div className="controls">
                {entry.controls.map((c) => {
                  const label = c.label ?? c.key
                  if (c.kind === "seg") return (
                    <div className="control control-wide" key={c.key}>
                      <span className="control-label">{label}</span>
                      <SegmentedControl value={s[c.key]} onValueChange={(v) => v && set(c.key, v)} aria-label={label} className="segctl">
                        <SegmentedControlIndicator className="seg-ind" />
                        {c.options.map(([v, l]) => <SegmentedControlItem key={v} value={v}>{l}</SegmentedControlItem>)}
                      </SegmentedControl>
                    </div>
                  )
                  if (c.kind === "slider") return (
                    <div className="control" key={c.key}>
                      <span className="control-label">{label} <em>{s[c.key]}{c.unit ?? ""}</em></span>
                      <Slider value={s[c.key]} min={c.min} max={c.max} step={c.step} onValueChange={(v) => set(c.key, v as number)} className="slider">
                        <SliderControl><SliderTrack><SliderIndicator /><SliderThumb aria-label={label} /></SliderTrack></SliderControl>
                      </Slider>
                    </div>
                  )
                  return (
                    <label className="control control-switch" key={c.key}>
                      <span className="control-label">{label}</span>
                      <Switch checked={!!s[c.key]} onCheckedChange={(v) => set(c.key, v)} className="switch"><SwitchThumb /></Switch>
                    </label>
                  )
                })}
                <button type="button" className="btn ghost" onClick={() => setS(entry.defaults)}>Reset</button>
              </div>
            </section>

            <section className="section">
              <h2>Props</h2>
              <Scroll axis="x" fade={false} className="props-scroll" label="Props">
                <table className="props">
                  <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                  <tbody>
                    {entry.props.map((p) => (
                      <tr key={p.name}><td><code>{p.name}</code></td><td><code className="type">{p.type}</code></td><td><code>{p.def}</code></td><td>{p.desc}</td></tr>
                    ))}
                  </tbody>
                </table>
              </Scroll>
            </section>

            <footer className="foot">{entry.foot}</footer>
          </main>
        </Scroll>
      </div>

      <Dialog open={full} onOpenChange={setFull}>
        <DialogBackdrop className="backdrop" />
        <DialogContent className="full">
          <DialogTitle className="sr-only">{entry.name} preview</DialogTitle>
          <DialogClose className="icon-btn full-close" aria-label="Close"><Icon n="close" /></DialogClose>
          <div className="full-stage"><div className="frame" style={{ width: frameWidth ? `min(${frameWidth}px, 100%)` : "min(960px, 100%)" }}><Demo key={entry.slug + run + "f"} s={s} /></div></div>
        </DialogContent>
      </Dialog>

      <ToastRegion toaster={toaster} className="toasts">
        {() => (
          <Toast className="toast">
            <ToastTitle className="toast-title" />
            <ToastDescription className="toast-desc" />
          </Toast>
        )}
      </ToastRegion>
    </div>
  )
}
