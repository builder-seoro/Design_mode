// The one source of motion defaults and curves. motion.tsx, the kit's tuning panel (kit/tune.tsx, kit/motion.tsx)
// and the library page (library/src/entries/motion.tsx) all read these; nothing else writes the numbers.
// No imports, so the tuning panel can draw the curves without bundling GSAP.

/** SectionPager's tested defaults. */
export const PAGER_DEFAULTS = { duration: 0.85, ease: "expo.out", threshold: 50, quiet: 220, squash: 0 } as const
/** The two pager knobs the tuning panel shows: the ones the owner can feel (time and curve). Threshold, quiet and
 *  squash stay at their defaults; moving them by hand showed no felt difference (AIMakingSpace test run, 2026-12-12). */
export const PAGER_TUNED_KNOBS = ["duration", "ease"] as const
/** Range of the duration knob: [min, max, step] in seconds. */
export const PAGER_DURATION_RANGE = [0.3, 1.8, 0.05] as const

/** Reveal's defaults. */
export const REVEAL_DEFAULTS = { rise: 36, blur: 8, stagger: 0.08, duration: 0.9, depart: false } as const

export type EaseInfo = { id: string; names: { ko: string; en: string }; f: (t: number) => number }
/** The curves offered for the move between sections, with plain names and a drawable function (same shape as GSAP's). */
export const EASES: readonly EaseInfo[] = [
  { id: "expo.out", names: { ko: "빠르게", en: "Quick" }, f: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)) },
  { id: "power3.out", names: { ko: "고르게", en: "Even" }, f: (t) => 1 - Math.pow(1 - t, 4) },
  { id: "back.out(1.3)", names: { ko: "튕기듯", en: "Bounce" }, f: (t) => { const c = 1.3, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u } },
  { id: "power4.inOut", names: { ko: "단단하게", en: "Firm" }, f: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2) },
  { id: "expo.inOut", names: { ko: "천천히 출발", en: "Slow start" }, f: (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2) },
  { id: "sine.inOut", names: { ko: "부드럽게", en: "Soft" }, f: (t) => -(Math.cos(Math.PI * t) - 1) / 2 },
]
export const PAGER_EASES = EASES.map((e) => e.id)
export const easeInfo = (id: string) => EASES.find((e) => e.id === id)

/** The event PageScroll (skills/scrolling) sends on window when its viewport appears, changes or goes; detail is
 *  { viewport: HTMLElement | null }. Motion parts listen for it so they rebind whatever the mount order. */
export const PAGE_SCROLL_EVENT = "pagescroll:change"
/** Regions that own their scroll input (the scroll-scene skill). SectionPager yields inside them. */
export const SCROLL_SCENE_SELECTOR = "[data-scroll-scene]"
