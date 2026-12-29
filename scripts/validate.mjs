#!/usr/bin/env node
// Structural checks for the plugin. Run: node scripts/validate.mjs
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMPLICIT_ALLOWED = new Set(["setup-design-mode"]);
const MAX_LINES = 500;
const MAX_BYTES = 12000;
const MAX_DESC = 1024;
const errors = [];
const fail = (msg) => errors.push(msg);

const names = readdirSync(SKILLS).filter((n) => statSync(join(SKILLS, n)).isDirectory());

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  return Object.fromEntries(
    m[1].split("\n").map((line) => {
      const i = line.indexOf(":");
      return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^"|"$/g, "")];
    }),
  );
}

// 1. Every skill folder has a well-formed, concise SKILL.md and Codex explicit-only parity where required.
for (const name of names) {
  const dir = join(SKILLS, name);
  const path = join(dir, "SKILL.md");
  if (!NAME.test(name)) fail(`${name}: folder name is not kebab-case`);
  if (!existsSync(path)) { fail(`${name}: missing SKILL.md`); continue; }
  const text = readFileSync(path, "utf8");
  const lines = text.split("\n").length;
  const bytes = Buffer.byteLength(text, "utf8");
  if (lines > MAX_LINES) fail(`${name}: SKILL.md has ${lines} lines (max ${MAX_LINES}; move details to references/)`);
  if (bytes > MAX_BYTES) fail(`${name}: SKILL.md is ${bytes} bytes (max ${MAX_BYTES}; move details to references/)`);
  const fm = frontmatter(text);
  if (!fm) { fail(`${name}: missing frontmatter`); continue; }
  if (fm.name !== name) fail(`${name}: frontmatter name is "${fm.name}"`);
  if (!fm.description) fail(`${name}: missing description`);
  if (fm.description && fm.description.length > MAX_DESC) {
    fail(`${name}: description is ${fm.description.length} chars (max ${MAX_DESC})`);
  }
  const openaiPath = join(dir, "agents", "openai.yaml");
  if (IMPLICIT_ALLOWED.has(name)) {
    if (fm["disable-model-invocation"] === "true") {
      fail(`${name}: onboarding skill should allow implicit invocation`);
    }
  } else {
    if (fm["disable-model-invocation"] !== "true") {
      fail(`${name}: disable-model-invocation must be true`);
    }
    if (!existsSync(openaiPath)) {
      fail(`${name}: missing agents/openai.yaml (required for Codex explicit-only parity)`);
    } else {
      const oy = readFileSync(openaiPath, "utf8");
      if (!/allow_implicit_invocation:\s*false/.test(oy)) {
        fail(`${name}: agents/openai.yaml must set allow_implicit_invocation: false`);
      }
    }
  }
  // 2. Every **bold-name** skill reference points at a real skill.
  for (const [, ref] of text.matchAll(/\*\*([a-z0-9-]+)\*\* skill/g)) {
    if (!names.includes(ref)) fail(`${name}: references unknown skill "${ref}"`);
  }
  // 2b. Every relative `references/<file>` mention inside SKILL.md exists on disk (one level deep).
  for (const [, rel] of text.matchAll(/(?<![a-z0-9/-])`?(references\/[a-z0-9._-]+\.(?:md|json|js|ts|html))`?/g)) {
    if (!existsSync(join(dir, rel))) fail(`${name}: references missing file "${rel}"`);
  }
}

// 3. The pipeline, the mode table, the stage files and the state template agree.
const pipeline = JSON.parse(readFileSync(join(ROOT, "pipeline.json"), "utf8"));
const mode = readFileSync(join(SKILLS, "design-mode", "SKILL.md"), "utf8");
const state = JSON.parse(readFileSync(join(SKILLS, "design-mode", "references", "state-template.json"), "utf8"));
const stageDir = join(SKILLS, "design-mode", "stages");
const stageFiles = readdirSync(stageDir).sort();
const ids = pipeline.map((s) => s.id);
if (stageFiles.join() !== ids.map((id) => `${id}.md`).join()) fail(`stages/ does not match pipeline.json`);
if (Object.keys(state.stages).join() !== ids.join()) fail(`state-template.json does not match pipeline.json`);
pipeline.forEach((stage, i) => {
  if (!names.includes(stage.skill)) fail(`pipeline: stage ${stage.id} names unknown skill "${stage.skill}"`);
  if (!["auto", "human"].includes(stage.gate)) fail(`pipeline: stage ${stage.id} has gate "${stage.gate}"`);
  const row = `| ${stage.id.slice(0, 2)} | ${stage.title} | **${stage.skill}** | \`${stage.artifact}\` | ${stage.gate} |`;
  if (!mode.includes(row)) fail(`design-mode: pipeline table is missing or differs for ${stage.id}`);
  if (state.stages[stage.id]?.gate !== stage.gate) fail(`state-template: gate differs for ${stage.id}`);
  const file = join(stageDir, `${stage.id}.md`);
  if (!existsSync(file)) return;
  const text = readFileSync(file, "utf8");
  if (!text.includes(`**${stage.skill}** skill`)) fail(`${stage.id}: does not hand off to the ${stage.skill} skill`);
  if (!text.includes(`**Gate: ${stage.gate}.**`)) fail(`${stage.id}: gate line differs from pipeline.json`);
  if (!text.includes(`\`${stage.artifact}\``)) fail(`${stage.id}: exit artifact differs from pipeline.json`);
  const next = pipeline[i + 1];
  const want = next ? `**Next:** open \`${next.id}.md\`.` : "**Next:** none.";
  if (!text.includes(want)) fail(`${stage.id}: does not chain to ${next ? next.id : "the end"}`);
});

