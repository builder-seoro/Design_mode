// Lists every section of a landing page and whether it fills the screen, at 1440x900, 1024x768, 720x900 and 390x780.
//   node sections.js <pages…>        SECTIONS='<selector>' overrides which blocks count (default: body section, main > *)
// SHORT     the section is shorter than the screen (by more than 4%), so the next one shows underneath it
// Exit code 1 on any SHORT line. Widths 480 and under open as a phone (_browser.js).
// The footer and the nav are not counted. A section taller than the screen is fine: its content needs the room.
const { launch, open, url, widths } = require("./_browser");
const SEL = process.env.SECTIONS || "body section";

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of widths([[1440, 900], [1024, 768], [720, 900], [390, 780]])) {
      const page = await open(browser, w, h);
      await page.goto(url(target));
      await page.waitForTimeout(1200);
      if (page.__skipped) { await page.close(); continue; }
      const rows = await page.evaluate(([sel, h]) => {
        const all = [...document.querySelectorAll(sel)].filter((s) => !s.closest("footer,nav,header") && !s.parentElement.closest(sel));
        return all.map((s, i) => {
          const r = s.getBoundingClientRect();
          const name = (s.id ? "#" + s.id : "") || (typeof s.className === "string" && s.className ? "." + s.className.split(/\s+/)[0] : "") || s.querySelector("h1,h2,h3")?.textContent.trim().slice(0, 16) || "section " + (i + 1);
          return `${r.height < h * 0.96 ? "SHORT" : "ok   "} ${name}: ${Math.round(r.height)}px of ${h}`;
        });
      }, [SEL, h]);
      if (rows.some((r) => r.startsWith("SHORT"))) process.exitCode = 1;
      console.log(`\n## ${target} @${w}x${h}\n${rows.join("\n") || "no sections found"}`);
      await page.close();
    }
  }
  await browser.close();
})();
