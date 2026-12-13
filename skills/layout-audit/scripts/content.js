// Checks the words on the rendered page against the content map.
//   node content.js <page.html | url> [more pages…] <content-map.md> [--page NAME|auto|all] [--section A,B] [--never "a,b"]
// The map follows skills/content-map/references/content-map-template.md, which fixes three section headings (level
//   ## to ####, exactly as written there, or one of the Korean headings it lists):
//   Pages          "Pages" / "페이지" / "페이지 목록", holding a table `| Page | Path |` (`| 페이지 | 경로 |`)
//   Strings index  "Strings later stages must use (index)" / "문자열 색인" / "써야 할 문자열 (색인)": one line per group,
//                  `Label: string · string`. Strings are in backticks, “ ”, 「 」 or " ". Paths (`/crm`) and ids are ignored.
//   Never list     "Must never appear" / "절대 금지" / "노출 금지" / "나오면 안 되는 것": the first column (a table)
//                  or each bullet names one thing.
//   A map without any of the three stops the script with exit code 2 and names what is missing: a never list that
//   silently reads as empty would pass every page (review 2026-12, finding 9).
// Which page: --page auto (default) finds the page from the file's folder and the map's page table or headings
//   (site/crm/index.html → `/crm`; a folder no page path matches → `/`; a detail page such as `/portfolio/<id>` gets
//   only the every-page lines, since the map gives it no strings of its own). The strings kept are the index strings that
//   occur in that page's part of the map, plus the Nav and Footer lines (every page). --page 교육 picks by name,
//   --page all checks the whole index. --section Hero,Cards keeps only those index lines.
// Prints:
//   MISSING  a string for this page that is not in the visible text (text, aria-label, alt, placeholder, title), with
//            every menu it can find opened (it hovers each nav item and toggle, and clicks aria-expanded buttons)
//   HIDDEN   a string that is in the page but not visible at load (a closed menu, a later tab): open it and look
//   NEVER    a string from the map's never section ("Must never appear", 절대 금지), or from --never, found
//            anywhere in the page, hidden text included. Read from quoted strings and "X by name" / "X name" entries
//            in that section's first column; entries that describe a kind of thing are listed as needing a look.
//   NOTE     an index line with no strings to check (e.g. "FAQ: as in section 7")
// Exit code 1 when anything is MISSING or NEVER, 2 when the map lacks a required section. Reads what a visitor sees,
// not the file: bundled pages store Korean
// as escapes, so searching the file finds nothing (AIMakingSpace test run).
const fs = require("fs");
const path = require("path");
const { launch, open, url, settle, widths, KIT } = require("./_browser");

