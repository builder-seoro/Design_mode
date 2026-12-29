// Clicks every visible link and button and reports the ones that do nothing.
//   node interactions.js <pages…>          at 1440, 720 and 390 wide
// DEAD      clicking changed nothing: no scroll, no new page, no menu opened, no element shown or hidden, no change
//           of the control itself (aria-pressed, aria-checked, aria-selected, its label or text), and no change of
//           style (a light/dark switch: a class or data-theme/data-mode/data-color-scheme attribute on html, body, any
//           ancestor of the control or any element carrying such an attribute (a board wrapper inside PageScroll), or
//           the computed colour, background or color-scheme of html, body or the app root, changes)
// NO-TARGET a dead in-page link (#name) whose target does not exist
// A link to where the page already is (such as #top at the top) is skipped, not reported.
// HOVER=<item selector> HL=<highlight selector>: also hovers each item and reports OFF when the highlight's
//   centre is more than 4px from the item's centre (a sliding pill or blob that lands in the wrong place).
// BROKEN    a relative link to another page that does not resolve: no such file (file://; a folder needs its
//           index.html) or an HTTP status of 400 or more (http). Every relative a[href] in the document is checked,
//           closed menus included, once per page.
// A click that leaves the page (a link carrying aria-expanded, a button that sets location) is noticed by its URL:
//   the script goes back to the page by loading it again and carries on with the next control, so no later check
//   reads another page or an error page. It prints LEFT when the new page exists, and BROKEN when it is an error page
//   (no such file, HTTP 400+, the browser's own error page): a click that leads nowhere is a broken link.
// --allow-unbuilt  a link marked data-unbuilt (a route the content map lists but this variation does not build yet;
//   the diverge skill) prints UNBUILT instead of BROKEN and does not fail. Without the flag a data-unbuilt link that
//   does not resolve is BROKEN like any other: converge and build never pass it.
// Forms are not submitted. Links to other pages that resolve are reported as LEAVES, not followed.
// Widths 480 and under open as a phone (_browser.js). Exit code 1 on any DEAD, NO-TARGET, BROKEN or OFF line
// (UNBUILT and LEFT do not fail).
const fs = require("fs");
const { fileURLToPath } = require("url");
const { launch, open, url, widths } = require("./_browser");

// Whether a link target exists: a file (or a folder's index.html) for file://, a status under 400 for http(s).
const known = new Map();
const resolves = (u) => {
  const key = u.split("#")[0];
  if (!known.has(key)) known.set(key, (async () => {
    const t = new URL(key);
    if (t.protocol === "file:") {
      let f = fileURLToPath(new URL(t.pathname, "file://"));
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = require("path").join(f, "index.html");
      return fs.existsSync(f) ? null : "no such file";
    }
    if (!/^https?:$/.test(t.protocol)) return null;
    const get = (method) => fetch(key, { method, redirect: "follow", signal: AbortSignal.timeout(10000) });
    try {
      let res = await get("HEAD");
      if (res.status === 405 || res.status === 501) res = await get("GET");
      return res.status >= 400 ? "status " + res.status : null;
    } catch (e) { return "no answer (" + (e.cause?.code || e.name) + ")"; }
  })());
  return known.get(key);
};

