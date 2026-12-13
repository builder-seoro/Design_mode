---
name: product-replica
description: "Show a software product inside a page as a faithful, moving replica of its own screens, without exposing anything real. Use for /product-replica, or when a site must show what a product looks like and screenshots are not enough or not allowed."
disable-model-invocation: true
---

# Product replica

> Status: v0, written after one real run (seoro-company-site, 2026-12). Not in the video. Apply the **principle-real-content** skill, with one exception stated below: the data inside the replica is made up on purpose.

A replica is the product's screens rebuilt in markup: the real layout, type and colours, with invented records. It can be scrolled through as a scene, it stays sharp at any size, and it shows no customer's data.

## Inputs

- The product itself, running, or its source: the real screens to copy. With neither, do not invent the screens: leave an `AssetSlot` and list the screens as missing in `.design/assets.md`.
- From the soul file: what must not be shown (client names, client screens, operating figures).

## Steps

Copy these into the todo list before you start.

1. Choose the two or three screens that show what the product is for. Not a tour.
2. Rebuild each from the product's own markup and styles. Keep its real colours inside the replica and out of the site's palette.
3. Replace every record with invented data: company names that belong to nobody, plausible figures, dates near today. Check each invented company name against real ones.
4. Leave out anything that is another company's mark: device logos, browser marks, app icons. A plain frame is enough.
5. If an integration is shown working, ask the user whether it works today. If it does not, either leave it out or get their decision, recorded, that it will before launch.
6. Give the replica one closing line and one action. A replica that ends on a feature list reads as a finished product for sale; say what the visitor can do with you.
7. Keep the replica's demo data with the replica. It is part of the picture, not copy the site says.
8. Run the **scroll-scene** skill if the replica moves with scroll.

## Outputs

- The replica, with a note of which screens it copies and which data is invented

## Best practices

Each of these comes from the run named beside it.

- **Invented names are checked, not assumed.** seoro-company-site: seed data copied from the product carried real company names. They were replaced with fictional ones before the first preview.
- **No device maker's logo on the frame.** seoro-company-site: a laptop frame was drawn without the maker's mark, and the mock menu bar without it too. The site's rules list this.
- **An integration on screen is a promise.** seoro-company-site: the product's own notes said its tax and bank integrations were demonstrations. The owner decided they would be real before launch; that decision, not the picture, is what allowed them to stay.
- **End on what can be done together.** seoro-company-site: the owner said the pages read like finished products for sale. The closing line became an invitation to add features that fit the visitor's own work.
