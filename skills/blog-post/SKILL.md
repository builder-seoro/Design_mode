---
name: blog-post
description: "Write a post for the project's blog that follows one fixed order, is researched before it is written, and is published only after the owner approves it. Use for /blog-post, 'write a post about', or when the content map lists posts to open the blog with."
disable-model-invocation: true
---

# Blog post

> Status: v0, written after one real run (seoro-company-site, 2026-12). Not in the video.

Every post follows the same order, so a reader learns where to look. The agent drafts. The owner approves each one before it is listed.

## Inputs

- The topic, and who the post is for.
- `.design/soul.md` and `.design/content-map.md`: what the site claims, and what must never appear.
- The site's own answers to common questions, if it has them.

## The order of a post

1. Who this is for: one sentence naming the reader and their situation.
2. The body: short sections under plain headings. One idea each.
3. At a glance: three lines.
4. Questions: two or three, answered in a sentence or two.
5. One action.

## Steps

Copy these into the todo list before you start.

1. Research the topic before drafting, and keep the notes with their sources in `.design/research/`. If the user says where to look, look there first.
2. Write down, in two lines, what the post will claim. Show the user and wait. A wrong premise is cheaper to fix here than in a finished draft.
3. Draft in the order above, in the site's voice, for the reader named in the first sentence.
4. Quote real people only with a source that can be opened, and link it.
5. Use examples the reader already knows by name.
6. Where the post answers a question the site also answers, use the site's words, from the same source. Two wordings of one answer will drift.
7. Lay the text out so no paragraph ends on a stray word, on a phone as well as a desktop. One sentence per block is the simplest way.
8. Show the full draft. Change what the user marks. A post is listed only after they say it is approved; record that with the date.
9. A photograph of a real event beats a drawn cover. Note whose photograph it is and whether permission to use it is in hand.

## Outputs

- The post, approved
- Research notes with sources
- The approval, recorded

## Best practices

Each of these comes from the run named beside it.

- **Agree the premise before the prose.** seoro-company-site: a finished draft equated digital transformation with adopting two products. The owner rejected the premise, the agent researched the term, and the post was written twice more before it held. Step 2 exists for this.
- **Take the owner's outline literally.** seoro-company-site: the version that was approved followed five points the owner dictated: a named person's remark as the opening, a plain definition, automation tools the reader knows as the example, a checklist of work still done by hand, and why the order of the two transformations matters.
- **Find the quote; do not paraphrase from memory.** seoro-company-site: the owner remembered a remark roughly and said to go and find it. The post links the original.
- **One wording per answer.** seoro-company-site: the same question sat on the home page and at the end of two posts. When the home page's wording changed, the posts kept the old one until the owner noticed. A test now pins them together; reading from one source would be better.
