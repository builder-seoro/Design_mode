/* Scrolling standard: the floating bar (scrolling skill). Load once, after the page's markup:
     a script tag with src="scroll.js" and the defer attribute
   It finds every .scroll-y and .scroll-wide (and the page itself when <html class="scroll-page">),
   hides the browser's own bar there and draws a floating one: no track, appears while scrolling,
   fades out after, grows under the pointer, can be dragged. Scrolling itself stays the browser's.
   Regions added later are picked up automatically. Touch devices are left alone: their bar already
   behaves like this. No dependencies. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.ScrollBars) return;
  var touchOnly = window.matchMedia && matchMedia("(hover: none) and (pointer: coarse)").matches;
  var REST = 900; // how long the bar stays after scrolling stops, in ms
  var MIN = 28;   // shortest thumb, in px
  var layer = null;
  var items = new Map();

  function getLayer() {
    if (!layer) { layer = document.createElement("div"); layer.className = "scroll-bars"; layer.setAttribute("aria-hidden", "true"); }
    // A modal dialog sits above the page; the bars must sit inside it to be seen.
    var top = document.querySelector("dialog[open]:modal") || document.body;
    if (layer.parentNode !== top) top.appendChild(layer);
    return layer;
  }

  function Item(el, axis) {
    var page = el === document.documentElement;
    var bar = document.createElement("div");
    var thumb = document.createElement("i");
    bar.className = "scroll-bar " + (axis === "y" ? "v" : "h");
    bar.appendChild(thumb);
    var timer = 0, held = false, self = this;

    function box() {
      if (page) return { left: 0, top: 0, width: document.documentElement.clientWidth, height: window.innerHeight };
      var r = el.getBoundingClientRect();
      return { left: r.left + el.clientLeft, top: r.top + el.clientTop, width: el.clientWidth, height: el.clientHeight };
    }
    function measure() {
      var view = axis === "y" ? (page ? window.innerHeight : el.clientHeight) : el.clientWidth;
      var full = axis === "y" ? el.scrollHeight : el.scrollWidth;
      var at = axis === "y" ? (page ? window.scrollY : el.scrollTop) : el.scrollLeft;
      return { view: view, full: full, at: at, max: full - view };
    }
    function place() {
      var m = measure(), b = box();
      if (m.max <= 1 || !b.width || !b.height) { bar.style.display = "none"; return m; }
      bar.style.display = "";
      // the bar takes its colours from the region it belongs to, so it follows light and dark grounds
      var cs = getComputedStyle(el);
      ["--scroll-thumb", "--scroll-thumb-active", "--scroll-track"].forEach(function (k) { var v = cs.getPropertyValue(k); if (v) bar.style.setProperty(k, v); });
      var track = (axis === "y" ? b.height : b.width) - 4;
      var len = Math.max(MIN, Math.round(track * m.view / m.full));
      var pos = 2 + Math.round((track - len) * (m.at / m.max));
      if (axis === "y") {
        bar.style.left = b.left + b.width - bar.offsetWidth + "px"; bar.style.top = b.top + "px"; bar.style.height = b.height + "px";
        thumb.style.top = pos + "px"; thumb.style.height = len + "px";
      } else {
        bar.style.left = b.left + "px"; bar.style.top = b.top + b.height - bar.offsetHeight + "px"; bar.style.width = b.width + "px";
        thumb.style.left = pos + "px"; thumb.style.width = len + "px";
      }
      self.track = track; self.len = len;
      return m;
    }
    function show() {
      getLayer();
      if (place().max <= 1) return;
      bar.classList.add("is-on");
      clearTimeout(timer);
      timer = setTimeout(function () { if (!held && !bar.matches(":hover")) bar.classList.remove("is-on"); else show(); }, REST);
    }
    function scrollTo(v) { if (axis === "y") { if (page) window.scrollTo({ top: v, behavior: "instant" }); else el.scrollTop = v; } else el.scrollLeft = v; }

    bar.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      e.preventDefault();
      var m = measure(), r = thumb.getBoundingClientRect();
      var p = axis === "y" ? e.clientY : e.clientX, start = axis === "y" ? r.top : r.left;
      if (p < start || p > start + self.len) { // a click beside the thumb moves one screen that way
        scrollTo(m.at + (p < start ? -1 : 1) * m.view * 0.9); show(); return;
      }
      held = true; bar.classList.add("is-held"); bar.setPointerCapture(e.pointerId);
      var from = p, at = m.at, ratio = m.max / Math.max(1, self.track - self.len);
      function move(ev) { scrollTo(at + ((axis === "y" ? ev.clientY : ev.clientX) - from) * ratio); }
      function up() { held = false; bar.classList.remove("is-held"); bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); bar.removeEventListener("pointercancel", up); show(); }
      bar.addEventListener("pointermove", move); bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
    });
    // the wheel still scrolls the region when the pointer happens to be on the bar
    bar.addEventListener("wheel", function (e) { var d = axis === "y" ? e.deltaY : (e.deltaX || e.deltaY); scrollTo(measure().at + d); e.preventDefault(); }, { passive: false });
    bar.addEventListener("pointerenter", show);

    (page ? window : el).addEventListener("scroll", show, { passive: true });
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (bar.classList.contains("is-on")) place(); }) : null;
    if (ro) ro.observe(el);
    el.classList.add("scroll-floating");
    getLayer().appendChild(bar);

    this.place = place; this.show = show; this.on = function () { return bar.classList.contains("is-on"); };
    this.drop = function () { clearTimeout(timer); if (ro) ro.disconnect(); (page ? window : el).removeEventListener("scroll", show); bar.remove(); el.classList.remove("scroll-floating"); };
  }

  function adopt(el) {
    if (items.has(el)) return;
    var axis = el === document.documentElement || el.classList.contains("scroll-y") ? "y" : "x";
    var item = new Item(el, axis);
    items.set(el, item);
    // like the system's own bars, show once when the region first comes into view, so people know it scrolls
    if (window.IntersectionObserver && el !== document.documentElement) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { item.show(); io.disconnect(); } });
      io.observe(el);
    } else item.show();
  }
  function scan() {
    if (touchOnly) return;
    document.querySelectorAll(".scroll-y, .scroll-wide").forEach(adopt);
    if (document.documentElement.classList.contains("scroll-page")) adopt(document.documentElement);
    items.forEach(function (item, el) { if (el !== document.documentElement && !el.isConnected) { item.drop(); items.delete(el); } });
  }
  // bars are fixed to the window, so anything that moves a region moves its bar
  function replace() { items.forEach(function (item) { if (item.on()) item.place(); }); }

  var queued = false;
  function later() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; scan(); replace(); }); }
  function start() {
    scan();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open", "hidden"] });
    addEventListener("resize", replace);
    addEventListener("scroll", replace, { passive: true, capture: true });
  }
  window.ScrollBars = { scan: scan, refresh: replace };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
