---
name: build
description: "Implement an approved design in the project's real codebase, following its design rules and content map: first on staging (stage 08), then the one production build from the final values (stage 11). Use for /build, 'build it for real', after the design rules are written, or after tuning and the agent version are done."
disable-model-invocation: true
---

# Build

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

The variations and the converged page were throwaway. This is the real one. It is built twice: stage 08 builds it on staging, where stage 09 tunes it and stage 10 adds the agent version; stage 11 (Production build, below) makes the one build that ships, from the final values. Every tunable value is read from `.design/params.json`; nothing tuned is written into the code.

## Inputs

- `DESIGN.md`
- `.design/params.json`
- `.design/content-map.md`
- `.design/converged/index.html` as the visual reference
- `.design/logo/kit/`, if the project has one
- `.design/assets.md`: the client's files the pages need, and where each goes

## Steps (stage 08, staging)

Copy these into the todo list before you start.

1. Run the **ground-check** skill. Build on what is really there, not on the branch as it was when the run began.
2. Read the project's own instructions and conventions before writing code.
3. Read the **Left for build** list at the end of `.design/converge.md` and put every item in the plan. Each one ends the stage as built, or as not built with the reason and what it waits for (a file from the owner, a decision).
4. Plan the build in small units that each end in something you can look at. Read the site's shape from `.design/state.json`: one route for a one-page site, one route per page in the content map for a multi-page site. With many or large pages, use the **page-sessions** skill.
5. Implement in the project's stack. Take content from the content map, rules from `DESIGN.md`, and every tunable value from `.design/params.json`, read by the build (an import, or a token file generated from it on every build), not from memory of the prototype. A value you choose here for a **Left for build** item (loader timings, scroll-scene moments, a transition) goes into `.design/params.json` like any other and is listed under its `_untuned` (design-md's `references/params-template.json`): nobody has felt it yet. Put the tuning panel behind a flag (the **tuning-panel** skill, step 3); with the **component-sources** kit, the staging build is `kit/build.mjs --site … --production --tune`, whose panel shows only with `?tune` in the address. Build reduced motion as `DESIGN.md` records it (`.design/kit/config.json` › `reducedMotion`; the kit's production builds read it). Each client file in `.design/assets.md` goes where its **Goes to** column says; one still `missing` is an `AssetSlot` with its id, ratio and kind, and `whenMissing="hide"` where its **If missing** column says `hide` (`@design-mode/assets` with the kit; the same markup and `data-asset-slot` attributes in another stack), never a drawn, generated or borrowed stand-in. Build to a staging address or a local preview; do not merge to the default branch or deploy to production in this stage.
6. Take the chosen parts from the snapshots in `.design/components/vendor/<Name>/` (each with its `SOURCE.md`: source, date, hashes, package versions, licence), the version the owner saw, and install their packages from `.design/kit/package.json` with its lockfile. Fetch a newer version only on purpose and note the difference. Keep the licence notices (the **component-sources** skill).
7. Put the logo kit's site files in place if `.design/logo/kit/` exists: tab icon, app icons, share image. Replace what the old site had.
8. Run the project's own checks after each unit, and the **layout-audit** skill's parity scripts (`dom-parity.js`, and `shot-parity.js` for pages that move with scroll) after each page that has no **Left for build** change; when only an isolated block was added, run them with `IGNORE='<its selectors>'`. A page that a **Left for build** item changed on purpose (a loader, a scroll scene, a real form) is checked with `check-all.js` and with `shots.js` screenshots looked at against the content map and the converged page; list each such page, with the item that changed it, in `.design/build.md`. Apply the page presets recorded in `DESIGN.md` (see Page presets in the **design-mode** skill): with `section-pager` on, every page gets the **motion** skill's `SectionPager`, checked with `skills/motion/scripts/flick.js`; with `full-screen-sections` on, run `sections.js` on the home and landing pages; with `page-scroll` on, wrap every page in `PageScroll`. Apply the **scrolling** skill to every screen: every inner region that scrolls is `<Scroll>` from that skill's `library/src/scroll.tsx` on ui-sdk, and its script shows no NOT-SCROLL line. If the project is not React, stop and ask the owner first.
9. Write `.design/build.md`: what was built, where (the staging address), how it differs from the converged page and why, each **Left for build** item with its outcome, and the output of `skills/layout-audit/scripts/assets.js <pages…>` (the files still missing; staging exits 0). Run `skills/component-sources/scripts/environments.js --production` on every page with the panel flag off (a kit staging build: the address without `?tune`): a site that follows the visitor's reduce-motion setting is compared on the wheel, panel and errors lines only; one built with `reducedMotion: "show"` is compared in full, first-screen motion included.

## Outputs (stage 08)

- The implementation in the project, on staging
- `.design/build.md`

## Production build (stage 11)

Copy these into the todo list before you start. Stage 09 must be approved and stage 10 done.

1. Repeat steps 1 and 3 of the **ground-check** skill (unless it recorded a greenfield project): the default branch may have moved since stage 08.
2. Read `.design/params.json` and the stage 09 note. Confirm the source holds no tuned value of its own: run `skills/layout-audit/scripts/params-literals.js .design/params.json <source folders>` (it finds each value as a literal, a colour also as `rgb()`/`rgba()` tints, a size triplet inside `clamp()`; `--ignore` a token file generated from params.json) and move every LITERAL back to a read from the file; derive tints from the token (`color-mix()`), never by hand. It must exit 0.
3. Remove the tuning panel's code, or confirm its flag is off in production, as the stage 09 note says.
4. Confirm the agent version from stage 10 is in the source and linked from the human pages (with the kit: `site.json` › `machine`, which the build copies, links and embeds; never a step that edits the built pages).
5. Make the production build with the project's own build command (for a site built with the **component-sources** kit, its `--production` flag, without `--tune`). One build, from a clean checkout of the commit you name; in a greenfield project with no repository, from the source folder, named by its source hash: a SHA-256 over every file's path and contents, in path order, of the site's source folder (without `node_modules` and the build's output folder) plus the build's inputs outside it, `.design/params.json`, `.design/kit/config.json`, `.design/kit/package.json` and `.design/kit/package-lock.json`, and nothing else of `.design/` (so writing `release.md`, `state.json` or verify's files never changes it). Compute it just before building.
6. Run the project's checks and `skills/layout-audit/scripts/check-all.js --production` on the built pages (it runs `assets.js --production` over every page: a missing asset marked `required` for launch, a slot with no row, or a label left in production fails; under a delegation a missing `required` asset is recorded instead, stage 11's **If delegated** line), and `skills/component-sources/scripts/environments.js --production` (it must print SAME). Fix what fails in the source, then rebuild; never patch the built files.
7. Write `.design/release.md`: the commit (or, greenfield, the source folder and its source hash, with the exact command that computes it), the build command, where the build is (a folder, a preview address), a hash or copy of `.design/params.json` as built, what changed since staging, the check results, and a **Swap list**: the `MISSING-ASSET` lines of `assets.js --production`, each file's id, kind, ratio and size and the path it goes to, so whoever receives the site drops each file in and sets the slot's `src`. Where the owner chose an option on the asset board (`.design/asset-decisions.json`), each line also says exactly what to shoot, export or order: the chosen option's Shows and Size from `.design/asset-proposals.md`. A slot still undecided says so and links its proposals. Merging to the default branch or deploying waits for the owner's yes; say what a merge does (the **ground-check** skill).

