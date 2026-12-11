// Section-to-section motion for landing pages, on GSAP ScrollTrigger.
//   import { SectionMotion } from "@design-mode/motion"   ...   <SectionMotion />   (once, after the page)
// Entering: a section's pieces rise, sharpen and fade in, one after another.
// Leaving: the section drifts up and softens as the next one takes the screen, so the hand-over feels continuous.
// Off under prefers-reduced-motion: everything is simply shown. Nothing stays hidden if a trigger never fires.
import { useEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

type Opts = { selector?: string; rise?: number; blur?: number; stagger?: number; duration?: number; depart?: boolean }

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

export function SectionMotion({ selector = "body section", rise = 36, blur = 8, stagger = 0.08, duration = 0.9, depart = true }: Opts) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ctx = gsap.context(() => {
      const sections = (Array.from(document.querySelectorAll(selector)) as HTMLElement[]).filter((s) => !s.parentElement?.closest(selector) && !s.closest("footer"))
      sections.forEach((s, i) => {
        const items = pieces(s)
        if (!items.length) return
        if (i === 0) {
          gsap.from(items, { y: rise, opacity: 0, filter: `blur(${blur}px)`, duration: duration * 1.1, ease: "power3.out", stagger, delay: 0.15, clearProps: "filter" })
        } else {
          gsap.set(items, { y: rise, opacity: 0, filter: `blur(${blur}px)` })
          ScrollTrigger.create({
            trigger: s, start: "top 78%", once: true,
            onEnter: () => gsap.to(items, { y: 0, opacity: 1, filter: "blur(0px)", duration, ease: "power3.out", stagger, clearProps: "filter" }),
          })
        }
        if (depart && i < sections.length - 1) {
          gsap.to(items, { yPercent: -6, opacity: 0.5, ease: "none", immediateRender: false,
            scrollTrigger: { trigger: s, start: "bottom 40%", end: "bottom top", scrub: 0.6 } })
        }
      })
      // A page opened halfway down, or a trigger that cannot be reached, still shows everything.
      ScrollTrigger.refresh()
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    })
    return () => ctx.revert()
  }, [selector, rise, blur, stagger, duration, depart])
  return null
}

// ---------------------------------------------------------------------------------------------
// Section paging: one wheel turn, swipe or key moves to the next section with an eased, slightly
// elastic glide, instead of the page sliding freely. A section taller than the screen scrolls
// normally until its end shows, then the next gesture pages. Inner scroll regions keep their own scroll.
//   import { SectionPager } from "@design-mode/motion"   ...   <SectionPager />
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { useTune } from "./tune"
gsap.registerPlugin(ScrollToPlugin)

export const PAGER_EASES = ["expo.out", "power3.out", "back.out(1.3)", "power4.inOut", "expo.inOut", "sine.inOut"]

