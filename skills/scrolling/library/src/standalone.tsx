// Scroll for plain HTML pages (mocks, variations): turns every element with
// data-scroll="y" | "x" | "both" into the same Scroll component the real build uses.
// <script src="scroll-standalone.js"></script>, then give the element a size.
// Optional attributes: data-scroll-show, data-scroll-delay, data-scroll-size, data-scroll-fade="false", data-scroll-label.
// The page itself: wrap the page's content once in <div data-page-scroll> … </div> (PageScroll: on a computer the page
// scrolls inside it with the same bar; on touch devices it steps aside). data-page-scroll-label names it.
// GSAP from a script tag (window.ScrollTrigger) is found by itself; with GSAP bundled, call
// window.ScrollStandalone.bindScrollTrigger(ScrollTrigger) once.
import { useLayoutEffect, useRef } from "react"
import { createRoot } from "react-dom/client"
import { Scroll, PageScroll, bindScrollTrigger } from "./scroll"

declare const __SCROLL_CSS__: string

function Moved({ nodes }: { nodes: Node[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const host = ref.current
    if (host) for (const n of nodes) host.appendChild(n)
  }, [nodes])
  return <div ref={ref} style={{ display: "contents" }} />
}

function mount(el: HTMLElement) {
  if (el.dataset.scrollMounted) return
  el.dataset.scrollMounted = "1"
  const nodes = Array.from(el.childNodes)
  for (const n of nodes) el.removeChild(n)
  const d = el.dataset
  const axis = (d.scroll === "x" || d.scroll === "both" ? d.scroll : "y") as "y" | "x" | "both"
  createRoot(el).render(
    <Scroll
      axis={axis}
      show={(d.scrollShow as "scroll" | "hover" | "auto" | "always") || "scroll"}
      hideDelay={d.scrollDelay ? Number(d.scrollDelay) : 900}
      size={d.scrollSize ? Number(d.scrollSize) : 7}
      fade={d.scrollFade !== "false"}
      label={d.scrollLabel}
      style={{ width: "100%", height: "100%" }}
    >
      <Moved nodes={nodes} />
    </Scroll>,
  )
}

// The page wrapper: its children move into PageScroll; the wrapper itself stays in the document as the mount point.
function mountPage(el: HTMLElement) {
  if (el.dataset.pageScrollMounted || el.closest(".scroll")) return
  el.dataset.pageScrollMounted = "1"
  const nodes = Array.from(el.childNodes)
  for (const n of nodes) el.removeChild(n)
  el.removeAttribute("data-page-scroll") // the Scroll inside carries it; only one element on the page may
  el.setAttribute("data-page-scroll-host", "")
  createRoot(el).render(
    <PageScroll label={el.dataset.pageScrollLabel} fade={el.dataset.scrollFade === "true"}>
      <Moved nodes={nodes} />
    </PageScroll>,
  )
}

function start() {
  if (!document.getElementById("scroll-standalone-css")) {
    const s = document.createElement("style")
    s.id = "scroll-standalone-css"
    s.textContent = __SCROLL_CSS__
    document.head.prepend(s)
  }
  const page = document.querySelector<HTMLElement>("[data-page-scroll]:not(.scroll)")
  if (page) mountPage(page)
  // Regions inside the page wrapper mount once their nodes have moved into PageScroll (the observer below).
  document.querySelectorAll<HTMLElement>("[data-scroll]").forEach(mount)
  new MutationObserver(() => document.querySelectorAll<HTMLElement>("[data-scroll]:not([data-scroll-mounted])").forEach(mount))
    .observe(document.body, { childList: true, subtree: true })
}

;(window as unknown as { ScrollStandalone?: object }).ScrollStandalone = { bindScrollTrigger }

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start)
else start()
