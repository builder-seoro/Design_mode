// Lists every element on a page that really scrolls, and what is wrong with it by the scrolling standard:
//   NESTED    it scrolls the same way as an ancestor that also scrolls (a scroller inside a scroller)
//   NOT-SCROLL it scrolls but is not the Scroll component (library/src/scroll.tsx, or data-scroll with references/scroll-standalone.js)
//   LEAKS     scrolling past its end moves the page behind it (no overscroll-behavior)
//   (a preview inside [data-scroll-demo] on a docs page is not counted as NESTED)
//   PAGE-X    the page itself scrolls sideways
//   TWO-BARS  both <html> and <body> scroll
// A page wrapped in PageScroll scrolls inside a Scroll; that is the page, not a NESTED parent.
// Menus and sheets are scrollers too. At each width the script then opens every menu it can find (buttons with
// aria-expanded="false" or aria-haspopup, [data-menu], and buttons named menu / 메뉴 / hamburger / burger), one at a
// time, and scans again. Lines found only with a menu open end in `(menu "<name>" open)`. Inside an open menu, a region
// set to overflow auto/scroll that is not Scroll is listed even when it fits this screen (`fits here`): it scrolls on
// a shorter phone (run-seoro-2: a phone menu sheet with overflow:auto passed every check because it was never opened).
// node scrollers.js <page.html | url> [more pages...]        CHROMIUM=/path uses an installed browser
// WIDTHS=720,390 checks only those widths; PW_ENDPOINT=<ws> uses a running browser (check-all.js).
// Launches and opens pages through layout-audit's _browser.js: widths 480 and under are a real phone (touch, coarse
// pointer), where PageScroll is not rendered and the window scrolls, as on a phone.
// Exit code 1 when any line names a problem above, or a menu could not be opened.
const { launch, open, url, widths } = require("../../layout-audit/scripts/_browser");
const sizes = widths([[1440, 900], [720, 900], [390, 780]]);
const BAD = /(NESTED|NOT-SCROLL|LEAKS|PAGE-X|TWO-BARS|could not be opened)/;

// Runs in the page. `menu`: only report elements inside opened menus, including ones that fit for now.
const scan = (menu) => {
  const out = [];
  const name = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const setTo = (e, axis) => { const c = getComputedStyle(e); return /(auto|scroll)/.test(axis === "y" ? c.overflowY : c.overflowX) };
  const scrolls = (e, axis) => setTo(e, axis) && (axis === "y" ? e.scrollHeight - e.clientHeight : e.scrollWidth - e.clientWidth) > 1;
  const shown = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 20 && r.height > 20 && c.visibility !== "hidden" && !e.closest("[aria-hidden=true],[inert]") };
  const root = document.documentElement, body = document.body;
  if (!menu) {
    // root.clientWidth, not innerWidth: on a phone a too-wide page widens innerWidth with it (the page zooms out)
    if (root.scrollWidth > root.clientWidth + 1) out.push(`PAGE-X the page is ${root.scrollWidth}px wide in a ${root.clientWidth}px window`);
    if (scrolls(body, "y") && root.scrollHeight > innerHeight + 1 && /(auto|scroll)/.test(getComputedStyle(body).overflowY)) out.push("TWO-BARS both <html> and <body> scroll");
  }
  document.querySelectorAll("body *").forEach((el) => {
    if (el.closest(".dm-launch,.dm-panel")) return; // the kit's own tuning panel
    for (const axis of ["y", "x"]) {
      const real = scrolls(el, axis);
      if (!real && !(menu && axis === "y" && setTo(el, axis) && shown(el) && el.closest("[data-dm-opened]") && !el.matches('[data-slot="scroll-area-viewport"]'))) continue;
      const c = getComputedStyle(el);
      const problems = [];
      for (let a = el.parentElement; a && a !== body; a = a.parentElement) {
        if (el.closest("[data-scroll-demo]")) break; // a preview of a component on a docs page
        if (a.matches('[data-page-scroll] [data-slot="scroll-area-viewport"]')) break; // the page itself (PageScroll) is not a nested scroller
        if (scrolls(a, axis)) { problems.push(`NESTED in ${name(a)}`); break; }
      }
      const isScroll = el.matches('[data-slot="scroll-area-viewport"]');
      if (!isScroll) problems.push("NOT-SCROLL");
      const over = axis === "y" ? c.overscrollBehaviorY : c.overscrollBehaviorX;
      if (over === "auto") problems.push("LEAKS");
      out.push(`${axis} ${name(el)}: ${problems.length ? problems.join(", ") : "ok"}${real ? "" : " (fits here; overflow set, scrolls on a shorter screen)"}`);
    }
  });
  return out;
};

