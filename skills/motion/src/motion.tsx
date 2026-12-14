// Motion for pages, on GSAP. Two parts, one file:
//   SectionPager  one gesture moves one section, in an eased glide (landing pages).
//   Reveal        a section's pieces rise, sharpen and fade in as it arrives (anything that should not just appear).
// Both work on the page (default) or inside any scrolling element (`container`). Under prefers-reduced-motion the
// pager still moves, shorter and plainer (the owner's call); Reveal simply shows. Nothing is ever left hidden.
// Defaults and curves live in ./defaults.ts (one source for this file, the tuning panel and the library page).
// The page scroller: PageScroll (skills/scrolling) announces its viewport with a "pagescroll:change" event on window;
// both parts follow it, so they rebind when PageScroll mounts after them or the pointer type changes.
import { useEffect, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { PAGER_DEFAULTS, REVEAL_DEFAULTS, PAGE_SCROLL_EVENT, SCROLL_SCENE_SELECTOR, PAGER_REPLAY_EVENT } from "./defaults"

export * from "./defaults"

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)
// Hand ScrollTrigger to PageScroll (skills/scrolling scroll.tsx), so window-watching parts (React Bits SplitText…) follow
// its viewport on any page that has a motion part, in any bundler. GSAP never puts it on window from an ES module.
// The explicit wiring, bindScrollTrigger(ScrollTrigger) from scroll.tsx, does the same without this file.
if (typeof window !== "undefined") {
  const w = window as unknown as { __dmScrollTrigger?: unknown; __dmOnScrollTrigger?: (st: unknown) => void }
  w.__dmScrollTrigger ??= ScrollTrigger
  w.__dmOnScrollTrigger?.(ScrollTrigger)
}

/* ───────────── shared ───────────── */

type Root = HTMLElement | null | undefined
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
/** The page's scroller: the PageScroll viewport if the page uses one, otherwise the window (null). */
const pageScroller = (): HTMLElement | null =>
  typeof document === "undefined" ? null : document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]')
/** The page scroller, kept current: re-read whenever PageScroll announces a change (late mount, pointer type change). */
export function usePageScroller(): HTMLElement | null {
  const [el, setEl] = useState<HTMLElement | null>(pageScroller)
  useEffect(() => {
    const on = (e: Event) => setEl((e as CustomEvent<{ viewport?: HTMLElement | null }>).detail?.viewport ?? pageScroller())
    window.addEventListener(PAGE_SCROLL_EVENT, on)
    setEl(pageScroller()) // PageScroll may have committed between this part's render and this effect
    return () => window.removeEventListener(PAGE_SCROLL_EVENT, on)
  }, [])
  return el
}
/** Inside a scroll scene (or with one filling the middle of the screen), the scene owns wheel, touch and keys. */
const sceneOwns = (from: EventTarget | null, H: number, el: HTMLElement | null) => {
  if (from instanceof Element && from.closest(SCROLL_SCENE_SELECTOR)) return true
  const top = el ? el.getBoundingClientRect().top : 0
  for (const s of Array.from(document.querySelectorAll(SCROLL_SCENE_SELECTOR))) {
    const r = s.getBoundingClientRect()
    if (r.top - top <= H * 0.5 && r.bottom - top >= H * 0.5) return true
  }
  return false
}
const sectionsIn = (root: Root, selector: string) =>
  (Array.from((root ?? document).querySelectorAll(selector)) as HTMLElement[]).filter((s) => !s.parentElement?.closest(selector) && !s.closest("footer"))

/* ───────────── SectionPager ───────────── */

export type SectionPagerProps = {
  /** What counts as a section. */
  selector?: string
  /** Scroll this element instead of the page. */
  container?: Root
  /** Seconds the glide takes. */
  duration?: number
  /** GSAP ease of the glide. expo.out starts at once and settles softly; back.out overshoots a little. */
  ease?: string
  /** Wheel distance (px) one gesture must reach before it moves. Higher is less sensitive. */
  threshold?: number
  /** Quiet time (ms) that ends a gesture. A trackpad's momentum tail stays inside one gesture. */
  quiet?: number
  /** How much the section being left squashes (0 = none). */
  squash?: number
  /** Under the system's reduce-motion setting: "soften" (default) still moves one section per gesture, shorter and
   *  without overshoot or squash; "same" ignores the setting; "off" leaves the page to scroll normally. */
  reducedMotion?: "soften" | "same" | "off"
}

