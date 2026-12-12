---
name: build
description: "Implement an approved design in the project's real codebase, following its design rules and content map. Use for /build, 'build it for real', or after the design rules are written."
disable-model-invocation: true
---

# Build

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

The variations and the converged page were throwaway. This is the real one.

## Inputs

- `DESIGN.md`
- `.design/content-map.md`
- `.design/converged/index.html` as the visual reference
- `.design/logo/kit/`, if the project has one

## Steps

Copy these into the todo list before you start.

1. Run the **ground-check** skill. Build on what is really there, not on the branch as it was when the run began.
2. Read the project's own instructions and conventions before writing code.
3. Read the **Left for build** list at the end of `.design/converge.md` and put every item in the plan. Each one ends the stage as built, or as not built with the reason and what it waits for (a file from the owner, a decision).
4. Plan the build in small units that each end in something you can look at. Read the site's shape from `.design/state.json`: one route for a one-page site, one route per page in the content map for a multi-page site. With many or large pages, use the **page-sessions** skill.
5. Implement in the project's stack. Take content from the content map and values from `DESIGN.md`, not from memory of the prototype.
6. Install the chosen parts from `.design/components/picks.md` with the ids recorded there, compare them with `.design/components/vendor/`, and keep their licence notices (the **component-sources** skill, steps 13 and 14).
7. Put the logo kit's site files in place if `.design/logo/kit/` exists: tab icon, app icons, share image. Replace what the old site had.
8. Run the project's own checks after each unit, and the **layout-audit** skill's parity scripts after each page, plus `sections.js` on the home and landing pages. Every page gets the **motion** skill's `SectionPager` by default; check it with `skills/motion/scripts/flick.js`. Apply the **scrolling** skill to every screen: every region that scrolls is `<Scroll>` from that skill's `library/src/scroll.tsx` on ui-sdk, and its script shows no NOT-SCROLL line. If the project is not React, stop and ask the owner first.
9. Write `.design/build.md`: what was built, where, how it differs from the converged page and why, and each **Left for build** item with its outcome. Run `skills/component-sources/scripts/environments.js --production` on every page: the site follows the visitor's reduce-motion setting on purpose, so only the wheel, panel and errors lines are compared.

## Outputs

- The implementation in the project
- `.design/build.md`

## Best practices

Each of these comes from the run named beside it.

- **Before anything else, find out where the project really stands.** seoro-company-site: the branch had been cut from an older default branch. Seven later commits there (the container build, written legal texts, working inquiry mail, registered business details) were found only at the end, after the agent had rebuilt some of them and reported others as missing. Step 1 exists for this.
- **Port, then prove it matches.** seoro-company-site: styles, scripts and markup were moved out of the converged pages by small throwaway tools, and two checks compared the result with the mock: every element's size in document order, and screenshots at fifteen scroll positions. They found a 2px line-height drift from the host app's global styles within minutes.
- **Keep the new sheet from leaking into the rest of the app, and the rest from leaking in.** seoro-company-site: the app also had payment and admin screens. Page-level rules were scoped to pages that carry the new site's root element, and the app's element defaults were made to stand aside there. A global reduce-motion reset would otherwise have overridden an explicit decision about motion.
- **A form must not say it received what it did not send.** seoro-company-site: the mock's form only showed its "received" line. The real one sends, reports each missing field, disables itself while sending, and was tested for the case where the server refuses.
- **Tie the site's promises to the legal texts with a test.** seoro-company-site: "kept for 30 days" on the page and in the terms, and "one year" on the consent line and in the privacy policy, are checked against each other.
- **List what differs from the mock, and why, as you go.** seoro-company-site: hidden social icons with no links, a video slot with no video, a consent box the mock did not have. Each was a row in the build notes the same day, so the owner heard about it from the agent and not from the page.
- **Hand a long run over in writing.** seoro-company-site: after several days in one session a credential form could no longer be shown. The remaining work (moving the database) went to a new session with a note in the repository: what is known and how, what is not, the order of work, and what not to do.