// Runs in the page: marks the menu toggles it can see and returns their names.
const findToggles = () => {
  const sel = 'button[aria-expanded="false"],[role="button"][aria-expanded="false"],[aria-haspopup]:not([aria-haspopup="false"]):not([aria-expanded="true"]),[data-menu],button';
  const named = /menu|메뉴|hamburger|burger|nav-?toggle|drawer|sheet/i;
  const out = [];
  document.querySelectorAll(sel).forEach((b) => {
    if (out.length >= 8 || b.closest(".dm-launch,.dm-panel,[aria-hidden=true],[inert]")) return;
    const label = [b.getAttribute("aria-label"), b.textContent, b.className && typeof b.className === "string" ? b.className : "", b.id].join(" ");
    const isToggle = b.getAttribute("aria-expanded") === "false" || (b.hasAttribute("aria-haspopup") && b.getAttribute("aria-haspopup") !== "false") || b.hasAttribute("data-menu") || named.test(label);
    if (!isToggle) return;
    if (b.tagName === "A" && b.getAttribute("href") && !b.getAttribute("href").startsWith("#")) return; // would leave the page
    const r = b.getBoundingClientRect(), c = getComputedStyle(b);
    if (r.width < 4 || r.height < 4 || c.visibility === "hidden" || +c.opacity < 0.1 || r.bottom < 0 || r.top > innerHeight) return;
    b.setAttribute("data-dm-toggle", out.length);
    out.push((b.getAttribute("aria-label") || b.textContent || b.tagName).trim().replace(/\s+/g, " ").slice(0, 24) || "menu");
  });
  return out;
};

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of sizes) {
      const page = await open(browser, w, h);
      await page.goto(url(target));
      await page.waitForTimeout(1200);
      if (page.__skipped) { await page.close(); continue; }
      const found = await page.evaluate(scan, false);
      const toggles = await page.evaluate(findToggles);
      const opened = [];
      for (let i = 0; i < toggles.length; i++) {
        try {
          // remember what is on the page before, so what the click adds or reveals can be told apart
          await page.evaluate(() => document.querySelectorAll("body *").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden") e.setAttribute("data-dm-seen", "") }));
          await page.click(`[data-dm-toggle="${i}"]`, { timeout: 2000 });
          await page.waitForTimeout(500);
          // what the click opened: the element its aria-controls names, else whatever became visible
          await page.evaluate((i) => {
            const b = document.querySelector(`[data-dm-toggle="${i}"]`);
            const ctl = b && b.getAttribute("aria-controls") && document.getElementById(b.getAttribute("aria-controls"));
            if (ctl) ctl.setAttribute("data-dm-opened", "");
            document.querySelectorAll("body *:not([data-dm-seen])").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden") e.setAttribute("data-dm-opened", "") });
          }, i);
          const more = (await page.evaluate(scan, true)).filter((l) => !found.includes(l.replace(/ \(fits here.*\)$/, "")));
          // real scrollers anywhere that appeared with the menu (the page itself locked, a sheet outside the marked part)
          const all = (await page.evaluate(scan, false)).filter((l) => !found.includes(l) && !more.some((m) => m.startsWith(l.split(":")[0] + ":")));
          for (const l of [...more, ...all]) opened.push(`${l} (menu "${toggles[i]}" open)`);
          // close it again: Escape, then the toggle once more if it still says open
          await page.keyboard.press("Escape");
          await page.waitForTimeout(200);
          if (await page.locator(`[data-dm-toggle="${i}"][aria-expanded="true"]`).count()) await page.click(`[data-dm-toggle="${i}"]`, { timeout: 1000 }).catch(() => {});
          await page.evaluate(() => document.querySelectorAll("[data-dm-seen],[data-dm-opened]").forEach((e) => { e.removeAttribute("data-dm-seen"); e.removeAttribute("data-dm-opened") }));
          await page.waitForTimeout(200);
        } catch (e) {
          opened.push(`MENU "${toggles[i]}" could not be opened (${e.message.split("\n")[0].slice(0, 60)})`);
        }
      }
      const lines = [...found, ...new Set(opened)];
      if (lines.some((l) => BAD.test(l))) process.exitCode = 1;
      console.log(`\n## ${target} @${w}\n${lines.length ? lines.join("\n") : "only the page scrolls"}${toggles.length ? `\n(opened ${toggles.length} menu${toggles.length > 1 ? "s" : ""}: ${toggles.join(", ")})` : "\n(no menu found to open)"}`);
      await page.close();
    }
  }
  await browser.close();
})();
