// The part board: one part of a page (a diagram, a card row, a form) in many versions side by side, each inside the
// real section, at a computer width and a phone width, for the owner to pin, note and mix (skills/part-variations).
//   node part-board.mjs <project> --part <name> [--entries <dir>] [--out <dir>] [--home <url>] [--anchor <id>]
//     [--title "…"] [--kit <dir>]
// Reads <entries> (default <project>/site/src/parts/<part>/):
//   v01.tsx … vNN.tsx  each exports a default component (the version) and starts with three comment lines the board
//                      shows to the owner, plain words, no library names:
//                        // @name 고리 위를 도는 점
//                        // @say 파란 점이 고리를 따라 돌며 지나가는 칸에 불이 켜져요.
//                        // @moving yes            (yes: the board offers replay, slow and pause for it)
//                        // @from trionn의 옆으로 가는 띠 + family의 튐(0.45, 0.25초)
//                                                  (where its structure and motion came from, shown on the card as
//                                                  "가져온 곳"; "새로 지은 모양" when nothing measured is behind it)
//   frame.tsx          default export Frame({ children }): the real section around a version, with the page's own
//                      styles and tokens (no nav or footer), so every version is seen where it will live
//   brief.md           optional: the one line the part must say, shown at the top of the board
// Writes <out> (default <project>/.design/parts/<part>/board/): index.html (the board, plain HTML, no packages) and
// frame/index.html (every version in one page built by build.mjs; the board loads it with ?v=<nn> in iframes, 1440
// and 390 wide, scaled to fit). Everything the board needs is under <out>, so the folder publishes as it is.
//   --no-home     draft board: no staging build yet, so 페이지에서 보기 says it opens after the pick
//   --home <url>  the staging home page; each version gets "페이지에서 보기" = <url>?part=<part>:<n>#<anchor>, which the
//                 project's staging build must honour (and its production build must not: see the skill). Default: the
//                 project's site/staging/index.html, relative to <out> (works from disk; pass the published staging
//                 address when the board is published).
//   --mode small  a small component (a button, a chip, a toggle): small frames (520×320 at computer width, 390×280 at
//                 phone width) and each version three times side by side, 기본 / 마우스 올렸을 때 / 눌렀을 때. The frame page
//                 passes state="rest" | "hover" | "press" to the version and to frame.tsx (from ?state=); a version puts
//                 data-state={state} on its root and styles [data-state=hover] / [data-state=press] beside its real
//                 :hover / :active, so the still states show what the mouse would do and the rest frame still answers it.
//   --scroll      a part driven by scroll position (a pinned first screen, a line that fills as you scroll): frames keep
//                 the window height (900 and 844) instead of growing, so the part scrolls inside its frame by wheel, and
//                 each card gets "스크롤해 보기" (다시 보기 does it too): the frame scrolls itself top to bottom and back
//                 in about 4 s (PART_SCROLL in preview-head.mjs).
//   --mode page   a thing that spans the page (the menu, how sections move, the loader): each card's frames load the
//                 staging home itself, <home>?part=<part>:<n>, at 1440×900 and 390×844, scrollable, with the same
//                 "스크롤해 보기". Needs --home (the staging build carries PART_SCROLL; copy site/staging into the board
//                 folder and pass --home site/index.html so the folder publishes whole). No frame page is built.
// Board state (pins, notes, the 섞기 note) lives in the address (#s=…) as in gallery.mjs, and "복사" gives the JSON for
// .design/parts/<part>.json. Motion controls message every frame at once: replay (remount, so all start together),
// slow (0.25×: every Web Animation's playbackRate and GSAP's global timeline), pause.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync, cpSync } from "node:fs"
import { join, resolve, relative, dirname, sep } from "node:path"
import { execFileSync } from "node:child_process"
import { findDesignDir, readConfig } from "./deps.mjs"
import { PREVIEW_MOTION } from "./preview-head.mjs"

