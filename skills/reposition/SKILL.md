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
6. Ask the user to approve the new content map. Record the approval in `.design/state.json` with a note that it replaces the earlier one.
7. Return to the stage you stopped, and re-read its input before touching the page.

Do not set later stages back to pending unless the user asks. The references, the variations and the pins are still about how the site looks; this changed what it says.

## Outputs

- A Decisions entry in `.design/soul.md`
- A rewritten `.design/content-map.md`, the previous one kept as `content-map-<date>.md`
- `.design/state.json` saying the map was revised and re-approved

## Best practices

Each of these comes from the run named beside it.

- **Notice it the first time, not the tenth.** seoro-company-site: "this is starting to feel far from the soul we set" came from the owner after several rounds in which the agent had moved products, prices and headline without stopping. The content map then described a site with five services and a company page for three more days.
- **Ask one thing to turn a remark into a decision.** seoro-company-site: "CRM and ERP are things every company needs anyway, aren't they?" was a question, not a decision. One follow-up produced the actual model: a subscription for the base products by company size, and a fixed price per custom feature.
- **Rewrite from the page, then read it against the soul.** seoro-company-site: when the map was finally redone it was drawn from the approved pages in one pass, and the owner had only two lines to judge: the sentence a visitor should remember, and how success is counted.
