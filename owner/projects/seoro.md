# Per project: 서로AI (seoro-company-site)

Values chosen for 서로AI only. A run for any other project does not read this file and does not apply these values; if one looks right elsewhere, propose it to the owner as a choice. Kept in the pack's repository with `../taste.md`, and changed only through **Recording taste** in the **design-mode** skill.

## Colour
- **One blue, `#2F5BFF`, on white with black text; red only for the word the page argues about ("DX").** seoro-company-site.

## Nav
- **Full width at the top, narrowing into a floating pill on scroll; 서비스 and 교육 with sub-items; 문의 as a button that reaches the form.** The owner's own request on the first run (2026-12), recorded in the first approved content map and dropped from its rewrite (component-sources best practices, "A library part is a starting point"). Each variation may use a different nav part, always inside this spec.

## Parts
- **Antigravity (React Bits) as a dot field/ring**, 2026-12-06. Shipped values (the site's adapted copy, `components/marketing/motion/pit.js` in the seoro-company-site repository): `{ color: '#2F5BFF', particleShape: 'sphere', count: 1500 (700 on phones), particleSize: 1.5, magnetRadius: 10, ringRadius: 8, fieldStrength: 9, waveAmplitude: 1, waveCount: 3, lerpSpeed: 0.05, autoAnimate: true, interactive: true, lightMode: true }` ("phones" means `innerWidth < 700`), plus three added to the adapted copy: `ambient: 0.28` (drift), `intro: true` (the dots gather on load), `clickBurst: true` (a click scatters them). On the 서로AI test run (2026-12-12) it came back with 260 dots because only the name had been kept; these values are the fix.

## References
- **Waiting: the first run's (2026-12) references are not in the pack's records.** On that run the owner asked for candidates ("너가 후보 찾아서 링크 보내줘봐"); which links were found and which the owner kept were never written down. Add them here, with link, date and the owner's words, through **Recording taste** once the owner names them again; until then a 서로AI moodboard starts from the owner's references for that run.
