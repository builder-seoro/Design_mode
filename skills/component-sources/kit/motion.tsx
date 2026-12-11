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
