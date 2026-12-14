// The asset board: one page where the owner decides what fills each empty slot on the site.
//   node asset-board.mjs [<project>/.design] [--out <dir>] [--shots] [--proposals <file>] [--decisions <file>|none]
//                        [--title "…"] [--locale ko|en]
// Reads <design>/asset-proposals.md (content-map/references/asset-proposals-template.md): one "## <id>" per slot with
// its fields (Title, Where, Shot, Kind, Now, Owner words, Note, Pick, Status) and two or three "### A. <title>" options
// (Shows, Why, Get, Size, and an inline ```svg sketch). Writes <design>/asset-board/index.html (default --out): one plain
// HTML file, no packages, images beside it in shots/, so the folder opens from disk and publishes as an artifact.
//   shots    <out>/shots/<id>-<n>.jpg: --shots opens each slot's Shot page (a file from the project root, the parent of
//            <design>) at 1440×900, pixel ratio 1, clicks its `click:` selector if any, brings the slot into view,
//            outlines every element its selector matches and takes the window. Without --shots, existing shots are
//            used. Playwright is found as gallery.mjs finds it.
//   choices  "이걸로" per option, "다른 의견" per slot; kept in the address (#s=…) like the gallery, so they survive a
//            reload where storage is blocked (Claude's built-in browser). "결정 내용 복사" gives the text for
//            <design>/asset-decisions.json (clipboard blocked: the text is shown to select); "붙여 넣기" loads it back.
//            <design>/asset-decisions.json seeds the page when the address and storage hold nothing.
//   words    The page shows only plain words: the owner's own words, the proposals' Korean fields and fixed labels.
//            Shot lines, file paths, ids and the Get keyword never show (the keyword becomes a plain label). The build
//            warns when a shown field looks like a file path or a part name.
//   the page is marked <meta name="dm-page" content="board"> and carries the previews' reduce-motion script
//            (kit/preview-head.mjs), as the gallery does, so check-all.js skips its site checks and
//            scripts/environments.js prints SAME for it.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs"
import { join, resolve, dirname, delimiter } from "node:path"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
import { findDesignDir, readConfig } from "./deps.mjs"
import { PREVIEW_MOTION } from "./preview-head.mjs"

const args = process.argv.slice(2)
const VALUED = ["--out", "--title", "--locale", "--proposals", "--decisions"]
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined)
const design = resolve(args.find((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1])) ?? findDesignDir(process.cwd()) ?? ".design")
const root = dirname(design)
const propFile = resolve(opt("--proposals") ?? join(design, "asset-proposals.md"))
if (!existsSync(propFile)) { console.error(`no ${propFile} (content-map skill, Proposals for empty slots)`); process.exit(1) }
const out = resolve(opt("--out") ?? join(design, "asset-board"))
mkdirSync(join(out, "shots"), { recursive: true })
const config = existsSync(join(design, "kit")) ? readConfig(join(design, "kit")) : {}
const locale = opt("--locale") ?? config.locale ?? "ko"
const warnings = []

