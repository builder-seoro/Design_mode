# Kit contents

What `.design/logo/kit/` holds when the logo skill is done. Leave out a form only when the soul file gives a reason, and write the reason in the guide.

## The mark

| Form | Variants | Format |
|---|---|---|
| Full mark (wordmark, or symbol with wordmark) | colour, reverse (for dark grounds), one-colour black, one-colour white | SVG, and PNG at 2x |
| Shortest form (short wordmark or symbol) | colour, reverse, black, white | SVG, and PNG at 2x |
| Product or feature marks, if drawn | colour, reverse, white | SVG |

A stacked form is made only when the mark is long enough to need one.

## For the site

| File | For |
|---|---|
| `favicon.svg`, `favicon.ico` | browser tab |
| `apple-touch-icon.png` (180) | iOS home screen |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Android and installed apps |
| `og-image.png` (1200 × 630) | link previews |

## About the mark

| File | Holds |
|---|---|
| `kit.json` (not when the owner supplied final files and the run keeps them; see the **logo** skill) | the grid in cells (letter height, stroke, gap, accent, clear space), the colours, each form's size in cells |
| `guide.html` and a rendered `guide.png` | every form, the colours, clear space, smallest size, the rule for each ground, what not to do |
| the drawing script (same exemption) | whatever regenerates every file above from `kit.json` |

## Checks before calling it done

- Every form reads at 16px.
- Every form holds in one colour.
- The colour, reverse, black and white variants are the same paths with different fills.
- The mark has been looked at on each ground the site uses, including the accent colour.
- Path counts are reasonable for inline use on a page. Not for the owner's kept files, which are not simplified: those are used through `<img>`, not inlined (the **logo** skill, Keeping the owner's files).
