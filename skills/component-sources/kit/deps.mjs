// Where a project's packages live. The pack (this folder included) is read-only: nothing here is ever installed into
// it. Every project gets its own folder, <project>/.design/kit/, with a package.json of exact versions, its lockfile
// and its node_modules; build.mjs, fetch.mjs and library/build.mjs all resolve React, ui-sdk, GSAP and esbuild from
// there, so two projects (or two sessions) never change each other's packages and a rerun installs the same tree.
//   project/package.json + package-lock.json  the starting set every kit folder is created from (one copy, one lock)
//   <project>/.design/kit/config.json         per-project settings: { "lang", "locale", "accent", "partNames", "reducedMotion" }
import { createRequire } from "node:module"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from "node:fs"
import { join, resolve, dirname, basename } from "node:path"

export const PACK_KIT = dirname(new URL(import.meta.url).pathname)
const TEMPLATE = join(PACK_KIT, "project")

/** The project's .design folder for a path inside it (or the folder holding .design), or null. */
export function findDesignDir(from) {
  for (let d = resolve(from); d !== dirname(d); d = dirname(d)) {
    if (basename(d) === ".design") return d
    if (existsSync(join(d, ".design")) && statSync(join(d, ".design")).isDirectory()) return join(d, ".design")
  }
  return null
}

/** The kit folder for a build: --kit <dir>, DM_KIT, or <project>/.design/kit. Never inside the pack. */
export function kitDirFor(from, explicit) {
  const pick = explicit ?? process.env.DM_KIT
  const dir = pick ? resolve(pick) : (() => { const d = findDesignDir(from); return d && join(d, "kit") })()
  if (!dir) throw new Error(`no .design folder above ${from}: pass --kit <folder> (for example <project>/.design/kit)`)
  // The pack's skills are code, not a place for packages (library/.kit, the docs page's own folder, is outside skills/).
  if ((dir + "/").startsWith(resolve(PACK_KIT, "../..") + "/"))
    throw new Error(`refusing to install packages inside the pack's skills (${dir}); pass --kit <folder outside them>`)
  return dir
}

const npm = (dir, args) => execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", [...args, "--no-audit", "--no-fund", "--loglevel=error"], { cwd: dir, stdio: ["ignore", "inherit", "inherit"] })

/** Creates the kit folder from the template on first use and installs it (npm ci from the lockfile). */
export function ensureKit(kitDir) {
  mkdirSync(kitDir, { recursive: true })
  const pkg = join(kitDir, "package.json"), lock = join(kitDir, "package-lock.json")
  if (!existsSync(pkg)) {
    copyFileSync(join(TEMPLATE, "package.json"), pkg)
    copyFileSync(join(TEMPLATE, "package-lock.json"), lock)
    if (!existsSync(join(kitDir, ".gitignore"))) writeFileSync(join(kitDir, ".gitignore"), "node_modules/\n")
    console.error(`kit: created ${kitDir} (package.json + lockfile from the pack's template)`)
  }
  const marker = join(kitDir, "node_modules/.package-lock.json")
  const stale = !existsSync(marker) || statSync(marker).mtimeMs < Math.max(statSync(pkg).mtimeMs, existsSync(lock) ? statSync(lock).mtimeMs : 0)
  if (stale) { console.error(`kit: installing in ${kitDir}`); npm(kitDir, existsSync(lock) ? ["ci"] : ["install"]) }
  // A run from before this folder existed listed its packages in .design/components/packages.txt; carry them over once.
  const legacy = join(kitDir, "../components/packages.txt")
  if (existsSync(legacy)) {
    const want = readFileSync(legacy, "utf8").split(/\s+/).filter(Boolean)
    const missing = want.filter((p) => !hasPackage(kitDir, p.replace(/(.)@.*$/, "$1")))
    if (missing.length) addPackages(kitDir, missing)
  }
  return kitDir
}

export function readKitPackage(kitDir) { return JSON.parse(readFileSync(join(kitDir, "package.json"), "utf8")) }
export function hasPackage(kitDir, name) {
  const p = readKitPackage(kitDir)
  return !!(p.dependencies?.[name] || p.devDependencies?.[name])
}

/** Adds packages at exact versions (package.json and lockfile both change), skipping ones the kit already has. */
export function addPackages(kitDir, specs) {
  const todo = [...new Set(specs)].filter((s) => !hasPackage(kitDir, s.replace(/(.)@.*$/, "$1")))
  if (!todo.length) return []
  console.error(`kit: adding ${todo.join(" ")} to ${kitDir}`)
  npm(kitDir, ["install", "--save-exact", ...todo])
  return todo
}

/** require() from the kit folder (esbuild, postcss, tailwind). */
export const kitRequire = (kitDir) => createRequire(join(kitDir, "package.json"))

/** Per-project settings with neutral defaults. The owner works in Korean, so the default locale is "ko". */
export function readConfig(kitDir) {
  const f = kitDir && join(kitDir, "config.json")
  const c = f && existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}
  // reducedMotion: what the production site does when the visitor's system asks for reduced motion. "follow" (the
  // default) honours it; "show" keeps the site's motion, only on the owner's recorded words, written in DESIGN.md.
  const reducedMotion = c.reducedMotion ?? "follow"
  if (!["follow", "show"].includes(reducedMotion)) throw new Error(`${f}: "reducedMotion" must be "follow" or "show", not ${JSON.stringify(reducedMotion)}`)
  return { lang: c.lang ?? c.locale ?? "ko", locale: c.locale ?? c.lang ?? "ko", accent: c.accent ?? null, partNames: c.partNames ?? {}, reducedMotion }
}
