// A place for one of the client's own files (a product screen, a photo, a video), held at its ratio until the file arrives.
//   import { AssetSlot } from "@design-mode/assets"
//   <AssetSlot id="hero-screen" ratio="16:10" kind="screen" width={1200} priority />            missing: a quiet slot
//   <AssetSlot id="hero-screen" ratio="16:10" kind="screen" width={1200} priority src={shot} /> the file, same box
// The pack never makes these files (the owner's decision, 2026-12): they belong to the company. `id` is the asset's id
// in .design/assets.md (the content-map skill), which says what goes there and where the file goes; layout-audit's
// scripts/assets.js lists every slot still missing. Adding `src` swaps the slot for the file with no layout change: one
// box (display block, position relative, the asset's aspect-ratio, your className and style last, both ways), its
// content always absolutely placed inside it.
// Missing, the slot is a soft tint of the text colour with the kind's outline glyph, so it follows the theme. A small
// label "<id> · <kind> · <ratio>" shows only where the tuning panel would: in previews, and in the staging build
// (--production --tune) when the address carries ?tune. A production build shows the slot with no text, or nothing at
// all with `whenMissing="hide"` (assets.md › If missing: hide). Outside the kit (Vite, Next) there is no preview: the
// label is off and `hide` hides, unless you pass `preview`. The slot is aria-hidden: it is not content yet.
// Every slot carries data-asset-slot="<id>" and data-asset-state="missing" | "filled" | "hidden" for the check.
import type { CSSProperties, ReactNode } from "react"

declare const __DM_PREVIEW__: boolean
declare const __DM_TUNE__: boolean
const KIT_PREVIEW = typeof __DM_PREVIEW__ !== "undefined" && __DM_PREVIEW__
const KIT_TUNE = typeof __DM_TUNE__ !== "undefined" && __DM_TUNE__
const askedTune = typeof location !== "undefined" && /[?&]tune(?:[=&#]|$)/.test(location.search)

export type AssetKind = "photo" | "screen" | "video" | "logo" | "illustration" | "document"

export type AssetSlotProps = {
  /** The asset's id in .design/assets.md. */
  id: string
  /** Width to height: "16:10", "4/3", "1.6", 1.6, or a cell copied from assets.md ("16:10 · 1600×1000"). */
  ratio: string | number
  kind: AssetKind
  /** The file. Absent: the slot. */
  src?: string
  /** Empty (default) marks an image or video as decorative (aria-hidden for a video). */
  alt?: string
  /** Largest width on the page (px or any CSS length); the box is 100% of its container up to this. */
  width?: number | string
  /** A video's still frame, or a document's cover image (the document then opens from it). */
  poster?: string
  /** "cover" (default) or "contain" (default for logo and document). */
  fit?: "cover" | "contain"
  /** Above the first fold: load at once, high priority. */
  priority?: boolean
  /** "hide" renders nothing while the file is missing, except in a preview. */
  whenMissing?: "slot" | "hide"
  /** Treat this page as a preview (label shown, hidden slots shown). Default: the kit's build flags; false elsewhere. */
  preview?: boolean
  className?: string
  style?: CSSProperties
}

const DEFAULT_RATIO = 16 / 9
export function parseRatio(r: string | number, id = ""): number {
  const ok = (n: number) => Number.isFinite(n) && n > 0
  if (typeof r === "number") { if (ok(r)) return r }
  else {
    const m = String(r).trim().match(/^(\d+(?:\.\d+)?)\s*(?:[:/x×]\s*(\d+(?:\.\d+)?))?/)
    if (m) { const v = m[2] === undefined ? Number(m[1]) : Number(m[1]) / Number(m[2]); if (ok(v)) return v }
  }
  if (typeof console !== "undefined") console.warn(`AssetSlot ${id}: ratio ${JSON.stringify(r)} not understood, using 16:9`)
  return DEFAULT_RATIO
}

// One outline glyph per kind, drawn in currentColor at low opacity.
const GLYPH: Record<AssetKind, string> = {
  photo: "M4 6h16v12H4z M4 16l5-5 4 4 2-2 5 5 M15.5 9.5h.01",
  screen: "M3 5h18v11H3z M9 20h6 M12 16v4",
  video: "M4 6h16v12H4z M10 9.5v5l4.5-2.5z",
  logo: "M12 4l7 4v8l-7 4-7-4V8z",
  illustration: "M5 19c2-6 5-10 9-12 M14 7l3 3 M5 19l4-1-3-3z",
  document: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 15h5",
}

const reducedMotion = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
const isPdf = (src: string) => /\.pdf(?:$|[?#])|^data:application\/pdf/i.test(src)

export function AssetSlot({ id, ratio, kind, src, alt = "", width, poster, fit, priority, whenMissing = "slot", preview, className, style }: AssetSlotProps) {
  const isPreview = preview ?? KIT_PREVIEW
  const showLabel = isPreview || (KIT_TUNE && askedTune)
  const box: CSSProperties = { position: "relative", display: "block", width: "100%", maxWidth: width, aspectRatio: String(parseRatio(ratio, id)), overflow: "hidden" }
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }
  if (src) {
    const objectFit = fit ?? (kind === "logo" || kind === "document" ? "contain" : "cover")
    const media: CSSProperties = { ...fill, objectFit, border: 0 }
    const load = { loading: priority ? "eager" : "lazy", decoding: priority ? "sync" : "async", fetchPriority: priority ? "high" : "auto" } as const
    let content: ReactNode
    if (kind === "video") {
      // Follows the visitor's reduce-motion setting (as the page's own build decides it): no autoplay, controls instead.
      const still = reducedMotion()
      content = <video src={src} poster={poster} muted playsInline loop={!still} autoPlay={!still} controls={still} preload={priority ? "auto" : "metadata"}
        aria-hidden={alt ? undefined : true} aria-label={alt || undefined} style={media} />
    } else if (kind === "document" && isPdf(src)) {
      content = poster
        ? <a href={src} target="_blank" rel="noopener" aria-label={alt || undefined} style={fill}><img src={poster} alt={alt} {...load} style={media} /></a>
        : <object data={src} type="application/pdf" aria-label={alt || undefined} style={media}><a href={src}>{alt || src.split("/").pop()}</a></object>
    } else {
      content = <img src={src} alt={alt} {...load} style={media} />
    }
    return <div className={className} style={{ ...box, ...style }} data-asset-slot={id} data-asset-state="filled">{content}</div>
  }
  if (!isPreview && whenMissing === "hide") return <span hidden style={{ display: "none" }} data-asset-slot={id} data-asset-state="hidden" />
  return (
    <div className={className} aria-hidden="true" data-asset-slot={id} data-asset-state="missing"
      style={{ ...box, background: "color-mix(in srgb, currentColor 6%, transparent)", boxShadow: "inset 0 0 0 1px color-mix(in srgb, currentColor 12%, transparent)", ...style }}>
      <span style={{ ...fill, display: "grid", placeItems: "center" }}>
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.28 }}>
          <path d={GLYPH[kind]} />
        </svg>
      </span>
      {showLabel && (
        <span data-asset-label="" style={{ position: "absolute", left: 10, right: 10, bottom: 8, font: "500 11px/1.3 ui-monospace, SFMono-Regular, Menlo, monospace", opacity: 0.75, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {id} · {kind} · {typeof ratio === "number" ? ratio.toFixed(2) : ratio}
        </span>
      )}
    </div>
  )
}

export default AssetSlot
