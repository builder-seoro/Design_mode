# Per project: 서로AI (seoro-company-site)

Values chosen for 서로AI only. A run for any other project does not read this file and does not apply these values; if one looks right elsewhere, propose it to the owner as a choice. Kept in the pack's repository with `../taste.md`, and changed only through **Recording taste** in the **design-mode** skill.

## Colour
- **One blue, `#2F5BFF`, on white with black text; red only for the word the page argues about ("DX").** seoro-company-site.

## Mood and structure
- **Kitsch, carried by a bouncing blue dot.** The playfulness lives in motion, not in colour or copy: the dot guides the page, bounces when it lands (springy, about damping 0.45 and response 0.25 s, measured from family.co on 2026-12-06), and the loader's three dots set the tone. Text, type sizes and spacing stay tidy. The owner's words (2026-12-06): "우리는 전체적으로 좀 키치한 분위기였으면 좋겠어서 로고 로딩부터 좀 그런 느낌이 있으면 좋겠어", and on the moodboard reading "네 둘 다 맞아". Recorded at the owner's request on 2026-12-28 ("취향 기록 추가").
- **trionn-like structure, but bright.** One thing per screen, sections held in place while scrolling moves the scene (a strip passing sideways), clear turns between sections, large type; on a light ground, with none of trionn's darkness, stone or smoke. The owner's words (2026-12-06): "https://trionn.com/ 이거 모션이랑 구조 진짜 좋은 거 같아 근데 좀 우리는 밝은 느낌이면 좋겠어". Recorded on 2026-12-28 with the entry above.

## Nav
- **Full width at the top, narrowing into a floating pill on scroll; 서비스 and 교육 with sub-items; 문의 as a button that reaches the form.** The owner's own request on the first run (2026-12), recorded in the first approved content map and dropped from its rewrite (component-sources best practices, "A library part is a starting point"). Each variation may use a different nav part, always inside this spec.

## Parts
- **Antigravity (React Bits) as a dot field/ring**, 2026-12-06. Shipped values (the site's adapted copy, `components/marketing/motion/pit.js` in the seoro-company-site repository): `{ color: '#2F5BFF', particleShape: 'sphere', count: 1500 (700 on phones), particleSize: 1.5, magnetRadius: 10, ringRadius: 8, fieldStrength: 9, waveAmplitude: 1, waveCount: 3, lerpSpeed: 0.05, autoAnimate: true, interactive: true, lightMode: true }` ("phones" means `innerWidth < 700`), plus three added to the adapted copy: `ambient: 0.28` (drift), `intro: true` (the dots gather on load), `clickBurst: true` (a click scatters them). On the 서로AI test run (2026-12-12) it came back with 260 dots because only the name had been kept; these values are the fix.

## Motion
- **Reduced motion: `show`. The site keeps its motion when the visitor's system asks for reduced motion.** The owner's recorded words (2026-12, in the replay's owner words): "내가 맥에 애니메이션 줄이는 설정이 되어있어서 안 보이는걸수도 있는거 같은데 이거 설정되어있더라도 애니메이션 보이게 해줘야돼". A 서로AI run writes it in `DESIGN.md` (the **design-md** skill, step 4) and in `.design/kit/config.json` as `"reducedMotion": "show"`; the production build then shows the loader, the dot ring, Reveal and the section move to every visitor (`?motion=reduced` still shows the reduced page). Run 3 (2026-12-13) shipped a build that followed the setting, because the kit had no such choice yet. Other projects keep the default, `follow`.

## References
- **Waiting: the first run's (2026-12) references are not in the pack's records.** On that run the owner asked for candidates ("너가 후보 찾아서 링크 보내줘봐"); which links were found and which the owner kept were never written down. Add them here, with link, date and the owner's words, through **Recording taste** once the owner names them again; until then a 서로AI moodboard starts from the owner's references for that run.
