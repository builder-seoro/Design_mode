import { useState } from "react"
import { createRoot } from "react-dom/client"
import "@astryxdesign/core/astryx.css"
import { Button } from "@astryxdesign/core/Button"
import Aurora from "./components/Aurora/Aurora"
import PillNav from "./components/PillNav/PillNav"
import BlurText from "./components/BlurText/BlurText"
import SplitText from "./components/SplitText/SplitText"
import { PageScroll, Scroll } from "@design-mode/scroll"
import { pageHref, activeHrefFor } from "@design-mode/site"

// Real links, one per page, and activeHref on every page: without it PillNav marks its first item as the current page
// everywhere (서로AI runs 1 and 2). activeHrefFor gives "" on a page the menu does not list, such as the home page.
const items = [{ label: "서비스", href: pageHref("services/") }, { label: "사례", href: pageHref("cases/") }, { label: "블로그", href: pageHref("blog/") }]

function App() {
  const [dark, setDark] = useState(true)
  return (
    <div data-theme={dark ? "dark" : "light"} style={{ minHeight: "100vh", position: "relative", background: dark ? "#07080c" : "#f6f6f4", color: dark ? "#fff" : "#111", fontFamily: "Pretendard, system-ui, sans-serif" }}>
      <div style={{ position: "absolute", inset: 0, height: 560, opacity: dark ? 1 : 0.5 }}><Aurora colorStops={["#3A29FF", "#7CFF67", "#3A29FF"]} amplitude={1} blend={0.5} /></div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16 }}>
        <PillNav logo="" logoAlt="서로" items={items} activeHref={activeHrefFor(items)} baseColor={dark ? "#fff" : "#111"} pillColor={dark ? "#111" : "#fff"} />
        <Button label={dark ? "밝게" : "어둡게"} onClick={() => setDark(!dark)} />
      </div>
      <main style={{ position: "relative", padding: "120px 24px 40px", maxWidth: 960, margin: "0 auto" }}>
        <BlurText text="회사 일을 AI가 같이 합니다" delay={120} animateBy="words" direction="top" className="h" />
        <div style={{ marginTop: 40, height: 220, border: "1px solid #ffffff22", borderRadius: 16 }}>
          <Scroll label="최근 활동">{Array.from({ length: 30 }, (_, i) => <div key={i} style={{ padding: "10px 16px" }}>가나물류 견적 {i + 1}</div>)}</Scroll>
        </div>
        {/* A ScrollTrigger part below the first screen: it must play when scrolled to inside PageScroll. */}
        <section style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
          <SplitText text="스크롤하면 나타납니다" className="split" tag="h2" />
        </section>
      </main>
    </div>
  )
}
createRoot(document.getElementById("root")!).render(<PageScroll><App /></PageScroll>)