const args = process.argv.slice(2)
const VALUED = ["--mode", "--part", "--entries", "--out", "--home", "--anchor", "--title", "--kit"]
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined)
const project = resolve(args.find((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1])) ?? ".")
const part = opt("--part")
if (!part || !/^[a-z0-9-]+$/.test(part)) { console.error("--part <name> (kebab-case, e.g. fde-loop)"); process.exit(1) }
const design = findDesignDir(project) ?? join(project, ".design")
const entries = resolve(opt("--entries") ?? join(project, "site/src/parts", part))
const out = resolve(opt("--out") ?? join(design, "parts", part, "board"))
const kitDir = opt("--kit") ?? join(design, "kit")
const config = readConfig(kitDir)
const anchor = opt("--anchor") ?? ""
const kit = dirname(new URL(import.meta.url).pathname)
const mode = opt("--mode") ?? "part"
if (!["part", "small", "page"].includes(mode)) { console.error("--mode small | page (leave it out for an ordinary part)"); process.exit(1) }
const scroll = args.includes("--scroll") || mode === "page"
if (mode === "small" && scroll) { console.error("--scroll is for parts that fill a screen, not --mode small"); process.exit(1) }
const noHome = args.includes("--no-home")
if (mode === "page" && (noHome || !opt("--home"))) { console.error("--mode page needs --home <staging home> (e.g. a copy of site/staging inside the board folder: --home site/index.html)"); process.exit(1) }

const files = existsSync(entries) ? readdirSync(entries).filter((f) => /^v\d+\.tsx$/.test(f)).sort() : []
if (!files.length) { console.error(`no versions (v01.tsx …) in ${entries}`); process.exit(1) }
if (mode !== "page" && !existsSync(join(entries, "frame.tsx"))) { console.error(`no ${join(entries, "frame.tsx")} (the real section around a version)`); process.exit(1) }
const warnings = []
const versions = files.map((f) => {
  const src = readFileSync(join(entries, f), "utf8")
  const tag = (k) => (src.match(new RegExp(`^//\\s*@${k}\\s+(.+)$`, "m"))?.[1] ?? "").trim()
  const n = Number(f.match(/\d+/)[0])
  if (!tag("say")) warnings.push(`${f}: no "// @say" line, so the board shows no plain line for it`)
  if (!tag("from")) warnings.push(`${f}: no "// @from" line, so the board cannot say where its structure and motion came from (write "새로 지은 모양" if nothing measured is behind it)`)
  return { id: String(n).padStart(2, "0"), n, file: f, name: tag("name") || f, say: tag("say"), from: tag("from"), moving: /^(yes|true|예)$/i.test(tag("moving")) }
})
const brief = existsSync(join(entries, "brief.md")) ? readFileSync(join(entries, "brief.md"), "utf8").trim().split("\n")[0] : ""

