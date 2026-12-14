// Shared by capture.mjs, record.mjs and measure.mjs: one way to start the browser, and one way to tell a reference
// that did not load from one that did. Nothing here is site-specific.
//   PW_CHROMIUM=<path>  use this Chromium binary instead of Playwright's own
//   HTTPS_PROXY         when set, the browser goes through it too (sandboxed sessions route the web through a proxy)
// Playwright is not installed in the pack: it is found in the project (cwd), then in NODE_PATH, then globally.
import { createRequire } from "node:module"
import { join } from "node:path"
import { execSync } from "node:child_process"

function findPlaywright() {
  const roots = [process.cwd(), ...(process.env.NODE_PATH || "").split(":").filter(Boolean).map((d) => join(d, ".."))]
  try { roots.push(join(execSync("npm root -g", { encoding: "utf8" }).trim(), "..")) } catch {}
  for (const r of roots) { try { return createRequire(join(r, "noop.js"))("playwright") } catch {} }
  console.error("playwright not found: install it in the project (npm i -D playwright) or set NODE_PATH to a node_modules that has it")
  process.exit(1)
}
export const { chromium, devices } = findPlaywright()

export async function launch() {
  const opts = {}
  if (process.env.PW_CHROMIUM) opts.executablePath = process.env.PW_CHROMIUM
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy
  if (proxy) opts.proxy = { server: proxy }
  return chromium.launch(opts)
}

// Open the reference. A site the network refuses is reported, never guessed: exit code 2 and one plain line, so the
// moodboard says "could not reach <host>" instead of writing numbers for it.
export async function open(page, url) {
  const blocked = new Set()
  page.on("requestfailed", (r) => { if (/ABORTED/.test(r.failure()?.errorText || "")) return; try { blocked.add(new URL(r.url()).host) } catch {} }) // an aborted request (a video the page stopped) is not a block
  let res
  try { res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 }) }
  catch (e) { unreachable(url, String(e.message || e).split("\n")[0]) }
  if (!res || res.status() >= 400) unreachable(url, `HTTP ${res ? res.status() : "no response"}`)
  return blocked
}

export function unreachable(url, why) {
  console.error(`UNREACHABLE ${url}: ${why}. Do not write numbers for this reference; say in analysis.md that it could not be measured.`)
  process.exit(2)
}
