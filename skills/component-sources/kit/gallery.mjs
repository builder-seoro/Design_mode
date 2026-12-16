// The standard gallery: one page to flip through the variations and pin the good ones.
//   node gallery.mjs [<project>/.design] [--out <dir>] [--shots] [--dpr <n>] [--title "…"] [--locale ko|en]
// Reads <design>/variations/<id>/ (index.html, rationale.md: its first heading is the name, its "| Role | Part | 보이는 말 |"
// table or "Parts" list the parts; the plain column, header 보이는 말 / Say / Plain, is what the card shows: role in the
// project's language + those words, the technical part only as a tooltip and in the export's parts_liked
// ({say, part}); without that column the card falls back to the technical text and the build prints a warning) and writes <design>/gallery/index.html (default --out). One plain HTML file, no
// packages, opens from disk and as an artifact.
//   covers   <out>/covers/<id>-desktop.(png|jpg) and <id>-phone.(png|jpg); --shots takes them with Playwright
//            (1440×900 at pixel ratio 1 and a 390×844 touch phone at 2), from the built pages; --dpr <n> takes both at
//            n (--dpr 1 when the covers double as archive shots at 1).
//   a cover  opens the variation's own page with ?back=<this gallery> (kit/build.mjs previews show a bar back), so
//            the gallery never edits a variation's files; "full size" shows it in the page with previous/next.
//   pins     pins, notes and liked parts live in the address (#s=…), so they survive reloads and the trip to a
//            variation and back even where storage is blocked (Claude's built-in browser); storage, when it works,
//            only remembers the last state. "Copy JSON" gives the text for .design/pins.json, which the owner pastes
//            into the chat (clipboard blocked: the text is shown to select). "Paste" restores a saved state.
//            Each card has a "section" field: which section(s) of that variation the pin is for (pins by section),
//            exported as the pin's "section".
//   pins.json <design>/pins.json (--pins <file>, --pins none) seeds the pins when the address and storage are empty.
//            Its visible note (owner_words) is the owner's own words; reasoning, file and part names live in other
//            fields (rests_on, why, …), which the page keeps hidden and returns unchanged in the export.
//   the page is marked <meta name="dm-page" content="board"> in its static head: not a site page, so check-all.js
//            never takes it for the home page and leaves out the home and content checks.
//   the page carries the same preview-motion script as kit/build.mjs previews (kit/preview-head.mjs), so
//            scripts/environments.js prints SAME for it as for the variations.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, statSync } from "node:fs"
import { join, resolve, relative, basename, dirname, sep, delimiter } from "node:path"
import { createRequire } from "node:module"
import { findDesignDir, readConfig } from "./deps.mjs"
import { PREVIEW_MOTION } from "./preview-head.mjs"

const args = process.argv.slice(2)
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined)
const design = resolve(args.find((a, i) => !a.startsWith("--") && !["--out", "--title", "--locale", "--dpr", "--pins"].includes(args[i - 1])) ?? findDesignDir(process.cwd()) ?? ".design")
const varsDir = join(design, "variations")
if (!existsSync(varsDir)) { console.error(`no ${varsDir}`); process.exit(1) }
const out = resolve(opt("--out") ?? join(design, "gallery"))
const config = readConfig(join(design, "kit"))
const locale = opt("--locale") ?? config.locale
const dpr = opt("--dpr") === undefined ? null : Number(opt("--dpr"))
if (dpr !== null && !(dpr > 0)) { console.error("--dpr takes a number, such as 1 or 2"); process.exit(1) }
mkdirSync(join(out, "covers"), { recursive: true })

