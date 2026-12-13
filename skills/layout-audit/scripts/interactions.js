// Clicks every visible link and button and reports the ones that do nothing.
//   node interactions.js <pages…>          at 1440, 720 and 390 wide
// DEAD      clicking changed nothing: no scroll, no new page, no menu opened, no element shown or hidden
// NO-TARGET a dead in-page link (#name) whose target does not exist
// A link to where the page already is (such as #top at the top) is skipped, not reported.
// HOVER=<item selector> HL=<highlight selector>: also hovers each item and reports OFF when the highlight's
//   centre is more than 4px from the item's centre (a sliding pill or blob that lands in the wrong place).
// Forms are not submitted. Links to other pages are reported as LEAVES, not followed.
const { launch, url, widths } = require("./_browser");

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of widths([[1440, 900], [720, 900], [390, 780]])) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(url(target));
      await page.waitForTimeout(1500);
      const count = await page.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== "hidden" && c.display !== "none" && !e.closest('[aria-hidden="true"],[inert]') };
        const els = [...document.querySelectorAll('a[href], button, [role="button"]')].filter(vis).filter((e) => !e.closest("form") || e.type !== "submit");
        els.forEach((e, i) => e.setAttribute("data-ia", i));
        return els.length;
      });
      const out = [];
      for (let i = 0; i < count; i++) {
        const el = page.locator(`[data-ia="${i}"]`);
        if (!(await el.isVisible().catch(() => false))) continue;
        const info = await el.evaluate((e) => ({ text: (e.textContent || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 24), href: e.getAttribute("href") }));
        if (info.href && /^#./.test(info.href)) {
          const id = decodeURIComponent(info.href.slice(1));
          info.missing = !(await page.evaluate((id) => !!document.getElementById(id), id));
          // A link to where the page already is (the logo's #top while at the top) has nothing to do; skip it.
          info.here = !info.missing && (await page.evaluate((id) => { const t = document.getElementById(id).getBoundingClientRect(); return Math.abs(t.top) < 8 || (id === "top" && (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTop < 8); }, id));
          if (info.here) continue;
        }
        if (info.href && !/^(#|javascript:)/.test(info.href) && !info.href.startsWith("mailto:") && !info.href.startsWith("tel:")) { out.push(`LEAVES "${info.text}" → ${info.href}`); continue; }
        const before = await page.evaluate(() => ({ y: (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTop, u: location.href, n: [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().height > 0).length, x: document.querySelectorAll('[aria-expanded="true"],[open],[data-open]').length }));
        await el.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(900);
        const after = await page.evaluate(() => ({ y: (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTop, u: location.href, n: [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().height > 0).length, x: document.querySelectorAll('[aria-expanded="true"],[open],[data-open]').length }));
        const moved = Math.abs(after.y - before.y) > 4, changed = after.n !== before.n || after.x !== before.x, nav = after.u.split("#")[0] !== before.u.split("#")[0];
        if (!moved && !changed && !nav) out.push(`${info.missing ? "NO-TARGET" : "DEAD"} "${info.text}"${info.href ? " → " + info.href : ""}`);
        await page.keyboard.press("Escape").catch(() => {});
        if (nav) await page.goBack().catch(() => {});
        await page.evaluate(() => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTo({ top: 0, behavior: "instant" }));
        await page.waitForTimeout(200);
      }
      if (process.env.HOVER && process.env.HL) {
        const n = await page.locator(process.env.HOVER).count();
        for (let i = 0; i < n; i++) {
          const item = page.locator(process.env.HOVER).nth(i);
          if (!(await item.isVisible())) continue;
          await item.hover(); await page.waitForTimeout(700);
          const d = await page.evaluate(([sel, hl, i]) => {
            const a = document.querySelectorAll(sel)[i].getBoundingClientRect(), b = document.querySelector(hl)?.getBoundingClientRect();
            return b ? Math.round(a.left + a.width / 2 - (b.left + b.width / 2)) : null;
          }, [process.env.HOVER, process.env.HL, i]);
          if (d === null || Math.abs(d) > 4) out.push(`OFF hover item ${i + 1}: highlight ${d === null ? "missing" : d + "px off centre"}`);
        }
      }
      console.log(`\n## ${target} @${w}\n${out.length ? [...new Set(out)].join("\n") : "every control does something"}`);
      await page.close();
    }
  }
  await browser.close();
})();