// 1. The frame page: every version in one bundle, picked by ?v=, inside the project's Frame. Built inside the project
// (so the kit, "@assets" and the project's own imports resolve as they do for its pages), then copied to <out>/frame.
const build = join(design, "parts", part, "frame-build")
if (mode === "page") rmSync(join(out, "frame"), { recursive: true, force: true })
else {
rmSync(build, { recursive: true, force: true })
mkdirSync(join(build, "src"), { recursive: true })
const imp = (p) => JSON.stringify(p.split(sep).join("/"))
writeFileSync(join(build, "src/main.tsx"), `// Generated by kit/part-board.mjs; do not edit.
import { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import gsap from "gsap"
import Frame from ${imp(join(entries, "frame.tsx"))}
${versions.map((v) => `import V${v.id} from ${imp(join(entries, v.file))}`).join("\n")}
const VS: Record<string, any> = { ${versions.map((v) => `"${v.id}": V${v.id}`).join(", ")} }
const q = new URLSearchParams(location.search)
const id = q.get("v") || "${versions[0].id}"
// --mode small: which still state to show ("rest" | "hover" | "press"); the version and the frame both get it.
const st = ["hover", "press"].includes(q.get("state") || "") ? q.get("state") : "rest"
let rate = 1, paused = false
;(window as any).__dmGsap = gsap // for checks: the board's 느리게 and 멈춤 act on gsap.globalTimeline
function apply() {
  try { gsap.globalTimeline.timeScale(rate); paused ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume() } catch (e) {}
  try { document.getAnimations().forEach((a) => { a.playbackRate = rate; if (paused && a.playState === "running") a.pause(); if (!paused && a.playState === "paused") a.play() }) } catch (e) {}
}
setInterval(apply, 200)
// The board grows a frame to its content, capped at twice its first height: a section sized to the window (100vh,
// 132vh) would otherwise grow with its frame without end (run 3 hero v05, 2026-12-15: a frame 17 million px tall, blank).
function report() { parent.postMessage({ dmPartFrame: true, v: id, w: innerWidth, h: Math.ceil(document.documentElement.scrollHeight) }, "*") }
function App() {
  const [k, setK] = useState(0)
  useEffect(() => {
    const on = (e: MessageEvent) => { const d = e.data || {}; if (!d.dmPart) return
      if (d.dmPart === "replay") { paused = false; setK((x) => x + 1) }
      if (d.dmPart === "rate") rate = Number(d.rate) || 1
      if (d.dmPart === "pause") paused = !!d.on
      apply() }
    addEventListener("message", on)
    const ro = new ResizeObserver(report); ro.observe(document.body); report()
    return () => { removeEventListener("message", on); ro.disconnect() }
  }, [])
  const C = VS[id]
  return C ? <Frame key={k} state={st}><C state={st} /></Frame> : <p>no version {id}</p>
}
createRoot(document.getElementById("root")!).render(<App />)
`)
execFileSync("node", [join(kit, "build.mjs"), build, "--board", "--kit", kitDir, "--title", `${part} frame`], { stdio: "inherit" })
rmSync(join(out, "frame"), { recursive: true, force: true })
mkdirSync(join(out, "frame"), { recursive: true })
cpSync(join(build, "index.html"), join(out, "frame/index.html"))
if (existsSync(join(build, "media"))) cpSync(join(build, "media"), join(out, "frame/media"), { recursive: true })
}

