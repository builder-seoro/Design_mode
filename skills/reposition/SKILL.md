---
name: reposition
description: "Handle a change of positioning, audience or business model that arrives after the content map is approved, so later stages do not quietly absorb it. Use for /reposition, or when the user says something mid-run that changes who the site is for, what is sold, or what the main message is."
disable-model-invocation: true
---

# Reposition

> Status: v0, written after one real run (seoro-company-site, 2026-12). Not in the video.

Late stages attract early decisions. The user sees a real page, and only then says what the business is. That is the pipeline working. What fails is carrying on as if a headline had changed, when the ground under three approved documents has moved.

## When this applies

Any one of these, said after the content map was approved:

- who the site speaks to has changed
- what is sold, or how it is charged for, has changed
- the one thing a visitor should remember has changed
- a section, page or service is added or dropped because of the above

A new wording for the same message is not a repositioning. Carry on.

## Inputs

- What the user just said, in their words.
- `.design/soul.md`, `.design/content-map.md`, `.design/state.json`, and the current page.

## Steps

Copy these into the todo list before you start.

1. Stop the stage you are in. Tell the user, in two sentences, that what they said changes earlier decisions and name which.
2. Say it back as a decision: what held before, what holds now. Ask them to confirm it in one question.
3. Write it into the soul file's Decisions with the date and their words. If it reverses an earlier row, name that row.
4. List what it makes stale: sections of the content map, strings other stages were told to use, pages, prices, the forbidden list. Show the list.
5. Rewrite the content map for the new position. Start from what the page should now say; keep the old file beside it with its date in the name.
6. Ask the user to approve the new content map. Record the approval in `.design/state.json` with a note that it replaces the earlier one. Under a delegation that covers `02-content-map`, the **If delegated** line of that stage applies; the trigger itself (what the owner said) is still theirs.
7. Decide the scope of the change from the list in step 4, and mark later stages `stale` in `.design/state.json` by the table below. Only stages already `done` or `approved` are marked; give each a `stale_reason` naming this reposition and its date. Tell the user which stages are now stale, in one line.
8. Return to the first stage that is not complete (the **design-mode** skill treats `stale` as not complete), and re-read its input before touching the page.

| Scope | What changed | Mark `stale` |
|---|---|---|
| copy only | Words, prices, claims, the forbidden list; the same pages and sections in the same order | `08-build`, `10-machine-page`, `11-release`, `12-verify`. The converged pages get the new words in place, logged in `.design/converge.md`, without reopening stage 06's gate. |
| pages or structure | A page, section or service added or dropped, sections reordered, or the main message changed enough that a section's layout must change | `06-converge` and every stage after it. `.design/params.json` keeps its values; stage 09 checks them on the new pages. |
| shape | One page became several, or several became one | `04-diverge` and every stage after it, as the **design-mode** skill says for a change of shape. |

`01-soul` and `03-moodboard` are never marked stale here, and `04-diverge` and `05-gallery` only for a change of shape: the references, the variations and the pins are about how the site looks, and this changed what it says. If the user asks to redo one of them, that is a redo (the **design-mode** skill: later stages back to `pending`), not a reposition.

## Outputs

- A Decisions entry in `.design/soul.md`
- A rewritten `.design/content-map.md`, the previous one kept as `content-map-<date>.md`
- `.design/state.json` saying the map was revised and re-approved, and the later stages marked `stale` by scope

## Best practices

Each of these comes from the run named beside it.

- **Notice it the first time, not the tenth.** seoro-company-site: "this is starting to feel far from the soul we set" came from the owner after several rounds in which the agent had moved products, prices and headline without stopping. The content map then described a site with five services and a company page for three more days.
- **Ask one thing to turn a remark into a decision.** seoro-company-site: "CRM and ERP are things every company needs anyway, aren't they?" was a question, not a decision. One follow-up produced the actual model: a subscription for the base products by company size, and a fixed price per custom feature.
- **Rewrite from the page, then read it against the soul.** seoro-company-site: when the map was finally redone it was drawn from the approved pages in one pass, and the owner had only two lines to judge: the sentence a visitor should remember, and how success is counted.