// Why it is built this way (researched 2026-12; see skills/motion/SKILL.md):
// - A Mac trackpad or Magic Mouse sends a stream of wheel events for one flick, and momentum keeps sending them for
//   about a second after the finger lifts. Paging on every event, or unlocking right after the glide, skips sections.
//   So deltas are summed per gesture, one move fires past a threshold, and nothing else fires until the wheel has
//   been quiet for `quiet` ms (GSAP Observer's onStop uses 250 ms; Lenis snap debounces 500 ms).
// - An ease that starts slowly reads as lag after the hand has moved, so the default starts at once.
// - A gesture that starts as reading inside a tall section stays reading; it never turns into a jump mid-flick.
// - Touch is decided on release by distance or flick speed.
// - A [data-scroll-scene] region (the scroll-scene skill) owns its input: inside it, or while one fills the middle of
//   the screen, the pager does nothing and the scene's own snapping runs. The pager glides to a scene's top like any
//   section and takes over again once the scene has scrolled past the middle of the screen.
// - A click is the visitor taking over: a press anywhere stops a running glide where it is, and an in-page link
//   (href="#id", or this page's own address with #id) is left to the browser's jump, never undone by a glide still
//   running (서로AI run 3: a "#form" button clicked mid-glide was carried back by the glide). The same on the window
//   and inside PageScroll's viewport.
// While a pager is running it marks the page: <html data-section-pager="on">. The check scripts read this to know the
// page pages by section (component-sources/scripts/environments.js; before it, they guessed from whether the page
// cancelled a wheel event). Counted, so one of two pagers unmounting does not clear the other's mark.
/** After a glide lands, how long (ms) a wheel stream that never paused may stay locked before it scrolls again. */
const LOCK_HOLD = 1200
let pagersOn = 0
const markPager = (d: number) => {
  pagersOn = Math.max(0, pagersOn + d)
  if (typeof document === "undefined") return
  if (pagersOn) document.documentElement.setAttribute("data-section-pager", "on")
  else document.documentElement.removeAttribute("data-section-pager")
}
export function SectionPager({ selector = "section", container, duration: baseDuration = PAGER_DEFAULTS.duration, ease: baseEase = PAGER_DEFAULTS.ease, threshold = PAGER_DEFAULTS.threshold, quiet = PAGER_DEFAULTS.quiet, squash: baseSquash = PAGER_DEFAULTS.squash, reducedMotion = "soften" }: SectionPagerProps) {
  const page = usePageScroller()
  useEffect(() => {
    // The owner wants the move shown to everyone; people who asked for less motion get a shorter, plainer glide.
    const soft = reduced() && reducedMotion === "soften"
    if (reduced() && reducedMotion === "off") return
    const duration = soft ? Math.min(baseDuration, 0.45) : baseDuration
    const ease = soft ? "power2.out" : baseEase
    const squash = soft ? 0 : baseSquash
    const el = container ?? page
    const target: HTMLElement | Window = el ?? window
    // `probe` asks "where would a move go from there" (a queued move from the end of the running glide).
    let probe: number | null = null
    const Y = () => probe ?? (el ? el.scrollTop : scrollY)
    const H = () => (el ? el.clientHeight : innerHeight)
    const top = (s: HTMLElement) => s.getBoundingClientRect().top - (el ? el.getBoundingClientRect().top : 0) + Y()
    const list = () => sectionsIn(el ?? undefined, el ? selector : "body " + selector)
    let moving = false, locked = false, acc = 0, lastWheel = 0, quietTimer = 0, landed = 0
    let glide: gsap.core.Tween | null = null
    let mode: "page" | "native" | null = null
    let touchY = 0, touchT = 0, touchPaging = false
    // The running glide: the stop it left, the stop it goes to and its direction; whether one more move is queued on it;
    // and the wheel stream since it fired (its peak and lowest delta, and how much has come the other way), to tell the
    // tail of the gesture that fired it from the visitor asking again.
    let gFrom = 0, gTo = 0, gDir = 0, queued = false, peak = 0, floor = Infinity, back = 0

    // How far the scroller can go. Every move is clamped to it: a section whose top lies past it is landed at the end.
    const room = () => Math.max(0, el ? el.scrollHeight - el.clientHeight : document.documentElement.scrollHeight - innerHeight)
    const stopOf = (s: HTMLElement) => Math.min(Math.max(0, top(s)), room())
    // The section on screen: the one the page rests on (its top, or the end of the page for a section that starts past
    // it), else the last one whose top is above the middle of the screen.
    const current = (secs: HTMLElement[]) => {
      const y = Y(), at = secs.findIndex((s) => Math.abs(stopOf(s) - y) <= 2)
      if (at >= 0) return at
      let i = 0; secs.forEach((s, k) => { if (top(s) <= y + H() * 0.5) i = k }); return i
    }
    const innerCanScroll = (from: EventTarget | null, dir: number) => {
      let x = from as HTMLElement | null
      while (x && x !== el && x !== document.body) {
        if (x.scrollHeight > x.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(x).overflowY))
          if (dir > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 0) return true
        x = x.parentElement
      }
      return false
    }
    // Where one move goes, or null to let the browser scroll (inside a tall section, after the last one, a footer).
    // Never a place the scroller cannot reach and never where it already is: a glide that does not move would still
    // lock the wheel, and the visitor could not get past it (서로AI run 3, a case page whose footer was out of reach).
    const targetFor = (dir: number): number | null => {
      const raw = rawTarget(dir); if (raw === null) return null
      const y = Math.min(Math.max(0, raw), room())
      return Math.abs(y - Y()) <= 2 || Math.sign(y - Y()) !== dir ? null : y
    }
    const rawTarget = (dir: number): number | null => {
      const secs = list(); if (!secs.length) return null
      const i = current(secs), s = secs[i], t = top(s), b = t + s.offsetHeight
      if (dir > 0) {
        if (b - (Y() + H()) > H() * 0.15) return null
        const n = secs[i + 1]; return n ? top(n) : null
      }
      if (Y() - t > H() * 0.15) return null
      const p = secs[i - 1]; if (!p) return null
      return p.offsetHeight > H() * 1.15 ? top(p) + p.offsetHeight - H() : top(p)
    }
    // A region under the pointer that would stop the browser's own scroll from reaching the page: a scroll container
    // that cannot move this way and does not pass the rest on (overscroll-behavior-y other than auto; a sideways strip
    // built before scroll.css limited it to the strip's own axis). Inner regions that can still move scroll as usual.
    const blockedBy = (from: EventTarget | null, dir: number) => {
      let x = from as HTMLElement | null
      while (x && x !== el && x !== document.body && x !== document.documentElement) {
        const c = getComputedStyle(x)
        if (/(auto|scroll|hidden)/.test(c.overflowY) && x.scrollHeight >= x.clientHeight) {
          if (/(auto|scroll)/.test(c.overflowY) && (dir > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 0)) return false
          if (c.overscrollBehaviorY !== "auto") return true
        }
        x = x.parentElement
      }
      return false
    }
    const go = (y: number, dir: number, fromStop?: number) => {
      gFrom = fromStop ?? (moving ? gTo : Y()); gTo = y; gDir = dir; queued = false; peak = 0; floor = Infinity; back = 0
      moving = true
      const secs = list(), from = secs[current(secs)]
      if (squash && from) gsap.fromTo(from, { scaleY: 1 }, { scaleY: 1 - squash, transformOrigin: dir > 0 ? "50% 0%" : "50% 100%", duration: duration * 0.3, ease: "power2.out", yoyo: true, repeat: 1 })
      glide = gsap.to(target, { scrollTo: { y, autoKill: false }, duration, ease, overwrite: true, onComplete: () => { moving = false; glide = null; landed = performance.now() } })
      // What the tween really got, for the checks (motion/scripts/pager-presets.js): the curve and time playing now,
      // after any reduce-motion softening, so a panel choice that never reaches the glide shows up as a mismatch.
      ;(window as unknown as { __dmPagerLast?: unknown }).__dmPagerLast = { ease: String(glide.vars.ease), duration: glide.duration(), soft, from: Math.round(Y()), to: Math.round(y) }
    }
    // The panel's "다시 보기": jump back one section without motion (forward from the first) and glide to where the page
    // rests, with the current curve and time, so the owner compares feels without scrolling away.
    const replay = () => {
      if (moving) return
      const secs = list(); if (secs.length < 2) return
      const i = current(secs), here = stopOf(secs[i]), from = stopOf(secs[i > 0 ? i - 1 : 1])
      if (Math.abs(here - from) <= 2) return
      if (el) el.scrollTop = from; else window.scrollTo({ top: from, behavior: "instant" })
      requestAnimationFrame(() => go(here, Math.sign(here - from)))
    }
    // Where one move goes from y (a stop), not from where the page is now.
    const targetAt = (y: number, dir: number) => { probe = y; try { return targetFor(dir) } finally { probe = null } }
    // The visitor asks again while a glide runs (an input the other way, or a new gesture the same way). The other way
    // turns the glide round at once, back to the stop it left, from wherever it is (no wait for it to land); the same
    // way carries it on one more section from the stop it was heading to, once per glide. Returns whether it moved.
    const again = (dir: number) => {
      if (dir !== gDir) { go(gFrom, dir, gTo); return true }
      if (queued) return false
      const y = targetAt(gTo, dir); if (y === null) return false
      go(y, dir, gTo); queued = true; return true
    }
    // The visitor takes over: the glide stops where it is and the gesture state is cleared.
    const stop = () => {
      if (!glide && !moving) return
      glide?.kill(); glide = null
      moving = false; locked = false; acc = 0; mode = null
    }
    // An in-page link: the target of a#id, or of a link to this same page with #id (pageHref("", "#form")).
    const anchorTarget = (from: EventTarget | null): Element | null => {
      const a = from instanceof Element ? (from.closest("a[href]") as HTMLAnchorElement | null) : null
      if (!a || !a.hash || a.hash.length < 2) return null
      let u: URL
      try { u = new URL(a.href, location.href) } catch { return null }
      if (u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search) return null
      let id = u.hash.slice(1)
      try { id = decodeURIComponent(id) } catch { /* keep it as written */ }
      return document.getElementById(id)
    }
    const press = () => stop()
    const click = (e: MouseEvent) => {
      stop()
      const t = anchorTarget(e.target)
      if (!t) return
      // The browser jumps (history and :target included). If the page cancelled the jump, leave it to the page; if the
      // jump did not bring the target to the top of the scroller (and the scroller could go further), do it here.
      requestAnimationFrame(() => {
        stop()
        if (e.defaultPrevented) return
        const off = t.getBoundingClientRect().top - (el ? el.getBoundingClientRect().top : 0)
        if (Math.abs(off) > 2 && (off < 0 || Y() < room() - 2)) t.scrollIntoView({ block: "start" })
      })
    }
    const endGesture = () => { acc = 0; mode = null; if (!moving) locked = false }
    const scrollBy = (dy: number, smooth = false) => (el ?? window).scrollBy({ top: dy, behavior: smooth ? "smooth" : "instant" })
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H() : 1)
      const dir = Math.sign(dy); if (!dir) return
      const now = performance.now(), lastPrev = lastWheel
      if (now - lastWheel > quiet || (acc && Math.sign(acc) !== dir)) endGesture()
      lastWheel = now
      clearTimeout(quietTimer); quietTimer = window.setTimeout(endGesture, quiet)
      // A gesture that keeps streaming after its glide landed (a long momentum tail, a held-down stream) is released
      // after LOCK_HOLD ms, so the wheel is never swallowed for good.
      if (locked && !moving && now - landed > LOCK_HOLD) endGesture()
      if (moving || locked) {
        e.preventDefault()
        // A trackpad's momentum only ever decays in the gesture's own direction, so input the other way, a pause longer
        // than `quiet` (a mouse notch after a moment) or a delta rising again after the stream had died down (a new
        // flick on top of the old one's tail) is the visitor asking again, answered at once. Anything else is the tail
        // of the gesture that fired the move and is swallowed, so one flick never moves two sections. (서로AI run 3,
        // 2026-12-14, "아래로 갔다가 바로 위로 가려고 하면 잘 안가져": the other way was swallowed until the glide
        // landed and the wheel had been quiet, up to 1.2s and longer; now it turns round within a frame or two.)
        const ad = Math.abs(dy), gap = now - lastPrev
        let fresh: boolean
        if (dir !== gDir) { back += ad; fresh = back >= Math.min(threshold, 6) }
        else {
          back = 0
          fresh = gap > quiet || (peak > 0 && floor <= peak * 0.5 && ad >= Math.max(10, floor * 2.5))
          // the lowest delta since the stream's peak: a stream still rising toward its peak is one gesture
          if (ad >= peak) { peak = ad; floor = ad } else floor = Math.min(floor, ad)
        }
        if (!fresh) return
        if (moving) { again(dir); return }
        // Landed: the new gesture starts here, as any other; one the other way has already shown it is meant, so it
        // moves on this event instead of gathering the full threshold first.
        locked = false; mode = null; acc = dir !== gDir ? dir * Math.max(0, threshold - ad) : 0
      }
      if (sceneOwns(e.target, H(), el)) { mode = "native"; return }
      if (mode === null) mode = innerCanScroll(e.target, dir) || targetFor(dir) === null ? "native" : "page"
      const y = mode === "native" ? null : targetFor(dir)
      if (y === null) { if (blockedBy(e.target, dir)) { e.preventDefault(); scrollBy(dy) } return }
      e.preventDefault()
      acc += dy
      if (Math.abs(acc) >= threshold) { locked = true; acc = 0; go(y, dir); peak = floor = Math.abs(dy) }
    }
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) return
      if (el && !el.contains(t) && t !== document.body) return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      // Home and End always reach the ends of the page, footer included.
      if (e.key === "Home" || e.key === "End") {
        const d = e.key === "Home" ? -1 : 1, y = d < 0 ? 0 : room()
        if (innerCanScroll(t, d) || sceneOwns(t, H(), el)) return
        e.preventDefault(); if (Math.abs(y - Y()) > 2) { stop(); go(y, d) }
        return
      }
      const dir = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0
      if (!dir) return
      if (e.key === " " && t.closest("button, a, summary, [role=button]")) return
      // A key while a glide runs turns it round (the other way) or carries it one section on (the same way, once).
      if (moving) { e.preventDefault(); again(dir); return }
      if (sceneOwns(t, H(), el) || innerCanScroll(t, dir)) return
      const y = targetFor(dir)
      if (y !== null) { e.preventDefault(); go(y, dir); return }
      // Reading on. The browser scrolls the window by itself, but not a PageScroll viewport that does not have focus,
      // so the keys would do nothing there: scroll it as the browser would.
      if (!el) return
      e.preventDefault()
      scrollBy(dir * (/Page| /.test(e.key) ? H() * 0.85 : 48), true)
    }
    const tstart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY; touchT = performance.now()
      const secs = list(), s = secs[current(secs)]
      touchPaging = !!s && s.offsetHeight <= H() * 1.15 && !innerCanScroll(e.target, 1) && !innerCanScroll(e.target, -1) && !sceneOwns(e.target, H(), el)
    }
    const tmove = (e: TouchEvent) => { if (moving || touchPaging) e.preventDefault() }
    const tend = (e: TouchEvent) => {
      const d = touchY - e.changedTouches[0].clientY, v = Math.abs(d) / Math.max(1, performance.now() - touchT)
      if (Math.abs(d) < 40 && v < 0.5) return
      const dir = Math.sign(d)
      // A swipe while a glide runs turns it round or carries it on, as a wheel does.
      if (moving) { again(dir); return }
      if (sceneOwns(e.target, H(), el)) return
      if (!touchPaging && innerCanScroll(e.target, dir)) return
      const y = targetFor(dir); if (y !== null) go(y, dir)
    }
    const on = target as HTMLElement
    on.addEventListener("wheel", wheel as EventListener, { passive: false })
    on.addEventListener("touchstart", tstart as EventListener, { passive: true })
    on.addEventListener("touchmove", tmove as EventListener, { passive: false })
    on.addEventListener("touchend", tend as EventListener, { passive: true })
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", press, true)
    window.addEventListener("click", click, true)
    window.addEventListener(PAGER_REPLAY_EVENT, replay)
    markPager(1)
    return () => {
      markPager(-1)
      glide?.kill()
      window.removeEventListener("pointerdown", press, true)
      window.removeEventListener("click", click, true)
      window.removeEventListener(PAGER_REPLAY_EVENT, replay)
      clearTimeout(quietTimer)
      on.removeEventListener("wheel", wheel as EventListener)
      on.removeEventListener("touchstart", tstart as EventListener)
      on.removeEventListener("touchmove", tmove as EventListener)
      on.removeEventListener("touchend", tend as EventListener)
      window.removeEventListener("keydown", key)
    }
  }, [selector, container, page, baseDuration, baseEase, threshold, quiet, baseSquash, reducedMotion])
  return null
}

