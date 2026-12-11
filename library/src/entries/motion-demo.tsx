import { useEffect, useState, type ReactNode } from "react"

/** A small page inside the preview: four screen-tall sections in their own scroller, so motion can be tried in place. */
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
      <div className="mini-scroll" ref={setEl} tabIndex={0} aria-label="미리보기 페이지">
        <section className="mini-s mini-hero">
          <div className="mini-in">
            <h3>기업 맞춤형<br />AI 업무 시스템 구축</h3>
            <p className="mini-blue">기본 교육부터 DX 나아가 AX까지</p>
            <span className="mini-btn">무료 현장 진단 신청</span>
          </div>
        </section>
        <section className="mini-s mini-grey">
          <div className="mini-in">
            <h4>이런 고민, 있으셨나요?</h4>
            <div className="mini-cards">
              {["AI를 도입했는데 아무도 안 써요.", "도입 회의만 수십 시간인데 달라진 게 없어요.", "넣어 줄 데이터가 없어요.", "결국 다시 엑셀로 돌아왔어요."].map((t) => <div key={t}>{t}</div>)}
            </div>
          </div>
        </section>
        <section className="mini-s">
          <div className="mini-in mini-center">
            <h3>당신의 AX 실패는<br /><b className="mini-red">DX</b>가 <b className="mini-red">원인</b>입니다!</h3>
          </div>
        </section>
        <section className="mini-s mini-dark">
          <div className="mini-in">
            <h3>문의.</h3>
            <div className="mini-form"><span>회사 이름</span><span>연락처</span><span className="mini-btn light">보내기</span></div>
          </div>
        </section>
      </div>
      <div className="mini-dots" aria-hidden="true">{[0, 1, 2, 3].map((i) => <button key={i} type="button" tabIndex={-1} data-on={i === at || undefined} onClick={() => go(i)} />)}</div>
      {children}
    </div>
  )
}
