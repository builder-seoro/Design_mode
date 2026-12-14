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
import { Observer } from "gsap/Observer"
import { createWheelIntent } from "./wheel-intent"
import { PAGER_DEFAULTS, REVEAL_DEFAULTS, PAGE_SCROLL_EVENT, SCROLL_SCENE_SELECTOR, PAGER_REPLAY_EVENT } from "./defaults"

export * from "./defaults"
export { createWheelIntent, type WheelIntent, type WheelIntentOptions } from "./wheel-intent"

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Observer)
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
  /** A pause (ms) between two wheel events longer than this starts a new gesture. A trackpad's momentum tail sends an
   *  event every frame, so it stays inside the gesture that started it. */
  quiet?: number
  /** How much the section being left squashes (0 = none). */
  squash?: number
  /** Under the system's reduce-motion setting: "soften" (default) still moves one section per gesture, shorter and
   *  without overshoot or squash; "same" ignores the setting; "off" leaves the page to scroll normally. */
  reducedMotion?: "soften" | "same" | "off"
}

// Why it is built this way (researched 2026-12; see skills/motion/SKILL.md):
// - A Mac trackpad or Magic Mouse sends a stream of wheel events for one flick, and momentum keeps sending them for
//   about a second after the finger lifts. Paging on every event skips sections; waiting for the stream to go quiet
//   drops the next flick, which arrives while the last one's tail is still decaying (서로AI run 3, 2026-12-14, "연속
//   세번째부터는 넘어가지지가 않고 있어"). So every wheel event is sorted by ./wheel-intent.ts (Lethargy's rolling
//   comparison, plus a turn or a pause > `quiet` ms): a new gesture, or the tail of the last. Each gesture moves one
//   section once its deltas reach `threshold`; its tail never moves another. Input arrives through GSAP Observer.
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
/** How long (ms) after a glide lands input the other way still turns the page round at 6px instead of `threshold`. */
const TURN_AFTER = 400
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
    const scrolled = () => (el ? el.scrollTop : scrollY)
    const Y = () => probe ?? scrolled()
    const H = () => (el ? el.clientHeight : innerHeight)
    // A section's top in the scroller, measured from where the scroller really is (never from `probe`: a chained move
    // measured that way landed 40px off the next top, and the flick after it was read as reading on; 서로AI run 3).
    const top = (s: HTMLElement) => s.getBoundingClientRect().top - (el ? el.getBoundingClientRect().top : 0) + scrolled()
    const list = () => sectionsIn(el ?? undefined, el ? selector : "body " + selector)
    let moving = false, landed = -Infinity
    let glide: gsap.core.Tween | null = null
    let touchT = 0, touchPaging = false
    // The running (or last) glide: the stop it left, the stop it goes to and its direction.
    let gFrom = 0, gTo = 0, gDir = 0
    // The wheel gesture under way: its direction, the distance it has sent, whether it has moved the page (then the
    // rest of it is its tail, swallowed) and whether it scrolls the page natively (reading on, an inner region).
    const intent = createWheelIntent({ gap: quiet })
    let g = { dir: 0, acc: 0, fired: false, mode: null as "page" | "native" | null, peak: 0 }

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
      gFrom = fromStop ?? (moving ? gTo : Y()); gTo = y; gDir = dir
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
    // The visitor asks again while a glide runs (a gesture the other way, or a new one the same way). The other way
    // turns the glide round at once, back to the stop it left, from wherever it is (no wait for it to land); the same
    // way carries it on one more section from the stop it was heading to, each new gesture one more. Returns whether
    // it moved.
    const again = (dir: number) => {
      if (dir !== gDir) { go(gFrom, dir, gTo); return true }
      const y = targetAt(gTo, dir); if (y === null) return false
      go(y, dir, gTo); return true
    }
    // The visitor takes over: the glide stops where it is; the gesture under way stays spent (its tail is swallowed).
    const stop = () => {
      if (!glide && !moving) return
      glide?.kill(); glide = null
      moving = false; landed = performance.now()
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
    const scrollBy = (dy: number, smooth = false) => (el ?? window).scrollBy({ top: dy, behavior: smooth ? "smooth" : "instant" })
    // One wheel event (from Observer, which has turned lines and pages into pixels).
    const wheel = (e: WheelEvent, dy: number) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const dir = Math.sign(dy); if (!dir) return
      const now = performance.now()
      // The event's own time (when the hand sent it), not when the page got to it: a busy frame delivers several events
      // at once, and their bunched arrival would read as a rise.
      let fresh = intent.push(e.timeStamp || now, dy)
      // A stream that never pauses or falls (a held-down stream, a free-spinning wheel) is let go LOCK_HOLD ms after its
      // glide landed, so the wheel is never swallowed for good. A momentum tail still dying away (below half the
      // gesture's peak) is not let go: it would scroll the next tall section on by itself.
      if (!fresh && g.fired && !moving && now - landed > LOCK_HOLD && Math.abs(dy) >= g.peak * 0.5) fresh = true
      if (fresh) g = { dir, acc: 0, fired: false, mode: null, peak: 0 }
      g.peak = Math.max(g.peak, Math.abs(dy))
      // The tail of a gesture that has moved the page: swallowed, so one flick never moves two sections.
      if (g.fired) { e.preventDefault(); return }
      // The other way during a glide or just after it landed: 6px of it is enough (momentum never changes sign), so the
      // page turns round within a frame or two. (서로AI run 3, 2026-12-14, "아래로 갔다가 바로 위로 가려고 하면 잘 안가져".)
      const need = dir !== gDir && (moving || now - landed < TURN_AFTER) ? Math.min(threshold, 6) : threshold
      if (moving) {
        // While a glide runs the wheel never scrolls the page itself. A new gesture the same way carries the glide on one
        // more section from where it is heading (each new flick one more); the other way turns it round.
        e.preventDefault()
        g.acc += Math.abs(dy)
        if (g.acc >= need) { g.fired = true; again(dir) }
        return
      }
      if (sceneOwns(e.target, H(), el)) { g.mode = "native"; return }
      if (g.mode === null) g.mode = innerCanScroll(e.target, dir) || targetFor(dir) === null ? "native" : "page"
      const y = g.mode === "native" ? null : targetFor(dir)
      if (y === null) { if (blockedBy(e.target, dir)) { e.preventDefault(); scrollBy(dy) } return }
      e.preventDefault()
      g.acc += Math.abs(dy)
      if (g.acc >= need) { g.fired = true; go(y, dir) }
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
      // A key while a glide runs turns it round (the other way) or carries it one section on (the same way, one more per
      // press; a held key's repeats wait for the glide to land).
      if (moving) { e.preventDefault(); if (!e.repeat || dir !== gDir) again(dir); return }
      if (sceneOwns(t, H(), el) || innerCanScroll(t, dir)) return
      const y = targetFor(dir)
      if (y !== null) { e.preventDefault(); go(y, dir); return }
      // Reading on. The browser scrolls the window by itself, but not a PageScroll viewport that does not have focus,
      // so the keys would do nothing there: scroll it as the browser would.
      if (!el) return
      e.preventDefault()
      scrollBy(dir * (/Page| /.test(e.key) ? H() * 0.85 : 48), true)
    }
    // Touch: decided on release, by distance or flick speed. Observer reports the finger; while the pager owns the
    // swipe (a section no taller than the screen, nothing inside that scrolls) or a glide runs, the browser's own scroll
    // is held off.
    const press = (o: Observer) => {
      stop()
      const ev = o.event as TouchEvent
      touchT = performance.now()
      const t = ev.target, secs = list(), s = secs[current(secs)]
      touchPaging = !!s && s.offsetHeight <= H() * 1.15 && !innerCanScroll(t, 1) && !innerCanScroll(t, -1) && !sceneOwns(t, H(), el)
    }
    const drag = (o: Observer) => { if ((moving || touchPaging) && o.event.cancelable) o.event.preventDefault() }
    const release = (o: Observer) => {
      const d = (o.startY ?? 0) - (o.y ?? 0), v = Math.abs(d) / Math.max(1, performance.now() - touchT)
      if (Math.abs(d) < 40 && v < 0.5) return
      const dir = Math.sign(d)
      // A swipe while a glide runs turns it round or carries it on, as a wheel does.
      if (moving) { again(dir); return }
      if (sceneOwns(o.event.target, H(), el)) return
      if (!touchPaging && innerCanScroll(o.event.target, dir)) return
      const y = targetFor(dir); if (y !== null) go(y, dir)
    }
    // Wheel and touch through GSAP Observer, synchronous (debounce off) and not passive, so each event is cancelled or
    // let through on its own; Observer cancels nothing itself. Not "pointer": a mouse drag selects text, it never pages
    // ("touch" still takes a touchscreen laptop's finger). Lines and pages of wheel come as pixels (16px a line).
    const obs = Observer.create({
      target: el ?? document.documentElement, type: "wheel,touch", debounce: false, passive: false, preventDefault: false,
      lineHeight: 16, tolerance: 0.01,
      onWheel: (o) => wheel(o.event as WheelEvent, o.deltaY),
      onPress: press, onDrag: drag, onRelease: release,
    })
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", stop, true)
    window.addEventListener("click", click, true)
    window.addEventListener(PAGER_REPLAY_EVENT, replay)
    markPager(1)
    return () => {
      markPager(-1)
      glide?.kill()
      window.removeEventListener("pointerdown", stop, true)
      window.removeEventListener("click", click, true)
      window.removeEventListener(PAGER_REPLAY_EVENT, replay)
      obs.kill()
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
