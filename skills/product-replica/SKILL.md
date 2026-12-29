---
name: product-replica
description: "Rebuilds 2 to 3 key screens of a software product in crisp markup using real layout/styles and safe synthetic data so the site can showcase the product without exposing customer records or third-party device marks. Use for /product-replica when screenshots are insufficient or disallowed."
disable-model-invocation: true
---

# Product replica

Rebuilds a product's actual screens in HTML/CSS/SVG so they stay crisp at any size, animate cleanly with scroll, and never expose real customer data. Applies **principle-real-content** with one explicit exception: data inside the replica is intentionally synthetic.

## Inputs

- Running product or its actual UI source code (with neither, never invent screens — place an `<AssetSlot>` and mark missing in `.design/assets.md`)
- `.design/soul.md` and `.design/content-map.md` (confidential items that must never appear)

## Steps

1. **Select 2–3 representative screens** that communicate what the product does (not an exhaustive tour).
2. **Rebuild from the product's real markup and styles**, scoping product colours inside the replica so they do not pollute the site palette.
3. **Replace all records with verified fictional data:** invented company names checked not to collide with real companies, realistic figures, and current-era dates. Keep demo data colocated with the replica, separate from site copy.
4. **Strip third-party marks:** omit laptop/device logos, OS/browser brand marks, and unowned app icons; use clean neutral frames.
5. **Verify shown integrations:** any integration depicted as working is a product promise — confirm with the owner that it works today or has a recorded launch commitment before keeping it.
6. **Close with an invitation, not a feature list:** end the replica section with one closing line and CTA showing what the visitor can build or do with the team.
7. **Add scroll choreography (if animated):** run the **scroll-scene** skill.

## Outputs

- Interactive/static product replica component + note listing source screens replicated and synthetic data used

## Done when

- Replica faithfully reflects real product screens with zero customer data or third-party device marks, all shown integrations are owner-verified, and the section ends with a clear visitor action.
