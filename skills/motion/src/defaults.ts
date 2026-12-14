// The one source of motion defaults and curves. motion.tsx, the kit's tuning panel (kit/tune.tsx, kit/motion.tsx)
// and the library page (library/src/entries/motion.tsx) all read these; nothing else writes the numbers.
// No imports, so the tuning panel can draw the curves without bundling GSAP.

/** SectionPager's tested defaults. */
export const PAGER_DEFAULTS = { duration: 0.85, ease: "expo.out", threshold: 50, quiet: 220, squash: 0 } as const
/** The pager knobs the tuning panel shows: the ones the owner can feel. A preset sets the curve and the time together;
 *  the time slider then fine-tunes it. Threshold, quiet and squash stay at their defaults; moving them by hand showed no
 *  felt difference (AIMakingSpace test run, 2026-12-12). */
export const PAGER_TUNED_KNOBS = ["preset", "duration", "ease"] as const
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
  { id: "back.out(1.7)", names: { ko: "크게 튕기듯", en: "Big bounce" }, f: (t) => { const c = 1.7, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u } },
  { id: "power3.inOut", names: { ko: "또렷하게", en: "Crisp" }, f: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2) },
]
export const PAGER_EASES = EASES.map((e) => e.id)
export const easeInfo = (id: string) => EASES.find((e) => e.id === id)

export type PagerPreset = { id: string; names: { ko: string; en: string }; ease: string; duration: number }
/** What the owner picks for the move between sections: a feel, which sets the curve AND the time together.
 *  Why presets and not a curve list (서로AI run 3, 2026-12-14, "움직임 곡선 선택할 수는 있는데 ... 다르게 느껴지는게
 *  없어"): the old list offered six curves at one time (0.85s). Three were "out" curves that, over one screen, sat within
 *  2 to 6% of each other after the first 100ms and all landed about 650ms in, so they felt the same; the difference
 *  between curves at one duration is mostly in the last 200ms, where the page moves under a pixel per frame. Changing
 *  the time with the curve is what makes them feel different. Chosen so each pair differs clearly (pager-presets.js
 *  checks it on the page: at least 15% of the distance apart at some moment, 150ms apart in arrival, or 5% apart in
 *  overshoot). The first is the pager's default (PAGER_DEFAULTS), so a project on the defaults starts on it. */
export const PAGER_PRESETS: readonly PagerPreset[] = [
  { id: "chewy", names: { ko: "쫀득하게", en: "Chewy" }, ease: "expo.out", duration: 0.85 },
  { id: "snap", names: { ko: "빠르게 탁", en: "Snappy" }, ease: "expo.out", duration: 0.5 },
  { id: "smooth", names: { ko: "부드럽게", en: "Smooth" }, ease: "sine.inOut", duration: 1.0 },
  { id: "firm", names: { ko: "단단하게", en: "Firm" }, ease: "power3.inOut", duration: 0.7 },
  { id: "bouncy", names: { ko: "통통 튀게", en: "Bouncy" }, ease: "back.out(1.7)", duration: 0.9 },
]
export const presetInfo = (id: string) => PAGER_PRESETS.find((p) => p.id === id)
/** The preset a saved pair of values belongs to (params.json written before presets kept only ease and duration):
 *  the one with this curve whose time is nearest, else the first one with this curve, else none. */
export const presetFor = (ease: string, duration?: number) => {
  const same = PAGER_PRESETS.filter((p) => p.ease === ease)
  if (!same.length) return undefined
  return duration == null ? same[0] : same.reduce((a, b) => (Math.abs(b.duration - duration) < Math.abs(a.duration - duration) ? b : a))
}
/** The window event that replays the last section move (the panel's "다시 보기"): the pager jumps back one section
 *  without motion and glides to where it was, with the current curve and time. */
export const PAGER_REPLAY_EVENT = "sectionpager:replay"

/** The event PageScroll (skills/scrolling) sends on window when its viewport appears, changes or goes; detail is
 *  { viewport: HTMLElement | null }. Motion parts listen for it so they rebind whatever the mount order. */
export const PAGE_SCROLL_EVENT = "pagescroll:change"
/** Regions that own their scroll input (the scroll-scene skill). SectionPager yields inside them. */
export const SCROLL_SCENE_SELECTOR = "[data-scroll-scene]"