// 2. The board page.
const home = noHome ? "" : (opt("--home") ?? relative(out, join(project, "site/staging/index.html")).split(sep).join("/"))
const T = {
  title: opt("--title") ?? `부품별 시안: ${part}`,
  lead: "같은 자리에 들어갈 모양들이에요. 마음에 드는 것에 핀을 꽂아 주세요.",
  brief: "이 부품이 말해야 하는 것", replay: "다시 보기", slow: "느리게", normal: "보통 속도", pause: "멈춤", play: "계속", reduced: "움직임 줄인 화면", full: "움직이는 화면",
  from: "가져온 곳", noFrom: "적혀 있지 않음", pin: "핀", unpin: "핀 해제", page: "페이지에서 보기", desk: "컴퓨터 1440", phone: "휴대폰 390", deskS: "컴퓨터 화면", phoneS: "휴대폰 화면", scroll: "스크롤해 보기",
  states: { rest: "기본", hover: "마우스 올렸을 때", press: "눌렀을 때" }, moving: "움직임 있음", still: "움직임 없음",
  note: "좋은 점, 아쉬운 점", more: "메모", mix: "섞기", mixHint: "예: 2번 모양에 5번 움직임", copy: "복사", paste: "붙여 넣기", apply: "불러오기",
  copied: "복사했습니다. 채팅에 붙여 넣어 주세요.", blocked: "복사가 막혀 있습니다. 아래 글을 선택해 복사해 주세요.", bad: "읽지 못했습니다.",
  saved: "핀과 메모는 이 주소에 담겨 있어 새로고침해도 남습니다.", n: "번",
}
// Motion controls only where something moves: a board of still buttons shows just 복사 and 붙여 넣기.
const moves = versions.some((v) => v.moving)
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")
const accent = config.accent || "#3b5bdb"
const html = `<!doctype html><html lang="${esc(config.lang || "ko")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="dm-page" content="board"><title>${esc(T.title)}</title>${PREVIEW_MOTION}
<style>
:root{--bg:#f5f5f7;--fg:#16161e;--muted:#5f5f6c;--card:#fff;--line:rgba(20,20,40,.12);--frame:#e9e9ee;--accent:${esc(accent)};--on-accent:#fff;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#111116;--fg:#ececf2;--muted:#a3a3b2;--card:#1b1b22;--line:rgba(255,255,255,.13);--frame:#26262e;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#111116;--fg:#ececf2;--muted:#a3a3b2;--card:#1b1b22;--line:rgba(255,255,255,.13);--frame:#26262e;color-scheme:dark}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;word-break:keep-all;overflow-wrap:break-word}
body{overflow-x:hidden}
header{max-width:1360px;margin:0 auto;padding:28px 16px 4px}h1{margin:0 0 6px;font-size:26px;letter-spacing:-.02em}header p{margin:0 0 6px;color:var(--muted);max-width:78ch}
.brief{margin:12px 0 0;padding:12px 16px;border-radius:12px;background:var(--card);border:1px solid var(--line);max-width:78ch}.brief b{display:block;font-size:12.5px;color:var(--muted);font-weight:700;margin-bottom:2px}
.bar{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.bar-in{max-width:1360px;margin:0 auto;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button,.btn{min-height:36px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--fg);font:600 13.5px/1 inherit;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;white-space:nowrap}
button.on{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.sp{flex:1}
.mix{max-width:1360px;margin:14px auto 0;padding:0 16px;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:6px 12px}.mix label{font-weight:700}
.mix textarea{min-height:40px;height:40px}details.brief summary{cursor:pointer;color:var(--muted);font-size:13px}
.mix textarea,.note{width:100%;min-height:52px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:inherit;background:var(--card);color:var(--fg);resize:vertical}
.io{max-width:1360px;margin:8px auto 0;padding:0 16px}.io[hidden]{display:none}.io textarea{width:100%;height:150px;border:1px solid var(--line);border-radius:10px;padding:10px;font:12px/1.4 ui-monospace,monospace;background:var(--card);color:var(--fg)}.msg{color:var(--accent);font-size:13px;min-height:1.4em;margin-top:4px}
main{max-width:1360px;margin:0 auto;padding:16px;display:grid;gap:22px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px 16px;display:grid;gap:12px;min-width:0;grid-template-columns:minmax(0,1fr)}
.info{display:flex;flex-direction:column;gap:10px;min-width:0}.acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
@media (min-width:1100px){.card{grid-template-columns:minmax(0,290px) minmax(0,1fr);gap:20px}.note{min-height:70px}}
.card.pinned{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 20%,transparent)}
.head{display:flex;align-items:baseline;gap:8px}.num{flex:none;font-weight:800;color:var(--accent);font-size:17px}.name{font-weight:700;font-size:17px;min-width:0}
.tag{font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:2px 8px}
.say{margin:0;color:var(--muted);font-size:14px}.more{display:flex;flex-direction:column;gap:8px;flex:1}.more[hidden]{display:none}.acts .ghost{border-color:transparent;background:transparent;color:var(--muted)}
.from{margin:0;font-size:13.5px;color:var(--muted)}.from b{color:var(--fg);font-weight:700;margin-right:6px}.from.none{color:#b4232a}
.frames{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.29fr);gap:14px;align-items:start}
.fr{min-width:0}.fr small{display:block;color:var(--muted);font-size:12px;margin-bottom:4px}
.box{position:relative;overflow:hidden;border-radius:10px;background:var(--frame);border:1px solid var(--line)}
.states{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.grp{display:grid;gap:4px;min-width:0}.grp>small{color:var(--fg);font-weight:700;font-size:12.5px}.grp.p .states{max-width:75%}
.frames.small{grid-template-columns:minmax(0,1fr);gap:12px}
.box iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#fff}
@media (max-width:760px){.frames{grid-template-columns:minmax(0,1fr)}.fr.p{max-width:260px}.grp.p .states{max-width:none}.states .fr.p{max-width:none}}
</style></head><body>
<header><h1>${esc(T.title)}</h1><p>${esc(T.lead)}</p>${brief ? `<details class="brief"><summary>${esc(T.brief)}</summary>${esc(brief)}</details>` : ""}</header>
<div class="bar"><div class="bar-in">${moves || scroll ? `<button id="replay">↻ ${esc(T.replay)}</button>` : ""}${mode === "page" || !moves ? "" : `<button id="slow">${esc(T.slow)}</button><button id="pause">${esc(T.pause)}</button><button id="red">${esc(T.reduced)}</button>`}<span class="sp"></span><button id="copy">${esc(T.copy)}</button><button id="paste">${esc(T.paste)}</button></div></div>
<div class="io" id="io" hidden><textarea id="iot" spellcheck="false"></textarea><button id="apply" hidden>${esc(T.apply)}</button><div class="msg" id="msg" aria-live="polite"></div></div>
<div class="mix"><label for="mixt">${esc(T.mix)}</label><textarea id="mixt" placeholder="${esc(T.mixHint)}"></textarea></div>
<main id="list"></main>
<script>
var V=${JSON.stringify(versions).replace(/</g, "\\u003c")},T=${JSON.stringify(T).replace(/</g, "\\u003c")},PART=${JSON.stringify(part)},HOME=${JSON.stringify(home)},ANCHOR=${JSON.stringify(anchor)},MODE=${JSON.stringify(mode)},SCROLL=${scroll},BRIEF=${JSON.stringify(brief).replace(/</g, "\\u003c")};
var S={pins:[],notes:{},mix:""},rate=1,paused=false,reducedView=false,H={};
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"")}
function dec(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return JSON.parse(decodeURIComponent(escape(atob(s))))}
var KEY="design-mode-part-board:"+location.pathname;
function load(){var m=/[#&]s=([^&]+)/.exec(location.hash);if(m){try{Object.assign(S,dec(m[1]));return}catch(e){}}try{var x=localStorage.getItem(KEY);if(x)Object.assign(S,JSON.parse(x))}catch(e){}}
function save(){var h="#s="+enc(S);try{history.replaceState(null,"",h)}catch(e){}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function pinned(id){return S.pins.indexOf(id)>=0}
function el(t,a,c){var e=document.createElement(t);for(var k in a||{}){if(k==="text")e.textContent=a[k];else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}(c||[]).forEach(function(x){x&&e.appendChild(typeof x==="string"?document.createTextNode(x):x)});return e}
function src(v,st){if(MODE==="page")return HOME+(HOME.indexOf("?")<0?"?":"&")+"part="+PART+":"+v.n;return "frame/index.html?v="+v.id+(st&&st!=="rest"?"&state="+st:"")+(reducedView?"&motion=reduced":"")}
function frame(v,w,h,cls,label,st){var f=el("iframe",{src:src(v,st),width:w,height:h,title:v.n+T.n+" "+label,loading:"eager","data-w":w,"data-v":v.id,"data-state":st||"rest"});f.style.width=w+"px";f.style.height=h+"px";return el("div",{class:"fr "+cls},[el("small",{text:label}),el("div",{class:"box","data-w":w,"data-h0":h},[f])])}
function frames(v){if(MODE!=="small")return el("div",{class:"frames"},[frame(v,1440,900,"d",T.desk),frame(v,390,844,"p",T.phone)]);var g=function(w,h,cls,label){return el("div",{class:"grp "+cls},[el("small",{text:label}),el("div",{class:"states"},["rest","hover","press"].map(function(st){return frame(v,w,h,cls,T.states[st],st)}))])};return el("div",{class:"frames small"},[g(520,320,"d",T.deskS),g(390,280,"p",T.phoneS)])}
function cardFrames(v){return document.querySelectorAll('.card iframe[data-v="'+v.id+'"]')}
function scrollAll(fs){fs.forEach(function(f){try{f.contentWindow.postMessage({dmPart:"scroll"},"*")}catch(e){}})}
function replayAll(fs){if(MODE==="page"){fs.forEach(function(f){f.dataset.scrollOnLoad="1";f.src=f.src});return}fs.forEach(function(f){try{f.contentWindow.postMessage({dmPart:"replay"},"*")}catch(e){}});if(SCROLL)setTimeout(function(){scrollAll(fs)},600)}
function fit(){document.querySelectorAll(".box").forEach(function(b){var f=b.firstChild,w=+b.dataset.w,s=b.clientWidth/w,h=+(f.dataset.h||b.dataset.h0);f.style.height=h+"px";f.style.transform="scale("+s+")";b.style.height=Math.ceil(h*s)+"px"})}
addEventListener("message",function(e){var d=e.data||{};if(!d.dmPartFrame||MODE!=="part"||SCROLL)return;document.querySelectorAll('iframe[data-v="'+d.v+'"]').forEach(function(f){if(f.contentWindow!==e.source)return;var cap=2*(+f.getAttribute("height")||900),h=Math.min(d.h,cap);if(h>(+f.dataset.h||0)){f.dataset.h=h;fit()}})});
addEventListener("resize",fit);
function send(m){document.querySelectorAll("iframe").forEach(function(f){try{f.contentWindow.postMessage(m,"*")}catch(e){}})}
function render(){var list=document.getElementById("list");list.innerHTML="";V.forEach(function(v){
var pin=el("button",{class:pinned(v.id)?"on":"","aria-pressed":String(pinned(v.id)),onclick:function(){if(pinned(v.id))S.pins=S.pins.filter(function(x){return x!==v.id});else S.pins.push(v.id);save();render()},text:pinned(v.id)?"★ "+T.unpin:"☆ "+T.pin});
var go=HOME?el("a",{class:"btn",href:HOME+(HOME.indexOf("?")<0?"?":"&")+"part="+PART+":"+v.n+(ANCHOR?"#"+ANCHOR:""),target:"_blank",rel:"noopener",text:T.page+" ↗"}):null;
var one=(v.moving||MODE==="page"||SCROLL)?el("button",{onclick:function(){replayAll(cardFrames(v))},text:"↻ "+T.replay}):null;
var sc=SCROLL?el("button",{onclick:function(){scrollAll(cardFrames(v))},text:"↕ "+T.scroll}):null;
var note=el("textarea",{class:"note",placeholder:T.note,"aria-label":v.n+T.n+" "+T.note});note.value=S.notes[v.id]||"";note.addEventListener("input",function(){S.notes[v.id]=note.value;save()});
list.appendChild(el("article",{class:"card"+(pinned(v.id)?" pinned":""),id:"v"+v.id},[el("div",{class:"info"},[el("div",{class:"head"},[el("span",{class:"num",text:v.n+T.n}),el("span",{class:"name",text:v.name})]),v.say?el("p",{class:"say",text:v.say}):null,el("div",{class:"acts"},[pin,one,MODE==="page"?null:go,el("button",{class:"ghost",onclick:function(e){var m=e.target.closest(".info").querySelector(".more");m.hidden=!m.hidden},text:T.more})]),el("div",(pinned(v.id)||S.notes[v.id])?{class:"more"}:{class:"more",hidden:""},[note,MODE==="page"?go:null,el("p",{class:"from"+(v.from?"":" none")},[el("b",{text:T.from}),v.from||T.noFrom])])]),frames(v)]))});
document.querySelectorAll(".card iframe").forEach(function(f){f.addEventListener("load",function(){try{f.contentWindow.postMessage({dmPart:"rate",rate:rate},"*");f.contentWindow.postMessage({dmPart:"pause",on:paused},"*")}catch(e){}if(f.dataset.scrollOnLoad){delete f.dataset.scrollOnLoad;setTimeout(function(){scrollAll([f])},1500)}})});fit()}
function exportJson(){var o={part:PART,date:new Date().toISOString().slice(0,10),board:location.pathname.split("/").slice(-3).join("/"),brief:BRIEF,picks:S.pins.map(function(id){var v=V.find(function(x){return x.id===id})||{};return{id:id,n:v.n,name:v.name,say:v.say,from:v.from,file:v.file,owner_words:S.notes[id]||""}}),mix:S.mix||"",notes_on_unpinned:Object.keys(S.notes).filter(function(id){return S.notes[id]&&!pinned(id)}).map(function(id){var v=V.find(function(x){return x.id===id})||{};return{id:id,n:v.n,name:v.name,owner_words:S.notes[id]}})};return JSON.stringify(o,null,2)}
function fromJson(j){S.pins=(j.picks||[]).map(function(p){return p.id});S.notes={};(j.picks||[]).concat(j.notes_on_unpinned||[]).forEach(function(p){if(p.owner_words)S.notes[p.id]=p.owner_words});S.mix=j.mix||""}
var io=document.getElementById("io"),iot=document.getElementById("iot"),msg=document.getElementById("msg"),ap=document.getElementById("apply"),mixt=document.getElementById("mixt");
document.getElementById("copy").onclick=function(){var t=exportJson();io.hidden=false;ap.hidden=true;iot.readOnly=true;iot.value=t;var done=function(ok){msg.textContent=ok?T.copied:T.blocked;if(!ok){iot.focus();iot.select()}};try{navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)})}catch(e){done(false)}};
document.getElementById("paste").onclick=function(){io.hidden=false;ap.hidden=false;iot.readOnly=false;iot.value="";msg.textContent="";iot.focus()};
ap.onclick=function(){try{fromJson(JSON.parse(iot.value));save();mixt.value=S.mix;render();io.hidden=true}catch(e){msg.textContent=T.bad}};
mixt.addEventListener("input",function(){S.mix=mixt.value;save()});
var rb=document.getElementById("replay");if(rb)rb.onclick=function(){paused=false;var p=document.getElementById("pause");if(p){p.textContent=T.pause;p.className="";send({dmPart:"pause",on:false})}replayAll(document.querySelectorAll(".card iframe"))};
if(document.getElementById("slow")){document.getElementById("slow").onclick=function(){rate=rate===1?0.25:1;this.className=rate===1?"":"on";this.textContent=rate===1?T.slow:T.normal;send({dmPart:"rate",rate:rate})};
document.getElementById("pause").onclick=function(){paused=!paused;this.className=paused?"on":"";this.textContent=paused?T.play:T.pause;send({dmPart:"pause",on:paused})};
document.getElementById("red").onclick=function(){reducedView=!reducedView;this.className=reducedView?"on":"";this.textContent=reducedView?T.full:T.reduced;document.querySelectorAll(".card iframe").forEach(function(f){delete f.dataset.h;var v=V.find(function(x){return x.id===f.dataset.v});f.src=src(v,f.dataset.state)});fit()}}
load();mixt.value=S.mix||"";render();
</script></body></html>`
mkdirSync(out, { recursive: true })
writeFileSync(join(out, "index.html"), html)
for (const w of warnings) console.warn("warning: " + w)
console.log(`wrote ${join(out, "index.html")} (${mode}${scroll && mode !== "page" ? ", scroll" : ""}): ${versions.length} versions of ${part} (${versions.map((v) => v.id + (v.moving ? "*" : "")).join(" ")}; * moves), ${mode === "page" ? "frames load the staging home" : `frame ${(readFileSync(join(out, "frame/index.html")).length / 1024).toFixed(0)} KB`}; 페이지에서 보기 -> ${home ? home + "?part=" + part + ":<n>" : "off (--no-home)"}`)