const clean = (s) => s.replace(/`/g, "").replace(/@react-bits\//g, "").replace(/-TS-(CSS|TW)\b/g, "").replace(/@astryxdesign\/core\//g, "Astryx ").trim()
// The owner reads the cards, so each part shows its role and its plain column ("보이는 말" / "Say" / "Plain": what a
// visitor sees or feels, no library names), in the project's language. The technical part stays in the tooltip and in
// the export, so the pipeline still knows which part was liked.
const lang = String(config.lang || locale || "ko").toLowerCase()
const ROLES_KO = { "first-screen background": "첫 화면 배경", "first screen": "첫 화면", "hero": "첫 화면", "nav bar": "메뉴", "nav": "메뉴", "navigation": "메뉴", "menu": "메뉴", "headline motion": "제목 움직임", "headline": "제목", "pain cards": "고충 카드", "cases / proof": "사례", "cases": "사례", "proof": "사례", "buttons": "버튼", "button": "버튼", "faq": "자주 묻는 질문", "form fields": "문의 폼", "form": "문의 폼", "contact form": "문의 폼", "scrolling": "스크롤", "scroll": "스크롤", "section move": "섹션 넘김", "section pager": "섹션 넘김", "background": "배경", "footer": "맨 아래", "logo": "로고", "loader": "첫 로딩", "dark mode": "어두운 화면", "cards": "카드", "icons": "아이콘", "type": "글꼴", "typography": "글꼴", "photos": "사진", "video": "영상" }
const roleName = (r) => { const c = clean(r); return lang.startsWith("ko") ? ROLES_KO[c.toLowerCase()] ?? c : c }
const warnings = []
function readRationale(dir) {
  const f = join(dir, "rationale.md")
  if (!existsSync(f)) return { name: "", parts: [] }
  const md = readFileSync(f, "utf8")
  const name = (md.match(/^#\s+(.+)$/m)?.[1] ?? "").trim()
  const parts = []
  let plain = false
  // A table whose header names a part column: "| Role | Part | 보이는 말 |".
  const lines = md.split("\n")
  for (let i = 0; i < lines.length; i++) {
    const head = lines[i].split("|").map((c) => c.trim().toLowerCase())
    const pi = head.findIndex((c) => /^(part|parts|부품)$/.test(c)), ri = head.findIndex((c) => /^(role|역할)$/.test(c))
    const si = head.findIndex((c) => /^(보이는 말|say|plain|plain words|쉬운 말)$/.test(c))
    if (pi < 0 || !/^\s*\|?\s*-/.test(lines[i + 1] ?? "")) continue
    plain = si >= 0
    for (let j = i + 2; j < lines.length && lines[j].trim().startsWith("|"); j++) {
      const c = lines[j].split("|").map((x) => x.trim())
      if (!c[pi]) continue
      const key = (ri >= 0 && c[ri] ? clean(c[ri]) + ": " : "") + clean(c[pi])
      const role = ri >= 0 && c[ri] ? roleName(c[ri]) : ""
      const say = si >= 0 && c[si] ? clean(c[si]) : ""
      parts.push({ key, label: say ? (role ? role + ": " : "") + say : key, part: key })
      if (si >= 0 && !c[si]) warnings.push(`${basename(dir)}: no plain words for "${key.slice(0, 60)}"`)
    }
    break
  }
  if (!parts.length) {
    const sec = md.split(/^##\s+/m).find((s) => /^(parts|부품)/i.test(s))
    if (sec) for (const m of sec.matchAll(/^\s*[-*]\s+(.+)$/gm)) parts.push({ key: clean(m[1]), label: clean(m[1]), part: clean(m[1]) })
  }
  if (parts.length && !plain) warnings.push(`${basename(dir)}: rationale.md has no plain column (보이는 말 / Say), so the cards show technical part names to the owner`)
  return { name, parts }
}

const ids = readdirSync(varsDir).filter((d) => !d.startsWith("_") && !d.startsWith(".") && existsSync(join(varsDir, d, "index.html"))).sort()
if (!ids.length) { console.error(`no built variations in ${varsDir} (each needs index.html)`); process.exit(1) }
const rel = (p) => relative(out, p).split(sep).join("/")
const variations = ids.map((id) => {
  const dir = join(varsDir, id)
  const r = readRationale(dir)
  const pages = []
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory() && !["src", "node_modules", "components"].includes(e.name)) { if (existsSync(join(d, e.name, "index.html"))) pages.push(rel(join(d, e.name, "index.html"))); walk(join(d, e.name)) } }
  walk(dir)
  return { id, name: r.name.replace(new RegExp(`^${id}\\s*[·:.-]\\s*`), "") || id, parts: r.parts, href: rel(join(dir, "index.html")), pages }
})

// Covers: taken now with --shots, otherwise whatever is already in covers/.
if (args.includes("--shots")) {
  let chromium
  // as layout-audit/scripts/_browser.js: the working folder and its parents, the project's .design/kit, then NODE_PATH,
  // each checked by hand (createRequire would put NODE_PATH right after the working folder's chain, before the kit)
  const dirs = []
  for (let d = process.cwd(); ; d = dirname(d)) { dirs.push(join(d, "node_modules")); if (d === dirname(d)) break }
  dirs.push(join(design, "kit", "node_modules"), ...(process.env.NODE_PATH || "").split(delimiter).filter(Boolean))
  const req = createRequire(import.meta.url)
  for (const dir of dirs) {
    if (!existsSync(join(dir, "playwright", "package.json"))) continue
    try { chromium = req(join(dir, "playwright")).chromium; break } catch {}
  }
  if (!chromium) console.error("--shots: Playwright not found (NODE_PATH or npm i -D playwright); keeping existing covers")
  else {
    const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
    for (const v of variations) for (const [kind, ctxOpt] of [["desktop", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr ?? 1 }], ["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: dpr ?? 2 }]]) {
      const ctx = await browser.newContext({ ...ctxOpt, reducedMotion: "no-preference" })
      const page = await ctx.newPage()
      await page.goto("file://" + join(varsDir, v.id, "index.html"))
      await page.waitForTimeout(2500)
      await page.screenshot({ path: join(out, "covers", `${v.id}-${kind}.jpg`), type: "jpeg", quality: 82 })
      await ctx.close()
    }
    await browser.close()
  }
}
const coverOf = (id, kind) => ["jpg", "png", "webp"].map((e) => join(out, "covers", `${id}-${kind}.${e}`)).find(existsSync)
for (const v of variations) { v.desktop = coverOf(v.id, "desktop") && rel(coverOf(v.id, "desktop")); v.phone = coverOf(v.id, "phone") && rel(coverOf(v.id, "phone")) }

const T = {
  ko: { title: "시안 갤러리", lead: "표지를 누르면 실제 페이지가 열려요. 마음에 드는 시안에 핀을 꽂아 주세요.", pin: "핀", unpin: "핀 해제", full: "크게 보기", open: "페이지 열기", notes: "좋았던 점 (어느 부분이 좋았는지)", section: "어느 섹션", parts: "좋았던 부품", more: "메모", pages: "다른 페이지", prev: "← 이전", next: "다음 →", close: "닫기", export: "복사", import: "붙여 넣기", apply: "불러오기", copied: "복사했습니다. 채팅에 붙여 넣어 주세요.", blocked: "복사가 막혀 있습니다. 아래 글을 선택해 복사해 주세요.", bad: "JSON을 읽지 못했습니다.", saved: "핀과 메모는 이 주소에 담겨 있어, 새로고침해도 남습니다.", pinned: "핀한 시안" },
  en: { title: "Variations", lead: "Click a cover to open the real page. Pin the variations you like.", pin: "Pin", unpin: "Unpin", full: "Full size", open: "Open page", notes: "What you liked (which part)", section: "Which section", parts: "Parts you liked", more: "Notes", pages: "Other pages", prev: "← Previous", next: "Next →", close: "Close", export: "Copy JSON (.design/pins.json)", import: "Paste", apply: "Load", copied: "Copied. Paste it into the chat.", blocked: "Copying is blocked; select the text below and copy it.", bad: "Could not read that JSON.", saved: "Pins and notes are kept in this address, so a reload keeps them.", pinned: "Pinned" },
}[locale === "en" ? "en" : "ko"]
const title = opt("--title") ?? T.title
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

// Pins: <design>/pins.json (or --pins <file>, --pins none to skip) is the starting state when the address and storage
// hold none, so a regenerated gallery shows the recorded pins. Fields other than the visible ones (rests_on, why,
// pinned_by, …: reasoning, file and part names) ride along untouched and come back in the export; only owner_words
// (the owner's own words) and section are shown.
const pinsFile = opt("--pins") === "none" ? null : resolve(opt("--pins") ?? join(design, "pins.json"))
let PINS = null
if (pinsFile && existsSync(pinsFile)) { try { PINS = JSON.parse(readFileSync(pinsFile, "utf8")) } catch { warnings.push(`${pinsFile}: not JSON, gallery starts with no pins`) } }
const html = `<!doctype html><html lang="${esc(config.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="dm-page" content="board"><title>${esc(title)}</title>${PREVIEW_MOTION}
<style>
:root{--bg:#f5f5f7;--fg:#16161e;--muted:#6b6b78;--card:#fff;--line:rgba(20,20,40,.1);--accent:${esc(config.accent || "#3b5bdb")}}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 Pretendard,system-ui,sans-serif;word-break:keep-all;overflow-wrap:break-word}
header{max-width:1200px;margin:0 auto;padding:32px 16px 8px}h1{margin:0 0 6px;font-size:28px;letter-spacing:-.02em}header p{margin:0;color:var(--muted);max-width:70ch}
.tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}button,.btn{height:36px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--fg);font:600 13px/1 inherit;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.io{max-width:1200px;margin:8px auto 0;padding:0 16px}.io textarea{width:100%;height:140px;border:1px solid var(--line);border-radius:10px;padding:10px;font:12px/1.4 ui-monospace,monospace}.io[hidden]{display:none}.msg{color:var(--accent);font-size:13px;min-height:1.4em;margin-top:6px}
main{max-width:1200px;margin:0 auto;padding:16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}.card.pinned{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
.covers{position:relative;display:block;aspect-ratio:16/10;background:#e9e9ee;overflow:hidden}.covers img.d{width:100%;height:100%;object-fit:cover;object-position:top;display:block}.covers img.p{position:absolute;right:12px;bottom:12px;width:22%;border-radius:12px;border:3px solid #fff;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.covers .none{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);font-weight:600}
.body{padding:14px 16px 16px;display:grid;gap:10px}.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.num{font-weight:800;color:var(--accent)}.name{font-weight:700;font-size:17px;flex:1;min-width:0}
.parts{display:flex;flex-wrap:wrap;gap:6px}.parts label{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border:1px solid var(--line);border-radius:999px;font-size:12.5px;cursor:pointer}.parts input{margin:0}.parts label:has(input:checked){border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,transparent)}
.small{font-size:12.5px;color:var(--muted)}.more{display:grid;gap:8px}.more[hidden]{display:none}.row .ghost{border-color:transparent;background:transparent;color:var(--muted);padding:0 8px}input.section{width:100%;height:36px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit}textarea.note{width:100%;min-height:64px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:inherit;resize:vertical}
.viewer{position:fixed;inset:0;z-index:10;background:#0d0d12;display:flex;flex-direction:column}.viewer[hidden]{display:none}.vbar{display:flex;align-items:center;gap:8px;padding:8px 12px;color:#fff;flex-wrap:wrap}.vbar .name{color:#fff}.vbar button,.vbar .btn{background:#24242e;border-color:#33333f;color:#fff}.viewer iframe{flex:1;width:100%;border:0;background:#fff}
</style></head><body>
<header><h1>${esc(title)}</h1><p>${esc(T.lead)}</p>
<div class="tools"><button id="export">${esc(T.export)}</button><button id="import">${esc(T.import)}</button></div></header>
<div class="io" id="io" hidden><textarea id="iotext" spellcheck="false"></textarea><div class="row"><button id="apply" hidden>${esc(T.apply)}</button></div><div class="msg" id="msg" aria-live="polite"></div></div>
<main id="list"></main>
<div class="viewer" id="viewer" hidden><div class="vbar"><span class="num" id="vnum"></span><span class="name" id="vname"></span><button id="vpin"></button><button id="vprev">${esc(T.prev)}</button><button id="vnext">${esc(T.next)}</button><a class="btn" id="vopen">${esc(T.open)}</a><button id="vclose">${esc(T.close)}</button></div><iframe id="vframe" title="variation"></iframe></div>
<script>
var V=${JSON.stringify(variations).replace(/</g, "\\u003c")};var T=${JSON.stringify(T).replace(/</g, "\\u003c")};
var KEY="design-mode-gallery:"+location.pathname;
var PINS=${JSON.stringify(PINS).replace(/</g, "\\u003c")};
var VIS=["id","name","section","owner_words","parts_liked"];
var S={pins:[],notes:{},liked:{},sections:{},extra:{},top:{},view:null};
function fromJson(j){S.pins=[];S.notes={};S.liked={};S.sections={};S.extra={};S.top={};Object.keys(j||{}).forEach(function(k){if(["pins","notes_on_unpinned","date","gallery"].indexOf(k)<0)S.top[k]=j[k]});function ex(p){var e={};Object.keys(p).forEach(function(k){if(VIS.indexOf(k)<0)e[k]=p[k]});if(Object.keys(e).length)S.extra[p.id]=e}(j.pins||[]).forEach(function(p){S.pins.push(p.id);if(p.owner_words)S.notes[p.id]=p.owner_words;if(p.parts_liked)S.liked[p.id]=p.parts_liked.map(function(x){return typeof x==="string"?x:x.part});if(p.section)S.sections[p.id]=p.section;ex(p)});(j.notes_on_unpinned||[]).forEach(function(p){if(p.owner_words)S.notes[p.id]=p.owner_words;if(p.section)S.sections[p.id]=p.section;ex(p)})}
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"")}
function dec(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return JSON.parse(decodeURIComponent(escape(atob(s))))}
function load(){var m=/[#&]s=([^&]+)/.exec(location.hash);if(m){try{Object.assign(S,dec(m[1]));S.sections=S.sections||{};return}catch(e){}}try{var x=localStorage.getItem(KEY);if(x)Object.assign(S,JSON.parse(x))}catch(e){}S.sections=S.sections||{};if(!S.pins.length&&!Object.keys(S.notes).length&&PINS)fromJson(PINS);S.extra=S.extra||{};S.top=S.top||{}}
function save(){var h="#s="+enc(S);try{history.replaceState(null,"",h)}catch(e){try{location.replace(h)}catch(_){}}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}links()}
function here(){return location.href.split("#")[0]+"#s="+enc(S)}
function pageHref(v,href){return (href||v.href)+"?back="+encodeURIComponent(here())}
function links(){document.querySelectorAll("[data-open]").forEach(function(a){var v=V.find(function(x){return x.id===a.dataset.open});a.href=pageHref(v,a.dataset.href)});if(S.view){var v=V.find(function(x){return x.id===S.view});if(v)document.getElementById("vopen").href=pageHref(v)}}
function pinned(id){return S.pins.indexOf(id)>=0}
function togglePin(id){if(pinned(id))S.pins=S.pins.filter(function(x){return x!==id});else S.pins.push(id);save();render()}
function el(t,a,c){var e=document.createElement(t);for(var k in a||{}){if(k==="text")e.textContent=a[k];else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}(c||[]).forEach(function(x){x&&e.appendChild(x)});return e}
function render(){var list=document.getElementById("list");list.innerHTML="";var order=V.slice().sort(function(a,b){return (pinned(b.id)-pinned(a.id))||(V.indexOf(a)-V.indexOf(b))});
order.forEach(function(v){var cov=el("a",{class:"covers","data-open":v.id,"aria-label":v.id+" "+v.name},[v.desktop?el("img",{class:"d",src:v.desktop,alt:""}):el("div",{class:"none",text:v.id}),v.phone?el("img",{class:"p",src:v.phone,alt:""}):null]);
var pin=el("button",{class:pinned(v.id)?"on":"",onclick:function(){togglePin(v.id)},"aria-pressed":String(pinned(v.id)),text:pinned(v.id)?"★ "+T.unpin:"☆ "+T.pin});
var parts=v.parts.length?el("div",{},[el("div",{class:"small",text:T.parts}),el("div",{class:"parts"},v.parts.map(function(p){var cb=el("input",{type:"checkbox"});cb.checked=(S.liked[v.id]||[]).indexOf(p.key)>=0;cb.addEventListener("change",function(){var l=(S.liked[v.id]||[]).filter(function(x){return x!==p.key});if(cb.checked)l.push(p.key);S.liked[v.id]=l;save()});var short=String(p.label).split(/[:：]/)[0].trim();return el("label",{title:p.label!==p.part?p.label+" ("+p.part+")":p.label},[cb,document.createTextNode(short)])}))]):null;
var open=pinned(v.id)||!!S.notes[v.id]||!!(S.liked[v.id]||[]).length;
var note=el("textarea",{class:"note",placeholder:T.notes,"aria-label":v.id+" "+T.notes});note.value=S.notes[v.id]||"";note.addEventListener("input",function(){S.notes[v.id]=note.value;save()});
var pages=v.pages.length?el("div",{class:"small"},[document.createTextNode(T.pages+": ")].concat(v.pages.map(function(p){return el("a",{"data-open":v.id,"data-href":p,text:p.split("/").slice(-2,-1)[0]+" ",style:"margin-right:8px"})}))):null;
list.appendChild(el("article",{class:"card"+(pinned(v.id)?" pinned":""),id:"v-"+v.id},[cov,el("div",{class:"body"},[el("div",{class:"row"},[el("span",{class:"num",text:v.id}),el("span",{class:"name",text:v.name}),pin,el("button",{class:"ghost",onclick:function(){show(v.id)},text:T.full}),el("button",{class:"ghost","aria-expanded":String(open),onclick:function(e){var m=e.target.closest(".card").querySelector(".more");m.hidden=!m.hidden;e.target.setAttribute("aria-expanded",String(!m.hidden))},text:T.more})]),el("div",open?{class:"more"}:{class:"more",hidden:""},[note,parts,pages])])]))});links()}
function show(id){S.view=id;save();var v=V.find(function(x){return x.id===id});var w=document.getElementById("viewer");if(!v){w.hidden=true;return}w.hidden=false;document.getElementById("vnum").textContent=v.id;document.getElementById("vname").textContent=v.name;document.getElementById("vframe").src=v.href;var p=document.getElementById("vpin");p.textContent=pinned(id)?"★ "+T.unpin:"☆ "+T.pin;p.className=pinned(id)?"on":"";links()}
function step(d){var i=V.findIndex(function(x){return x.id===S.view});show(V[(i+d+V.length)%V.length].id)}
document.getElementById("vprev").onclick=function(){step(-1)};document.getElementById("vnext").onclick=function(){step(1)};
document.getElementById("vclose").onclick=function(){S.view=null;save();document.getElementById("viewer").hidden=true;document.getElementById("vframe").src="about:blank"};
document.getElementById("vpin").onclick=function(){togglePin(S.view);show(S.view)};
function exportJson(){var o={date:new Date().toISOString().slice(0,10),gallery:location.pathname.split("/").slice(-3).join("/"),pins:S.pins.map(function(id){var v=V.find(function(x){return x.id===id})||{};return Object.assign({id:id,name:v.name,section:S.sections[id]||"",owner_words:S.notes[id]||"",parts_liked:(S.liked[id]||[]).map(function(k){var p=(v.parts||[]).find(function(x){return x.key===k});return p&&p.label!==p.part?{say:p.label,part:p.part}:k})},S.extra[id]||{})}),notes_on_unpinned:Object.keys(S.notes).filter(function(id){return S.notes[id]&&!pinned(id)}).map(function(id){return Object.assign({id:id,section:S.sections[id]||"",owner_words:S.notes[id]},S.extra[id]||{})})};Object.keys(S.top||{}).forEach(function(k){o[k]=S.top[k]});return JSON.stringify(o,null,2)}
var msg=document.getElementById("msg"),io=document.getElementById("io"),iot=document.getElementById("iotext"),apply=document.getElementById("apply");
document.getElementById("export").onclick=function(){var t=exportJson();io.hidden=false;apply.hidden=true;iot.value=t;iot.readOnly=true;var done=function(ok){msg.textContent=ok?T.copied:T.blocked;if(!ok){iot.focus();iot.select()}};try{navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)})}catch(e){done(false)}};
document.getElementById("import").onclick=function(){io.hidden=false;apply.hidden=false;iot.readOnly=false;iot.value="";msg.textContent="";iot.focus()};
apply.onclick=function(){try{fromJson(JSON.parse(iot.value));save();render();io.hidden=true}catch(e){msg.textContent=T.bad}};
load();render();if(S.view)show(S.view);
</script></body></html>`
writeFileSync(join(out, "index.html"), html)
for (const w of warnings) console.warn("warning: " + w)
console.log(`wrote ${join(out, "index.html")}: ${variations.length} variations (${variations.map((v) => v.id + (v.desktop ? "" : " no cover")).join(", ")})`)
