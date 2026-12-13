// The kit's door to the motion parts. The parts themselves live in skills/motion/src/motion.tsx, their defaults and
// curves in skills/motion/src/defaults.ts (one source for the parts, this panel and the library page).
//   import { TunedSectionPager, Reveal } from "@design-mode/motion"
import { SectionPager, Reveal, PAGER_DEFAULTS, PAGER_DURATION_RANGE, PAGER_EASES, type SectionPagerProps } from "../../motion/src/motion"
import { useState } from "react"
import { useTune, tuneStrings } from "./tune"
export * from "../../motion/src/motion"

/** Kept for variations built before Reveal had its name. */
export const SectionMotion = Reveal

/** The pager's values as params.json keeps them (design-md's template): duration and ease, and optionally the same keys
 *  for phones under `phone`, used below `phoneBelow` px of window width (pass `params.space.phoneBelow`; 700 if not). */
export type TunedSectionPagerProps = SectionPagerProps & {
  phone?: Partial<Pick<SectionPagerProps, "duration" | "ease">>
  phoneBelow?: number
}

const isPhone = (below: number) => typeof window !== "undefined" && window.innerWidth < below

/** SectionPager with its feel on the tuning panel, so the owner picks the speed and the curve.
 *  `duration` and `ease` are the starting values: on the built site pass the project's own,
 *  `<TunedSectionPager {...params.pager} phoneBelow={params.space.phoneBelow} />` (.design/params.json), so the panel
 *  starts from them, its reset returns to them and a production build ships them. On a phone (window narrower than
 *  phoneBelow when the page loads) the `phone` values replace them, and the panel starts from those. Every other
 *  SectionPager prop passes through. */
export function TunedSectionPager({ duration: d0 = PAGER_DEFAULTS.duration, ease: e0 = PAGER_DEFAULTS.ease, phone, phoneBelow = 700, ...rest }: TunedSectionPagerProps = {}) {
  const [onPhone] = useState(() => isPhone(phoneBelow))
  const duration = (onPhone && phone?.duration) || d0
  const ease = (onPhone && phone?.ease) || e0
  // Only what can be judged by feel: the time and the curve (PAGER_TUNED_KNOBS). Sensitivity (threshold, quiet) and
  // squash stay at their tested defaults; moving them by hand showed no felt difference (AIMakingSpace test run, 2026-12-12).
  const [min, max, step] = PAGER_DURATION_RANGE
  // A project curve that is not one of the panel's offers its own value first, so the panel never drops it.
  const eases = (PAGER_EASES as readonly string[]).includes(ease) ? [...PAGER_EASES] : [ease, ...PAGER_EASES]
  const t = useTune<{ duration: number; ease: string }>("SectionPager",
    { duration: [duration, Math.min(min, duration), Math.max(max, duration), step], ease: [ease, eases] }, tuneStrings().pager)
  return <SectionPager {...rest} duration={t.duration} ease={t.ease} />
}
