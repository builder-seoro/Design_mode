---
name: logo
description: "Find out whether a project has a logo, decide with the user whether it needs one, make it together if it does, and leave a kit every later stage can use. Use for /logo, 'make a logo', 'do we need a logo', or when the soul stage finds no usable mark."
disable-model-invocation: true
---

# Logo

> Status: v0, written after one real run (seoro-company-site, 2026-12). The video has no logo step; it assumes one exists. The make-it loop (brief, three concepts, test small, stop, finish only the chosen one) follows [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) (MIT).

A project reaches the design stages with one of three things: a mark it keeps, a mark it is about to outgrow, or none. This skill finds out which, makes the mark with the user when one is needed, and ends with a kit: the same mark in every form the site will ask for. Apply the **principle-build-disposable-tools** skill and the **principle-one-source-of-parameters** skill: the mark is drawn by a script from a few numbers, so every form of it is the same mark.

The soul skill runs this before its gate. It also works on its own.

## Inputs

- `.design/soul.md`, as far as it is written: the name, what the project does, who it is for, how it speaks.
- What already exists: logo and icon files in the repository, the live site, anything the user points to.
- The user, for every choice of taste. You propose, they decide.

## Steps

Copy these into the todo list before you start.

**Pass 1: find out**

1. Look for what exists. Check the repository (icons, favicons, share images, anything named logo or brand), the live site, and the sources in the soul file. Open each file and look at it. A file name is not a logo.
2. Decide what the project needs, from the soul file, not from habit. A public site with a name needs a wordmark and the small forms of it. An internal tool may need only a tab icon. A project inside a larger brand uses that brand's mark and needs nothing new.
3. Tell the user, in one message: what you found, shown; what you think the project needs and why; and what you recommend. Ask one question with these answers: keep the owner's final files as they are, keep the mark but complete its kit, redraw it, make a new one, or go without. Record the answer in the soul file's Decisions in the user's words.
4. Branch on the answer:
   - **Keep the owner's final files.** The owner has finished files (from a designer, a brand guide) and they are final. Go to **Keeping the owner's files** below and stop there; Passes 2 and 3 do not apply.
   - **Keep the mark, complete the kit.** Skip to Pass 3 and fill the kit from that mark without changing its drawing.
   - **Go without.** Write that down with the reason and stop.

**Pass 2: make it together**

