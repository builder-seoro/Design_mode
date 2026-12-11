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
import { Scroll, type ScrollProps } from "./scroll"

declare const __SCROLL_TSX__: string
declare const __SCROLL_CSS__: string
declare const __UI_SDK_VERSION__: string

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
  grip: <><circle cx="10" cy="7" r="1" /><circle cx="14" cy="7" r="1" /><circle cx="10" cy="12" r="1" /><circle cx="14" cy="12" r="1" /><circle cx="10" cy="17" r="1" /><circle cx="14" cy="17" r="1" /></>,
}
const Icon = ({ n }: { n: keyof typeof P }) => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{P[n]}</svg>
)

/* ───────────── the one component on this page ───────────── */

type Settings = Required<Pick<ScrollProps, "axis" | "show" | "hideDelay" | "size" | "fade">>
const DEFAULTS: Settings = { axis: "y", show: "scroll", hideDelay: 900, size: 7, fade: true }

const COMPONENT = {
  name: "Scroll",
  slug: "scroll",
  category: "Components",
  description: "스크롤되는 칸 하나. 애플처럼 막대가 내용 위에 떠 있다가, 스크롤할 때만 나타나고 멈추면 사라집니다.",
}

const PROPS: { name: string; type: string; def: string; desc: string }[] = [
  { name: "axis", type: '"y" | "x" | "both"', def: '"y"', desc: "스크롤 방향. 옆으로 넘기는 줄과 넓은 표는 x, 큰 표는 both." },
  { name: "show", type: '"scroll" | "hover" | "auto" | "always"', def: '"scroll"', desc: "막대가 보이는 때. scroll이 애플 방식입니다." },
  { name: "hideDelay", type: "number", def: "900", desc: "스크롤을 멈춘 뒤 막대가 남아 있는 시간(ms)." },
  { name: "size", type: "number", def: "7", desc: "평소 막대 굵기(px). 마우스를 올리면 1.5배가 됩니다." },
  { name: "fade", type: "boolean", def: "true", desc: "내용이 더 있는 쪽 가장자리를 흐립니다. 끝에 닿으면 사라집니다." },
  { name: "stickToEnd", type: "boolean", def: "false", desc: "내용이 늘어나도 맨 아래를 따라갑니다. 채팅, 기록에 씁니다." },
  { name: "label", type: "string", def: "—", desc: "화면 읽기 프로그램에 알릴 칸 이름." },
]

const RULES = [
  "페이지가 스크롤되고, 그 밖에는 거의 아무것도 스크롤되지 않는다.",
  "따로 스크롤되는 칸에는 Scroll을 쓴다. 다른 스크롤바 스타일이나 라이브러리를 쓰지 않는다.",
  "같은 방향으로 Scroll 안에 Scroll을 넣지 않는다. 안쪽 것은 내용만큼 늘어난다.",
  "막대는 홈과 화살표가 없고 내용 위에 떠 있다. 스크롤할 때 나타나고 멈추면 사라진다.",
  "칸의 끝에 닿아도 뒤의 페이지가 따라 움직이지 않는다.",
  "Scroll에는 크기를 준다. 높이가 없으면 스크롤되지 않는다.",
]

const usage = (s: Settings) => {
  const attrs = [
    s.axis !== DEFAULTS.axis && `axis="${s.axis}"`,
    s.show !== DEFAULTS.show && `show="${s.show}"`,
    s.hideDelay !== DEFAULTS.hideDelay && `hideDelay={${s.hideDelay}}`,
    s.size !== DEFAULTS.size && `size={${s.size}}`,
    s.fade !== DEFAULTS.fade && `fade={${s.fade}}`,
  ].filter(Boolean)
  return `import { Scroll } from "@/components/scroll"\n\nexport function Activity() {\n  return (\n    <Scroll${attrs.length ? " " + attrs.join(" ") : ""} label="최근 활동" style={{ height: 360 }}>\n      {/* 내용 */}\n    </Scroll>\n  )\n}`
}

const INSTALL_PKGS = `npm install @ui-sdk/react@${__UI_SDK_VERSION__} @ui-sdk/core@${__UI_SDK_VERSION__}`