## Outputs (stage 11)

- The production build, named in `.design/release.md`
- `.design/release.md`

## Best practices

Each of these comes from the run named beside it.

- **Before anything else, find out where the project really stands.** seoro-company-site: the branch had been cut from an older default branch. Seven later commits there (the container build, written legal texts, working inquiry mail, registered business details) were found only at the end, after the agent had rebuilt some of them and reported others as missing. Step 1 exists for this.
- **Port, then prove it matches.** seoro-company-site: styles, scripts and markup were moved out of the converged pages by small throwaway tools, and two checks compared the result with the mock: every element's size in document order, and screenshots at fifteen scroll positions. They found a 2px line-height drift from the host app's global styles within minutes.
- **Keep the new sheet from leaking into the rest of the app, and the rest from leaking in.** seoro-company-site: the app also had payment and admin screens. Page-level rules were scoped to pages that carry the new site's root element, and the app's element defaults were made to stand aside there. A global reduce-motion reset would otherwise have overridden an explicit decision about motion.
- **A form must not say it received what it did not send.** seoro-company-site: the mock's form only showed its "received" line. The real one sends, reports each missing field, disables itself while sending, and was tested for the case where the server refuses.
- **Tie the site's promises to the legal texts with a test.** seoro-company-site: "kept for 30 days" on the page and in the terms, and "one year" on the consent line and in the privacy policy, are checked against each other.
- **List what differs from the mock, and why, as you go.** seoro-company-site: hidden social icons with no links, a video slot with no video, a consent box the mock did not have. Each was a row in the build notes the same day, so the owner heard about it from the agent and not from the page.
- **Hand a long run over in writing.** seoro-company-site: after several days in one session a credential form could no longer be shown. The remaining work (moving the database) went to a new session with a note in the repository: what is known and how, what is not, the order of work, and what not to do.
- **Ignore vendor part defaults and the tuning panel itself in `params-literals.js`, and verify the caller spreads `params.json`.** seoro-company-site (2026-12): after `part-knobs.mjs` moved all part props into `.design/params.json`, `params-literals.js` flagged default prop values inside `Particles.jsx` and curve choices inside `tune/panel.ts`; passing `--ignore` for those two kept the check focused on real leaks (it still caught 9 hardcoded `entrance.curve` literals in `site.css` and `cases.js`).
