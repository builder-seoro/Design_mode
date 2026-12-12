// The kit's door to the motion parts. The parts themselves live in skills/motion/src/motion.tsx.
//   import { TunedSectionPager, Reveal } from "@design-mode/motion"
import { SectionPager, Reveal, PAGER_EASES } from "../../motion/src/motion"
import { useTune } from "./tune"
export * from "../../motion/src/motion"

/** Kept for variations built before Reveal had its name. */
export const SectionMotion = Reveal

/** SectionPager with its feel on the tuning panel, so the owner picks the speed and the curve. */
export function TunedSectionPager() {
  // Only what can be judged by feel: the time and the curve. Sensitivity (threshold, quiet) and squash stay at their
  // tested defaults; moving them by hand showed no felt difference (AIMakingSpace test run, 2026-12-12).
  const t = useTune("섹션 이동", { duration: [0.85, 0.3, 1.8, 0.05], ease: ["expo.out", [...PAGER_EASES]] },
    { duration: "넘어가는 시간(초)", ease: "움직임 곡선 — expo.out 바로 출발해 부드럽게 멈춤 · power3.out 조금 더 고르게 · back.out 살짝 지나쳤다 돌아옴 · sine.inOut 천천히 출발해 천천히 멈춤" })
  return <SectionPager duration={t.duration} ease={t.ease} />
}
