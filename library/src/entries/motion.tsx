import { useState } from "react"
import { SectionPager, Reveal, PAGER_EASES, PAGER_DEFAULTS, REVEAL_DEFAULTS, PAGER_DURATION_RANGE } from "../../../skills/motion/src/motion"
import { MiniSite } from "./motion-demo"
import type { Entry } from "./types"

declare const __MOTION_TSX__: string
declare const __MOTION_DEFAULTS_TS__: string
declare const __MOTION_INTENT_TS__: string
declare const __GSAP_VERSION__: string

const files = () => [
  { path: "components/motion.tsx", lang: "tsx", code: __MOTION_TSX__.trim() },
  { path: "components/defaults.ts", lang: "ts", code: __MOTION_DEFAULTS_TS__.trim() },
  { path: "components/wheel-intent.ts", lang: "ts", code: __MOTION_INTENT_TS__.trim() },
]
const install = () => `npm install gsap@${__GSAP_VERSION__}`
const deps = () => ({ gsap: __GSAP_VERSION__, react: ">=18" })
const attrs = (s: Record<string, any>, d: Record<string, any>) =>
  Object.keys(d).filter((k) => s[k] !== d[k]).map((k) => (typeof d[k] === "string" ? `${k}="${s[k]}"` : `${k}={${s[k]}}`)).join(" ")

/* ───────────── Section pager ───────────── */

// Defaults come from skills/motion/src/defaults.ts, the one source the parts and the tuning panel also read.
const PAGER: Record<string, any> = { ...PAGER_DEFAULTS }

function PagerDemo({ s }: { s: Record<string, any> }) {
  const [root, setRoot] = useState<HTMLElement | null>(null)
  return <MiniSite onRoot={setRoot}>{root && <SectionPager container={root} duration={s.duration} ease={s.ease} threshold={s.threshold} quiet={s.quiet} squash={s.squash} />}</MiniSite>
}

export const sectionPager: Entry = {
  slug: "section-pager",
  name: "Section Pager",
  category: "Motion",
  description: "섹션 이동. 휠 한 번, 한 번 쓸기, 방향키 한 번에 다음 섹션으로 쫀득하게 넘어갑니다. 터치패드의 관성으로 두 섹션이 넘어가지 않습니다.",
  keywords: "section pager 섹션 이동 풀페이지 fullpage snap 쫀득 모션 scroll",
  defaults: PAGER,
  controls: [
    { key: "duration", kind: "slider", min: PAGER_DURATION_RANGE[0], max: PAGER_DURATION_RANGE[1], step: PAGER_DURATION_RANGE[2], unit: "s", label: "duration · 넘어가는 시간" },
    { key: "ease", kind: "seg", options: PAGER_EASES.map((e) => [e, e] as [string, string]), label: "ease · 움직임 곡선" },
    { key: "threshold", kind: "slider", min: 10, max: 200, step: 5, unit: "px", label: "threshold · 감도" },
    { key: "quiet", kind: "slider", min: 60, max: 400, step: 10, unit: "ms", label: "quiet · 새 동작으로 보는 간격" },
    { key: "squash", kind: "slider", min: 0, max: 0.12, step: 0.01, label: "squash · 눌리는 정도" },
  ],
  props: [
    { name: "selector", type: "string", def: '"section"', desc: "섹션으로 볼 요소." },
    { name: "container", type: "HTMLElement", def: "페이지", desc: "페이지 대신 이 요소 안에서 넘깁니다." },
    { name: "duration", type: "number", def: String(PAGER_DEFAULTS.duration), desc: "넘어가는 시간(초)." },
    { name: "ease", type: "string", def: JSON.stringify(PAGER_DEFAULTS.ease), desc: "움직임 곡선. expo.out은 바로 출발해 부드럽게 멈추고, back.out은 살짝 지나쳤다 돌아옵니다." },
    { name: "threshold", type: "number", def: String(PAGER_DEFAULTS.threshold), desc: "한 동작에서 모여야 넘어가는 휠 양(px). 클수록 둔합니다." },
    { name: "quiet", type: "number", def: String(PAGER_DEFAULTS.quiet), desc: "휠 입력 사이가 이만큼(ms) 비면 새 동작으로 봅니다. 터치패드 관성은 쉬지 않고 이어지므로 한 동작 안에 들어가고, 관성이 이어지는 중에 다시 쓸어도 새 동작으로 알아봅니다." },
    { name: "squash", type: "number", def: String(PAGER_DEFAULTS.squash), desc: "떠나는 섹션이 눌리는 정도. 0이면 없음." },
    { name: "reducedMotion", type: '"soften" | "same" | "off"', def: '"soften"', desc: "동작 줄이기 설정을 켠 사람에게도 넘어가되, 더 짧고 단순하게(0.45초, 튀지 않음)." },
  ],
  rules: [
    "홈·랜딩 페이지에 쓴다. 섹션마다 최소 화면 한 장(min-height: 100svh).",
    "한 번의 손동작에 정확히 한 섹션. 터치패드 한 번 쓸기(관성 포함)로 두 섹션이 넘어가면 안 된다.",
    "연달아 쓸면 쓴 만큼 넘어간다. 앞의 관성이 아직 이어지는 중에 다시 쓸어도 세 번이면 세 섹션.",
    "넘어가는 중에 반대로 밀면 그 자리에서 바로(0.1초 안에) 돌아선다.",
    "움직임은 바로 출발한다. 천천히 출발하는 곡선은 반응이 늦은 것처럼 느껴진다.",
    "화면보다 긴 섹션은 평소처럼 읽고, 끝까지 본 다음 동작에서 넘어간다. 안쪽 스크롤 칸이 먼저 움직인다.",
    "입력 칸에 쓰는 중에는 방향키가 페이지를 넘기지 않는다.",
    "동작 줄이기 설정을 켠 사람에게도 넘어간다. 다만 더 짧고 단순하게(0.45초, 지나쳤다 돌아오기·눌림 없음).",
  ],
  install: install(),
  deps: deps(),
  files: files(),
  usage: (s) => `import { SectionPager } from "@/components/motion"\n\nexport default function Home() {\n  return (\n    <>\n      <main>{/* section 마다 min-height: 100svh */}</main>\n      <SectionPager${attrs(s, PAGER) ? " " + attrs(s, PAGER) : ""} />\n    </>\n  )\n}`,
  Demo: PagerDemo,
  hint: "미리보기 안에서 휠을 굴리거나, 쓸어 넘기거나, ↑↓ 키를 눌러 보세요.",
  promptTask: "이 프로젝트의 홈·랜딩 페이지에 아래 SectionPager를 넣어, 섹션 사이를 한 동작에 한 섹션씩 쫀득하게 넘어가게 해 주세요.",
  promptAfter: "먼저 각 섹션이 화면 한 장 이상인지 확인하고, 아니면 min-height: 100svh 로 맞춘 다음 넣어 주세요. 넣은 뒤 시험해 주세요: 터치패드 한 번 쓸기(커졌다가 1초 넘게 줄어드는 휠 값을 16ms 간격으로)에 정확히 한 섹션, 그런 쓸기를 300~500ms 간격으로 세 번·다섯 번 이어서(앞의 관성이 끝나기 전에) 세 섹션·다섯 섹션.",
  foot: `GSAP ${__GSAP_VERSION__} · ScrollToPlugin · Observer`,
}

