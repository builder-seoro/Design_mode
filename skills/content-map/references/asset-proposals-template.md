# Asset proposals template

`.design/asset-proposals.md` holds, for every empty or unclear slot on the pages, two or three things that could go
there, so the owner can pick one or say something else. The owner asked for this after run 3 (2026-12-14): "이
비워져있는곳에 에셋들을 너가 먼저 어떤게 있으면 좋을지 제안하고 내가 판단하던가 새로운 의견을 추가해서 디테일을
잡는 걸 생각했어". It is written by the agent (the **content-map** skill, Proposals for empty slots), shown to the owner
on the asset board (`skills/component-sources/kit/asset-board.mjs`), and answered with `.design/asset-decisions.json`.

A proposal describes the file; it never is the file. The sketch is a wireframe (boxes, silhouettes, arrows, a few
words), labelled 스케치, and no option is drawn, generated or borrowed as a finished picture, a product screen or a
photo of a real person or place.

## Which slots get one

- every row of `.design/assets.md` whose Status is `missing`;
- every place the pages stand in for a file without a row yet (a grey box, an empty frame, a letter in a logo box, a
  mark drawn as `[derived]` that the owner may want to replace): add the row to `assets.md` first;
- a `have` or `derived allowed` row only when the owner asks about it (the **detail-pass** skill).

One slot per thing the owner would decide once. Four figures in one set are one slot; CRM and ERP screens sent
together are one slot ("왜 다 이렇게 나눠놓은거야", `owner/taste.md`).

## The format

The board reads this file by these exact field names; anything else is ignored. Values are in the owner's language
and plain words: the board shows them. `Shot` is read only by the board's screenshot step and is never shown.

```markdown
# 에셋 제안: <site name>

<one line: when and by which step this was written; under a delegation, "제안만, 대표님 결정 대기">

## <id>
- Title: <what the slot is, in plain words>
- Where: <page · section, as the content map names them>
- Shot: <page file, from the project root> | <CSS selector of the slot> [| click: <selector to click first>]
- Kind: <plain words: 사진 · 16:9 · 1장>
- Now: <what a visitor sees there today>
- Owner words: "<quoted exactly from .design/owner-words.md>" · "<…>"
- Note: <optional: what you could not check, a fact the owner should know>
- Pick: <letter> — <one line: why this one, tied to the owner's words, the soul or the taste file>
- Status: 제안만, 대표님 결정 대기

### A. <short title>
- Shows: <subject, composition, mood, in plain words>
- Why: <why it fits this section: the owner's words, the soul, owner/taste.md>
- Get: <how> — <what exactly: who makes it, what to send, what to avoid>
- Size: <ratio · pixels · format · count>
- Sketch:

    ```svg
    <svg viewBox="0 0 320 200" …>…<text …>스케치</text>…</svg>
    ```

### B. …
```

- `id` is the row's id in `.design/assets.md` (and the `AssetSlot` id). `Shot` may repeat (two places the same file
  shows); give the selector that outlines the slot itself, and `click:` when the slot appears only after a click.
- `Get` starts with one of these words, which the board turns into a plain label:

  | Word | Board shows | Use when |
  |---|---|---|
  | `owner-files` | 대표님이 가진 파일 | the file exists already (an earlier run's character, a mark, a deck) |
  | `owner-shoots` | 대표님이 촬영 | a photo or video only the company can take |
  | `product-export` | 제품에서 내보내기 | screens or recordings from the company's own product, with sample data |
  | `commission` | 외주 제작 | an illustrator, a clay maker, a videographer |
  | `handmade` | 직접 손으로 제작 | the owner or the team makes it by hand |
  | `derived` | 정한 스타일로 저희가 제작 | the agent can make it from the approved style and the owner's files (a mark, a text cover, a simple icon set) |
  | `stock` | 유료 스톡 사진 | a licensed stock picture is acceptable here; say where it is not (a case, a client, a real place) |

- `Size` is what to supply: ratio, pixels at 2× the largest width on the page, format, count, length for a video.
- `Sketch` is one inline SVG, 320×200 (or the slot's ratio), grey strokes on white, the word 스케치 in its top left,
  arrows and three-word labels at most. People are circles and rounded bodies; screens are boxes with lines. No
  photo, no gradient that reads as a render, no product interface copied.
- `Pick` is the agent's choice and one reason. Under a delegation it stays a proposal: `Status` keeps
  `제안만, 대표님 결정 대기`, and the agent never writes a decision or `asset-decisions.json`.

## The decisions file

The board's "결정 내용 복사" gives the text for `.design/asset-decisions.json`; the owner pastes it into the chat:

```json
{
  "date": "2026-12-14",
  "decisions": [
    { "id": "pain-figures", "choice": "A", "choice_title": "첫 작업 캐릭터로 네 장면", "other": "", "agent_pick": "A" },
    { "id": "dx-character", "choice": null, "other": "모자는 파란색으로", "agent_pick": "A" }
  ],
  "undecided": ["blog-covers"]
}
```

`choice` is the option's letter or `null`; `other` is the owner's own words, kept exactly. A slot with only `other`
is not decided: answer it with a new option or one question.

## After the owner answers

1. Save the pasted text as `.design/asset-decisions.json`, and each `other` line in `.design/owner-words.md` under its
   section, with the date.
2. In `.design/asset-proposals.md`, set the slot's `Status` to `결정: <letter> (<date>, 대표님)`, with the owner's
   words when there are any.
3. In `.design/assets.md`, fill the row's **Proposal** cell (`결정 <letter> · <date>`) and change the row by how the
   chosen option is made:
   - `derived`: Status `derived allowed` on the owner's choice; make it in the approved style, put it where **Goes to**
     says, and show it to the owner at the next look.
   - `owner-files`, `owner-shoots`, `product-export`, `commission`, `handmade`, `stock`: Status stays `missing` until
     the file arrives. The swap list (build and release) carries the chosen option's Shows and Size beside the id, so
     whoever makes the file knows exactly what to shoot, export or order.
4. Rebuild the board so the next look starts from the decisions.
