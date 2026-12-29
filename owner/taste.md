# Owner taste, across projects

Read at the start of every run, before the moodboard and component shortlist. Anything turned down here stays out of every new project unless the owner brings it back.

**What belongs here:** cross-project design taste and defaults that hold regardless of client.
**What does not:** project-specific values (brand colours, copy, repo paths, exact tuned props). Put those in `owner/projects/<project>.md`; a run reads that file only for the project it names.

**How this file changes:** a run reads it and never edits it automatically. Through **Recording taste** in the **design-mode** skill, the agent proposes a single line with concrete values and writes it only after the owner's explicit yes — never under a delegation.

## Turned down

- **Fine-grid paper backgrounds** unless the owner specifically asks for an editorial or technical grid.
- **Unrequested footnote clutter and micro-subtext** (small source labels, boilerplate annotations, filler eyebrows) that make pages read like generic AI templates.
- **Decorative shapes with no meaning** stuck onto sections or cards.
- **Glossy or generic 3D stock graphics** where custom photography, product UI, or cohesive illustration belongs.
- **Animating inner section elements when the ask is the transition between sections.**
- **Library components left on stock defaults** (squeezed logos, untouched demo themes, floating bubbles) instead of adapted to the project's spec.
- **Splitting one visual concept into many fragmented slots** when a single cohesive visual tells the story better.

## Chosen defaults

- **Floating scrollbar (`Scroll` / `PageScroll`)** — one consistent scrolling standard across all inner scroll regions and desktop pages (preset `page-scroll`: on by default for marketing/landing sites).
- **Smooth section-to-section hand-over (`SectionPager`)** — one physical gesture moves one section with an eased glide (`expo.out`, `0.85s`; softened to `0.45s` `power2.out` under reduced motion). Preset `section-pager`: on by default for marketing/landing sites.
- **Full-viewport landing sections** — every home/landing section is at least `100svh` tall with balanced breathing room, except the footer. Preset `full-screen-sections`: on by default for marketing/landing sites.
- **Behaviour demos on neutral glass placeholders** — when previewing pure motion or scrolling behaviour, show neutral blocks rather than fake page copy so the feel stands out clearly.
- **Adapted library parts** — combine licence-checked component libraries adapted to the project's exact colours, typography, and motion, varying parts across diverge drafts.
- **Cross-environment parity** — previews must look and respond consistently across regular browsers and restricted embedded preview panes (reduced motion enabled, storage blocked, narrow side-by-side width).
- **Plain owner language** — talk to the owner in their language (matching the conversation language), in plain words describing what visitors see and feel, one question at a time.

## Per project

Project-only notes live in `owner/projects/<project>.md` (see `owner/projects/README.md`). Read only the note matching the current project; ignore all others.
