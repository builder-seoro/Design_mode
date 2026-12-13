// Compares two renderings of the same page, element by element in document order: tag, classes, width, height, leaf text.
// Use it after porting a mock into the real codebase. Prints the first differences, or "same".
// Exit code 1 when any difference is printed. Widths 480 and under open as a phone (_browser.js).
// node dom-parity.js <mock.html | url> <built url> [widths...]      IGNORE='<selector list>' leaves elements out on both sides
const { launch, open, url } = require("./_browser");

(async () => {
  const [a, b, ...ws] = process.argv.slice(2);
  const ignore = process.env.IGNORE || "script";
  const browser = await launch();
  for (const w of ws.length ? ws.map(Number) : [1440, 720, 390]) {
    const sides = {};
    for (const [key, target] of [["mock", a], ["built", b]]) {
      const page = await open(browser, w, w <= 480 ? 844 : 900);
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(url(target));
      await page.waitForTimeout(2500);
      if (errors.length) console.log(key, "page errors:", errors.slice(0, 3));
      sides[key] = await page.evaluate((ignore) =>
        [...document.querySelectorAll("main *, footer *, header *")]
          .filter((e) => !e.closest(ignore) && !e.closest("svg"))
          .map((e) => {
            const r = e.getBoundingClientRect();
            const cls = String(e.className.baseVal ?? e.className).trim().split(/\s+/).join(".");
            return [`${e.tagName}.${cls}`, Math.round(r.width), Math.round(r.height), e.childElementCount ? "" : e.textContent.trim().slice(0, 24)];
          }), ignore);
      await page.close();
    }
    console.log(`${w}: ${sides.mock.length} elements in the mock, ${sides.built.length} built`);
    let shown = 0;
    for (let i = 0; i < sides.mock.length && shown < 12; i++) {
      const m = sides.mock[i], r = sides.built[i];
      if (!r || m[0] !== r[0] || m[3] !== r[3] || Math.abs(m[1] - r[1]) > 1 || Math.abs(m[2] - r[2]) > 1) {
        console.log(i, JSON.stringify(m), JSON.stringify(r));
        shown++;
      }
    }
    if (!shown) console.log(`${w}: same`);
    else process.exitCode = 1;
  }
  await browser.close();
})();