5. Check the name before drawing anything. Search the trademark registry of the country the project trades in, in the classes it falls under, for the name and for names that sound like it. Tell the user what you found. A mark for a name that has to be dropped is wasted work.
6. Write the brief to `.design/logo/brief.md` from the soul file: the name exactly as it will be written, what the project does, who it is for, three to five adjectives, who it sits beside, and the constraints (the site's typeface, must read at 16px, must hold in one colour). Do not ask the user what the soul file already answers. Mark every line you assumed.
7. Draw three concepts that differ in idea, not in styling. Put them on one sheet, each at 16, 32 and 64px and in one colour. Show the sheet and stop. The user picks one, combines two, or sends you back.
8. Refine in rounds. One change per round, in the direction the user names. Keep every round in its own folder under `.design/logo/` and record what the user said about it. Do not finish a concept nobody chose.
9. Ask early whether a symbol is wanted at all, and what the smallest form of the mark is. A short wordmark can be its own icon.
10. Draw the chosen mark by script, on a grid, with every size given in cells: letter height, stroke, gap, accent, clear space. Write those numbers to `.design/logo/kit/kit.json`. Nothing in the mark is placed by eye after this.
11. Decide the accent's behaviour on every ground the site may use: white, dark, and the accent colour itself. An accent that disappears on its own colour needs a stated rule.

**Keeping the owner's files**

- Copy the owner's files into `.design/logo/kit/` unchanged: same paths, same points, same colours. Do not simplify, redraw, re-export or optimise them. `kit.json` and a drawing script are not required.
- Fill the site files in `references/kit-contents.md` only from those files, by placing or rasterising them as they are (a tab icon cut from the owner's shortest form, a share image with the mark set on a plain ground). Where a form cannot be made without drawing (a reverse version the owner never made, a form too detailed for 16px), list it as waiting for the owner, with what is needed.
- Product or feature marks: use the owner's files for them if they exist; otherwise list each as waiting for the owner. Do not draw them, except as `[derived]` marks under the one condition in the next item.
- Product marks the owner already approved but whose files are missing (the records say they were drawn and approved, the files are not in the sources): ask the owner for the files; do not redraw them. Until they arrive, the page sets the product name in the site's type beside the kept mark, and the guide lists each mark as "approved, file missing". Under a delegation, do the same and list it in the stage `note`. Only when the owner, or the run's brief, says in so many words to make them: draw them as an extension of the kept mark (its type, weight, spacing and colours, nothing new), mark each `[derived]` in the guide and the brand line with the rule it follows, and list them for the owner to replace with their own files.
- Keep a large owner file as it is and use it through `<img src>` (or CSS `background`), never inlined into the page: a kept wordmark can be 99 KB per SVG and every page would carry it. The kit check "path counts reasonable for inline use" does not apply to kept files; write "kept, used as <img>" in the guide and the brand line.
- Write a short guide from the owner's own brand guide if there is one, or list what it does not say.
- Then do steps 15 and 16 below, with "kept as supplied" in the brand line.

**Pass 3: the kit**

12. Export the kit described in `references/kit-contents.md` to `.design/logo/kit/`. Simplify the paths before you export: a mark traced at full precision can weigh more than the page it sits on. (A mark the owner keeps whose kit you are completing is simplified only if they agree; a mark drawn here always is.)
13. Write the guide: one page showing each form, the colours, the clear space, the smallest size, and what not to do.
14. If the project has product or feature names that appear beside the mark, ask whether they are set in type or drawn as marks. If drawn, make them with the same script on the same grid, and add them to the kit. If the mark was kept rather than drawn here, there is no grid: use the owner's files for them, or list them as waiting (or, only when the owner or the brief says in so many words to make them, draw them as `[derived]` marks as in "Keeping the owner's files").
15. Write the brand line in the soul file's `## Brand line` section: what the mark is, its rules in one sentence each, where the kit is, and which earlier attempts are not to be used.
16. Hand the kit forward. Name what the later stages must do with it: the design rules give the mark one home in the code; the build puts the kit's site files (tab icon, app icons, share image) in place.

**If delegated:** when `delegation` in `.design/state.json` covers `01-soul` (see Gates in the **design-mode** skill), choose the step 3 branch and every pick in Pass 2 from the owner's records and `owner/taste.md`, quoting the words each choice rests on in `.design/logo/brief.md`, and write "records silent; chose X" where they say nothing. When the owner has files, keep them as supplied rather than redraw. The trademark search in step 5 and its outcome are never delegated: report what you found and wait for the owner before drawing for that name.

## Outputs

- `.design/logo/brief.md`
- `.design/logo/<round>/` for each round, with what the user said
- `.design/logo/kit/`: the kit and its guide; `kit.json` and the script that draws it when the mark was drawn here (not for a mark kept as supplied)
- A Decisions entry and a brand line in `.design/soul.md`

## Best practices

Each of these comes from the run named beside it.

- **Check the trademark before the kit, not after.** seoro-company-site: a full kit was finished for the name "Cove", then a registry search found a registered near-name and a rejected filing in the project's class. The name was dropped and the kit redone under the company's own name.
- **Draw by script on a cell grid.** seoro-company-site: the user's notes were of the form "same stroke for verticals and horizontals", "only the A in capitals", "pull this stem in by one cell". Each was a number in the script. Three product marks asked for days later were drawn on the same grid in minutes and matched without adjustment.
- **Ask whether a symbol is needed before exploring symbols.** seoro-company-site: thirteen rounds of symbol concepts were drawn and none was adopted. The answer was "no symbol; the smallest form is the short wordmark", which one question at the start would have reached.
- **Say what the accent does on its own colour.** seoro-company-site: the mark's one blue dot vanished when the mark sat on a blue section. The rule "the dot turns white on blue" was added only after the user saw it missing.
- **Simplify paths before shipping.** seoro-company-site: the marks went into the page with 44,964 path points and every page carried them. Simplifying to 3,981 points changed nothing visible.
- **Do not leave the kit's site files in the folder.** seoro-company-site: the build stage shipped the new site with the old tab icon and share image, because nothing told the build to install the kit. Step 16 exists for this.
