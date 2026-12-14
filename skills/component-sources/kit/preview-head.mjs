// Scripts every preview page carries in its <head>, shared by build.mjs (variations, boards) and gallery.mjs (the
// gallery page), so both print SAME in scripts/environments.js.
//
// Previews show full motion even where the browser reports reduce motion (Claude's built-in browser does when the
// Mac has it on), on every preview page, with or without the tuning panel. ?motion=reduced shows the visitor's view.
// The real setting stays at window.__dmRealMatchMedia for the panel's diagnostics. Production builds leave it out,
// except for a project whose config.json says "reducedMotion": "show" (build.mjs; recorded in DESIGN.md), where the
// built site carries it too. It runs before any part reads the setting, so every part, the kit's and the vendored
// ones that ask matchMedia themselves, sees "no reduce". CSS @media (prefers-reduced-motion) rules are not touched.
export const PREVIEW_MOTION = `<script>(function(){if(/[?&]motion=reduced\\b/.test(location.search))return;var r=window.matchMedia.bind(window);window.__dmRealMatchMedia=r;window.matchMedia=function(q){if(!/prefers-reduced-motion:\\s*reduce/.test(q))return r(q);return{matches:false,media:q,onchange:null,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){},dispatchEvent:function(){return false}}}})()</script>`

// The tuning copy of a production build (build.mjs --production --tune, the staging build) is a preview while its panel
// is open: with ?tune in the address it shows full motion the same way, so what the owner picks on the panel is what
// plays (서로AI run 3, 2026-12-14: on staging?tune in Claude's built-in browser every section-move curve played the
// reduce-motion glide, 0.45s power2.out, so all six felt the same). Without ?tune that copy follows the visitor's
// setting like the real site; ?tune&motion=reduced shows the reduced page.
export const TUNE_MOTION = PREVIEW_MOTION.replace("if(/[?&]motion=reduced\\b/.test(location.search))return;", "if(!/[?&]tune(?:[=&#]|$)/.test(location.search)||/[?&]motion=reduced\\b/.test(location.search))return;")
