// The kit's door to the motion parts. The parts themselves live in skills/motion/src/motion.tsx, their defaults and
// curves in skills/motion/src/defaults.ts (one source for the parts, this panel and the library page).
//   import { TunedSectionPager, Reveal } from "@design-mode/motion"
import { SectionPager, Reveal, PAGER_DEFAULTS, PAGER_DURATION_RANGE, PAGER_EASES, PAGER_PRESETS, presetFor, presetInfo, type SectionPagerProps } from "../../motion/src/motion"
import { useState } from "react"
import { useTune, tuneStrings } from "./tune"
export * from "../../motion/src/motion"

/** Kept for variations built before Reveal had its name. */
export const SectionMotion = Reveal

/** The pager's values as params.json keeps them (design-md's template): duration and ease, the preset they came from
 *  (`preset`, since 2026-12-14; older files without it still load), and optionally the same keys for phones under
 *  `phone`, used below `phoneBelow` px of window width (pass `params.space.phoneBelow`; 700 if not). */
export type TunedSectionPagerProps = SectionPagerProps & {
  preset?: string
  phone?: Partial<Pick<SectionPagerProps, "duration" | "ease">> & { preset?: string }
  phoneBelow?: number
}

const isPhone = (below: number) => typeof window !== "undefined" && window.innerWidth < below

/** SectionPager with its feel on the tuning panel, so the owner picks how the move feels.
 *  The panel offers motion presets (PAGER_PRESETS: 쫀득하게, 빠르게 탁, 부드럽게, 단단하게, 통통 튀게), each a curve and a
 *  time together, a time slider to fine-tune, a live dot and 다시 보기 (replay the move in place). Copied values carry
 *  preset, duration and ease. `duration`, `ease` (and `preset`) are the starting values: on the built site pass the
 *  project's own, `<TunedSectionPager {...params.pager} phoneBelow={params.space.phoneBelow} />` (.design/params.json),
 *  so the panel starts from them, its reset returns to them and a production build ships them. A params file without
 *  `preset` starts on the preset with that curve and the nearest time (the time stays as saved); a curve no preset
 *  uses shows as "프로젝트 값" until a preset is picked. On a phone (window narrower than phoneBelow when the page loads)
 *  the `phone` values replace them. Every other SectionPager prop passes through. */
export function TunedSectionPager({ duration: d0 = PAGER_DEFAULTS.duration, ease: e0 = PAGER_DEFAULTS.ease, preset: p0, phone, phoneBelow = 700, ...rest }: TunedSectionPagerProps = {}) {
  const [onPhone] = useState(() => isPhone(phoneBelow))
  const duration = (onPhone && phone?.duration) || d0
  const ease = (onPhone && phone?.ease) || e0
  const given = (onPhone && phone?.preset) || p0
  const preset = (given && presetInfo(given)?.ease === ease ? given : presetFor(ease, duration)?.id) ?? "custom"
  const [min, max, step] = PAGER_DURATION_RANGE
  // A project curve that is not one of the panel's keeps its own value, so the panel never drops it.
  const eases = (PAGER_EASES as readonly string[]).includes(ease) ? [...PAGER_EASES] : [ease, ...PAGER_EASES]
  const presets = PAGER_PRESETS.map((p) => p.id)
  const t = useTune<{ preset: string; duration: number; ease: string }>("SectionPager",
    { preset: [preset, preset === "custom" ? ["custom", ...presets] : presets], duration: [duration, Math.min(min, duration), Math.max(max, duration), step], ease: [ease, eases] },
    tuneStrings().pager)
  return <SectionPager {...rest} duration={t.duration} ease={t.ease} />
}
