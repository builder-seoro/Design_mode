// Checks the words on the rendered page against the content map.
//   node content.js <page.html | url> <content-map.md> [--never "word,word"]
// MISSING  a quoted string from the content map (above its "Never" section) that is not on the page
// NEVER    a word from --never that appears on the page
// Reads what a visitor sees (text, labels, aria-labels), not the file: bundled pages store Korean as escapes,
// so searching the file finds nothing (AIMakingSpace test run).
const fs = require("fs");
const { launch, url, settle } = require("./_browser");

(async () => {
  const [target, mapFile, ...rest] = process.argv.slice(2);
  const never = rest[0] === "--never" ? rest[1].split(",").map((s) => s.trim()).filter(Boolean) : [];
  const map = fs.readFileSync(mapFile, "utf8").split(/^##\s*Never/im)[0];
  const strings = [...new Set([...map.matchAll(/"([^"\n]{2,})"/g)].map((m) => m[1]))];
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url(target));
  await page.waitForTimeout(1200);
  await settle(page, 900);
  const text = await page.evaluate(() => [document.body.innerText,
    ...[...document.querySelectorAll("[aria-label],[alt],[placeholder],[title]")].map((e) => [e.getAttribute("aria-label"), e.getAttribute("alt"), e.getAttribute("placeholder"), e.getAttribute("title")].join(" ")),
  ].join(" ").replace(/\s+/g, " "));
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const missing = strings.filter((s) => !text.includes(norm(s)));
  const found = never.filter((w) => text.includes(w));
  console.log(`${strings.length} strings in the content map`);
  missing.forEach((s) => console.log(`MISSING "${s}"`));
  found.forEach((w) => console.log(`NEVER "${w}"`));
  if (!missing.length && !found.length) console.log("every string is on the page; nothing from the never list");
  await browser.close();
})();
