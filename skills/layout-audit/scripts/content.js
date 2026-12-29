// Checks the words on the rendered page against the content map.
//   node content.js <page.html | url> [more pages…] <content-map.md> [--page NAME|auto|all] [--section A,B] [--never "a,b"]
//   node content.js --markdown <doc.md | url> [more…] --map <content-map.md> [same options]
// The map is the file after --map, or else the LAST argument that is not an option (it must end in .md); every other
// argument is a page. A .md page is never taken for the map (machine-page run, run-seoro-3: the agent version's
// index.md was read as the map and the check had to run on a .txt copy).
// --markdown: the pages are markdown documents (the agent version, machine-page skill), read as text with no browser:
//   links, images and emphasis are reduced to their words for MISSING; NEVER reads the raw file too (a forbidden
//   name in a link address still fails); a string found only in an address or a comment is MISSING. Nav/header/menu
//   lines of the index are not checked (a document has no navigation). A page ending in .md is read this way even
//   without --markdown, with a NOTE. The page is found from the document's folder as for a built page
//   (site/crm/index.md → `/crm`).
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
//   UNINDEXED an index line (`Label: …`) with no quoted strings that cannot be resolved: put its strings in the index.
//            A line that points elsewhere ("FAQ: as in section 7", "see section 7", "same as ### FAQ", "→ FAQ",
//            "FAQ 참고", "자주 묻는 질문과 같이") takes the quoted strings of the section it names (by number at the start
//            of a heading followed by ". ) : " or a space, or by heading text) and prints a NOTE saying so; a pointer
//            to a section of another page is skipped on this page.
//   NOTE     an index line with no label and no strings (prose), a resolved pointer, or strings left out as excluded
// Per-page index: optional subheadings inside the index (`### 교육`) make the lines under them count on that page only
//   (`### 공통` / `### Every page`: every page). Lines above the first subheading use the heuristic: Nav/Footer labels on
//   every page, other strings on the page whose part of the map quotes them.
// Exclusions: a string the map names only to say it is NOT on a page is never expected there, in the index or in the
//   page's part of the map. Only those strings are dropped, never the rest of the line: a string followed by
//   [not on page], and the quoted strings inside a clause (a parenthesis, or a stretch between sentence ends, " · ",
//   commas and semicolons) whose words outside the strings say so: "not given a page", "not on the page", "no page",
//   "exclude", "omit", "leave out", "removed", "제외", "빼", "넣지", "싣지", "쓰지 않", "노출하지", "없음".
//   (`Nav: "서비스" · "교육" (기업소개 제외)` keeps both strings; `"클라이언트 A" is not given a page` drops 클라이언트 A.)
//   A string the page needs and that also appears in an exclusion clause is still kept from its other lines.
// While opening menus it never clicks a link to another page, and when an action still takes the window elsewhere (a
//   nav link carrying aria-expanded) it notices the URL change, loads the page again and says so, so later strings
//   are never read from another page or an error page: a NOTE LEFT line when the page it reached exists, BROKEN when
//   it is an error page (no such file, HTTP 400+, the browser's error page), which fails like MISSING.
// Exit code 1 when anything is MISSING, NEVER, UNINDEXED or BROKEN, 2 when the map lacks a required section. Reads what a
// visitor sees, not the file: bundled pages store Korean as escapes, so searching the file finds nothing (AIMakingSpace test run).
const fs = require("fs");
const path = require("path");
const { launch, open, url, settle, widths, KIT } = require("./_browser");

// Whether the page an action reached is an error page: the browser's own, a file that does not exist, or HTTP 400+.
const errorPage = async (u) => {
  if (/^chrome-error:/.test(u)) return "an error page";
  try {
    const t = new URL(u.split("#")[0]);
    if (t.protocol === "file:") {
      let f = require("url").fileURLToPath(t);
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      return fs.existsSync(f) ? null : "a missing file";
    }
    if (/^https?:$/.test(t.protocol)) {
      // no answer at all (refused, no such host, timed out) is an error page too, never a pass
      const r = await fetch(t, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(10000) }).catch((e) => e);
      if (r instanceof Error) return `no answer (${r.cause?.code || r.name})`;
      return r.status >= 400 ? `HTTP ${r.status}` : null;
    }
  } catch { return null }
  return null;
};