/* ───────────── Reveal ───────────── */

const REVEAL: Record<string, any> = { ...REVEAL_DEFAULTS }

function RevealDemo({ s }: { s: Record<string, any> }) {
  const [root, setRoot] = useState<HTMLElement | null>(null)
  return <MiniSite pieces onRoot={setRoot}>{root && <Reveal key={JSON.stringify(s)} container={root} rise={s.rise} blur={s.blur} stagger={s.stagger} duration={s.duration} depart={s.depart} />}</MiniSite>
}

export const reveal: Entry = {
  slug: "reveal",
  name: "Reveal",
  category: "Motion",
  description: "등장. 섹션이 화면에 들어올 때 제목, 문장, 카드가 차례로 살짝 올라오며 선명해집니다.",
  keywords: "reveal 등장 나타나기 fade blur stagger 모션",
  defaults: REVEAL,
  controls: [
    { key: "rise", kind: "slider", min: 0, max: 120, step: 2, unit: "px", label: "rise · 올라오는 거리" },
    { key: "blur", kind: "slider", min: 0, max: 24, step: 1, unit: "px", label: "blur · 흐림" },
    { key: "stagger", kind: "slider", min: 0, max: 0.3, step: 0.01, unit: "s", label: "stagger · 차례 간격" },
    { key: "duration", kind: "slider", min: 0.3, max: 1.8, step: 0.05, unit: "s", label: "duration · 시간" },
    { key: "depart", kind: "switch", label: "depart · 나갈 때 흐려지기" },
  ],
  props: [
    { name: "selector", type: "string", def: '"section"', desc: "섹션으로 볼 요소." },
    { name: "container", type: "HTMLElement", def: "페이지", desc: "페이지 대신 이 요소의 스크롤을 봅니다." },
    { name: "rise", type: "number", def: String(REVEAL_DEFAULTS.rise), desc: "올라오는 거리(px)." },
    { name: "blur", type: "number", def: String(REVEAL_DEFAULTS.blur), desc: "처음 흐림(px)." },
    { name: "stagger", type: "number", def: String(REVEAL_DEFAULTS.stagger), desc: "조각 사이 간격(초). 카드가 여러 장이면 한 장씩." },
    { name: "duration", type: "number", def: String(REVEAL_DEFAULTS.duration), desc: "조각 하나가 나타나는 시간(초)." },
    { name: "depart", type: "boolean", def: String(REVEAL_DEFAULTS.depart), desc: "나가는 섹션이 위로 밀리며 흐려집니다. 마지막 40%에서만, 절반까지만." },
  ],
  rules: [
    "섹션 안의 조각이 나타나는 움직임이다. 섹션 사이 이동은 Section Pager가 맡는다.",
    "다 스크롤한 뒤 흐리거나 숨은 글자가 남으면 안 된다.",
    "읽는 중인 글을 흐리지 않는다. depart는 섹션이 거의 나갈 때만.",
    "동작 줄이기 설정이면 바로 보여 준다.",
  ],
  install: install(),
  deps: deps(),
  files: files(),
  usage: (s) => `import { Reveal } from "@/components/motion"\n\nexport default function Page() {\n  return (\n    <>\n      <main>{/* sections */}</main>\n      <Reveal${attrs(s, REVEAL) ? " " + attrs(s, REVEAL) : ""} />\n    </>\n  )\n}`,
  Demo: RevealDemo,
  hint: "미리보기 안에서 아래로 스크롤해 보세요. 다시 보려면 Replay.",
  promptTask: "이 프로젝트의 페이지에 아래 Reveal을 넣어, 섹션이 들어올 때 내용이 차례로 나타나게 해 주세요.",
  promptAfter: "넣은 뒤 페이지를 끝까지 스크롤해서 흐리거나 숨은 글자가 남지 않는지 확인해 주세요.",
  foot: "GSAP · ScrollTrigger",
}
