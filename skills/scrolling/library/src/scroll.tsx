import { createContext, useContext, useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from "react"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"

/**
 * Scroll: one scrolling region, with the floating bar Apple's systems use.
 * No track, no arrows, no reserved space. The bar shows while you scroll,
 * fades out when you stop, grows under the pointer and can be dragged.
 * The browser still does the scrolling, so wheel, touch, keyboard and
 * find-in-page work as usual. Built on ui-sdk's Scroll Area.
 *
 * It fills its parent: give the parent a size (or pass one in style).
 * Never put a Scroll inside another Scroll on the same axis.
 */
export type ScrollProps = {
  children: ReactNode
  /** Which way it scrolls. "x" is for rows and tables wider than their column. */
  axis?: "y" | "x" | "both"
  /** When the bar shows: while scrolling (Apple), while the pointer is over it, whenever it overflows, or always. */
  show?: "scroll" | "hover" | "auto" | "always"
  /** How long the bar stays after scrolling stops, in ms. */
  hideDelay?: number
  /** Bar thickness at rest, in px. It grows by half again under the pointer. */
  size?: number
  /** Fade the edges that still have content beyond them. */
  fade?: boolean
  /** Keep the end in view while content grows, like a chat or a log. */
  stickToEnd?: boolean
  /** Names the region for screen readers. Give one when the region is worth finding. */
  label?: string
  className?: string
  style?: CSSProperties
  /** Marks this Scroll as the page itself (set by PageScroll). */
  page?: boolean
}

export function Scroll({
  children,
  axis = "y",
  show = "scroll",
  hideDelay = 900,
  size = 7,
  fade = true,
  stickToEnd = false,
  label,
  className,
  style,
  page,
}: ScrollProps) {
  const vertical = axis === "y" || axis === "both"
  const horizontal = axis === "x" || axis === "both"
  return (
    <ScrollArea
      type={show}
      scrollHideDelay={hideDelay}
      stickToEnd={stickToEnd}
      className={["scroll", className].filter(Boolean).join(" ")}
      data-axis={axis}
      data-page-scroll={page || undefined}
      data-fade={fade || undefined}
      style={{ "--scroll-size": `${size}px`, ...style } as CSSProperties}
    >
      <ScrollAreaViewport role={label ? "region" : undefined} aria-label={label}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {vertical && (
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
      {horizontal && (
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
      {axis === "both" && <ScrollAreaCorner />}
    </ScrollArea>
  )
}

/**
 * PageScroll: the page itself scrolls with the same floating bar, instead of the browser's own.
 * Wrap the whole page once:  <PageScroll><App /></PageScroll>
 * On devices with a mouse or trackpad it fills the window and becomes the page's scroller; on phones and tablets
 * (touch) it renders nothing extra, because their own bar already floats and the browser's toolbar must keep
 * collapsing as the page moves.
 * Its viewport (or null while it steps aside) is given three ways, so parts never depend on mount order:
 *  - React: usePageScrollViewport() inside the page;
 *  - DOM: a "pagescroll:change" event on window, detail { viewport }, sent on mount, on pointer-type change and on
 *    unmount (the motion skill's SectionPager and Reveal listen for it);
 *  - getPageScrollViewport() for code outside React.
 * GSAP ScrollTrigger: pass it once, in any bundler (Vite, Next, esbuild), so parts that watch the window (React Bits
 * SplitText, ScrollReveal…) follow the viewport:
 *    import { ScrollTrigger } from "gsap/ScrollTrigger"
 *    import { bindScrollTrigger } from "./scroll"
 *    bindScrollTrigger(ScrollTrigger)          // at module top, before the page renders
 * or <PageScroll scrollTrigger={ScrollTrigger}>. Without either, PageScroll still finds a ScrollTrigger that GSAP has
 * registered (gsap.registerPlugin puts it in GSAP's globals) or that a script tag put on window.
 */
export type PageScrollProps = Omit<ScrollProps, "axis" | "page" | "children"> & {
  children: ReactNode
  /** GSAP's ScrollTrigger, when the page uses it (same as calling bindScrollTrigger). */
  scrollTrigger?: unknown
}
const PageScrollContext = createContext<HTMLElement | null>(null)
/** The PageScroll viewport the page scrolls in, or null (no PageScroll, or a touch device where it steps aside). */
export const usePageScrollViewport = () => useContext(PageScrollContext)
let currentViewport: HTMLElement | null = null
export const getPageScrollViewport = () => currentViewport
/** The DOM event name; a contract shared with skills/motion/src/defaults.ts (PAGE_SCROLL_EVENT). */
export const PAGE_SCROLL_EVENT = "pagescroll:change"
const announce = (viewport: HTMLElement | null) => {
  currentViewport = viewport
  window.dispatchEvent(new CustomEvent(PAGE_SCROLL_EVENT, { detail: { viewport } }))
}
const FINE = "(hover: hover) and (pointer: fine)"
const defaultLabel = () => (typeof document !== "undefined" && /^ko\b/i.test(document.documentElement.lang) ? "페이지" : "Page")

export function PageScroll({ children, scrollTrigger, ...rest }: PageScrollProps) {
  const [fine, setFine] = useState(() => typeof matchMedia === "function" && matchMedia(FINE).matches)
  const [viewport, setViewport] = useState<HTMLElement | null>(null)
  const [root, setRoot] = useState<HTMLElement | null>(null)
  // During render, before any child's effect makes a trigger: the proxy must exist first (see installProxy).
  if (scrollTrigger) bindScrollTrigger(scrollTrigger)
  else { const st = findST(); if (st) installProxy(st) }
  useEffect(() => {
    const m = matchMedia(FINE), on = () => setFine(m.matches)
    m.addEventListener("change", on); return () => m.removeEventListener("change", on)
  }, [])
  // The viewport is looked up inside this PageScroll's own element, never elsewhere on the page.
  useLayoutEffect(() => {
    const v = fine && root ? root.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]') : null
    setViewport(v)
    announce(v)
    return () => { if (currentViewport === v) announce(null) }
  }, [fine, root])
  useEffect(() => (viewport ? followScrollTrigger(viewport) : undefined), [viewport])
  useEffect(() => {
    if (!fine) return
    const html = document.documentElement, body = document.body
    const prev = [html.style.overflow, body.style.overflow, html.style.height, body.style.height]
    html.style.overflow = body.style.overflow = "hidden"; html.style.height = body.style.height = "100%"
    return () => { [html.style.overflow, body.style.overflow, html.style.height, body.style.height] = prev }
  }, [fine])
  if (!fine) return <PageScrollContext.Provider value={null}>{children}</PageScrollContext.Provider>
  return (
    <PageScrollContext.Provider value={viewport}>
      <div ref={setRoot} style={{ display: "contents" }}>
        <Scroll page {...rest} label={rest.label ?? defaultLabel()} fade={rest.fade ?? false}>
          {children}
        </Scroll>
      </div>
    </PageScrollContext.Provider>
  )
}

/* GSAP ScrollTrigger and the page scroller.
 * Library parts (React Bits SplitText, ScrollReveal, ScrollFloat…) create their triggers on the window. Under
 * PageScroll the window never scrolls, so they never fire (서로AI runs 1 and 2, 2026-12). Once the page's ScrollTrigger
 * is known (bindScrollTrigger, the scrollTrigger prop, GSAP's own registry, or window.ScrollTrigger from a script tag),
 * the window is pointed at the PageScroll viewport:
 *  - scrollerProxy, installed before any trigger is made: triggers made on the window read the viewport's scroll
 *    position (or the window's, while there is no PageScroll viewport, as on touch devices), and its scroll events
 *    drive them;
 *  - defaults({ scroller }): triggers made from now on attach to the viewport directly;
 *  - a refresh when the content changes size (images, fonts, late sections) as well as on window resize.
 * Without GSAP on the page this does nothing and costs nothing; scroll.tsx never imports GSAP. */
type ST = {
  defaults(v: object): void
  scrollerProxy(t: Element, v: object): void
  update(): void
  refresh(): void
}
let proxied: HTMLElement | null = null
let proxyInstalled: ST | null = null
let bound: ST | null = null
/** Hands GSAP's ScrollTrigger to PageScroll. Call once at module top (before the page renders); safe to call again. */
export function bindScrollTrigger(st: unknown) {
  const s = st as ST
  if (!s || typeof s.scrollerProxy !== "function") return
  bound = s
  if (typeof document !== "undefined") installProxy(s)
}
function findST(): ST | undefined {
  if (bound) return bound
  if (typeof window === "undefined") return undefined
  const w = window as unknown as { __dmScrollTrigger?: ST; ScrollTrigger?: ST; gsap?: { core?: { globals?: () => Record<string, unknown> } } }
  // gsap.registerPlugin(ScrollTrigger) (which every ScrollTrigger part calls) files it in GSAP's globals.
  let fromGsap: ST | undefined
  try { fromGsap = w.gsap?.core?.globals?.().ScrollTrigger as ST | undefined } catch {}
  return w.__dmScrollTrigger ?? w.ScrollTrigger ?? fromGsap
}
// The proxy must be in place before any trigger is made: a trigger keeps the scroll reader it was made with, and
// parts make theirs in their own effects, which run before PageScroll's. bindScrollTrigger and PageScroll's render
// install it; the kit's build also calls it as soon as ScrollTrigger loads (window.__dmOnScrollTrigger, a convenience).
// With no viewport yet it reads the window as before.
function installProxy(ST: ST) {
  if (proxyInstalled === ST || typeof ST?.scrollerProxy !== "function") return
  proxyInstalled = ST
  ST.scrollerProxy(document.body, {
    scrollTop(v?: number) {
      if (proxied && proxied.isConnected) { if (arguments.length) proxied.scrollTop = v!; return proxied.scrollTop }
      if (arguments.length) window.scrollTo(window.scrollX, v!)
      return window.scrollY
    },
    getBoundingClientRect() {
      if (proxied && proxied.isConnected) { const r = proxied.getBoundingClientRect(); return { top: r.top, left: r.left, width: proxied.clientWidth, height: proxied.clientHeight } }
      return { top: 0, left: 0, width: innerWidth, height: innerHeight }
    },
  })
}
if (typeof window !== "undefined") {
  ;(window as unknown as { __dmOnScrollTrigger?: (st: ST) => void }).__dmOnScrollTrigger = (st) => bindScrollTrigger(st)
  Promise.resolve().then(() => { const st = findST(); if (st) try { installProxy(st) } catch {} })
}
function followScrollTrigger(viewport: HTMLElement): () => void {
  let stop = () => {}, tries = 0, raf = 0
  const hook = (): boolean => {
    const ST = findST()
    if (!ST || typeof ST.scrollerProxy !== "function") return false
    proxied = viewport
    installProxy(ST)
    ST.defaults({ scroller: viewport })
    const update = () => ST.update()
    let t = 0
    const refresh = () => { clearTimeout(t); t = window.setTimeout(() => ST.refresh(), 120) }
    viewport.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(refresh)
    ro.observe(viewport); if (viewport.firstElementChild) ro.observe(viewport.firstElementChild)
    window.addEventListener("resize", refresh)
    ST.refresh()
    stop = () => {
      clearTimeout(t); ro.disconnect()
      viewport.removeEventListener("scroll", update); window.removeEventListener("resize", refresh)
      if (proxied === viewport) { proxied = null; ST.defaults({ scroller: window }) }
      ST.refresh()
    }
    return true
  }
  // A part loaded later may bring ScrollTrigger a moment after the page starts.
  const tryHook = () => { if (!hook() && ++tries < 120) raf = requestAnimationFrame(tryHook) }
  tryHook()
  return () => { cancelAnimationFrame(raf); stop() }
}
