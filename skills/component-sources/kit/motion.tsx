// The kit's door to the motion parts. The parts themselves live in skills/motion/src/motion.tsx, their defaults and
// curves in skills/motion/src/defaults.ts (one source for the parts, this panel and the library page).
//   import { TunedSectionPager, Reveal } from "@design-mode/motion"
import { SectionPager, Reveal, PAGER_DEFAULTS, PAGER_DURATION_RANGE, PAGER_EASES } from "../../motion/src/motion"
import { useTune, tuneStrings } from "./tune"
export * from "../../motion/src/motion"

/** Kept for variations built before Reveal had its name. */
export const SectionMotion = Reveal

/** SectionPager with its feel on the tuning panel, so the owner picks the speed and the curve. */
export function TunedSectionPager() {
  // Only what can be judged by feel: the time and the curve (PAGER_TUNED_KNOBS). Sensitivity (threshold, quiet) and
  // squash stay at their tested defaults; moving them by hand showed no felt difference (AIMakingSpace test run, 2026-12-12).
  const [min, max, step] = PAGER_DURATION_RANGE
  const t = useTune<{ duration: number; ease: string }>("SectionPager",
    { duration: [PAGER_DEFAULTS.duration, min, max, step], ease: [PAGER_DEFAULTS.ease, [...PAGER_EASES]] }, tuneStrings().pager)
  return <SectionPager duration={t.duration} ease={t.ease} />
}
