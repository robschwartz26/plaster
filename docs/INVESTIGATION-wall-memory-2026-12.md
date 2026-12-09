# Investigation: intermittent dead nav / choppiness on iOS

**Status: UNRESOLVED. Not reproduced. No fix shipped. Left untouched by decision.**

Dec 2026. Logged so the measurements aren't lost and so the next person (or the
next session) doesn't re-run the same dead ends.

## Reported symptom

Intermittent, iOS, on opening the app. Force-quitting and reopening always clears it.

- Bottom nav buttons visible in their usual place but taps do nothing
- App choppy
- Pinch on the wall stops working; from 1-col you cannot pinch back out
- Preferences sheet opens but renders blank
- Everything else works: wall scrolls, posters open on double tap, chips respond
- Normal the rest of the time

Rob could not reproduce it on demand. Neither could a 12-iteration stress run.

## Theories tried, and why each died

**1. Stray two-finger pinch → stuck WebView zoom.** Dead.
`scrollView.pinchGestureRecognizer` measured nil at construction and still nil
nine seconds after load, so Capacitor's reactive `scrollViewWillBeginZooming`
guard has no recogniser to act on and a native pinch cannot begin. The mechanism
described at length in commit 4bf318b cannot be the one that fired.

**2. WebView page zoom generally.** Dead.
`visualViewport.scale` logged 1 across 249 measurements. Two observations that
built this theory were withdrawn: the chips looking large (may just be their
size) and "scrolling left and right", which is the documented 1-col panel swipe
(poster -> info -> wall), not page-level horizontal scroll. The second was a
misreading of the app's own spec.

**3. Rotation / resize around backgrounding.** Not reproduced.
25 rotation cycles, 11 background/foreground cycles (10 genuine resumes), rotation
across the background boundary, 3 forced WebContent process kills. 249
measurements, zero anomalies. Note the iPhone build allowed landscape at the time;
it is portrait-locked now, which closes this path regardless.

**4. Memory pressure from an unbounded wall.** PLAUSIBLE, UNPROVEN.
The strongest candidate and the only one with a hard number behind it.

## The one solid finding

A single search drains the whole catalog (`Wall.tsx:207` says so outright), and
`PosterGrid` renders every loaded event with no windowing (`walledItems.map`,
lines 617 and 650). Measured on an iPhone 17 simulator:

```
                imgs   nodes     WebContent RSS
before search    609    1212            421 MB
after  search   3157    6203            899 MB
after stress    3191    6256          1260 MB
```

Decoded-bitmap arithmetic matches: 300x450 px x 4 bytes = 540 KB per poster,
x ~1600 posters = ~864 MB, plus DOM/JS/Mapbox.

`loading="lazy"` and `content-visibility: auto` are already applied and are not
the gap. Both are ONE-WAY: lazy decides when an image starts existing,
content-visibility skips paint. Nothing ever releases a decoded bitmap, so
anything scrolled past stays resident for the session.

## Why the simulator cannot settle this

iOS jetsams a WebContent process that exceeds its memory limit. The simulator does
not enforce those limits -- it runs on the Mac's RAM. The exact pressure that would
cause the failure on a phone is structurally absent from the test environment, so
"12 stress iterations stayed healthy" is not evidence against the memory theory.

In-page metrics stayed healthy throughout and were therefore misleading: 44-58 fps,
9-15 ms main-thread lag, nav taps resolving in 29-127 ms, `elementFromPoint` never
blocked at any nav button (so no invisible overlay). The problem is invisible from
inside the page; only host-side RSS showed it.

## Why no fix was shipped

The obvious fix -- evict off-screen poster images, restoring them on approach --
is a softer restatement of something this repo already tried and rejected.
`3c72bbf` ("fallback C") gated heavy panel content to in-view only; its own commit
message records the cost ("content snaps in at settle"), and `87976a1` reverted it
with a verdict worth re-reading:

> The 1-col tear is weeks old ... the recent tear-fix machinery was all guesswork
> that didn't land. Strip it back to the baseline panel behavior before isolating
> the real cause in a controlled lab.

That is an exact description of this investigation. Four theories, all assembled
from plausible reasoning, none reproduced. The app works; the bug is rare,
self-clearing, and affects a handful of installs. Changing how every poster on the
wall renders, to chase something nobody can trigger, risks converting a rare
annoyance into a daily one.

## If it resurfaces

The DEBUG-only harness in `ios/App/App/AppDelegate.swift` measures DOM size, fps,
main-thread lag, nav-tap -> route-change latency, and hit-testing at every nav
button. Host-side memory is the measurement that actually mattered:

```
ps aux | grep "WebContent" | grep -v grep   # RSS of the WebContent process
```

The single highest-value observation, which needs no code: **when it happens, tap a
nav button and wait 20-30 seconds.** If it eventually navigates, the main thread is
blocked and the memory theory holds. If it never does, all four theories are wrong.

## Related work that did ship

- `4bf318b` web half (`touch-action: pan-x pan-y`, `gesturestart` guards) is live on
  plasterthewall.com. Harmless, equivalent to the JS listener it replaced, but aimed
  at a bug that was probably never there.
- Portrait lock on iPhone and Android, which removes an unused landscape layout and
  incidentally closes theory 3.
