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

const NAMES = ["가나물류", "다라식품", "마바건설", "사아상사", "자차유통", "타파전자", "하나정밀", "두리제약", "세모기획", "네모운수", "바른건설", "푸른바이오", "한솔사무기기", "새봄디자인", "다온물산", "빛나래조명", "모아컴퓨터", "가온전자"]
const ACTS = ["견적서를 보냈습니다", "계약을 맺었습니다", "정산을 마쳤습니다", "상담을 요청했습니다", "세금계산서를 발행했습니다", "배차를 바꿨습니다"]

function Demo({ s }: { s: Record<string, any> }) {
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


export const scroll: Entry = {
  slug: "scroll",
  name: "Scroll",
  category: "Components",
  description: "스크롤되는 칸 하나. 애플처럼 막대가 내용 위에 떠 있다가, 스크롤할 때만 나타나고 멈추면 사라집니다.",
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
  promptTask: "이 프로젝트의 모든 스크롤 칸을 아래 Scroll 컴포넌트 하나로 통일해 주세요.",
  promptAfter: "먼저 지금 화면에서 스크롤되는 요소를 모두 찾아 목록으로 보여 주고, 규칙 3에 걸리는 것(스크롤 안의 스크롤)을 어떻게 정리할지 말한 다음 바꿔 주세요. components/scroll.css 는 전체 스타일에서 한 번 불러옵니다.",
  foot: `Built with ui-sdk ${__UI_SDK_VERSION__} · Scroll Area`,
}