// The fixed section headings of content-map-template.md, with their accepted Korean forms. Keep the two in step.
const HEADS = {
  pages: /^(pages|페이지|페이지 목록)$/i,
  index: /^(strings later stages must use \(index\)|문자열 색인|써야 할 문자열 \(색인\))$/i,
  never: /^(must never appear|절대 금지|노출 금지|나오면 안 되는 것)$/i,
};
const PAGE_TABLE = /\|\s*(Page|페이지)\s*\|\s*(Path|경로)/i;
const heading = (t) => t.replace(/`[^`]*`/g, "").replace(/[*_]/g, "").replace(/\s+/g, " ").trim();

const QUOTE = /`([^`\n]+)`|“([^”\n]+)”|「([^」\n]+)」|"([^"\n]+)"/g;
const NOT_TEXT = (s) => /^[\/#]|^https?:|^\w+=|\.(html|png|jpe?g|webp|svg|js|json|md)$|^id=/.test(s.trim()) || (s.trim().length < 2 && !/[^\x00-\x7f]/.test(s)); // one Hangul or CJK character ("홈") is a real label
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

// An exclusion clause: its strings are named only to be left out. Only the words around the strings count (a string
// that itself says 없음 is not an exclusion). A string followed by [not on page] is left out by itself.
const EXCLUDES = /\bnot (given|shown|used|listed|included|on (the|this|any) page)\b|\bno page\b|\bexclud|\bomit|\bleave out\b|\bleft out\b|\bremoved?\b|\bdropped\b|제외|빼(고|기|자|서|며|요|줘|라|야|는|지)?(\s|$|[.,)])|넣지|싣지|쓰지 ?않|노출하지|노출 ?안|안 ?(넣|싣|씀|쓴)|없음/i;
const MARKED = /(`[^`\n]+`|“[^”\n]+”|「[^」\n]+」|"[^"\n]+")\s*\[not on (?:the |this )?page\]/gi;
const excludes = (clause) => EXCLUDES.test(clause.replace(MARKED, " ").replace(QUOTE, " "));
// A line without the strings it excludes: those marked [not on page], and those inside a clause that states an
// exclusion. A clause is a parenthesis, or a stretch between sentence ends, " · ", commas and semicolons, so
// `Nav: "서비스" · "교육" (기업소개 제외)` keeps both strings and `"A" opens the page. "B" is not given a page.` keeps A.
// The rest of the line always counts: a line is never skipped whole.
const CLAUSE = /\([^()\n]*\)|（[^（）\n]*）|[^.!?。;,，、·()（）\n]+(?:[.!?。](?!\s|$)[^.!?。;,，、·()（）\n]*)*/g;
const dropExcluded = (line) => {
  const dropped = [];
  let out = line.replace(MARKED, (m) => (dropped.push(...quoted(m)), " "));
  // quoted strings can hold any of the clause separators: cut clauses on a copy with the strings blanked out
  const blank = out.replace(QUOTE, (m) => m[0] + "\u0000".repeat(m.length - 2) + m[m.length - 1]);
  const cuts = [];
  for (const m of blank.matchAll(CLAUSE)) {
    const clause = out.slice(m.index, m.index + m[0].length);
    if (excludes(clause)) { dropped.push(...quoted(clause)); cuts.push([m.index, m.index + m[0].length]) }
  }
  for (const [a, b] of cuts.reverse()) out = out.slice(0, a) + out.slice(a, b).replace(QUOTE, " ") + out.slice(b);
  return { text: out, dropped };
};
const keepLines = (text) => text.split("\n").map((l) => dropExcluded(l).text).join("\n");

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
  const clean = target.split(/[?#]/)[0];
  const dir = /^https?:/.test(target)
    ? new URL(target).pathname.replace(/\/(?:index\.(?:html|md))?$/, "").replace(/\.md$/i, "")
    : /\/index\.(?:html|md)$/i.test(clean) ? path.dirname(path.resolve(clean)) : path.resolve(clean).replace(/\.(?:html|md)$/i, "");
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

/** The section a pointer line names: "section 7" / "§7" (a heading starting with 7), or "as in X" / "see X" /
 *  "same as X" / "→ X" (a heading with that text). Never the index itself. */
const resolveRef = (secs, text, index) => {
  const ok = secs.filter((s) => s !== index && s.level >= 2);
  const num = text.match(/(?:section|섹션|§)\s*(\d+(?:\.\d+)*)/i) || text.match(/(\d+(?:\.\d+)*)\s*(?:번\s*)?(?:섹션|절|항목)/);
  // the number, then a delimiter: "7. FAQ", "7) FAQ", "7 FAQ", "7: FAQ" or "7" alone; never "7가지", "7px" or "7.1"
  if (num) { const n = num[1].replace(/\./g, "\\."); return ok.find((s) => new RegExp(`^${n}(?!\\d|\\.\\d)(?:[.)\\s:]|$)`).test(heading(s.title))) || null }
  // pointer first ("as in FAQ", "→ FAQ"), or the name first as Korean puts it ("FAQ 참고", "자주 묻는 질문과 같이")
  const name = (text.match(/(?:as in|see|same as|like|→|->)\s*:?\s*#*\s*["“「`]?([^"”」`(.]+)/i) || [])[1]
    || (text.match(/^\s*(?:#+\s*)?["“「`]?(.+?)["”」`]?\s*(?:(?:와|과)\s*(?:같이|같음|동일)|(?:을|를)?\s*(?:참고|참조))\s*[.)]?\s*$/) || [])[1];
  if (!name || name.trim().length < 2) return null;
  const n = name.trim().toLowerCase();
  return ok.find((s) => heading(s.title).toLowerCase() === n) || ok.find((s) => heading(s.title).toLowerCase().startsWith(n)) || ok.find((s) => heading(s.title).toLowerCase().includes(n)) || null;
};

const readMap = (mapFile, target, opts) => {
  const md = fs.readFileSync(mapFile, "utf8"), all = sectionsOf(md);
  const { never: neverSec, index } = required(all);
  // the index's own per-page subheadings are not the page's part of the map, nor a section a pointer names
  const end = index.at + index.text.split("\n").length;
  const secs = all.filter((s) => s === index || s.at <= index.at || s.at >= end);
  const scope = scopeFor(secs, target, opts.page);
  // the page's part of the map without the strings its exclusion clauses name
  const scopeText = scope ? tight(keepLines(scope.text)) : null;
  const sectionNames = opts.section ? opts.section.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : null;
  const strings = [], notes = [], unindexed = [];
  const source = `the index section "${index.title}"`;
  // Optional per-page subheadings inside the index (`### 교육`, `### 서로CRM \`/crm\``): the lines under one count on
  // that page only, with no guessing; under `### 공통` / `### Every page` they count on every page. Lines above the
  // first subheading use the heuristic (Nav/Footer labels on every page, other strings where the page's part of the
  // map quotes them).
  const pname = (t) => heading(t).toLowerCase().replace(/^\d+(?:\.\d+)*[.)]?\s*/, "").replace(/[()]/g, "").trim();
  let sub = null;
  for (const line of index.text.split("\n").slice(1)) {
    if (!line.trim()) continue;
    const hm = line.match(/^(#{1,6})\s+(.*)$/);
    if (hm) {
      if (hm[1].length <= index.level) break;
      const t = pname(hm[2]);
      const all = /^(every page|all pages|common|공통|모든 페이지|전체)/i.test(t);
      const mine = !scope || (!scope.detail && !!t && (pname(scope.title).includes(t) || t.includes(pname(scope.title))));
      sub = { title: hm[2].trim(), all, mine };
      continue;
    }
    const lm = line.match(/^\s*(?:[-*+]|\d+[.)])?\s*([^:`"“「]{1,40}):/);
    const label = lm?.[1]?.trim() || "";
    if (sectionNames && !sectionNames.some((n) => label.toLowerCase().startsWith(n))) continue;
    if (sub && !sub.all && !sub.mine && !sectionNames) continue;
    // a markdown document has no navigation: the agent version leaves out what exists only to move around the site
    if (opts.markdown && !sectionNames && /^(nav|navigation|header|네비|메뉴)/i.test(label)) { notes.push(`NOTE ${label}: navigation, not checked in a markdown document`); continue }
    const every = (sub && (sub.all || sub.mine)) || /^(nav|navigation|footer|header|네비|푸터|메뉴)/i.test(label);
    const { text: kept, dropped } = dropExcluded(line);
    const found = quoted(kept);
    if (dropped.length) notes.push(`NOTE ${label || "a line"}: ${dropped.length} string${dropped.length > 1 ? "s" : ""} left out as excluded (${dropped.map((d) => `"${d}"`).join(", ").slice(0, 80)})`);
    if (!found.length && dropped.length) continue;
    // no strings, and words that only state an exclusion ("Nav: 기업소개 제외"): nothing to check, nothing missing
    if (!found.length && ![...kept.matchAll(QUOTE)].length && excludes(line)) { notes.push(`NOTE ${label || "a line"}: states an exclusion, no strings to check ("${norm(line).slice(0, 60)}")`); continue }
    // quoted, but nothing a visitor reads (a path, a file name): not an unindexed line
    if (!found.length && [...kept.matchAll(QUOTE)].length) { notes.push(`NOTE ${label || "a line"}: its quoted strings are paths or names, not page text`); continue }
    if (!found.length) {
      const what = norm(lm ? line.slice(lm[0].length) : line).trim();
      const refSec = resolveRef(secs, what, index);
      if (!label && !refSec) { notes.push(`NOTE a line with no label and no strings ("${what.slice(0, 60)}")`); continue }
      if (!refSec) { unindexed.push(`UNINDEXED ${label}: no quoted strings ("${what.slice(0, 60)}"); put the strings themselves in the index, quoted`); continue }
      // a pointer to another page's part of the map says nothing about this page
      if (scope && !every && !sectionNames && !scope.text.includes(refSec.text) && !refSec.text.includes(scope.text)) continue;
      const got = quoted(keepLines(refSec.text.split("\n").slice(1).join("\n")));
      if (!got.length) { unindexed.push(`UNINDEXED ${label}: points to "${refSec.title}", which quotes no strings; put the strings in the index`); continue }
      notes.push(`NOTE ${label}: ${got.length} strings taken from "${refSec.title}" (better: copy them into the index)`);
      strings.push(...got);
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
  return { strings: [...new Set(strings)], never: [...new Set(never)], vague, notes, unindexed, source, scope };
};

const parse = (argv) => {
  const opts = { page: "auto" }, pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--page") opts.page = argv[++i];
    else if (a === "--section") opts.section = argv[++i];
    else if (a === "--never") opts.never = argv[++i];
    else if (a === "--map") opts.map = argv[++i];
    else if (a === "--markdown") opts.markdown = true;
    else pos.push(a);
  }
  // the map by flag, or by position (the last argument); never "the first .md argument"
  if (opts.map) return { opts, mapFile: opts.map, targets: pos };
  const last = pos.at(-1);
  const mapFile = last && /\.md$/i.test(last) ? last : null;
  return { opts, mapFile, targets: mapFile ? pos.slice(0, -1) : pos };
};

// A markdown document as a reader sees its words: link and image text kept, addresses, markers and table rules dropped.
const mdWords = (raw) => raw
  .replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
  .replace(/^\s*\[[^\]]+\]:\s*\S+.*$/gm, " ")
  .replace(/^\s*(```|~~~).*$/gm, " ")
  // rules first: a horizontal rule (---, * * *), then a table divider, which must hold a | (linear patterns: no
  // nested repetition, so a long run of dashes cannot make the match backtrack)
  .replace(/^[ \t]{0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/gm, " ")
  .replace(/^(?=[^\n]*\|)(?=[^\n]*-)[ \t|:-]+$/gm, " ")
  .replace(/^\s{0,3}(#{1,6}|>+|[-*+]|\d+[.)])\s+/gm, "")
  .replace(/\|/g, " ")
  .replace(/\*\*|__|~~|`/g, "")
  .replace(/(^|[^\w])[*_](?=\S)|(?<=\S)[*_](?![\w])/g, "$1");
const readText = async (target) => {
  if (/^https?:/.test(target)) { const r = await fetch(target); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text() }
  return fs.readFileSync(target.replace(/^file:\/\//, "").split("?")[0], "utf8");
};

(async () => {
  const { opts, mapFile, targets } = parse(process.argv.slice(2));
  if (!mapFile || !targets.length) { console.error("usage: node content.js [--markdown] <pages…> <content-map.md> | --map <content-map.md> [--page NAME|auto|all] [--section A,B] [--never \"a,b\"]"); process.exit(2) }
  if (!fs.existsSync(mapFile)) { console.error(`content.js: no map at ${mapFile}`); process.exit(2) }
  const extra = opts.never ? opts.never.split(",").map((s) => s.trim()).filter(Boolean) : [];
  // A map without its fixed sections is refused before any page opens.
  const { missing } = required(sectionsOf(fs.readFileSync(mapFile, "utf8")));
  if (missing.length) {
    console.error(`content.js: ${mapFile} does not follow skills/content-map/references/content-map-template.md; missing ${missing.join(", ")}. Nothing was checked.`);
    process.exit(2);
  }
  let browser = null;
  const [[w, h]] = widths([[1440, 900]]);
  for (const target of targets) {
    // a .md page is a markdown document whether or not --markdown was given: never open it as a web page
    const asMd = opts.markdown || /\.md$/i.test(target.split(/[?#]/)[0]);
    const auto = asMd && !opts.markdown;
    const map = readMap(mapFile, target, { ...opts, markdown: asMd });
    let shown, all, opened = "", left = [];
    if (auto) left.push(`NOTE ${target} is a .md file: read as a markdown document (--markdown)`);
    if (asMd) {
      let raw;
      try { raw = await readText(target) } catch (e) { console.log(`${targets.length > 1 ? `\n## ${target}\n` : ""}BROKEN cannot read ${target} (${e.message.split("\n")[0].slice(0, 80)})`); process.exitCode = 1; continue }
      shown = mdWords(raw);
      all = raw + " " + shown;
    } else {
    browser ||= await launch();
    const page = await open(browser, w, h);
    await page.goto(url(target));
    await page.waitForTimeout(1200);
    await settle(page, h);
    // open what opens on hover or click (nav sub-menus, a phone menu) and keep the text that appears
    const toggles = await page.evaluate((kit) => {
      // toggles, and every item of the nav (hover menus such as PillNav's open with no aria at all)
      const sel = '[aria-expanded="false"],[aria-haspopup]:not([aria-haspopup="false"]),[data-menu],nav a,nav button,header a,header button,[role="navigation"] a';
      return [...new Set(document.querySelectorAll(sel))].filter((b) => !b.closest(kit + ',[aria-hidden="true"],[inert]')).slice(0, 24).map((b, i) => {
        b.setAttribute("data-dm-c", i); const r = b.getBoundingClientRect();
        // a link whose href goes to another page (not "#…", not javascript:) leaves when clicked
        const href = b.tagName === "A" ? (b.getAttribute("href") || "").trim() : "";
        const leaves = !!href && !/^(#|javascript:)/i.test(href) && b.href.split("#")[0] !== location.href.split("#")[0];
        return { i, button: b.tagName === "BUTTON" || b.getAttribute("role") === "button", leaves, text: (b.textContent || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 24), seen: r.width > 0 && r.height > 0 };
      }).filter((b) => b.seen);
    }, KIT);
    const home = page.url().split("#")[0];
    // Back to the page after an action took the window elsewhere: load it again, settle, tag the toggles again.
    const comeBack = async (what) => {
      if (page.url().split("#")[0] === home) return false;
      const went = page.url(), why = await errorPage(went);
      left.push(why ? `BROKEN ${what} led to ${why} (→ ${went.slice(0, 80)}); loaded the page again` : `NOTE LEFT the page while opening ${what} (→ ${went.slice(0, 80)}); loaded it again`);
      await page.goto(home).catch(() => {}); await page.waitForTimeout(1200); await settle(page, h); await tag();
      return true;
    };
    const tag = () => page.evaluate((kit) => {
      const sel = '[aria-expanded="false"],[aria-haspopup]:not([aria-haspopup="false"]),[data-menu],nav a,nav button,header a,header button,[role="navigation"] a';
      [...new Set(document.querySelectorAll(sel))].filter((b) => !b.closest(kit + ',[aria-hidden="true"],[inert]')).slice(0, 24).forEach((b, i) => b.setAttribute("data-dm-c", i));
    }, KIT);
    for (const t of toggles) {
      const sel = `[data-dm-c="${t.i}"]`;
      try {
        await page.hover(sel, { timeout: 1000 }); await page.waitForTimeout(150);
        if (await comeBack(`"${t.text}" (hover)`)) continue;
        // click to open only a button, never a link to another page
        if (t.button && !t.leaves && (await page.locator(`${sel}[aria-expanded="false"]`).count())) { await page.click(sel, { timeout: 1000 }); await page.waitForTimeout(250) }
        if (await comeBack(`"${t.text}"`)) continue;
        opened += " " + (await page.evaluate(() => document.body.innerText));
        await page.keyboard.press("Escape").catch(() => {});
        // close by clicking only what does not leave the page (a link carrying aria-expanded would navigate)
        if (!t.leaves && (await page.locator(`${sel}[aria-expanded="true"]`).count())) await page.click(sel, { timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(100);
        await comeBack(`"${t.text}" (closing)`);
      } catch (e) { /* hidden or covered: its text still counts as HIDDEN below */ await comeBack(`"${t.text}"`).catch(() => {}) }
    }
    await page.mouse.move(1, 1);
    ({ shown, all } = await page.evaluate((kit) => {
      const attrs = [...document.querySelectorAll("[aria-label],[alt],[placeholder],[title]")].filter((e) => !e.closest(kit))
        .map((e) => [e.getAttribute("aria-label"), e.getAttribute("alt"), e.getAttribute("placeholder"), e.getAttribute("title")].join(" "));
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll(kit + ",script,style,noscript,template").forEach((e) => e.remove());
      return { shown: [document.body.innerText, ...attrs].join(" "), all: [document.title, clone.textContent, ...attrs].join(" ") };
    }, KIT));
    await page.close();
    }
    const visible = shown + " " + opened;
    const has = (text, s) => norm(text).includes(norm(s)) || tight(text).includes(tight(s));
    const hasCI = (text, s) => has(text.toLowerCase(), s.toLowerCase());
    const missing = [], hidden = [];
    // in a document only its words count: a string found only in an address or a comment is MISSING
    for (const s of map.strings) if (!has(visible, s)) (!asMd && has(all, s) ? hidden : missing).push(s);
    const never = [...map.never, ...extra].filter((s) => hasCI(all, s));
    if (targets.length > 1) console.log(`\n## ${target}`);
    console.log(`page: ${map.scope ? map.scope.title.replace(/`/g, "") : "all"} · ${map.strings.length} strings from ${map.source}${opts.section ? ` (sections ${opts.section})` : ""}`);
    map.notes.forEach((n) => console.log(n));
    left.forEach((n) => console.log(n));
    map.unindexed.forEach((n) => console.log(n));
    missing.forEach((s) => console.log(`MISSING "${s}"`));
    hidden.forEach((s) => console.log(`HIDDEN "${s}" (in the page, not visible at load)`));
    never.forEach((s) => console.log(`NEVER "${s}"`));
    console.log(`never list: ${map.never.length + extra.length} strings checked${map.vague.length ? `; ${map.vague.length} entries need a look: ${map.vague.map((v) => v.slice(0, 32)).join(" · ")}` : ""}`);
    const broken = left.some((n) => n.startsWith("BROKEN "));
    if (!missing.length && !never.length && !map.unindexed.length && !broken) console.log(`every string is on the ${asMd ? "document" : "page"}${hidden.length ? " (some hidden at load)" : ""}; nothing from the never list`);
    if (missing.length || never.length || map.unindexed.length || broken) process.exitCode = 1;
  }
  if (browser) await browser.close();
})();
