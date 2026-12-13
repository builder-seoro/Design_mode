// Text contrast against WCAG AA, on the rendered page, at 1440, 720 and 390 wide (WIDTHS=… to choose).
//   node contrast.js <pages…>          Exit code 1 when any LOW line is printed. Widths 480 and under open as a phone.
// LOW     text whose contrast with what is behind it is under 4.5:1 (3:1 for large text: 24px+, or 18.66px+ bold).
// UNSURE  text over a picture or gradient: not judged, look at it.
// What is behind: the element's own background and its ancestors', composited the way the browser paints them:
// translucent backgrounds over what is under them, and opacity on the text or any ancestor blending both the text and
// its background with what lies beneath. Left out, because nobody can see them as text: aria-hidden and inert copies
// (PillNav's hover ink, GooeyNav's overlay), text with (combined) opacity under 0.1, text clipped out of view by an
// ancestor's overflow or clip-path inset, text wholly off the side of the screen, and the design-mode kit's own
// tuning panel (.dm-launch, .dm-panel), which is not part of the site.
const { launch, open, url, settle, widths, KIT } = require("./_browser");

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of widths([[1440, 900], [720, 900], [390, 780]])) {
      const page = await open(browser, w, h);
      await page.goto(url(target));
      await page.waitForTimeout(900);
      await settle(page, h);
      if (page.__skipped) { await page.close(); continue; }
      const found = await page.evaluate((kit) => {
        const rgba = (c) => { const v = (c.match(/[\d.]+/g) || []).map(Number); return v.length >= 3 ? [v[0], v[1], v[2], v.length > 3 ? v[3] : 1] : [0, 0, 0, 0] };
        const over = (top, below) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + below[i] * (1 - a)).concat(1) };
        const mix = (x, below, op) => [0, 1, 2].map((i) => x[i] * op + below[i] * (1 - op)).concat(1);
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) };
        // the part of a box left after every clipping ancestor (overflow other than visible, clip-path: inset)
        const visibleArea = (el) => {
          let r = el.getBoundingClientRect(), x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
          for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
            const c = getComputedStyle(a), b = a.getBoundingClientRect();
            if (a !== el && (c.overflowX !== "visible" || c.overflowY !== "visible")) {
              if (c.overflowX !== "visible") { x0 = Math.max(x0, b.left); x1 = Math.min(x1, b.right) }
              if (c.overflowY !== "visible") { y0 = Math.max(y0, b.top); y1 = Math.min(y1, b.bottom) }
            }
            const ins = c.clipPath && c.clipPath.match(/^inset\(([^)]*)\)/);
            if (ins) {
              const p = ins[1].split(/\s+round\s+/)[0].trim().split(/\s+/);
              const [t, rr = t, bb = t, l = rr] = p;
              const v = (s, len) => (s.endsWith("%") ? (parseFloat(s) / 100) * len : parseFloat(s) || 0);
              y0 = Math.max(y0, b.top + v(t, b.height)); y1 = Math.min(y1, b.bottom - v(bb, b.height));
              x0 = Math.max(x0, b.left + v(l, b.width)); x1 = Math.min(x1, b.right - v(rr, b.width));
            } else if (c.clipPath && /^(circle|ellipse)\(0/.test(c.clipPath)) return 0;
            if (c.position === "fixed") break;
          }
          x0 = Math.max(x0, 0); x1 = Math.min(x1, innerWidth);
          return Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
        };
        const out = [], seen = new Set();
        document.querySelectorAll("body *").forEach((el) => {
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
          if (!own) return;
          if (el.closest('[aria-hidden="true"],[inert],' + kit)) return;
          const cs = getComputedStyle(el), r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2 || cs.visibility === "hidden") return;
          // the chain from <html> down to the element: its painted colour and its opacity
          const chain = [];
          for (let x = el; x; x = x.parentElement) chain.unshift(x);
          let paint = [255, 255, 255, 1], unsure = false, total = 1;
          const under = [], op = [];
          for (const x of chain) {
            const c = getComputedStyle(x);
            under.push(paint);
            op.push(+c.opacity); total *= +c.opacity;
            const bg = rgba(c.backgroundColor);
            if (c.backgroundImage && c.backgroundImage !== "none") unsure = true;
            else if (bg[3] >= 0.99) unsure = false; // an opaque layer above a picture hides it
            paint = over(bg, paint);
          }
          if (total < 0.1 || visibleArea(el) < 4) return;
          const fg = rgba(cs.color);
          if (fg[3] < 0.1) return;
          // what reaches the screen: text over the element's background, then each opacity outward
          let t = over(fg, paint), b = paint;
          for (let i = chain.length - 1; i >= 0; i--) if (op[i] < 1) { t = mix(t, under[i], op[i]); b = mix(b, under[i], op[i]) }
          const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 24);
          const key = text + t.join() + (unsure ? "img" : b.join());
          if (seen.has(key)) return; seen.add(key);
          if (unsure) { out.push(`UNSURE "${text}" over a picture or gradient`); return; }
          const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
          const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
          const k = ratio(t, b);
          if (k < need) out.push(`LOW ${k.toFixed(1)}:1 (needs ${need}) "${text}"`);
        });
        return out.slice(0, 30);
      }, KIT);
      const low = found.filter((x) => x.startsWith("LOW"));
      if (low.length) process.exitCode = 1;
      console.log(`\n## ${target} @${w}\n${found.length ? found.join("\n") : "all text passes"}${low.length ? "" : found.length ? "\n(nothing below the bar)" : ""}`);
      await page.close();
    }
  }
  await browser.close();
})();