/* ───────────── Reveal ───────────── */

export type RevealProps = {
  selector?: string
  container?: Root
  /** Distance (px) the pieces rise from. */
  rise?: number
  /** Blur (px) they sharpen from. */
  blur?: number
  /** Seconds between one piece and the next. */
  stagger?: number
  /** Seconds each piece takes. */
  duration?: number
  /** Also drift up and soften as a section leaves. */
  depart?: boolean
}

/** The pieces of a section that move: unwrap single wrappers, then take the children (cards in a grid count one by one). */
function pieces(section: Element): HTMLElement[] {
  let box: Element = section
  while (box.children.length === 1 && !(box.firstElementChild instanceof HTMLCanvasElement)) box = box.firstElementChild!
  const out: HTMLElement[] = []
  for (const c of Array.from(box.children) as HTMLElement[]) {
    const cs = getComputedStyle(c)
    if (cs.position === "absolute" || cs.position === "fixed" || c.querySelector(":scope > canvas")) continue
    const grid = /grid|flex/.test(cs.display) && c.children.length > 1 && c.children.length <= 12 && !/^H[1-6]$|^P$/.test(c.tagName)
    out.push(...(grid ? (Array.from(c.children) as HTMLElement[]) : [c]))
  }
  return out
}

export function Reveal({ selector = "section", container, rise = REVEAL_DEFAULTS.rise, blur = REVEAL_DEFAULTS.blur, stagger = REVEAL_DEFAULTS.stagger, duration = REVEAL_DEFAULTS.duration, depart = REVEAL_DEFAULTS.depart }: RevealProps) {
  const page = usePageScroller()
  useEffect(() => {
    if (reduced()) return
    const scroller = container ?? page ?? undefined
    const ctx = gsap.context(() => {
      const secs = sectionsIn(scroller, scroller ? selector : "body " + selector)
      secs.forEach((s, i) => {
        const items = pieces(s)
        if (!items.length) return
        if (i === 0) {
          gsap.from(items, { y: rise, opacity: 0, filter: `blur(${blur}px)`, duration: duration * 1.1, ease: "power3.out", stagger, delay: 0.15, clearProps: "filter" })
        } else {
          gsap.set(items, { y: rise, opacity: 0, filter: `blur(${blur}px)` })
          ScrollTrigger.create({ trigger: s, scroller, start: "top 78%", once: true,
            onEnter: () => gsap.to(items, { y: 0, opacity: 1, filter: "blur(0px)", duration, ease: "power3.out", stagger, clearProps: "filter" }) })
        }
        if (depart && i < secs.length - 1)
          gsap.to(items, { yPercent: -6, opacity: 0.5, ease: "none", immediateRender: false,
            scrollTrigger: { trigger: s, scroller, start: "bottom 40%", end: "bottom top", scrub: 0.6 } })
      })
      ScrollTrigger.refresh()
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    })
    return () => ctx.revert()
  }, [selector, container, page, rise, blur, stagger, duration, depart])
  return null
}