const copyTexts = (s: Settings) => ({
  config: JSON.stringify(
    {
      component: COMPONENT.name,
      description: COMPONENT.description,
      props: s,
      files: ["components/scroll.tsx", "components/scroll.css"],
      dependencies: { "@ui-sdk/react": __UI_SDK_VERSION__, "@ui-sdk/core": __UI_SDK_VERSION__, react: ">=19" },
    },
    null,
    2,
  ),
  install: [
    INSTALL_PKGS,
    "mkdir -p components",
    "cat > components/scroll.tsx <<'TSX'",
    __SCROLL_TSX__.trim(),
    "TSX",
    "cat > components/scroll.css <<'CSS'",
    __SCROLL_CSS__.trim(),
    "CSS",
    "# components/scroll.css 를 전체 스타일에서 한 번 불러옵니다.",
  ].join("\n"),
  markdown: [
    `# ${COMPONENT.name}`,
    "",
    COMPONENT.description,
    "",
    "## Install",
    "```bash",
    INSTALL_PKGS,
    "```",
    "",
    "## Usage",
    "```tsx",
    usage(s),
    "```",
    "",
    "## Props",
    "| Prop | Type | Default | 설명 |",
    "|---|---|---|---|",
    ...PROPS.map((p) => `| ${p.name} | \`${p.type}\` | ${p.def} | ${p.desc} |`),
    "",
    "## components/scroll.tsx",
    "```tsx",
    __SCROLL_TSX__.trim(),
    "```",
    "",
    "## components/scroll.css",
    "```css",
    __SCROLL_CSS__.trim(),
    "```",
  ].join("\n"),
  prompt: [
    "이 프로젝트의 모든 스크롤 칸을 아래 Scroll 컴포넌트 하나로 통일해 주세요.",
    "",
    "## 규칙",
    ...RULES.map((r, i) => `${i + 1}. ${r}`),
    "",
    "## 설치",
    "```bash",
    INSTALL_PKGS,
    "```",
    "",
    "## 지금 설정으로 쓰는 법",
    "```tsx",
    usage(s),
    "```",
    "",
    "## components/scroll.tsx",
    "```tsx",
    __SCROLL_TSX__.trim(),
    "```",
    "",
    "## components/scroll.css (전체 스타일에 한 번)",
    "```css",
    __SCROLL_CSS__.trim(),
    "```",
    "",
    "먼저 지금 화면에서 스크롤되는 요소를 모두 찾아 목록으로 보여 주고, 규칙 3에 걸리는 것(스크롤 안의 스크롤)을 어떻게 정리할지 말한 다음 바꿔 주세요.",
  ].join("\n"),
})

/* ───────────── demo content (made-up records) ───────────── */

const NAMES = ["가나물류", "다라식품", "마바건설", "사아상사", "자차유통", "타파전자", "하나정밀", "두리제약", "세모기획", "네모운수", "바른건설", "푸른바이오", "한솔사무기기", "새봄디자인", "다온물산", "빛나래조명", "모아컴퓨터", "가온전자"]
const ACTS = ["견적서를 보냈습니다", "계약을 맺었습니다", "정산을 마쳤습니다", "상담을 요청했습니다", "세금계산서를 발행했습니다", "배차를 바꿨습니다"]