// Why it is built this way (researched 2026-12, see component-sources SKILL.md):
// - A Mac trackpad or Magic Mouse sends a stream of wheel events for one flick, and momentum keeps sending them for
//   about a second after the finger lifts. Paging on every event, or unlocking right after the glide, skips sections.
//   So deltas are added up per gesture, one move fires when they pass a threshold, and nothing else fires until the
//   wheel has been quiet for `quiet` ms (GSAP Observer's onStop uses 250 ms; Lenis snap debounces 500 ms).
// - An ease that starts slowly (expo.inOut) reads as lag after the hand has moved. The move starts at once and
//   settles softly (expo.out), with a little overshoot available (back.out) for the elastic feel.
// - Touch is decided on release by distance or flick speed, not on every touchmove.
export function SectionPager({ selector = "body section", duration = 0.85, ease = "expo.out", threshold = 50, quiet = 220, squash = 0 }:
  { selector?: string; duration?: number; ease?: string; threshold?: number; quiet?: number; squash?: number }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let moving = false, locked = false, acc = 0, lastWheel = 0, quietTimer = 0, mode: "page" | "native" | null = null
    let touchY = 0, touchT = 0, touchPaging = false
    const list = () => (Array.from(document.querySelectorAll(selector)) as HTMLElement[]).filter((s) => !s.parentElement?.closest(selector))
    const top = (s: HTMLElement) => s.getBoundingClientRect().top + scrollY
    const H = () => innerHeight
    const current = (secs: HTMLElement[]) => { let i = 0; secs.forEach((s, k) => { if (top(s) <= scrollY + H() * 0.5) i = k }); return i }
    const innerCanScroll = (el: EventTarget | null, dir: number) => {
      let x = el as HTMLElement | null
      while (x && x !== document.body) {
        if (x.scrollHeight > x.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(x).overflowY))
          if (dir > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 0) return true
        x = x.parentElement
      }
      return false
    }
    // Where one move goes, or null to let the browser scroll (inside a tall section, after the last section).
    const targetFor = (dir: number): number | null => {
      const secs = list(); if (!secs.length) return null
      const i = current(secs), s = secs[i], t = top(s), b = t + s.offsetHeight
      if (dir > 0) {
        if (b - (scrollY + H()) > H() * 0.15) return null
        const n = secs[i + 1]; return n ? top(n) : null
      }
      if (scrollY - t > H() * 0.15) return null
      const p = secs[i - 1]; if (!p) return null
      return p.offsetHeight > H() * 1.15 ? top(p) + p.offsetHeight - H() : top(p)
    }
    const go = (y: number, dir: number) => {
      moving = true
      const secs = list(), from = secs[current(secs)]
      if (squash) gsap.fromTo(from, { scaleY: 1 }, { scaleY: 1 - squash, transformOrigin: dir > 0 ? "50% 0%" : "50% 100%", duration: duration * 0.3, ease: "power2.out", yoyo: true, repeat: 1 })
      gsap.to(window, { scrollTo: { y, autoKill: false }, duration, ease, overwrite: true, onComplete: () => { moving = false } })
    }
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H() : 1)
      const dir = Math.sign(dy); if (!dir) return
      const now = performance.now()
      // A new gesture begins after a quiet gap, or when the direction turns.
      if (now - lastWheel > quiet || (acc && Math.sign(acc) !== dir)) { acc = 0; mode = null; if (!moving) locked = false }
      lastWheel = now
      clearTimeout(quietTimer); quietTimer = window.setTimeout(() => { acc = 0; mode = null; if (!moving) locked = false }, quiet)
      if (moving || locked) { e.preventDefault(); return }
      // A gesture keeps the mode it started in: reading inside a tall section never turns into a jump mid-flick.
      if (mode === null) mode = innerCanScroll(e.target, dir) || targetFor(dir) === null ? "native" : "page"
      if (mode === "native") return
      const y = targetFor(dir); if (y === null) return
      e.preventDefault()
      acc += dy
      if (Math.abs(acc) >= threshold) { locked = true; acc = 0; go(y, dir) }
    }
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable) return
      const dir = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0
      if (!dir) return
      if (moving) { e.preventDefault(); return }
      const y = targetFor(dir); if (y === null) return
      e.preventDefault(); go(y, dir)
    }
    const tstart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY; touchT = performance.now()
      // Page by touch only where the section fits the screen and nothing inside wants the swipe.
      const secs = list(), s = secs[current(secs)]
      touchPaging = !!s && s.offsetHeight <= H() * 1.15 && !innerCanScroll(e.target, 1) && !innerCanScroll(e.target, -1)
    }
    const tmove = (e: TouchEvent) => { if (moving || touchPaging) e.preventDefault() }
    const tend = (e: TouchEvent) => {
      if (moving) return
      const d = touchY - e.changedTouches[0].clientY, v = Math.abs(d) / Math.max(1, performance.now() - touchT)
      if (Math.abs(d) < 40 && v < 0.5) return
      const dir = Math.sign(d)
      if (!touchPaging && innerCanScroll(e.target, dir)) return
      const y = targetFor(dir); if (y !== null) go(y, dir)
    }
    addEventListener("wheel", wheel, { passive: false })
    addEventListener("keydown", key)
    addEventListener("touchstart", tstart, { passive: true })
    addEventListener("touchmove", tmove, { passive: false })
    addEventListener("touchend", tend, { passive: true })
    return () => { clearTimeout(quietTimer); removeEventListener("wheel", wheel); removeEventListener("keydown", key); removeEventListener("touchstart", tstart); removeEventListener("touchmove", tmove); removeEventListener("touchend", tend) }
  }, [selector, duration, ease, threshold, quiet, squash])
  return null
}

/** SectionPager with its feel on the tuning panel, so the owner picks the speed and the curve. */
export function TunedSectionPager() {
  const t = useTune("섹션 이동", { duration: [0.85, 0.3, 1.8, 0.05], ease: ["expo.out", PAGER_EASES], threshold: [50, 10, 200, 5], quiet: [220, 80, 600, 10], squash: [0, 0, 0.12, 0.01] },
    { duration: "넘어가는 시간(초)", ease: "움직임 곡선", threshold: "넘기는 데 필요한 휠 양", quiet: "한 번의 동작으로 보는 간격(ms)", squash: "눌리는 정도" })
  return <SectionPager duration={t.duration} ease={t.ease} threshold={t.threshold} quiet={t.quiet} squash={t.squash} />
}
