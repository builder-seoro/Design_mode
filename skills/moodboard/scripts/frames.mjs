// Turn a recording from record.mjs into contact sheets you can read: frames every <step> seconds, twelve to a sheet,
// each frame labelled in red with its recording time and the page's scroll position at that moment (from the log).
// This is how the first site's references were read (frames from the trionn recording, a red label on each); reading
// sheets in order shows what moves while the page holds, what slides in, and where a pinned section starts and ends.
// Usage: node frames.mjs <dir> [step=0.5] [name=recording] [from=0] [to=end]
//   reads <dir>/<name>.webm and <dir>/<name>-log.json -> <dir>/motion/sheet-01.jpg … and <dir>/motion/frames.json
// Needs ffmpeg on PATH. Use a smaller step (0.2) around a moment that changes fast; from/to are seconds.
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { launch } from "./browser.mjs"

const [, , dir, step = "0.5", name = "recording", from = "0", to = ""] = process.argv
if (!dir) { console.error("usage: node frames.mjs <dir> [step] [name] [from] [to]"); process.exit(1) }
const video = join(dir, `${name}.webm`), logFile = join(dir, `${name}-log.json`)
if (!existsSync(video)) { console.error(`no recording at ${video}; run record.mjs first`); process.exit(1) }
const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, "utf8")).log : []
const out = join(dir, "motion"), tmp = join(out, "raw")
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true })

const args = ["-loglevel", "error", "-ss", from]
if (to) args.push("-to", to)
args.push("-i", video, "-vf", `fps=1/${step},scale=720:-1`, join(tmp, "f%04d.jpg"))
execFileSync("ffmpeg", args)

// scroll position at a time: the last logged scrollY at or before it, plus the last non-scroll event as a note
const scrollAt = (t) => { let y = null; for (const e of log) { if (e.t > t) break; const m = /^scrollY (\d+)/.exec(e.event); if (m) y = +m[1] } return y }
const eventAt = (t) => { let n = ""; for (const e of log) { if (e.t > t) break; if (!/^scrollY/.test(e.event)) n = e.event } return n }
const files = readdirSync(tmp).filter((f) => f.endsWith(".jpg")).sort()
const frames = files.map((f, i) => { const t = +(+from + i * +step).toFixed(2); return { file: f, t, scrollY: scrollAt(t), note: eventAt(t) } })
const mmss = (t) => `${Math.floor(t / 60)}:${String((t % 60).toFixed(1)).padStart(4, "0")}`

const b = await launch(); const p = await b.newPage({ viewport: { width: 1460, height: 900 } })
const PER = 12, sheets = []
for (let s = 0; s * PER < frames.length; s++) {
  const part = frames.slice(s * PER, s * PER + PER)
  const cells = part.map((f) => `<figure><img src="data:image/jpeg;base64,${readFileSync(join(tmp, f.file)).toString("base64")}"><figcaption>${mmss(f.t)}${f.scrollY == null ? "" : ` · y ${f.scrollY}`}</figcaption></figure>`).join("")
  await p.setContent(`<style>body{margin:0;background:#111;display:grid;grid-template-columns:repeat(3,480px);gap:4px;padding:4px;width:fit-content}
    figure{margin:0;position:relative}img{display:block;width:480px}figcaption{position:absolute;left:6px;top:6px;background:#e00;color:#fff;
    font:600 15px/1.2 system-ui,sans-serif;padding:3px 7px;border-radius:4px}</style>${cells}`, { waitUntil: "load" })
  const file = join(out, `sheet-${String(s + 1).padStart(2, "0")}.jpg`)
  await p.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 80 }); sheets.push(file)
}
await b.close()
rmSync(tmp, { recursive: true, force: true })
writeFileSync(join(out, "frames.json"), JSON.stringify({ video: `${name}.webm`, step: +step, from: +from, frames: frames.map(({ file, ...f }) => f), sheets }, null, 1))
console.log(`${frames.length} frames on ${sheets.length} sheets in ${out}`)