function Demo({ s }: { s: Settings }) {
  if (s.axis === "x") {
    return (
      <div className="demo-card demo-wide">
        <header><b>이번 달 거래처</b><span>{NAMES.length}곳</span></header>
        <Scroll axis="x" show={s.show} hideDelay={s.hideDelay} size={s.size} fade={s.fade} label="이번 달 거래처">
          <ul className="demo-row">
            {NAMES.map((n, i) => (
              <li key={n}><b>{n}</b><span>견적 {(i % 4) + 1}건</span><em>{(1200 + i * 375).toLocaleString()}만 원</em></li>
            ))}
          </ul>
        </Scroll>
      </div>
    )
  }
  if (s.axis === "both") {
    const cols = ["상호", "공급가액", "세액", "합계금액", "작성일자", "상태", "담당", "문서 번호"]
    return (
      <div className="demo-card demo-wide">
        <header><b>전자세금계산서</b><span>{NAMES.length}건</span></header>
        <Scroll axis="both" show={s.show} hideDelay={s.hideDelay} size={s.size} fade={false} label="전자세금계산서" className="demo-table-scroll">
          <table className="demo-table">
            <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {NAMES.map((n, i) => (
                <tr key={n}>
                  <td>{n}</td>
                  <td>{(4200000 - i * 213000).toLocaleString()}</td>
                  <td>{(420000 - i * 21300).toLocaleString()}</td>
                  <td>{(4620000 - i * 234300).toLocaleString()}</td>
                  <td>2026-12-{String((i % 9) + 1).padStart(2, "0")}</td>
                  <td>{i % 5 === 3 ? "전송 실패" : "전송 완료"}</td>
                  <td>관리자</td>
                  <td>TI-202612-{String(90 - i).padStart(4, "0")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </div>
    )
  }
  return (
    <div className="demo-card">
      <header><b>최근 활동</b><span>오늘</span></header>
      <Scroll show={s.show} hideDelay={s.hideDelay} size={s.size} fade={s.fade} label="최근 활동" className="demo-list-scroll">
        <ul className="demo-list">
          {NAMES.map((n, i) => (
            <li key={n}>
              <i style={{ background: `hsl(${(i * 47) % 360} 55% 58%)` }}>{n[0]}</i>
              <div><b>{n}</b><span>{ACTS[i % ACTS.length]}</span></div>
              <time>{i < 3 ? `${(i + 1) * 4}분 전` : `${i - 1}시간 전`}</time>
            </li>
          ))}
        </ul>
      </Scroll>
    </div>
  )
}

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
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem("scroll-lib:" + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k: string, v: unknown) { try { localStorage.setItem("scroll-lib:" + k, JSON.stringify(v)) } catch { /* private window */ } },
}

/* ───────────── the page ───────────── */

const DEVICES = { desktop: null, tablet: 768, phone: 390 } as const
type Device = keyof typeof DEVICES

export function App() {
  const [toaster] = useState(() => createToaster())
  const [s, setS] = useState<Settings>(() => ({ ...DEFAULTS, ...store.get("settings", {}) }))
  const [tab, setTab] = useState("preview")
  const [device, setDevice] = useState<Device>("desktop")
  const [width, setWidth] = useState<number | null>(null)
  const [saved, setSaved] = useState<boolean>(() => store.get("saved", false))
  const [theme, setTheme] = useState<"dark" | "light">(() => store.get("theme", "dark"))
  const [filter, setFilter] = useState("")
  const [full, setFull] = useState(false)
  const [run, setRun] = useState(0)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => { document.documentElement.dataset.theme = theme; store.set("theme", theme) }, [theme])
  useEffect(() => { store.set("settings", s) }, [s])
  useEffect(() => { store.set("saved", saved) }, [saved])

  const texts = useMemo(() => copyTexts(s), [s])
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((o) => ({ ...o, [k]: v }))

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
  const visible = !filter.trim() || "scroll 스크롤".includes(filter.trim().toLowerCase())

  return (
    <div className="app">
      <header className="top">
        <a className="brand" href="#scroll" aria-label="서로 UI">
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
            <b>Components</b>
            <span className="side-count">1</span>
            <Icon n="right" />
          </div>
          <label className="filter">
            <Icon n="search" />
            <Input placeholder="Filter..." value={filter} onValueChange={(v) => setFilter(v)} aria-label="Filter components" />
          </label>
          <Scroll className="side-scroll" label="Components">
            <nav className="side-nav">
              <p className="side-group">Components <span>1</span></p>
              {visible ? (
                <a className="side-link" aria-current="page" href="#scroll">Scroll{saved && <Icon n="bookmark" />}</a>
              ) : (
                <p className="side-none">찾는 컴포넌트가 없습니다.</p>
              )}
            </nav>
          </Scroll>
        </aside>

        <Scroll className="main" label="Scroll 문서">
          <main className="doc" id="scroll">
            <nav className="crumbs" aria-label="Breadcrumb">
              <span>Docs</span><Icon n="right" /><span>Components</span><Icon n="right" /><b>Scroll</b>
            </nav>
            <h1>{COMPONENT.name}</h1>
            <p className="lede">{COMPONENT.description}</p>

            <Tabs value={tab} onValueChange={(v) => setTab(v as string)} className="tabs">
              <div className="bar">
                <TabsList className="seg" aria-label="View">
                  <TabsIndicator className="seg-ind" />
                  <TabsTab value="preview"><Icon n="eye" />Preview</TabsTab>
                  <TabsTab value="code"><Icon n="code" />Code</TabsTab>
                </TabsList>
                <span className="slug">{COMPONENT.slug}</span>
                <Tip label="Copy name"><button type="button" className="icon-btn bare" onClick={() => copy(COMPONENT.slug, "컴포넌트 이름")}><Icon n="copy" /></button></Tip>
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
                  <Toggle className="icon-btn" pressed={saved} onPressedChange={(p) => { setSaved(p); toaster(p ? "Saved" : "Removed", { description: "Scroll" }) }}>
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
                <div className="stage" ref={stage}>
                  <div className="frame" data-scroll-demo="" style={{ width: frameWidth ? `min(${frameWidth}px, 100%)` : "100%" }}>
                    <Demo key={run} s={s} />
                  </div>
                  <button type="button" className="handle" aria-label="Drag to resize the preview" onPointerDown={startResize}
                    onDoubleClick={() => setWidth(null)}><Icon n="grip" /></button>
                  {frameWidth && <span className="frame-size">{frameWidth}px</span>}
                </div>
              </TabsPanel>
              <TabsPanel value="code">
                <div className="codes">
                  <CodeBlock title="Install" code={INSTALL_PKGS} onCopy={() => copy(INSTALL_PKGS, "설치 명령")} />
                  <CodeBlock title="Usage" code={usage(s)} onCopy={() => copy(usage(s), "사용 예")} />
                  <CodeBlock title="components/scroll.tsx" code={__SCROLL_TSX__.trim()} onCopy={() => copy(__SCROLL_TSX__.trim(), "scroll.tsx")} />
                  <CodeBlock title="components/scroll.css" code={__SCROLL_CSS__.trim()} onCopy={() => copy(__SCROLL_CSS__.trim(), "scroll.css")} />
                </div>
              </TabsPanel>
            </Tabs>

            <section className="section">
              <h2>Customize</h2>
              <div className="controls">
                <div className="control">
                  <span className="control-label">axis</span>
                  <SegmentedControl value={s.axis} onValueChange={(v) => v && set("axis", v as Settings["axis"])} aria-label="axis" className="segctl">
                    <SegmentedControlIndicator className="seg-ind" />
                    <SegmentedControlItem value="y">y · 아래로</SegmentedControlItem>
                    <SegmentedControlItem value="x">x · 옆으로</SegmentedControlItem>
                    <SegmentedControlItem value="both">both</SegmentedControlItem>
                  </SegmentedControl>
                </div>
                <div className="control">
                  <span className="control-label">show</span>
                  <SegmentedControl value={s.show} onValueChange={(v) => v && set("show", v as Settings["show"])} aria-label="show" className="segctl">
                    <SegmentedControlIndicator className="seg-ind" />
                    <SegmentedControlItem value="scroll">scroll</SegmentedControlItem>
                    <SegmentedControlItem value="hover">hover</SegmentedControlItem>
                    <SegmentedControlItem value="auto">auto</SegmentedControlItem>
                    <SegmentedControlItem value="always">always</SegmentedControlItem>
                  </SegmentedControl>
                </div>
                <div className="control">
                  <span className="control-label">hideDelay <em>{s.hideDelay}ms</em></span>
                  <Slider value={s.hideDelay} min={200} max={2400} step={100} onValueChange={(v) => set("hideDelay", v as number)} className="slider">
                    <SliderControl><SliderTrack><SliderIndicator /><SliderThumb aria-label="hideDelay" /></SliderTrack></SliderControl>
                  </Slider>
                </div>
                <div className="control">
                  <span className="control-label">size <em>{s.size}px</em></span>
                  <Slider value={s.size} min={4} max={12} step={1} onValueChange={(v) => set("size", v as number)} className="slider">
                    <SliderControl><SliderTrack><SliderIndicator /><SliderThumb aria-label="size" /></SliderTrack></SliderControl>
                  </Slider>
                </div>
                <label className="control control-switch">
                  <span className="control-label">fade</span>
                  <Switch checked={s.fade} onCheckedChange={(v) => set("fade", v)} className="switch"><SwitchThumb /></Switch>
                </label>
                <button type="button" className="btn ghost" onClick={() => setS(DEFAULTS)}>Reset</button>
              </div>
            </section>

            <section className="section">
              <h2>Props</h2>
              <Scroll axis="x" fade={false} className="props-scroll" label="Props">
                <table className="props">
                  <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                  <tbody>
                    {PROPS.map((p) => (
                      <tr key={p.name}><td><code>{p.name}</code></td><td><code className="type">{p.type}</code></td><td><code>{p.def}</code></td><td>{p.desc}</td></tr>
                    ))}
                  </tbody>
                </table>
              </Scroll>
            </section>

            <footer className="foot">Built with ui-sdk {__UI_SDK_VERSION__} · Scroll Area</footer>
          </main>
        </Scroll>
      </div>

      <Dialog open={full} onOpenChange={setFull}>
        <DialogBackdrop className="backdrop" />
        <DialogContent className="full">
          <DialogTitle className="sr-only">Scroll preview</DialogTitle>
          <DialogClose className="icon-btn full-close" aria-label="Close"><Icon n="close" /></DialogClose>
          <div className="full-stage"><div className="frame" style={{ width: frameWidth ? `min(${frameWidth}px, 100%)` : "min(960px, 100%)" }}><Demo s={s} /></div></div>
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