// The fixed section headings of content-map-template.md, with their accepted Korean forms. Keep the two in step.
const HEADS = {
  pages: /^(pages|페이지|페이지 목록)$/i,
  index: /^(strings later stages must use \(index\)|문자열 색인|써야 할 문자열 \(색인\))$/i,
  never: /^(must never appear|절대 금지|노출 금지|나오면 안 되는 것)$/i,
};
const PAGE_TABLE = /\|\s*(Page|페이지)\s*\|\s*(Path|경로)/i;
const heading = (t) => t.replace(/`[^`]*`/g, "").replace(/[*_]/g, "").replace(/\s+/g, " ").trim();

const QUOTE = /`([^`\n]+)`|“([^”\n]+)”|「([^」\n]+)」|"([^"\n]+)"/g;
const NOT_TEXT = (s) => /^[\/#]|^https?:|^\w+=|\.(html|png|jpe?g|webp|svg|js|json|md)$|^id=/.test(s.trim()) || s.trim().length < 2;
const norm = (s) => s.replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ").trim();
const tight = (s) => s.replace(/<br\s*\/?>/gi, "").replace(/\s+/g, "");
const quoted = (line, re = QUOTE) => [...line.matchAll(re)].map((m) => m.slice(1).find((x) => x != null))
  .flatMap((s) => s.split(/<br\s*\/?>/i)).map(norm).filter((s) => !NOT_TEXT(s));

/** The map as sections: heading level, title, and its text up to the next heading of the same or a higher level. */
const sectionsOf = (md) => {
  const lines = md.split("\n"), heads = [];
  lines.forEach((l, i) => { const m = l.match(/^(#{1,6})\s+(.*)$/); if (m) heads.push({ level: m[1].length, title: m[2].trim(), at: i }) });
  return heads.map((h, k) => {
    const next = heads.slice(k + 1).find((n) => n.level <= h.level);
    return { ...h, text: lines.slice(h.at, next ? next.at : lines.length).join("\n") };
  });
};

const tableRows = (text) => text.split("\n").filter((l) => /^\s*\|/.test(l) && !/^\s*\|[\s|:-]+\|\s*$/.test(l))
  .map((l) => l.replace(/^\s*\||\|\s*$/g, "").split("|").map((c) => c.trim()));

/** Which part of the map describes this page. */
const scopeFor = (secs, target, pageArg) => {
  if (pageArg === "all") return null;
  // a heading that is the name, then one that starts with it, then one that contains it; higher headings first
  const byName = (name) => {
    const n = name.toLowerCase().trim(), ok = secs.filter((s) => s.level >= 2 && !/never|index|strings|inventory|numbers/i.test(s.title) && !Object.values(HEADS).some((re) => re.test(heading(s.title))));
    const t = (s) => s.title.toLowerCase().replace(/`[^`]*`/g, "").trim();
    for (const test of [(s) => t(s) === n, (s) => t(s).startsWith(n), (s) => t(s).includes(n)]) {
      const hit = ok.filter(test).sort((a, b) => a.level - b.level)[0];
      if (hit) return hit;
    }
  };
  if (pageArg && pageArg !== "auto") return byName(pageArg) || { title: `(no heading names "${pageArg}")`, text: "" };
  // auto: folder of the page → a path in a heading, or in the page table → that page's heading
  const dir = /^https?:/.test(target) ? new URL(target).pathname.replace(/\/(index\.html)?$/, "") : path.dirname(path.resolve(target.split("?")[0]));
  const re = (p) => new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\<[^>]*\\>|<[^>]*>/g, "[^/]+") + "$");
  const cands = [];
  for (const s of secs) for (const m of s.title.matchAll(/`(\/[^`]*)`/g)) if (m[1].length > 1) cands.push({ p: m[1], sec: s });
  const table = secs.find((s) => HEADS.pages.test(heading(s.title)) && PAGE_TABLE.test(s.text)) || secs.find((s) => s.level >= 2 && PAGE_TABLE.test(s.text));
  let home = null;
  if (table) for (const row of tableRows(table.text).slice(1)) {
    const name = row[0], paths = [...row.join(" ").matchAll(/`(\/[^`]*)`/g)].map((m) => m[1]);
    const sec = byName(name);
    if (!sec) continue;
    for (const p of paths) p === "/" ? (home = home || sec) : cands.push({ p, sec });
  }
  const hit = cands.filter((c) => re(c.p).test(dir)).sort((a, b) => b.p.length - a.p.length)[0];
  // a detail page (`/portfolio/<id>`) shares its heading with the list; the map gives it no strings of its own
  if (hit && /</.test(hit.p)) return { ...hit.sec, detail: hit.p };
  return hit ? hit.sec : home || byName("home") || byName("홈") || null;
};

/** The three fixed sections, or the names of those missing. */
const required = (secs) => {
  const find = (k) => secs.find((s) => s.level >= 2 && s.level <= 4 && HEADS[k].test(heading(s.title)));
  const got = { pages: find("pages"), index: find("index"), never: find("never") };
  if (got.pages && !PAGE_TABLE.test(got.pages.text)) got.pages = null;
  if (!got.pages) got.pages = secs.find((s) => s.level >= 2 && PAGE_TABLE.test(s.text)) || null;
  const missing = [];
  if (!got.pages) missing.push('the page list ("## Pages" with a `| Page | Path |` table; 페이지 목록 / `| 페이지 | 경로 |`)');
  if (!got.index) missing.push('the strings index ("## Strings later stages must use (index)"; 문자열 색인)');
  if (!got.never) missing.push('the never list ("## Must never appear"; 절대 금지)');
  return { ...got, missing };
};

const readMap = (mapFile, target, opts) => {
  const md = fs.readFileSync(mapFile, "utf8"), secs = sectionsOf(md);
  const { never: neverSec, index } = required(secs);
  const scope = scopeFor(secs, target, opts.page);
  const scopeText = scope ? tight(scope.text) : null;
  const sectionNames = opts.section ? opts.section.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : null;
  const strings = [], notes = [];
  const source = `the index section "${index.title}"`;
  for (const line of index.text.split("\n").slice(1)) {
    if (!line.trim() || /^#/.test(line)) continue;
    const label = (line.match(/^\s*[-*]?\s*([^:`"“「]{1,40}):/) || [])[1]?.trim() || "";
    if (sectionNames && !sectionNames.some((n) => label.toLowerCase().startsWith(n))) continue;
    const every = /^(nav|navigation|footer|header|네비|푸터|메뉴)/i.test(label);
    const found = quoted(line);
    if (!found.length) {
      const ref = line.match(/section\s+(\d+)/i);
      const refSec = ref && secs.find((s) => new RegExp(`^${ref[1]}[.)\\s]`).test(s.title));
      if (!scope || !refSec || scope.text.includes(refSec.text)) notes.push(`NOTE ${label || "a line"}: no strings to check ("${norm(line).slice(label.length + 1, label.length + 60).trim()}")`);
      continue;
    }
    for (const s of found) if (!scope || every || sectionNames || (!scope.detail && scopeText.includes(tight(s)))) strings.push(s);
  }
  if (scope && scope.detail && !sectionNames) notes.push(`NOTE a detail page (${scope.detail}): the map has no strings of its own for it, so only the every-page lines are checked; --section to add more`);
  // never: quoted strings and "X by name" / "X name" in the first column of the never section
  const never = [], vague = [];
  const rows = tableRows(neverSec.text);
  const items = rows.length ? rows.slice(1).map((r) => r[0]) : neverSec.text.split("\n").slice(1).filter((l) => /^\s*[-*]\s/.test(l)).map((l) => l.replace(/^\s*[-*]\s*/, "").split(/ — | – /)[0]);
  for (const item of items) {
    const got = quoted(item);
    const named = item.match(/^([^\s,]+)\s+(?:by\s+)?name\b/i);
    if (named && !/^(any|a|the|client|company)$/i.test(named[1])) got.push(named[1]);
    got.length ? never.push(...got) : vague.push(norm(item.replace(/\*\*/g, "")));
  }
  return { strings: [...new Set(strings)], never: [...new Set(never)], vague, notes, source, scope };
};

const parse = (argv) => {
  const opts = { page: "auto" }, pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--page") opts.page = argv[++i];
    else if (a === "--section") opts.section = argv[++i];
    else if (a === "--never") opts.never = argv[++i];
    else pos.push(a);
  }
  const mapFile = pos.find((p) => /\.md$/i.test(p));
  return { opts, mapFile, targets: pos.filter((p) => p !== mapFile) };
};

(async () => {
  const { opts, mapFile, targets } = parse(process.argv.slice(2));
  if (!mapFile || !targets.length) { console.error("usage: node content.js <pages…> <content-map.md> [--page NAME|auto|all] [--section A,B] [--never \"a,b\"]"); process.exit(2) }
  const extra = opts.never ? opts.never.split(",").map((s) => s.trim()).filter(Boolean) : [];
  // A map without its fixed sections is refused before any page opens.
  const { missing } = required(sectionsOf(fs.readFileSync(mapFile, "utf8")));
  if (missing.length) {
    console.error(`content.js: ${mapFile} does not follow skills/content-map/references/content-map-template.md; missing ${missing.join(", ")}. Nothing was checked.`);
    process.exit(2);
  }
  const browser = await launch();
  const [[w, h]] = widths([[1440, 900]]);
  for (const target of targets) {
    const map = readMap(mapFile, target, opts);
    const page = await open(browser, w, h);
    await page.goto(url(target));
    await page.waitForTimeout(1200);
    await settle(page, h);
    // open what opens on hover or click (nav sub-menus, a phone menu) and keep the text that appears
    let opened = "";
    const toggles = await page.evaluate((kit) => {
      // toggles, and every item of the nav (hover menus such as PillNav's open with no aria at all)
      const sel = '[aria-expanded="false"],[aria-haspopup]:not([aria-haspopup="false"]),[data-menu],nav a,nav button,header a,header button,[role="navigation"] a';
      return [...new Set(document.querySelectorAll(sel))].filter((b) => !b.closest(kit + ',[aria-hidden="true"],[inert]')).slice(0, 24).map((b, i) => {
        b.setAttribute("data-dm-c", i); const r = b.getBoundingClientRect();
        return { i, button: b.tagName === "BUTTON" || b.getAttribute("role") === "button", seen: r.width > 0 && r.height > 0 };
      }).filter((b) => b.seen);
    }, KIT);
    for (const t of toggles) {
      const sel = `[data-dm-c="${t.i}"]`;
      try {
        await page.hover(sel, { timeout: 1000 }); await page.waitForTimeout(150);
        if (t.button && (await page.locator(`${sel}[aria-expanded="false"]`).count())) { await page.click(sel, { timeout: 1000 }); await page.waitForTimeout(250) }
        opened += " " + (await page.evaluate(() => document.body.innerText));
        await page.keyboard.press("Escape").catch(() => {});
        if (await page.locator(`${sel}[aria-expanded="true"]`).count()) await page.click(sel, { timeout: 1000 }).catch(() => {});
      } catch (e) { /* hidden or covered: its text still counts as HIDDEN below */ }
    }
    await page.mouse.move(1, 1);
    const { shown, all } = await page.evaluate((kit) => {
      const attrs = [...document.querySelectorAll("[aria-label],[alt],[placeholder],[title]")].filter((e) => !e.closest(kit))
        .map((e) => [e.getAttribute("aria-label"), e.getAttribute("alt"), e.getAttribute("placeholder"), e.getAttribute("title")].join(" "));
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll(kit + ",script,style,noscript,template").forEach((e) => e.remove());
      return { shown: [document.body.innerText, ...attrs].join(" "), all: [document.title, clone.textContent, ...attrs].join(" ") };
    }, KIT);
    await page.close();
    const visible = shown + " " + opened;
    const has = (text, s) => norm(text).includes(norm(s)) || tight(text).includes(tight(s));
    const hasCI = (text, s) => has(text.toLowerCase(), s.toLowerCase());
    const missing = [], hidden = [];
    for (const s of map.strings) if (!has(visible, s)) (has(all, s) ? hidden : missing).push(s);
    const never = [...map.never, ...extra].filter((s) => hasCI(all, s));
    if (targets.length > 1) console.log(`\n## ${target}`);
    console.log(`page: ${map.scope ? map.scope.title.replace(/`/g, "") : "all"} · ${map.strings.length} strings from ${map.source}${opts.section ? ` (sections ${opts.section})` : ""}`);
    map.notes.forEach((n) => console.log(n));
    missing.forEach((s) => console.log(`MISSING "${s}"`));
    hidden.forEach((s) => console.log(`HIDDEN "${s}" (in the page, not visible at load)`));
    never.forEach((s) => console.log(`NEVER "${s}"`));
    console.log(`never list: ${map.never.length + extra.length} strings checked${map.vague.length ? `; ${map.vague.length} entries need a look: ${map.vague.map((v) => v.slice(0, 32)).join(" · ")}` : ""}`);
    if (!missing.length && !never.length) console.log(`every string is on the page${hidden.length ? " (some hidden at load)" : ""}; nothing from the never list`);
    if (missing.length || never.length) process.exitCode = 1;
  }
  await browser.close();
})();
