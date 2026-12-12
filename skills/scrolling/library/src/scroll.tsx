import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"

/**
 * Scroll: one scrolling region, with the floating bar Apple's systems use.
 * No track, no arrows, no reserved space. The bar shows while you scroll,
 * fades out when you stop, grows under the pointer and can be dragged.
 * The browser still does the scrolling, so wheel, touch, keyboard and
 * find-in-page work as usual. Built on ui-sdk's Scroll Area.
 *
 * It fills its parent: give the parent a size (or pass one in style).
 * Never put a Scroll inside another Scroll on the same axis.
 */
export type ScrollProps = {
  children: ReactNode
  /** Which way it scrolls. "x" is for rows and tables wider than their column. */
  axis?: "y" | "x" | "both"
  /** When the bar shows: while scrolling (Apple), while the pointer is over it, whenever it overflows, or always. */
  show?: "scroll" | "hover" | "auto" | "always"
  /** How long the bar stays after scrolling stops, in ms. */
  hideDelay?: number
  /** Bar thickness at rest, in px. It grows by half again under the pointer. */
  size?: number
  /** Fade the edges that still have content beyond them. */
  fade?: boolean
  /** Keep the end in view while content grows, like a chat or a log. */
  stickToEnd?: boolean
  /** Names the region for screen readers. Give one when the region is worth finding. */
  label?: string
  className?: string
  style?: CSSProperties
  /** Marks this Scroll as the page itself (set by PageScroll). */
  page?: boolean
}

export function Scroll({
  children,
  axis = "y",
  show = "scroll",
  hideDelay = 900,
  size = 7,
  fade = true,
  stickToEnd = false,
  label,
  className,
  style,
  page,
}: ScrollProps) {
  const vertical = axis === "y" || axis === "both"
  const horizontal = axis === "x" || axis === "both"
  return (
    <ScrollArea
      type={show}
      scrollHideDelay={hideDelay}
      stickToEnd={stickToEnd}
      className={["scroll", className].filter(Boolean).join(" ")}
      data-axis={axis}
      data-page-scroll={page || undefined}
      data-fade={fade || undefined}
      style={{ "--scroll-size": `${size}px`, ...style } as CSSProperties}
    >
      <ScrollAreaViewport role={label ? "region" : undefined} aria-label={label}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {vertical && (
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
      {horizontal && (
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
      {axis === "both" && <ScrollAreaCorner />}
    </ScrollArea>
  )
}

/**
 * PageScroll: the page itself scrolls with the same floating bar, instead of the browser's own.
 * Wrap the whole page once:  <PageScroll><App /></PageScroll>
 * On devices with a mouse or trackpad it fills the window and becomes the page's scroller; on phones and tablets
 * (touch) it renders nothing extra, because their own bar already floats and the browser's toolbar must keep
 * collapsing as the page moves. Section motion finds it by itself (SectionPager looks for [data-page-scroll]).
 */
export function PageScroll({ children, ...rest }: Omit<ScrollProps, "axis" | "page" | "children"> & { children: ReactNode }) {
  const query = "(hover: hover) and (pointer: fine)"
  const [fine, setFine] = useState(() => typeof matchMedia === "function" && matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query), on = () => setFine(m.matches)
    m.addEventListener("change", on); return () => m.removeEventListener("change", on)
  }, [])
  useEffect(() => {
    if (!fine) return
    const html = document.documentElement, body = document.body
    const prev = [html.style.overflow, body.style.overflow, html.style.height, body.style.height]
    html.style.overflow = body.style.overflow = "hidden"; html.style.height = body.style.height = "100%"
    return () => { [html.style.overflow, body.style.overflow, html.style.height, body.style.height] = prev }
  }, [fine])
  if (!fine) return <>{children}</>
  return (
    <Scroll page label={rest.label ?? "페이지"} {...rest} fade={rest.fade ?? false}>
      {children}
    </Scroll>
  )
}
