// Scripts every preview page carries in its <head>, shared by build.mjs (variations, boards) and gallery.mjs (the
// gallery page), so both print SAME in scripts/environments.js.
//
// Previews show full motion even where the browser reports reduce motion (Claude's built-in browser does when the
// Mac has it on), on every preview page, with or without the tuning panel. ?motion=reduced shows the visitor's view.
// The real setting stays at window.__dmRealMatchMedia for the panel's diagnostics. Production builds leave it out.
export const PREVIEW_MOTION = `<script>(function(){if(/[?&]motion=reduced\\b/.test(location.search))return;var r=window.matchMedia.bind(window);window.__dmRealMatchMedia=r;window.matchMedia=function(q){if(!/prefers-reduced-motion:\\s*reduce/.test(q))return r(q);return{matches:false,media:q,onchange:null,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){},dispatchEvent:function(){return false}}}})()</script>`
