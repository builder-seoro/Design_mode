---
name: ground-check
description: "Before building, find out where the project really stands: whether the branch is behind the default branch, where and how the site is deployed, what stores its data, and what already works in production. Use for /ground-check, at the start of the build stage, and before telling the user something is missing."
disable-model-invocation: true
---

# Ground check

> Status: v0, written after one real run (seoro-company-site, 2026-12). Not in the video.

A design run can last days on one branch. Meanwhile the real site keeps moving. Building on a stale picture wastes work, and reporting "this does not exist" about something that runs in production costs the user's trust.

## Inputs

- The repository, with access to its default branch.
- The live site's address, if there is one.
- Whatever accounts the session can read (hosting, database).

## Steps

Copy these into the todo list before you start.

0. **Is there anything to check?** Look for a repository (a `.git` folder, or one the owner names), a live site, hosting or a database. If there is none (a new project started from nothing, or a folder of files with no history), this is a greenfield project: write in the stage's notes "Greenfield: no repository, no live site, no data" with what you looked at, say so to the user in one line, and stop here; steps 1 to 8 do not apply. If there is a repository but no remote or no default branch other than the one you are on, do steps 4 to 7 and write which of 1 to 3 had nothing to check. Ask the user before creating a repository or choosing a host; that is not this skill's to decide.
1. Fetch the default branch. List the commits it has that your branch does not, and the files they touch. Read every one that touches what you are about to build.
2. Find how the site is deployed. Look for build and deploy files on the default branch, then for check runs or deployments recorded on its latest commit. Ask the live site what serves it (response headers). State what you found and how sure you are.
3. Find what happens on a merge to the default branch. If a merge deploys, say so to the user before you propose one.
4. Find where the data lives and what state it is in: which service, which tables, how many rows, which migrations are applied. Read only.
5. Find what already works in production that your work overlaps: forms, mail, payments, legal texts, analytics.
6. Check what your session cannot do from where it runs: reach the database directly, sign in to the cloud account, open the user's machine.
7. Write it down in the stage's notes: a table of what is known and how, and a list of what is not known.
8. If the default branch has moved, merge it into your branch before building, and say what you kept from each side.

Repeat steps 1 and 3 before you ask the user to merge.

## Outputs

- A "where this stands" section in the stage's notes (or the greenfield line)
- A branch that contains the default branch, when there is one

## Best practices

Each of these comes from the run named beside it.

- **Do it first, not when something looks odd.** seoro-company-site: the branch was seven commits behind. The agent rebuilt inquiry mail with a new provider, called the legal texts drafts and the business details blank, all of which were already done on the default branch. It surfaced only when the owner asked "what is the hosting environment?"
- **One line in a check run can answer the hosting question.** seoro-company-site: the repository on the branch had no deploy files and its documentation spoke of a different host. The default branch's latest commit carried a check run from the cloud build service naming the project, the region and the trigger.
- **Say what a merge does.** seoro-company-site: merging to the default branch built and deployed the site automatically, and did not run database migrations. Both facts changed the order of the launch.
- **Know the session's reach before promising.** seoro-company-site: the session could read the database through a connector but could not open a database connection, and could not sign in to the cloud account without a short-lived token entered by the owner. Finding that out late cost a round trip.