// ---- read the proposals ----
const GET = {
  ko: { "owner-files": "대표님이 가진 파일", "owner-shoots": "대표님이 촬영", "product-export": "제품에서 내보내기", commission: "외주 제작", handmade: "직접 손으로 제작", derived: "정한 스타일로 저희가 제작", stock: "유료 스톡 사진" },
  en: { "owner-files": "A file you have", "owner-shoots": "You shoot it", "product-export": "Export from the product", commission: "Commission it", handmade: "Made by hand", derived: "We make it in the chosen style", stock: "Licensed stock photo" },
}[locale === "en" ? "en" : "ko"]
const JARGON = /(\.design\b|\.(md|json|tsx?|jsx?|mjs|html|css)\b|\bsrc\/|node_modules|shadcn|astryx|react[ -]?bits|AssetSlot|data-asset|\bkit\/)/i
const md = readFileSync(propFile, "utf8").replace(/\r\n/g, "\n")
const fields = (chunk) => {
  const f = {}, shots = []
  for (const m of chunk.matchAll(/^\s*[-*]\s+([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/gm)) {
    const key = m[1].trim().toLowerCase(), val = m[2].trim()
    if (key === "shot") shots.push(val)
    else if (!(key in f)) f[key] = val
  }
  return { f, shots }
}
const cleanSvg = (svg) => svg.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
  .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "").replace(/(href\s*=\s*["'])\s*javascript:[^"']*/gi, "$1#")
const slots = []
for (const sec of md.split(/^## /m).slice(1)) {
  const head = sec.split("\n")[0].trim()
  const id = (head.match(/^[A-Za-z0-9][\w-]*/) || [""])[0]
  if (!id) { warnings.push(`section "${head}" has no id`); continue }
  const [top, ...opts] = sec.split(/^### /m)
  const { f, shots } = fields(top.slice(head.length))
  const options = []
  for (const o of opts) {
    const h = o.split("\n")[0].trim()
    const m = h.match(/^([A-Z])[.)]\s*(.*)$/)
    if (!m) { warnings.push(`${id}: option heading "${h}" is not "A. title"`); continue }
    const body = o.slice(h.length)
    const svg = body.match(/```svg[^\n]*\n([\s\S]*?)\n\s*```/)
    const { f: of } = fields(body.replace(/```svg[\s\S]*?```/g, ""))
    const getM = (of.get || "").match(/^`?([a-z-]+)`?\s*(?:[—–-]+\s*|:\s*)?([\s\S]*)$/)
    const how = getM && GET[getM[1]] ? getM[1] : ""
    if (!how) warnings.push(`${id} ${m[1]}: Get does not start with one of ${Object.keys(GET).join(", ")}`)
    if (!svg) warnings.push(`${id} ${m[1]}: no sketch`)
    else if (!/스케치|sketch/i.test(svg[1])) warnings.push(`${id} ${m[1]}: the sketch is not labelled 스케치`)
    options.push({ key: m[1], title: m[2], shows: of.shows || "", why: of.why || "", how, howLabel: how ? GET[how] : "", get: how ? getM[2].trim() : of.get || "", size: of.size || "", sketch: svg ? cleanSvg(svg[1].trim()) : "" })
  }
  if (options.length < 2 || options.length > 3) warnings.push(`${id}: ${options.length} options (2 or 3 expected)`)
  const pick = (f.pick || "").match(/^([A-Z])\b\s*[—–:-]*\s*(.*)$/)
  if (!pick) warnings.push(`${id}: no Pick line ("Pick: A — reason")`)
  const slot = { id, title: f.title || id, where: f.where || "", kind: f.kind || "", now: f.now || "", owner: f["owner words"] || "", note: f.note || "", pick: pick ? pick[1] : "", pickWhy: pick ? pick[2] : "", status: f.status || "", shotSpecs: shots, options }
  for (const [k, v] of Object.entries({ title: slot.title, where: slot.where, kind: slot.kind, now: slot.now, note: slot.note, pick: slot.pickWhy, status: slot.status }))
    if (JARGON.test(v)) warnings.push(`${id}: ${k} shows technical words: ${v.slice(0, 80)}`)
  for (const o of options) for (const k of ["title", "shows", "why", "get", "size"]) if (JARGON.test(o[k])) warnings.push(`${id} ${o.key}: ${k} shows technical words: ${o[k].slice(0, 80)}`)
  slots.push(slot)
}
if (!slots.length) { console.error(`${propFile}: no "## <id>" slots`); process.exit(1) }

// ---- screenshots ----
const shotPath = (id, n) => join(out, "shots", `${id}-${n}.jpg`)
if (args.includes("--shots")) {
  let chromium
  const dirs = []
  for (let d = process.cwd(); ; d = dirname(d)) { dirs.push(join(d, "node_modules")); if (d === dirname(d)) break }
  dirs.push(join(design, "kit", "node_modules"), ...(process.env.NODE_PATH || "").split(delimiter).filter(Boolean))
  const req = createRequire(import.meta.url)
  for (const dir of dirs) {
    if (!existsSync(join(dir, "playwright", "package.json"))) continue
    try { chromium = req(join(dir, "playwright")).chromium; break } catch {}
  }
  if (!chromium) console.error("--shots: Playwright not found (NODE_PATH or npm i -D playwright); keeping existing shots")
  else {
    const browser = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] })
    for (const s of slots) for (const [n, spec] of s.shotSpecs.entries()) {
      const [file, selector, ...rest] = spec.split("|").map((x) => x.trim().replace(/^`|`$/g, ""))
      const click = rest.map((r) => r.match(/^click:\s*(.+)$/)?.[1]?.replace(/^`|`$/g, "")).find(Boolean)
      const target = /^https?:/.test(file) ? file : pathToFileURL(resolve(root, file)).href
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" })
      const page = await ctx.newPage()
      try {
        await page.goto(target)
        await page.waitForTimeout(3000)
        if (click) { await page.click(click, { timeout: 4000 }); await page.waitForTimeout(800) }
        const found = await page.evaluate((sel) => {
          const els = [...document.querySelectorAll(sel)]
          if (!els.length) return false
          const r = els[0].getBoundingClientRect(), H = innerHeight
          if (!(r.top >= 70 && r.bottom <= H - 20)) els[0].scrollIntoView({ block: r.height > H - 140 ? "start" : "center" })
          return true
        }, selector)
        if (!found) { warnings.push(`${s.id}: shot ${n + 1}: "${selector}" matches nothing on ${file}`); continue }
        await page.waitForTimeout(1600)
        await page.evaluate((sel) => {
          const label = document.documentElement.lang === "en" ? "empty slot" : "빈 자리"
          for (const [i, e] of [...document.querySelectorAll(sel)].entries()) {
            const r = e.getBoundingClientRect()
            const o = document.createElement("div")
            o.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px;border:3px solid #ff3b30;border-radius:14px;box-shadow:0 0 0 2px rgba(255,255,255,.9)`
            if (i === 0) o.innerHTML = `<span style="position:absolute;left:-3px;top:-30px;background:#ff3b30;color:#fff;font:700 13px/1 system-ui,sans-serif;padding:6px 9px;border-radius:8px;white-space:nowrap">${label}</span>`
            document.body.appendChild(o)
          }
        }, selector)
        await page.screenshot({ path: shotPath(s.id, n + 1), type: "jpeg", quality: 82 })
      } catch (e) { warnings.push(`${s.id}: shot ${n + 1} failed: ${String(e.message || e).split("\n")[0]}`) }
      finally { await ctx.close() }
    }
    await browser.close()
  }
}
for (const s of slots) {
  s.shots = s.shotSpecs.map((_, n) => (existsSync(shotPath(s.id, n + 1)) ? `shots/${s.id}-${n + 1}.jpg` : null)).filter(Boolean)
  delete s.shotSpecs
  if (!s.shots.length) warnings.push(`${s.id}: no screenshot (run with --shots)`)
}

// ---- seed: <design>/asset-decisions.json ----
const decFile = opt("--decisions") === "none" ? null : resolve(opt("--decisions") ?? join(design, "asset-decisions.json"))
let SEED = null
if (decFile && existsSync(decFile)) { try { SEED = JSON.parse(readFileSync(decFile, "utf8")) } catch { warnings.push(`${decFile}: not JSON, the board starts empty`) } }

const T = {
  ko: { title: "빈 자리 제안", lead: "페이지에서 아직 비어 있는 곳마다, 들어가면 좋을 것을 두세 가지씩 골라 두었습니다. 마음에 드는 안의 ‘이걸로’를 누르거나 ‘다른 의견’에 직접 적어 주세요. 다 보신 뒤 ‘결정 내용 복사’를 눌러 채팅에 붙여 넣어 주시면, 그대로 반영하겠습니다.", sketchNote: "그림은 배치와 내용만 보여 주는 밑그림(스케치)입니다. 실제 사진이나 화면이 아닙니다.", saved: "고른 내용은 이 주소에 담겨 있어 새로고침해도 남습니다.", count: (d, n) => `${n}곳 중 ${d}곳 결정`, export: "결정 내용 복사", import: "붙여 넣기", apply: "불러오기", copied: "복사했습니다. 채팅에 붙여 넣어 주세요.", blocked: "복사가 막혀 있습니다. 아래 글을 모두 선택해 복사해 주세요.", bad: "붙여 넣은 내용을 읽지 못했습니다.", where: "자리", kind: "필요한 것", now: "지금", words: "대표님 말씀", note: "참고", shotCap: "지금 페이지 모습 · 빨간 테두리가 빈 자리", ourPick: "저희 제안", pickBadge: "제안", shows: "무엇이 보이나", why: "왜 여기에", get: "어떻게 구하나", size: "크기", choose: "이걸로", chosen: "이걸로 골랐어요", other: "다른 의견", otherPh: "다른 생각이 있으면 적어 주세요. 고른 안에 덧붙일 말도 좋습니다.", waiting: "대기 중", picked: (k) => `${k}안으로 결정`, wrote: "의견 적음", sketch: "스케치", close: "닫기", jump: "바로 가기" },
  en: { title: "Empty slots", lead: "For each place on the site still waiting for a file, here are two or three things that could go there. Press “This one” on the option you like, or write your own under “Something else”. Then press “Copy decisions” and paste it into the chat.", sketchNote: "The drawings are sketches of layout and subject only, not the real photo or screen.", saved: "Your choices are kept in this address, so a reload keeps them.", count: (d, n) => `${d} of ${n} decided`, export: "Copy decisions", import: "Paste", apply: "Load", copied: "Copied. Paste it into the chat.", blocked: "Copying is blocked; select the text below and copy it.", bad: "Could not read that.", where: "Where", kind: "Needed", now: "Now", words: "Your words", note: "Note", shotCap: "The page now · the red outline is the empty slot", ourPick: "Our pick", pickBadge: "Pick", shows: "What it shows", why: "Why here", get: "How to get it", size: "Size", choose: "This one", chosen: "Chosen", other: "Something else", otherPh: "Write your own idea, or a note on the option you chose.", waiting: "Waiting", picked: (k) => `Chose ${k}`, wrote: "Note written", sketch: "Sketch", close: "Close", jump: "Jump to" },
}[locale === "en" ? "en" : "ko"]
const Tjs = Object.fromEntries(Object.entries(T).filter(([, v]) => typeof v === "string"))
const title = opt("--title") ?? T.title
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")
const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c")
const accent = esc(config.accent || "#2F5BFF")

const html = `<!doctype html><html lang="${esc(config.lang || locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="dm-page" content="board"><title>${esc(title)}</title>${PREVIEW_MOTION}
<style>
:root{--bg:#f5f5f7;--fg:#16161e;--muted:#6b6b78;--card:#fff;--line:rgba(20,20,40,.11);--accent:${accent};--mark:#ff3b30}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 Pretendard,system-ui,-apple-system,sans-serif;word-break:keep-all;overflow-wrap:break-word}
img,svg{max-width:100%}
header{max-width:1180px;margin:0 auto;padding:32px 16px 4px}h1{margin:0 0 8px;font-size:28px;letter-spacing:-.02em}header p{margin:0 0 6px;color:var(--muted);max-width:72ch}
.tools{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.tools-in{max-width:1180px;margin:0 auto;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.count{font-weight:800;margin-right:auto}
button{height:38px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--fg);font:600 14px/1 inherit;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
button.primary{background:var(--accent);border-color:var(--accent);color:#fff}
.jumps{max-width:1180px;margin:0 auto;padding:10px 16px 0;display:flex;flex-wrap:wrap;gap:6px}.jumps a{font-size:13px;color:var(--fg);text-decoration:none;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:5px 11px}.jumps a.done{border-color:var(--accent);color:var(--accent)}
.io{max-width:1180px;margin:0 auto;padding:8px 16px 0}.io[hidden]{display:none}.io textarea{width:100%;height:170px;border:1px solid var(--line);border-radius:10px;padding:10px;font:12px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace}.msg{color:var(--accent);font-size:13px;min-height:1.4em;margin-top:6px}
main{max-width:1180px;margin:0 auto;padding:16px;display:grid;gap:28px}
.slot{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px;display:grid;gap:16px;scroll-margin-top:70px}
.slot.decided{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)}
.s-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.s-num{width:30px;height:30px;border-radius:50%;background:var(--fg);color:#fff;display:grid;place-items:center;font-weight:800;font-size:14px;flex:none}.s-title{margin:0;font-size:21px;letter-spacing:-.02em;flex:1;min-width:12ch}
.chip{font-size:12.5px;font-weight:700;border-radius:999px;padding:4px 10px;background:#ececf1;color:var(--muted);white-space:nowrap}.chip.on{background:var(--accent);color:#fff}
.meta{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0;font-size:14px}.meta dt{color:var(--muted);font-weight:600}.meta dd{margin:0}
.words{margin:0;padding:10px 14px;border-left:3px solid var(--accent);background:color-mix(in srgb,var(--accent) 5%,transparent);border-radius:0 10px 10px 0;font-size:14px}.words b{display:block;font-size:12.5px;color:var(--muted);margin-bottom:2px}
.pending{font-size:13.5px;font-weight:700;color:#8a5a00;background:#fff6e0;border:1px solid #f3dfa8;border-radius:10px;padding:8px 12px}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}.shots figure{margin:0}.shots button{all:unset;cursor:zoom-in;display:block;border-radius:14px;overflow:hidden;border:1px solid var(--line);aspect-ratio:16/10;background:#e9e9ee}.shots img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}.shots figcaption{font-size:12.5px;color:var(--muted);margin-top:6px}
.ourpick{margin:0;font-size:15px}.ourpick b{color:var(--accent)}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
.opt{border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;background:#fff}.opt.on{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 20%,transparent)}
.o-head{display:flex;align-items:center;gap:8px}.o-key{font-weight:900;color:var(--accent);font-size:18px}.o-title{font-weight:800;font-size:16px;flex:1;min-width:0}.badge{font-size:11.5px;font-weight:800;color:var(--accent);border:1.5px solid var(--accent);border-radius:999px;padding:2px 8px;white-space:nowrap}
.sketch{position:relative;border:1px dashed #c7c7d1;border-radius:12px;background:#fff;overflow:hidden}.sketch svg{display:block;width:100%;height:auto}.sketch .tag{position:absolute;right:8px;bottom:8px;font-size:11px;font-weight:800;color:#8b8b97;background:#f3f3f6;border-radius:6px;padding:2px 7px}
.o-dl{margin:0;display:grid;gap:7px;font-size:14px}.o-dl dt{font-size:12.5px;color:var(--muted);font-weight:700}.o-dl dd{margin:0}.how{display:inline-block;font-size:12px;font-weight:800;color:#fff;background:var(--fg);border-radius:6px;padding:2px 7px;margin-right:6px;vertical-align:1px}
.opt button.pickbtn{margin-top:auto;width:100%}.opt.on button.pickbtn{background:var(--accent);border-color:var(--accent);color:#fff}
.other label{display:block;font-weight:700;font-size:14px;margin-bottom:6px}.other textarea{width:100%;min-height:72px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;font:inherit;resize:vertical}
.lightbox{position:fixed;inset:0;z-index:20;background:rgba(10,10,16,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:10px}.lightbox[hidden]{display:none}.lightbox img{max-width:100%;max-height:calc(100vh - 90px);border-radius:10px}.lightbox button{background:#24242e;border-color:#33333f;color:#fff}
@media (max-width:600px){.slot{padding:16px;border-radius:18px}h1{font-size:24px}.s-title{font-size:18px}.meta{grid-template-columns:1fr}.meta dt{margin-top:6px}}
</style></head><body>
<header><h1>${esc(title)}</h1><p>${esc(T.lead)}</p><p>${esc(T.sketchNote)}</p><p style="font-size:13px">${esc(T.saved)}</p></header>
<div class="tools"><div class="tools-in"><span class="count" id="count" aria-live="polite"></span><button class="primary" id="export">${esc(T.export)}</button><button id="import">${esc(T.import)}</button></div></div>
<div class="io" id="io" hidden><textarea id="iotext" spellcheck="false" aria-label="${esc(T.export)}"></textarea><div><button id="apply" hidden>${esc(T.apply)}</button></div><div class="msg" id="msg" aria-live="polite"></div></div>
<nav class="jumps" id="jumps" aria-label="${esc(T.jump)}"></nav>
<main id="list"></main>
<div class="lightbox" id="lb" hidden><img id="lbimg" alt=""><button id="lbclose">${esc(T.close)}</button></div>
<script>
var SL=${json(slots)};var T=${json(Tjs)};var SEED=${json(SEED)};
var KEY="design-mode-asset-board:"+location.pathname;
var S={choice:{},other:{}};
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"")}
function dec(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return JSON.parse(decodeURIComponent(escape(atob(s))))}
function fromJson(j){S={choice:{},other:{}};((j&&j.decisions)||[]).forEach(function(d){if(!d||!d.id)return;if(d.choice)S.choice[d.id]=d.choice;if(d.other)S.other[d.id]=d.other})}
function load(){var m=/[#&]s=([^&]+)/.exec(location.hash);if(m){try{var x=dec(m[1]);S={choice:x.choice||{},other:x.other||{}};return}catch(e){}}try{var y=localStorage.getItem(KEY);if(y){var z=JSON.parse(y);S={choice:z.choice||{},other:z.other||{}};return}}catch(e){}if(SEED)fromJson(SEED)}
function save(){var h="#s="+enc(S);try{history.replaceState(null,"",h)}catch(e){try{location.replace(h)}catch(_){}}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}status()}
function el(t,a,c){var e=document.createElement(t);for(var k in a||{}){if(k==="text")e.textContent=a[k];else if(k==="html")e.innerHTML=a[k];else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}(c||[]).forEach(function(x){if(x)e.appendChild(typeof x==="string"?document.createTextNode(x):x)});return e}
function decided(id){return !!S.choice[id]}
function chipText(s){return S.choice[s.id]?T.picked.replace("%s",S.choice[s.id]):(S.other[s.id]?T.wrote:T.waiting)}
function status(){var d=SL.filter(function(s){return decided(s.id)}).length;document.getElementById("count").textContent=COUNT(d,SL.length);
SL.forEach(function(s){var card=document.getElementById("slot-"+s.id);if(!card)return;card.classList.toggle("decided",decided(s.id));var c=card.querySelector(".chip");c.textContent=chipText(s);c.classList.toggle("on",decided(s.id));var p=card.querySelector(".pending");if(p)p.hidden=decided(s.id);
card.querySelectorAll(".opt").forEach(function(o){var on=S.choice[s.id]===o.dataset.key;o.classList.toggle("on",on);var b=o.querySelector(".pickbtn");b.textContent=on?"✓ "+T.chosen:T.choose;b.setAttribute("aria-pressed",String(on))})});
document.querySelectorAll("#jumps a").forEach(function(a){a.classList.toggle("done",decided(a.dataset.id))})}
var COUNT=${T.count.toString()};T.picked=(${T.picked.toString()})("%s");
function render(){var list=document.getElementById("list"),jumps=document.getElementById("jumps");list.innerHTML="";jumps.innerHTML="";
SL.forEach(function(s,i){jumps.appendChild(el("a",{href:"#slot-"+s.id,"data-id":s.id,text:(i+1)+". "+s.title,onclick:function(ev){ev.preventDefault();var t=document.getElementById("slot-"+s.id);if(t)t.scrollIntoView({behavior:"smooth",block:"start"})}}));
var meta=el("dl",{class:"meta"},[s.where?el("dt",{text:T.where}):null,s.where?el("dd",{text:s.where}):null,s.kind?el("dt",{text:T.kind}):null,s.kind?el("dd",{text:s.kind}):null,s.now?el("dt",{text:T.now}):null,s.now?el("dd",{text:s.now}):null]);
var words=s.owner?el("p",{class:"words"},[el("b",{text:T.words}),s.owner]):null;
var note=s.note?el("p",{class:"words",style:"border-left-color:#c7c7d1;background:#f6f6f8"},[el("b",{text:T.note}),s.note]):null;
var pend=/대기|waiting/i.test(s.status)?el("p",{class:"pending",text:s.status}):null;
var shots=s.shots.length?el("div",{class:"shots"},s.shots.map(function(src,n){return el("figure",{},[el("button",{"aria-label":T.shotCap,onclick:function(){var lb=document.getElementById("lb");document.getElementById("lbimg").src=src;lb.hidden=false}},[el("img",{src:src,alt:T.shotCap,loading:n?"lazy":"eager"})]),el("figcaption",{text:T.shotCap})])})):null;
var ours=s.pick?el("p",{class:"ourpick"},[el("b",{text:T.ourPick+": "+s.pick+" "}),s.pickWhy?"— "+s.pickWhy:""]):null;
var opts=el("div",{class:"opts"},s.options.map(function(o){var sk=o.sketch?el("div",{class:"sketch",role:"img","aria-label":T.sketch+": "+o.title},[el("div",{html:o.sketch}),/스케치|sketch/i.test(o.sketch)?null:el("span",{class:"tag",text:T.sketch})]):null;
var dl=el("dl",{class:"o-dl"},[o.shows?el("dt",{text:T.shows}):null,o.shows?el("dd",{text:o.shows}):null,o.why?el("dt",{text:T.why}):null,o.why?el("dd",{text:o.why}):null,(o.get||o.howLabel)?el("dt",{text:T.get}):null,(o.get||o.howLabel)?el("dd",{},[o.howLabel?el("span",{class:"how",text:o.howLabel}):null,o.get]):null,o.size?el("dt",{text:T.size}):null,o.size?el("dd",{text:o.size}):null]);
var btn=el("button",{class:"pickbtn","aria-pressed":"false",onclick:function(){if(S.choice[s.id]===o.key)delete S.choice[s.id];else S.choice[s.id]=o.key;save()}});
return el("article",{class:"opt","data-key":o.key},[el("div",{class:"o-head"},[el("span",{class:"o-key",text:o.key}),el("span",{class:"o-title",text:o.title}),s.pick===o.key?el("span",{class:"badge",text:T.pickBadge}):null]),sk,dl,btn])}));
var ta=el("textarea",{id:"other-"+s.id,placeholder:T.otherPh});ta.value=S.other[s.id]||"";ta.addEventListener("input",function(){if(ta.value.trim())S.other[s.id]=ta.value;else delete S.other[s.id];save()});
var other=el("div",{class:"other"},[el("label",{for:"other-"+s.id,text:T.other}),ta]);
list.appendChild(el("section",{class:"slot",id:"slot-"+s.id,"aria-labelledby":"t-"+s.id},[el("div",{class:"s-head"},[el("span",{class:"s-num",text:String(i+1)}),el("h2",{class:"s-title",id:"t-"+s.id,text:s.title}),el("span",{class:"chip"})]),meta,words,note,pend,shots,ours,opts,other]))});status()}
function exportJson(){var o={date:new Date().toISOString().slice(0,10),decisions:SL.filter(function(s){return S.choice[s.id]||S.other[s.id]}).map(function(s){var c=S.choice[s.id]||null,opt=s.options.find(function(x){return x.key===c});return {id:s.id,title:s.title,choice:c,choice_title:opt?opt.title:"",other:S.other[s.id]||"",agent_pick:s.pick||null}}),undecided:SL.filter(function(s){return !S.choice[s.id]}).map(function(s){return s.id})};return JSON.stringify(o,null,2)}
var msg=document.getElementById("msg"),io=document.getElementById("io"),iot=document.getElementById("iotext"),apply=document.getElementById("apply");
document.getElementById("export").onclick=function(){var t=exportJson();io.hidden=false;apply.hidden=true;iot.readOnly=true;iot.value=t;var done=function(ok){msg.textContent=ok?T.copied:T.blocked;if(!ok){iot.focus();iot.select()}};try{navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)})}catch(e){done(false)}};
document.getElementById("import").onclick=function(){io.hidden=false;apply.hidden=false;iot.readOnly=false;iot.value="";msg.textContent="";iot.focus()};
apply.onclick=function(){try{fromJson(JSON.parse(iot.value));save();render();io.hidden=true}catch(e){msg.textContent=T.bad}};
document.getElementById("lbclose").onclick=function(){document.getElementById("lb").hidden=true};
document.getElementById("lb").onclick=function(e){if(e.target.id==="lb")e.currentTarget.hidden=true};
document.addEventListener("keydown",function(e){if(e.key==="Escape")document.getElementById("lb").hidden=true});
load();render();
</script></body></html>`
writeFileSync(join(out, "index.html"), html)
for (const w of warnings) console.warn("warning: " + w)
console.log(`wrote ${join(out, "index.html")}: ${slots.length} slots (${slots.map((s) => `${s.id} ${s.options.length} options${s.shots.length ? "" : " no shot"}`).join(", ")})`)
