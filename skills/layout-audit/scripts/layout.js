// For every page at four widths, lists:
//   OUT      a box sticking out of the screen sideways, with no clipping ancestor
//   CUT      a text box whose content is cut off
//   OVERLAP  two neighbours in the same parent that overlap
//   TIGHT    two stacked blocks of text with no air between them
//   COVERED  text that something else is drawn on top of (a fixed nav, a menu, a pill), checked screen by screen,
//            header and nav included. Canvases and transparent layers on top are not counted.
// node layout.js <page.html | url> [more pages...]
const { launch, url, SKIP, settle, widths } = require("./_browser");

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of widths([[1440, 900], [1024, 768], [720, 900], [390, 780], [360, 640]])) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(url(target));
      await page.waitForTimeout(900);
      await settle(page, h);
      const found = await page.evaluate((skip) => {
        const out = [];
        const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
        const text = (e) => e.textContent.replace(/\s+/g, " ").trim().slice(0, 26);
        const visible = (e) => { const c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity > 0.05; };
        document.querySelectorAll("main *, footer *").forEach((el) => {
          if (el.closest(skip) || !visible(el)) return;
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) return;
          const cs = getComputedStyle(el);
          if (r.right > innerWidth + 1.5 || r.left < -1.5) {
            let a = el.parentElement, clipped = false;
            while (a && a !== document.body) { if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX)) { clipped = true; break; } a = a.parentElement; }
            if (!clipped) out.push(`OUT ${name(el)} ${Math.round(r.left)}..${Math.round(r.right)} "${text(el)}"`);
          }
          if (el.children.length === 0 && el.textContent.trim().length > 1 && el.scrollWidth > el.clientWidth + 1.5 && /(hidden|clip)/.test(cs.overflowX) && cs.display !== "inline") {
            out.push(`CUT ${name(el)} "${text(el)}"`);
          }
          const kids = [...el.children].filter((c) => {
            const p = getComputedStyle(c).position, b = c.getBoundingClientRect();
            return visible(c) && p !== "absolute" && p !== "fixed" && b.height > 3 && b.width > 3;
          });
          for (let i = 0; i < kids.length - 1; i++) {
            const a = kids[i].getBoundingClientRect(), c = kids[i + 1].getBoundingClientRect();
            const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left);
            const oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
            if (ox > 3 && oy > 3) out.push(`OVERLAP ${name(kids[i])} × ${name(kids[i + 1])} by ${Math.round(ox)}x${Math.round(oy)} "${text(kids[i])}"`);
            else if (ox > 10 && c.top >= a.bottom - 1 && c.top - a.bottom < 3 && kids[i].textContent.trim() && kids[i + 1].textContent.trim()
              && !/^(span|b|strong|i|u|em|br)$/i.test(kids[i].tagName) && getComputedStyle(kids[i]).display !== "inline") {
              out.push(`TIGHT ${name(kids[i])} ↓ ${name(kids[i + 1])} gap ${Math.round(c.top - a.bottom)} "${text(kids[i])}"`);
            }
          }
        });
        return [...new Set(out)].slice(0, 20);
      }, SKIP);
      // COVERED: walk the page a screen at a time and ask what is really on top of each piece of text.
      const covered = new Set();
      const total = await page.evaluate(() => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollHeight);
      for (let y = 0; y < total; y += h) {
        await page.evaluate((v) => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTo({ top: v, behavior: "instant" }), y);
        await page.waitForTimeout(120);
        const hits = await page.evaluate((skip) => {
          const out = [];
          const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
          const solid = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) && +c.opacity > 0.3) return true; if (x.textContent.trim()) return true; } return false; };
          document.querySelectorAll("body *").forEach((el) => {
            if (el.closest(skip) || el.children.length || el.textContent.trim().length < 2) return;
            const cs = getComputedStyle(el); if (cs.visibility === "hidden" || +cs.opacity < 0.05) return;
            const r = el.getBoundingClientRect();
            if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
            let bad = 0, by = null;
            for (const fx of [0.2, 0.5, 0.8]) {
              const x = r.left + r.width * fx, yy = r.top + r.height / 2;
              if (x < 0 || x > innerWidth || yy < 0 || yy > innerHeight) continue;
              const top = document.elementFromPoint(x, yy);
              if (!top || top === el || el.contains(top) || top.contains(el)) continue;
              if (/^(canvas|svg|path|img|video)$/i.test(top.tagName)) continue;
              // Content scrolling under a fixed or sticky bar is normal; a bar covering its own text is not.
              let bar = null; for (let x = top; x && x !== document.body; x = x.parentElement) { const pos = getComputedStyle(x).position; if (pos === "fixed" || pos === "sticky") { bar = x; break; } }
              if (bar && !bar.contains(el)) continue;
              if (solid(top)) { bad++; by = top; }
            }
            if (bad >= 2) out.push(`COVERED "${el.textContent.trim().slice(0, 24)}" under ${name(by)}`);
          });
          return out;
        }, SKIP);
        hits.forEach((x) => covered.add(x));
      }
      found.push(...[...covered].slice(0, 12));
      if (found.length) console.log(`\n## ${target} @${w}\n${found.join("\n")}`);
      await page.close();
    }
  }
  await browser.close();
})();
