import { useEffect, useState, type ReactNode } from "react"

/** Four screen-tall dummy sections (one glass box each) in their own scroller, so motion can be tried in place with nothing else to look at. */
export function MiniSite({ children, onRoot }: { children?: ReactNode; onRoot: (el: HTMLDivElement | null) => void }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null)
  const [at, setAt] = useState(0)
  useEffect(() => { onRoot(el) }, [el])
  useEffect(() => {
    if (!el) return
    const on = () => setAt(Math.round(el.scrollTop / Math.max(1, el.clientHeight)))
    el.addEventListener("scroll", on, { passive: true })
    return () => el.removeEventListener("scroll", on)
  }, [el])
  const go = (i: number) => el?.scrollTo({ top: i * el.clientHeight, behavior: "smooth" })
  return (
    <div className="mini">
      <div className="mini-scroll" ref={setEl} tabIndex={0} aria-label="미리보기">
        {[0, 1, 2, 3].map((k) => (
          <section className="mini-s" key={k}><div className="glass" data-k={k} /></section>
        ))}
      </div>
      <div className="mini-dots" aria-hidden="true">{[0, 1, 2, 3].map((i) => <button key={i} type="button" tabIndex={-1} data-on={i === at || undefined} onClick={() => go(i)} />)}</div>
      {children}
    </div>
  )
}
