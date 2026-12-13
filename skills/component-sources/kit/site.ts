// Links between the pages of a site built with `build.mjs --site`, written so they open from disk as well as from a host.
//   import { pageHref, currentRoute } from "@design-mode/site"
//   <a href={pageHref("crm/")}>서로CRM</a>   <a href={pageHref("", "#contact")}>문의</a>
// Routes are the site.json keys: "" for the home page, "crm/", "portfolio/jungwon/".
// Over http(s) a link is the page's folder ("../crm/"), the same address build.mjs writes into canonical and og:url.
// From disk a folder link does not open its index.html, so there every link names the file ("../crm/index.html").

/** The route of the page being shown ("" on the home page, and on a single-page build). */
export const currentRoute = (): string => (typeof document !== "undefined" && document.documentElement.getAttribute("data-dm-route")) || ""

/** A relative link to another page of the site, with an optional "#hash". On the same page a bare hash is returned. */
export function pageHref(route: string, hash = ""): string {
  const r = route.replace(/^\/+/, "").replace(/\/?$/, route.replace(/^\/+/, "") ? "/" : "")
  if (hash && r === currentRoute()) return hash
  const root = (typeof document !== "undefined" && document.documentElement.getAttribute("data-dm-root")) || ""
  if (fromDisk()) return root + r + "index.html" + hash
  return (root + r || "./") + hash
}
const fromDisk = () => typeof location === "undefined" || location.protocol === "file:"
const samePage = (a: string, b: string) => a.split("#")[0].replace(/index\.html$/, "") === b.split("#")[0].replace(/index\.html$/, "")

/** For a nav part such as React Bits' PillNav: the item href for the current page, or "" when no item matches
 *  (the home page), so the part does not fall back to marking its first item. */
export function activeHrefFor(items: { href: string }[]): string {
  const here = pageHref(currentRoute())
  return items.find((it) => samePage(it.href, here) && !it.href.startsWith("#"))?.href ?? ""
}
