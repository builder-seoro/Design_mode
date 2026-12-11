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

export const PAGER_EASES = ["expo.inOut", "power4.inOut", "back.inOut(1.2)", "elastic.out(1,0.8)", "circ.inOut", "sine.inOut"]

export function SectionPager({ selector = "body section", duration = 1.05, ease = "expo.inOut", squash = 0.04 }: { selector?: string; duration?: number; ease?: string; squash?: number }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let busy = false
    let touchY = 0
    const list = () => (Array.from(document.querySelectorAll(selector)) as HTMLElement[]).filter((s) => !s.parentElement?.closest(selector))
    const top = (s: HTMLElement) => s.getBoundingClientRect().top + scrollY
    const H = () => innerHeight
    const current = (secs: HTMLElement[]) => {
      let i = 0
      secs.forEach((s, k) => { if (top(s) <= scrollY + H() * 0.5) i = k })
      return i
    }
    const innerCanScroll = (el: EventTarget | null, dir: number) => {
      let x = el as HTMLElement | null
      while (x && x !== document.body) {
        if (x.scrollHeight > x.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(x).overflowY)) {
          if (dir > 0 ? x.scrollTop + x.clientHeight < x.scrollHeight - 1 : x.scrollTop > 0) return true
        }
        x = x.parentElement
      }
      return false
    }
    // Returns where to go, or null to let the browser scroll (inside a tall section, past the last one).
    const targetFor = (dir: number): number | null => {
      const secs = list(); if (!secs.length) return null
      const i = current(secs), s = secs[i], t = top(s), b = t + s.offsetHeight
      if (dir > 0) {
        if (b - (scrollY + H()) > H() * 0.15) return Math.min(b - H(), scrollY + H() * 0.85) // read the rest of a tall section a screen at a time
        const n = secs[i + 1]; return n ? top(n) : null
      }
      if (scrollY - t > H() * 0.15) return Math.max(t, scrollY - H() * 0.85)
      const p = secs[i - 1]; if (!p) return null
      return p.offsetHeight > H() * 1.15 ? top(p) + p.offsetHeight - H() : top(p)
    }
    const go = (y: number, dir: number) => {
      busy = true
      const secs = list(), from = secs[current(secs)]
      // The chewy part: the section being left squashes a touch and the page glides with an eased overshoot.
      if (squash) gsap.fromTo(from, { scaleY: 1 }, { scaleY: 1 - squash, transformOrigin: dir > 0 ? "50% 0%" : "50% 100%", duration: duration * 0.35, ease: "power2.out", yoyo: true, repeat: 1 })
      gsap.to(window, { scrollTo: { y, autoKill: false }, duration, ease, onComplete: () => { setTimeout(() => { busy = false }, 120) } })
    }
    const handle = (dir: number, e: Event, target: EventTarget | null) => {
      if (busy) { e.preventDefault(); return }
      if (innerCanScroll(target, dir)) return
      const y = targetFor(dir); if (y === null) return
      e.preventDefault(); go(y, dir)
    }
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaY) < 4 || e.ctrlKey) return; handle(Math.sign(e.deltaY), e, e.target) }
    const key = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target as HTMLElement).isContentEditable) return
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey ? 1 : ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0
      if (dir) handle(dir, e, e.target)
    }
    const tstart = (e: TouchEvent) => { touchY = e.touches[0].clientY }
    const tmove = (e: TouchEvent) => { if (busy) e.preventDefault() }
    const tend = (e: TouchEvent) => {
      const d = touchY - e.changedTouches[0].clientY
      if (Math.abs(d) < 40 || busy) return
      const dir = Math.sign(d)
      if (innerCanScroll(e.target, dir)) return
      const y = targetFor(dir)
      // On touch the browser has already moved a little; page only at a section's edge.
      const secs = list(), s = secs[current(secs)]
      const atEdge = dir > 0 ? top(s) + s.offsetHeight <= scrollY + H() + 60 : scrollY <= top(s) + 60
      if (y !== null && atEdge) go(dir > 0 ? (secs[current(secs) + 1] ? top(secs[current(secs) + 1]) : y) : y, dir)
    }
    addEventListener("wheel", wheel, { passive: false })
    addEventListener("keydown", key)
    addEventListener("touchstart", tstart, { passive: true })
    addEventListener("touchmove", tmove, { passive: false })
    addEventListener("touchend", tend, { passive: true })
    return () => { removeEventListener("wheel", wheel); removeEventListener("keydown", key); removeEventListener("touchstart", tstart); removeEventListener("touchmove", tmove); removeEventListener("touchend", tend) }
  }, [selector, duration, ease, squash])
  return null
}

/** SectionPager with its feel on the tuning panel, so the owner picks the speed and the curve. */
export function TunedSectionPager() {
  const t = useTune("섹션 이동", { duration: [1.05, 0.4, 2, 0.05], ease: ["expo.inOut", PAGER_EASES], squash: [0.04, 0, 0.12, 0.01] }, { duration: "넘어가는 시간(초)", ease: "움직임 곡선", squash: "눌리는 정도" })
  return <SectionPager duration={t.duration} ease={t.ease} squash={t.squash} />
}
