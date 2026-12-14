// Tells a new wheel gesture from the momentum of the last one. No imports. SectionPager uses it; the recorder page
// (skills/motion/scripts/wheel-recorder.html) carries a plain-JS copy to count flicks as it records: keep them the same.
//
// A Mac trackpad or Magic Mouse keeps sending wheel events for a second or more after the finger lifts (momentum),
// always in the gesture's own direction and always decaying. So an event starts a new gesture when
//   - it goes the other way, or
//   - it comes after a pause longer than `gap` ms (a mouse notch after a moment, a flick after the stream ended), or
//   - the stream rises again after it had decayed: a fresh flick on top of the old one's tail (macOS stops the tail when
//     the fingers land, so the deltas dip and climb; where it does not, the new flick adds to the tail and it climbs).
// The rise test is Lethargy's (github.com/d4nyll/lethargy, MIT, by Daniel Li): compare the newest deltas with the ones
// just before them. Reimplemented, with three changes for paging (Lethargy answers "is this event inertia", one event at
// a time; the pager needs "where does a new gesture start"):
//   - short windows (3 events, about 50 ms) so a flick on a tail is seen within a few frames, made safe by asking for a
//     clear rise: every one of the newest 3 above every one of the 3 before, their average 30% above those 3 and
//     twice the lowest the stream fell to, after it had fallen to 80% of its peak, at least `spacing` ms after the
//     gesture began (a finger dragging slowly sends deltas that wander by a third; none of that counts);
//   - deltas are read as speed (px per 16 ms, the gap clamped to 16..50 ms), so two events the browser merged into one
//     (twice the delta after twice the time) are not a rise;
//   - a pause and a turn also start a gesture (Lethargy leaves those to its caller).

export type WheelIntentOptions = {
  /** A pause longer than this (ms) between two events starts a new gesture. */
  gap?: number
  /** Events per window in the rise test. */
  n?: number
  /** The stream must have fallen to this share of its peak before a rise counts. */
  decayed?: number
  /** A rise counts only this long (ms) after the gesture began. */
  spacing?: number
  /** A rise below this speed (px per 16 ms) is the end of a tail flickering, not a flick. */
  minSpeed?: number
  /** How much faster the newest window must be than the one before it (its average). */
  rise?: number
  /** ...and how far above the lowest the stream fell to since its peak. */
  lift?: number
}
export type WheelIntent = {
  /** One wheel event: its time (ms) and vertical delta (px). Returns whether it starts a new gesture. */
  push(t: number, dy: number): boolean
  reset(): void
}

export function createWheelIntent({ gap = 140, n = 3, decayed: fall = 0.8, spacing = 100, minSpeed = 3, rise = 1.3, lift = 2 }: WheelIntentOptions = {}): WheelIntent {
  let dir = 0, lastT = -Infinity, start = 0, peak = 0, floor = Infinity, decayed = false
  let hist: number[] = []
  const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length
  const begin = (t: number, d: number) => { dir = d; start = t; peak = 0; floor = Infinity; decayed = false }
  return {
    reset() { dir = 0; lastT = -Infinity; hist = [] },
    push(t, dy) {
      const d = Math.sign(dy); if (!d) return false
      const dt = t - lastT
      lastT = t
      if (d !== dir || dt > gap) { begin(t, d); hist = [Math.abs(dy)]; peak = hist[0]; return true }
      hist.push(Math.abs(dy) * 16 / Math.min(50, Math.max(16, dt)))
      if (hist.length > 2 * n) hist.shift()
      const now = hist.slice(-n), nw = avg(now)
      if (!decayed && peak > 0 && nw <= peak * fall) decayed = true
      if (decayed) floor = Math.min(floor, nw)
      const old = hist.slice(0, hist.length - n)
      if (decayed && hist.length >= 2 * n && t - start >= spacing && nw >= minSpeed && Math.min(...now) > Math.max(...old) && nw >= avg(old) * rise && nw >= floor * lift) {
        begin(t, d); peak = nw; return true
      }
      peak = Math.max(peak, nw)
      return false
    },
  }
}
