# Build: Lessons from real runs

- **Ground-check before writing code.** Branches cut from an older default branch often miss later commits (Docker builds, legal texts, working email endpoints, business registration details). Always verify current default branch and live endpoints first.
- **Port, then prove parity.** Run `dom-parity.js` and `shot-parity.js` immediately after porting mocks to catch host-app CSS leaks (e.g., global `p { line-height }` adding 2px per paragraph) that screenshots hide.
- **Isolate stylesheets in hybrid apps.** When a marketing site shares a repo with admin/payment routes, scope site styles to the marketing root element so host styles do not override typography or motion decisions, and site styles do not leak into app screens.
- **Forms must never lie.** Real forms must send to the real endpoint, validate missing fields, disable while submitting, and handle server errors cleanly — never ship a mock's fake "submitted" toast.
- **Test legal promises against page copy.** Automated tests should assert that retention periods, terms, and consent wording on forms match the privacy policy and terms pages.
- **Log intentional mock deviations immediately.** Record hidden empty social icons, pending video slots, or newly required legal checkboxes in `.design/build.md` the same day so the owner hears from you rather than discovering them on the page.
- **Scope `params-literals.js` cleanly.** Use `--ignore` for generated token files, untouched vendor part defaults (e.g., `Particles.jsx`), and the tuning panel itself so the check stays focused on genuine hardcoded leaks in page CSS/JS while confirming callers spread `.design/params.json`.
- **Write a handoff note on long runs.** When a multi-day session nears tool limits, record known state, remaining order of work, and pitfalls in `.design/` so a fresh session continues seamlessly.
