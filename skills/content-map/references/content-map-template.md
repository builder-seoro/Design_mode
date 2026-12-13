# Content map template

`.design/content-map.md` is read by people and by `skills/layout-audit/scripts/content.js`. Three of its sections are
fixed: the script finds them by their headings, and it refuses a map that lacks any of them (exit code 2) rather than
passing every page on an empty list. Everything else in the map is free.

Write the three headings exactly as below, at heading level `##` (`###` and `####` are read too). The Korean headings
in the alias column mean the same thing and are accepted; nothing else is. Change this list and the `HEADS` pattern in
`content.js` together.

| Section | Heading | Korean headings accepted | What goes in it |
|---|---|---|---|
| Pages | `## Pages` | `## 페이지`, `## 페이지 목록` | A table whose header starts `\| Page \| Path \|` (or `\| 페이지 \| 경로 \|`). One row per page, the path in backticks (`/`, `/crm`, `/portfolio/<id>` for detail pages). A one-page site has one row. |
| Strings index | `## Strings later stages must use (index)` | `## 문자열 색인`, `## 써야 할 문자열 (색인)` | One line per group: `Label: string · string`. Strings in backticks, “ ”, 「 」 or " ". Labels starting with Nav, Footer, Header, 네비, 푸터 or 메뉴 are checked on every page. Every labelled line quotes its strings (FAQ questions and answers included). A labelled line with no strings fails `content.js` as UNINDEXED, unless it points to a section of the map that quotes them ("FAQ: as in section 7", "→ FAQ"): those are checked with a NOTE to copy them into the index. A string the page must *not* carry is followed by `[not on page]` (`"클라이언트 A" [not on page]`), or the clause around it says so in words (`"B" is not given a page`, `("B" 제외)`); only those strings are dropped, the rest of the line still counts. Optional: group the index under per-page subheadings (`### 교육`, `### 공통` for every page) so each line's page is explicit. |
| Never list | `## Must never appear` | `## 절대 금지`, `## 노출 금지`, `## 나오면 안 되는 것` | A table (first column: the thing; second: why) or bullets (`- thing — why`). A quoted string, or `X by name`, is searched for on every page; any other entry is listed for a person to look at. |

How `content.js` finds a page's part of the map: the path in the Pages table, then a heading with that page's name
(`### 서로CRM \`/crm\``). Keep each page's sections under a heading that names it.

## Skeleton

Copy this, then fill it. Free sections may be added anywhere; the three fixed ones keep their headings.

```markdown
# Content map: <site name>

## Shape

**one-page** | **multi-page** (`"shape"` in `.design/state.json`). The reason, and the owner's answer.

## Presets

| Preset | On / off | Why (owner's words) |
|---|---|---|
| PageScroll | on | |
| SectionPager | on | |
| Home sections one screen tall (100svh) | on | |

The owner's default for each is on (the **design-mode** skill, Page presets). Ask once when the site is not a marketing or landing site.

## Pages

| Page | Path | What it is for |
|---|---|---|
| 홈 | `/` | … |
| <page> | `/<path>` | … |

## Motive (near the top of <home>)

…

## <home> sections, in order

### 1. <section>
What a visitor should leave knowing. Strings, with their marks ([composed], [superseded], open).

## Other pages

### <page> `/<path>`
…

## Inventory: every item in the soul

| Item | Page and section | Public | Reason |
|---|---|---|---|

## Numbers and their sources

| Number | Source |
|---|---|

## Must never appear

| What | Why |
|---|---|
| "<exact string>" | … |
| <name> by name | … |
| <a kind of thing, for a person to check> | … |

## Strings later stages must use (index)

Hero: `<headline>` · Button: `<label>`
Nav: `<item>` · `<item>`
Footer: `<line>`
FAQ: `<question>` · `<answer>` · `<question>` · `<answer>`

## Open (content)

- [composed] strings for the owner to read, [superseded] lines waiting for an answer, records-silent labels.
```