(async () => {
  const browser = await launch();
  const argv = process.argv.slice(2), allowUnbuilt = argv.includes("--allow-unbuilt");
  for (const target of argv.filter((a) => a !== "--allow-unbuilt")) {
    let linksChecked = !!process.env.LINKS_ELSEWHERE; // check-all.js runs one width per process: the links are read in one of them
    for (const [w, h] of widths([[1440, 900], [720, 900], [390, 780]])) {
      const page = await open(browser, w, h);
      await page.goto(url(target));
      await page.waitForTimeout(1500);
      if (page.__skipped) { await page.close(); continue; }
      const out = [];
      if (!linksChecked) {
        linksChecked = true;
        // relative links only: no scheme, not protocol-relative, not in-page
        const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href").trim(), abs: a.href, unbuilt: a.hasAttribute("data-unbuilt"), text: (a.textContent || a.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 24) }))
          .filter((l) => l.href && !/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(l.href)));
        const seen = new Set();
        for (const l of links) {
          if (seen.has(l.abs.split("#")[0])) continue; seen.add(l.abs.split("#")[0]);
          const why = await resolves(l.abs);
          if (why && l.unbuilt && allowUnbuilt) out.push(`UNBUILT "${l.text}" → ${l.href} (marked data-unbuilt)`);
          else if (why) out.push(`BROKEN "${l.text}" → ${l.href} (${why}${l.unbuilt ? "; marked data-unbuilt, which only diverge allows" : ""})`);
        }
      }
      // Tags the visible controls in document order; run again after a reload so the numbers still match.
      const tag = () => page.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== "hidden" && c.display !== "none" && !e.closest('[aria-hidden="true"],[inert]') };
        const els = [...document.querySelectorAll('a[href], button, [role="button"]')].filter(vis).filter((e) => !e.closest("form") || e.type !== "submit");
        els.forEach((e, i) => e.setAttribute("data-ia", i));
        return els.length;
      });
      const home = page.url().split("#")[0];
      // Back to the page under test after a click took the window elsewhere; true when it had left.
      // Where a click that left the page went: null when that page exists, else why it is an error page.
      const landedBroken = async () => {
        const u = page.url();
        if (/^chrome-error:/.test(u)) return "error page";
        if (/^(file|https?):/.test(u)) return resolves(u);
        return null;
      };
      const comeBack = async () => {
        if (page.url().split("#")[0] === home) return false;
        await page.goto(home).catch(() => {});
        await page.waitForTimeout(1500);
        await tag();
        return true;
      };
      const count = await tag();
      // What the page looks like: scroll, URL, shown elements, open things, and its style (theme switches)
      const state = () => page.evaluate(() => {
        const sc = document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement;
        // inline style counts on html and body only (theme variables set there); a moving app root restyles itself all the time
        const look = (e, inline) => { if (!e) return ""; const c = getComputedStyle(e); return [typeof e.className === "string" ? e.className : "", ...["data-theme", "data-mode", "data-color-scheme", ...(inline ? ["style"] : [])].map((a) => e.getAttribute(a) || ""), c.color, c.backgroundColor, c.backgroundImage.slice(0, 80), c.colorScheme].join("|") };
        const root = document.querySelector("#root > *, #app > *, main");
        // theme attributes wherever they sit (a wrapper inside the page scroller, not only html and body)
        const themed = [...document.querySelectorAll("[data-theme],[data-mode],[data-color-scheme],[data-appearance]")].map((e) => ["data-theme", "data-mode", "data-color-scheme", "data-appearance"].map((a) => e.getAttribute(a) || "").join(",")).join(";");
        return { y: sc.scrollTop, u: location.href, n: [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().height > 0).length, x: document.querySelectorAll('[aria-expanded="true"],[open],[data-open]').length,
          style: [look(document.documentElement, true), look(document.body, true), look(root, false), themed].join("¦") };
      });
      // The clicked control's own state (a switch that flips aria-pressed or its label) and its ancestors' classes and
      // theme attributes (a theme set on the wrapper around it). null when the control is gone.
      const own = (el) => el.evaluate((e) => {
        const mine = ["aria-pressed", "aria-checked", "aria-selected", "aria-label", "title"].map((a) => e.getAttribute(a) || "").join("|") + "|" + (e.textContent || "").trim().slice(0, 80);
        const up = [];
        for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement)
          up.push([typeof a.className === "string" ? a.className : "", ...["data-theme", "data-mode", "data-color-scheme", "data-appearance"].map((n) => a.getAttribute(n) || "")].join("|"));
        return mine + "¦" + up.join("/");
      }, null, { timeout: 1000 }).catch(() => null);
      for (let i = 0; i < count; i++) {
        const el = page.locator(`[data-ia="${i}"]`);
        if (!(await el.isVisible().catch(() => false))) continue;
        // data-unbuilt is read before the click: a click that leaves the page takes the element with it
        const info = await el.evaluate((e) => ({ text: (e.textContent || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 24), href: e.getAttribute("href"), unbuilt: e.hasAttribute("data-unbuilt") }));
        if (info.href && /^#./.test(info.href)) {
          const id = decodeURIComponent(info.href.slice(1));
          info.missing = !(await page.evaluate((id) => !!document.getElementById(id), id));
          // A link to where the page already is (the logo's #top while at the top) has nothing to do; skip it.
          info.here = !info.missing && (await page.evaluate((id) => { const t = document.getElementById(id).getBoundingClientRect(); return Math.abs(t.top) < 8 || (id === "top" && (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTop < 8); }, id));
          if (info.here) continue;
        }
        if (info.href && !/^(#|javascript:)/.test(info.href) && !info.href.startsWith("mailto:") && !info.href.startsWith("tel:")) { out.push(`LEAVES "${info.text}" → ${info.href}`); continue; }
        const before = await state(), ownBefore = await own(el);
        await el.click({ timeout: 2000 }).catch(() => {});
        // up to 0.9s for something to happen; as soon as the page scrolled or changed (after a first 0.3s, in which a
        // click that leaves the page has left), there is nothing more to wait for. A dead control gets the full 0.9s.
        for (let t = 0; t < 900; ) {
          const d = t ? 100 : 300; await page.waitForTimeout(d); t += d;
          if (page.url().split("#")[0] !== home) break;
          const s = await state().catch(() => null);
          if (!s) break;
          if (Math.abs(s.y - before.y) > 4 || s.n !== before.n || s.x !== before.x || s.style !== before.style) break;
        }
        if (page.url().split("#")[0] !== home) {
          const went = page.url(), why = await landedBroken().catch(() => null);
          const unb = why && allowUnbuilt && info.unbuilt;
          out.push(why ? `${unb ? "UNBUILT" : "BROKEN"} "${info.text}" → ${went.slice(0, 100)} (the click left the page for ${why === "error page" ? "an error page" : why}; loaded it again)`
            : `LEFT "${info.text}"${info.href ? " → " + info.href : ""}: the click left the page; loaded it again`);
          await comeBack(); continue;
        }
        const after = await state().catch(() => null);
        if (!after) { await comeBack(); continue; }
        const ownAfter = await own(el);
        const moved = Math.abs(after.y - before.y) > 4, changed = after.n !== before.n || after.x !== before.x, nav = after.u.split("#")[0] !== before.u.split("#")[0], restyled = after.style !== before.style || ownAfter !== ownBefore;
        if (!moved && !changed && !nav && !restyled) out.push(`${info.missing ? "NO-TARGET" : "DEAD"} "${info.text}"${info.href ? " → " + info.href : ""}`);
        await page.keyboard.press("Escape").catch(() => {});
        if (await comeBack()) continue;
        await page.evaluate(() => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTo({ top: 0, behavior: "instant" }));
        // wait until nothing is scrolling (a section glide set off by the last click runs about 0.85s), so the next
        // click is not undone by it: two reads 150ms apart within 2px, at most 1.5s
        for (let k = 0, prev = -1; k < 10; k++) {
          await page.waitForTimeout(150);
          const y = await page.evaluate(() => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTop).catch(() => 0);
          if (prev >= 0 && Math.abs(y - prev) <= 2) break;
          prev = y;
        }
      }
      if (process.env.HOVER && process.env.HL) {
        const n = await page.locator(process.env.HOVER).count();
        for (let i = 0; i < n; i++) {
          const item = page.locator(process.env.HOVER).nth(i);
          if (!(await item.isVisible())) continue;
          await item.hover(); await page.waitForTimeout(700);
          if (page.url().split("#")[0] !== home) {
            const went = page.url(), why = await landedBroken().catch(() => null);
            out.push(why ? `BROKEN hover item ${i + 1} → ${went.slice(0, 100)} (hovering left the page for ${why === "error page" ? "an error page" : why}; loaded it again)` : `LEFT hover item ${i + 1}: hovering left the page; loaded it again`);
            await comeBack(); continue;
          }
          const d = await page.evaluate(([sel, hl, i]) => {
            const a = document.querySelectorAll(sel)[i].getBoundingClientRect(), b = document.querySelector(hl)?.getBoundingClientRect();
            return b ? Math.round(a.left + a.width / 2 - (b.left + b.width / 2)) : null;
          }, [process.env.HOVER, process.env.HL, i]);
          if (d === null || Math.abs(d) > 4) out.push(`OFF hover item ${i + 1}: highlight ${d === null ? "missing" : d + "px off centre"}`);
        }
      }
      if (out.some((l) => /^(DEAD|NO-TARGET|BROKEN|OFF) /.test(l))) process.exitCode = 1;
      console.log(`\n## ${target} @${w}\n${out.length ? [...new Set(out)].join("\n") : "every control does something"}`);
      await page.close();
    }
  }
  await browser.close();
})();
