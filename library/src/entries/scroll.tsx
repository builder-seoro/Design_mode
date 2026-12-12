import { Scroll } from "../../../skills/scrolling/library/src/scroll"
import type { Entry } from "./types"

declare const __SCROLL_TSX__: string
declare const __SCROLL_CSS__: string
declare const __UI_SDK_VERSION__: string

const DEFAULTS = { axis: "y", show: "scroll", hideDelay: 900, size: 7, fade: true }

const PROPS: Entry["props"] = [
  { name: "axis", type: '"y" | "x" | "both"', def: '"y"', desc: "스크롤 방향. 옆으로 넘기는 줄과 넓은 표는 x, 큰 표는 both." },
  { name: "show", type: '"scroll" | "hover" | "auto" | "always"', def: '"scroll"', desc: "막대가 보이는 때. scroll이 애플 방식입니다." },
  { name: "hideDelay", type: "number", def: "900", desc: "스크롤을 멈춘 뒤 막대가 남아 있는 시간(ms)." },
  { name: "size", type: "number", def: "7", desc: "평소 막대 굵기(px). 마우스를 올리면 1.5배가 됩니다." },
  { name: "fade", type: "boolean", def: "true", desc: "내용이 더 있는 쪽 가장자리를 흐립니다. 끝에 닿으면 사라집니다." },
  { name: "stickToEnd", type: "boolean", def: "false", desc: "내용이 늘어나도 맨 아래를 따라갑니다. 채팅, 기록에 씁니다." },
  { name: "label", type: "string", def: "—", desc: "화면 읽기 프로그램에 알릴 칸 이름." },
  { name: "PageScroll", type: "component", def: "—", desc: "페이지 전체를 한 번 감싸면 페이지 자체 막대도 같은 막대가 됩니다. 컴퓨터에서만 켜지고, 휴대폰·태블릿은 원래 막대를 씁니다." },
]

const RULES = [
  "페이지가 스크롤되고, 그 밖에는 거의 아무것도 스크롤되지 않는다.",
  "따로 스크롤되는 칸에는 Scroll을 쓴다. 다른 스크롤바 스타일이나 라이브러리를 쓰지 않는다.",
  "같은 방향으로 Scroll 안에 Scroll을 넣지 않는다. 안쪽 것은 내용만큼 늘어난다.",
  "막대는 홈과 화살표가 없고 내용 위에 떠 있다. 스크롤할 때 나타나고 멈추면 사라진다.",
  "칸의 끝에 닿아도 뒤의 페이지가 따라 움직이지 않는다.",
  "Scroll에는 크기를 준다. 높이가 없으면 스크롤되지 않는다.",
]

const usage = (s: Record<string, any>) => {
  const attrs = [
    s.axis !== DEFAULTS.axis && `axis="${s.axis}"`,
    s.show !== DEFAULTS.show && `show="${s.show}"`,
    s.hideDelay !== DEFAULTS.hideDelay && `hideDelay={${s.hideDelay}}`,
    s.size !== DEFAULTS.size && `size={${s.size}}`,
    s.fade !== DEFAULTS.fade && `fade={${s.fade}}`,
  ].filter(Boolean)
  return `import { Scroll } from "@/components/scroll"\n\nexport function Activity() {\n  return (\n    <Scroll${attrs.length ? " " + attrs.join(" ") : ""} label="최근 활동" style={{ height: 360 }}>\n      {/* 내용 */}\n    </Scroll>\n  )\n}`
}

/** Dummy content only: grey glass boxes, so the scrolling is the only thing to look at. */
function Demo({ s }: { s: Record<string, any> }) {
  const common = { show: s.show, hideDelay: s.hideDelay, size: s.size }
  if (s.axis === "x")
    return (
      <div className="glass-stage glass-stage-x">
        <Scroll axis="x" {...common} fade={s.fade} label="가로 스크롤 예시">
          <div className="glass-row">{Array.from({ length: 14 }, (_, i) => <div key={i} className="glass glass-card" />)}</div>
        </Scroll>
      </div>
    )
  if (s.axis === "both")
    return (
      <div className="glass-stage">
        <Scroll axis="both" {...common} fade={false} label="양방향 스크롤 예시">
          <div className="glass-grid">{Array.from({ length: 96 }, (_, i) => <div key={i} className="glass glass-cell" />)}</div>
        </Scroll>
      </div>
    )
  return (
    <div className="glass-stage">
      <Scroll {...common} fade={s.fade} label="세로 스크롤 예시">
        <div className="glass-col">{Array.from({ length: 16 }, (_, i) => <div key={i} className="glass glass-line" />)}</div>
      </Scroll>
    </div>
  )
}

export const scroll: Entry = {
  slug: "scroll",
  name: "Scroll",
  category: "Components",
  description: "스크롤되는 칸 하나, 그리고 페이지 전체(PageScroll). 애플처럼 막대가 내용 위에 떠 있다가, 스크롤할 때만 나타나고 멈추면 사라집니다.",
  keywords: "scroll 스크롤 scrollbar 막대",
  defaults: DEFAULTS,
  controls: [
    { key: "axis", kind: "seg", options: [["y", "y · 아래로"], ["x", "x · 옆으로"], ["both", "both"]] },
    { key: "show", kind: "seg", options: [["scroll", "scroll"], ["hover", "hover"], ["auto", "auto"], ["always", "always"]] },
    { key: "hideDelay", kind: "slider", min: 200, max: 2400, step: 100, unit: "ms" },
    { key: "size", kind: "slider", min: 4, max: 12, step: 1, unit: "px" },
    { key: "fade", kind: "switch" },
  ],
  props: PROPS,
  rules: RULES,
  install: `npm install @ui-sdk/react@${__UI_SDK_VERSION__} @ui-sdk/core@${__UI_SDK_VERSION__}`,
  deps: { "@ui-sdk/react": __UI_SDK_VERSION__, "@ui-sdk/core": __UI_SDK_VERSION__, react: ">=19" },
  files: [
    { path: "components/scroll.tsx", lang: "tsx", code: __SCROLL_TSX__.trim() },
    { path: "components/scroll.css", lang: "css", code: __SCROLL_CSS__.trim() },
  ],
  usage,
  Demo,
  promptTask: "이 프로젝트의 모든 스크롤을 아래 Scroll로 통일해 주세요. 페이지 전체는 PageScroll로 한 번 감싸고, 안쪽 스크롤 칸은 Scroll로 바꿉니다.",
  promptAfter: "먼저 지금 화면에서 스크롤되는 요소를 모두 찾아 목록으로 보여 주고, 규칙 3에 걸리는 것(스크롤 안의 스크롤)을 어떻게 정리할지 말한 다음 바꿔 주세요. components/scroll.css 는 전체 스타일에서 한 번 불러옵니다.",
  foot: `Built with ui-sdk ${__UI_SDK_VERSION__} · Scroll Area`,
}