// 3b. The number of human gates is said the same way everywhere, and the README table matches pipeline.json.
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const human = pipeline.filter((s) => s.gate === "human");
const humanWord = WORDS[human.length];
const readme = readFileSync(join(ROOT, "README.md"), "utf8");
const modeDesc = frontmatter(mode)?.description ?? "";
const said = [
  ["design-mode description", modeDesc.match(/pausing at (\w+) human gates?/)?.[1]],
  ["design-mode body", mode.match(/(\w+) stages? ha(?:s|ve) a human gate/i)?.[1]?.toLowerCase()],
  ["README", readme.match(/stops at (\w+) points?/)?.[1]],
];
for (const [where, word] of said) {
  if (word !== humanWord) fail(`${where}: says "${word ?? "nothing"}" human gates, pipeline.json has ${human.length} (${humanWord})`);
}
const listed = mode.match(/have a human gate: ([0-9, and]+)\./)?.[1]?.match(/\d+/g) ?? [];
if (listed.join() !== human.map((s) => s.id.slice(0, 2)).join()) fail(`design-mode: human gate list (${listed.join()}) differs from pipeline.json`);
const readmeRows = [...readme.matchAll(/^\| (\d\d) \| ([^|]+) \| `([a-z0-9-]+)` \| `([^`]+)` \| ([^|]+) \|$/gm)];
if (readmeRows.length !== pipeline.length) fail(`README: table has ${readmeRows.length} stage rows, pipeline.json has ${pipeline.length}`);
pipeline.forEach((stage, i) => {
  const r = readmeRows[i];
  if (!r) return;
  const [, num, title, skill, artifact, gate] = r;
  if (num !== stage.id.slice(0, 2) || skill !== stage.skill || artifact !== stage.artifact) fail(`README: table row ${num} differs from pipeline.json ${stage.id}`);
  if (!title.trim().length) fail(`README: table row ${num} has no title`);
  if ((gate.trim() === "auto") !== (stage.gate === "auto")) fail(`README: table row ${num} gate "${gate.trim()}" differs from pipeline.json (${stage.gate})`);
});
// Every human-gate stage file says what happens under a delegation; the state template carries the field.
for (const stage of human) {
  const file = join(stageDir, `${stage.id}.md`);
  if (existsSync(file) && !readFileSync(file, "utf8").includes("**If delegated:**")) fail(`${stage.id}: human gate without an **If delegated:** line`);
}
if (!("delegation" in state)) fail("state-template: missing run-level delegation field");

// 4. Every principle the mode indexes exists, and every principle skill is indexed.
const indexed = [...mode.matchAll(/^- \*\*([a-z0-9-]+)\.\*\*/gm)].map((m) => `principle-${m[1]}`);
const principles = names.filter((n) => n.startsWith("principle-"));
for (const p of indexed) if (!principles.includes(p)) fail(`design-mode: indexes missing skill ${p}`);
for (const p of principles) if (!indexed.includes(p)) fail(`design-mode: does not index ${p}`);

// 5. Manifests parse and agree on name and version.
const manifests = [".claude-plugin/plugin.json", ".cursor-plugin/plugin.json"].map((p) =>
  JSON.parse(readFileSync(join(ROOT, p), "utf8")),
);
if (manifests[0].name !== manifests[1].name || manifests[0].version !== manifests[1].version) {
  fail("manifests: name or version differ");
}
const marketplace = JSON.parse(readFileSync(join(ROOT, ".claude-plugin/marketplace.json"), "utf8"));
if (marketplace.plugins?.[0]?.version !== manifests[0].version) {
  fail("manifests: marketplace.json version differs from plugin.json");
}

// 6. Nothing is installed in the pack: a node_modules under skills/ (left by an older run) would be resolved by
//    scripts and builds before the project's own packages.
const walkNm = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (e.name === "node_modules") fail(`pack must hold no packages: remove ${join(d, e.name)}`);
    else if (!e.name.startsWith(".")) walkNm(join(d, e.name));
  }
};
walkNm(SKILLS);

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`ok: ${names.length} skills, ${pipeline.length} stages, ${principles.length} principles`);
