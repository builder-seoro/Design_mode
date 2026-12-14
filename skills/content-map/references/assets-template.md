# Assets template

`.design/assets.md` lists every file of the client's own that the pages need: product screens, photos, videos, logos,
illustrations, documents. The pack never makes these; they belong to the company (the owner's decision, 2026-12). The
map is written with the content map (step 10 of the **content-map** skill) and asked for at its gate, in one message.
It is read by people, by the build (each slot's `id`) and by `skills/layout-audit/scripts/assets.js`.

One table, under `## Assets`, whose header starts `| Id |`. The script reads the columns by these names:

| Column | What goes in it |
|---|---|
| Id | Short, unique, kebab-case (`hero-screen`). The same id is the `AssetSlot`'s `id` on the page. |
| Page · section | Where it appears, as the content map names them (`홈 · 1. Hero`). |
| Kind | `photo`, `screen`, `video`, `logo`, `illustration` or `document`. |
| Ratio · size | Width to height and the size to supply (`16:10 · 1600×1000`, `9:16 · 1080×1920, ≤20 s`). |
| Status | `have: <path>` (a supplied file the soul's **Supplied files** lists), `missing`, or `derived allowed` (a mark the **logo** skill may draw as `[derived]`, only on the owner's or the brief's words). |
| Launch | `required` (production fails without it) or `optional`. |
| If missing | `slot` (production shows the quiet slot) or `hide` (production leaves it out). |
| Goes to | The path in the source where the file goes; the slot's `src` imports it. This column is the swap list. |
| Proposal | For a `missing` or unclear row: a link to its options, `[제안](asset-proposals.md#<id>)`, then the agent's pick and the state (`픽 A · 대기`, or `결정 A · <date>` once the owner chose on the asset board). Empty for a `have` row. See `asset-proposals-template.md`. |

A file is never invented to fill a row: not drawn, generated, or stood in for by another company's picture. Under a
delegation, `missing` stays `missing`. What could fill a row is proposed, not made: two or three options per empty slot
in `.design/asset-proposals.md`, decided by the owner on the asset board (the **content-map** skill, Proposals for
empty slots). An option the owner picks that the agent may make (`derived`) turns the row into `derived allowed`; every
other pick leaves it `missing`, with the chosen option's description in the swap list.

## Skeleton

```markdown
# Assets: <site name>

## Assets

| Id | Page · section | Kind | Ratio · size | Status | Launch | If missing | Goes to | Proposal |
|---|---|---|---|---|---|---|---|---|
| hero-screen | 홈 · 1. Hero | screen | 16:10 · 1600×1000 | missing | required | slot | `src/assets/hero-screen.webp` | [제안](asset-proposals.md#hero-screen) · 픽 B · 대기 |
| team-photo | 회사 · 팀 | photo | 4:3 · 1200×900 | have: `.design/raw/team.jpg` | optional | hide | `src/assets/team.jpg` | |
| crm-mark | 홈 · 3. Products | logo | 1:1 · SVG | derived allowed | required | slot | `src/assets/crm-mark.svg` | [제안](asset-proposals.md#crm-mark) · 결정 A · 2026-12-14 |

## Asked for

| Date | What was asked (ids) | Answer |
|---|---|---|
```
