# Motion: Lessons from real runs

- **Clarify what "section motion" means first.** Owners asking for motion "between sections" often mean page-to-page section gliding rather than animating inner card content; clarify before building.
- **Gesture intent beats raw wheel thresholds.** Trackpads emit dozens of momentum events per flick. Summing deltas per gesture, detecting velocity rises via `event.timeStamp` (`wheel-intent.ts`), and handling consecutive flicks from the target stop prevents skipped or stalled sections.
- **Never trap or fight the visitor.** Clamp targets to scroll bounds, yield to native scrolling when a glide cannot move further, release locks promptly, allow immediate direction reversals (6px opposite delta turns a glide around in < 35ms), and cancel running glides on click or `#id` anchor jump.
- **Dim only the tail of an exit.** Fading a tall section from its midpoint dims text while phone visitors are still reading it.
- **Duration alone is hard to feel on `expo.out`.** Because `expo.out` travels ~90% of its distance in the first third, pair curves and durations into distinct feel presets (`PAGER_PRESETS`) rather than exposing bare curves at one fixed time.
- **Preview motion on neutral blocks.** When demonstrating pure motion behaviour, use grey glass placeholder blocks so visitors judge the motion rather than fake copy.
- **Bind the scroller dynamically.** Subscribe to `pagescroll:change` rather than querying once on mount so late-mounted `PageScroll` or pointer-type switches never leave motion attached to an inert `window`.
- **Test trackpad traces via CDP, not `mouse.wheel`.** Playwright's `mouse.wheel` introduces per-event frame delays that stretch momentum streams and mask multi-flick bugs; `flick.js` dispatches traces through CDP at exact timestamps.
- **Check reduced-motion overrides on `?tune` previews.** Ensure tuning previews play full motion while `?tune` is active so embedded browsers with OS reduced-motion on do not flatten every preset into the same glide.
