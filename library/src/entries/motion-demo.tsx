import { useEffect, useState, type ReactNode } from "react"

/** Four screen-tall dummy sections in their own scroller, so motion can be tried in place. Plain glass boxes by default;
 *  with `pieces`, placeholder bars and cards inside them for parts that move a section's contents. */
/** Placeholder pieces for parts that move what is inside a section: a title bar, two lines and a row of cards. */
const PIECES = [
  ["t", "l", "s", "cards3"],
  ["t", "cards4"],
  ["t", "l", "l", "s"],
  ["t", "cards2", "s"],
]
function Pieces({ k }: { k: number }) {
  return (
    <div className="glass glass-hold">
      {PIECES[k].map((p, i) =>
        p.startsWith("cards")
          ? <div className="skel-row" key={i}>{Array.from({ length: +p.slice(5) }, (_, j) => <div key={j} className="glass skel-card" />)}</div>
          : <div key={i} className={"skel skel-" + p} />,
      )}
    </div>
  )
}

export function MiniSite({ children, onRoot, pieces = false }: { children?: ReactNode; onRoot: (el: HTMLDivElement | null) => void; pieces?: boolean }) {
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
          <section className="mini-s" key={k}>{pieces ? <Pieces k={k} /> : <div className="glass" data-k={k} />}</section>
        ))}
      </div>
      <div className="mini-dots" aria-hidden="true">{[0, 1, 2, 3].map((i) => <button key={i} type="button" tabIndex={-1} data-on={i === at || undefined} onClick={() => go(i)} />)}</div>
      {children}
    </div>
  )
}
