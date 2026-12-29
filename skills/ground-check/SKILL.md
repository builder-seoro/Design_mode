---
name: ground-check
description: "Audits a project's real repository, default-branch drift, deployment pipeline, live data stores, existing production features, and session permissions before building or merging. Use for /ground-check, at the start of stage 08 build, and before stage 11 production release."
disable-model-invocation: true
---

# Ground check

Establishes ground truth before writing code or proposing a merge so you never build on a stale branch, duplicate working production features, or misreport what is live.

## Inputs

- Repository (with access to default branch), live site URL (if any), and read-only hosting/database connectors available to this session

## Steps

0. **Detect greenfield first.** Check for `.git`, remotes, live site, hosting, or database. If none exist, write `"Greenfield: no repository, no live site, no data"` (with what you checked) in stage notes, tell the user in one line, and stop. Ask the owner before creating a repo or choosing a host. (If `.git` exists with no remote/other default branch, run steps 4–7 and note why 1–3 had nothing to check.)
1. **Check default-branch drift:** fetch the default branch, list commits your branch is missing and the files they touch, and read every commit overlapping your work.
2. **Verify hosting & deployment:** inspect deploy configs on the default branch, check recent CI/deployment runs on its latest commit (often naming exact cloud project, region, and trigger even when branch docs are stale), and inspect live HTTP response headers. State confidence level.
3. **Determine what merging to the default branch triggers** (auto-deploy, preview build, whether DB migrations run or not) — always tell the user before proposing a merge.
4. **Inspect data stores (read-only):** identify services, tables, row counts, and applied migrations.
5. **Inventory working production features** overlapping the redesign (forms, email sending, payments, legal texts, business registration info, analytics).
6. **Check session boundaries upfront:** note what this environment cannot reach (direct DB socket, cloud login, user's local machine) so you do not promise unreachable actions.
7. **Record a "Where this stands" table** in stage notes (known facts + evidence source, plus explicit unknowns).
8. **Sync the branch:** if the default branch is ahead, merge it into your working branch before building and state what was kept from each side.

Re-run steps 1 and 3 right before stage 11 production build or asking to merge.

## Outputs

- "Where this stands" table (or greenfield note) in `.design/build.md` / `.design/release.md`
- Working branch synced with the default branch

## Done when

- Default-branch drift, deploy trigger behaviour, live working features, and session limits are verified with evidence and recorded before build or merge proceeds.
