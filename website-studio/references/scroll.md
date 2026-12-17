# Design a scroll sequence

Use this when scroll or parallax is requested, or when the transition between two sections carries meaning. On a targeted change preserve the working page. For a redesign do this inside the structural studies and final review. See [sources](sources.md#scroll-design).

## Choose what the movement explains

Describe what enters, what changes under the visitor’s hand, the frame worth pausing on, and what can be done next. Choose a subject-specific relationship. Think of a ferry disappearing behind the nearer pier, two printing plates coming into register, or the precise place one driver passes another. Sketch the hardest half-complete frame as well as the beautiful end. Check whether the next section can be glimpsed at the right time.

| The visitor needs to… | Try | Keep steady |
|---|---|---|
| Sense a place or a change in scale | Give the horizon, subject and foreground different travel distances. Let a near edge reveal part of the scene as the surrounding page moves. | The horizon stays level. Map labels, hits and geography share a coordinate system. |
| Understand a change or compare evidence | Let ordinary paragraphs move past one sticky illustration or chart. Match its state to the paragraph closest to the reading line. | The page owns scrolling. Leave all text and links in reading order. |
| Inspect a real detail | Line up two views, draw a path to its destination, or bring one assembly into alignment. | Keep a reference edge still. Use the same value for labels and geometry. |
| Buy, type, drag, filter, seek, or read a dense table | Use native flow and a clear destination. Put optional storytelling outside the control surface. | Actual selections, playback, focus, prices and hit targets. |

**Art direction.** Give the scene one recognisable silhouette. Establish material, scale, viewpoint, depth and light before drawing. Split independent planes at natural edges. Allow extra picture beyond the crop for the largest displacement. Check the shortest and widest aspect ratios, the horizon and the edges at maximum travel. A small occlusion at the right moment can carry more depth than several concurrent drifts. Hold the frame with useful information long enough to read. Let the next section physically take over. Remove gratuitous entrance fades, repeated zooms or arbitrary pinning. A plain scroll is appropriate when it serves the task best.

**Prove a difference.** Build one transition in the current page. Compare it to the same passage with motion off at phone and desktop sizes. If movement hides the subject, makes a control chase the pointer, or costs an empty screen of scrolling, shorten it, move it to the illustration, or use the stronger static arrangement. Design a distinct movement for each site in a set.

## Match the project

1. Start with semantic content and a composed resting frame. Keep an actual image or diagram beneath transitions. Isolate optional motion so failure leaves the existing product usable. Never make the user complete an effect before reaching a link or control.
2. Choose one driver for the scene. Prefer [native CSS scroll or view timelines](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) for simple supported effects, behind feature detection and a no-preference media query. Keep a working default. In a GSAP project use the [ScrollTrigger path](integrations.md#scrolltrigger). For several coordinated values on a plain page use one scheduled update. Avoid a second smooth scrolling engine, wheel interception, forced snapping and automatic scroll jumps.
3. Measure an unmoving wrapper relative to its real scroller. For a passing element, clamp `(viewportHeight - top) / (viewportHeight + height)` to 0–1. For a sticky child, use `(stickyInset - top) / (trackHeight - stageHeight)` when travel is positive and the child starts at the track top. Use consistent coordinates. Account for the maximum reachable scroll near both document edges and any header. Verify that the important change actually completes. Prefer content-driven height to empty spacers.
4. Map absolute position to a reversible state. Use ranges for enter, change, hold and release. Avoid accumulating wheel deltas or running an inertial tail after a seek. Compose the middle deliberately. Read layout before writes. Prefer transforms and opacity on children. Each property has one owner. Avoid per-frame layout, large animated blurs and permanent promotion of every layer. Recalculate on resize, relevant media/font changes and restore. Remove handlers, observers, animation contexts and queued frames on teardown.
5. Use a sticky stage only if both ends of the comparison fit together. Check ancestor overflow, the actual sticky height and keyboard focus. For a short viewport or enlarged text, let the story stack with its images. Preserve useful movement on a capable phone, but reduce the travel and number of moving layers. Respect [reduced motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) at startup and when changed. Restore the static frame, ordinary document height and native navigation. Keep explicit play and seek available.

### Optional helper for a plain document

The local [scene.js](../assets/scroll/scene.js) handles the native window, changes in motion preference, resizing and lifecycle. Copy or inline it into the build if it fits. It has no imports. Supply a real wrapper and a CSS default before binding. It measures a passing scene. Use the optional `read(frame)` for additional measurements before `paint(frame, measurements)`. An existing scroll library or a nested scroller should supply its own geometry.

```js
const scene = bindScrollScene(section, {
  enabled: '(min-width: 48rem) and (min-height: 38rem)',
  paint({ progress, clamp }) {
    const fraction = clamp((progress - .22) / .46)
    foreground.style.transform = 'translateY(' + (12 - fraction * 24) + 'px)'
  },
  reset() { foreground.style.removeProperty('transform') }
})
// Call scene.refresh() after geometry changes outside the wrapper.
// Call scene.destroy() on unmount. Keep reduced-motion presentation in CSS too.
```

## Review in motion

- Start at rest, scroll slowly, fling past the scene, stop halfway, reverse, then jump directly to a later action. Use a keyboard and touch. Compare two different scroll positions and the same position twice after settling. Check for idle drift, late-loading jumps, clipped edges, duplicate layers, dead space, incorrect data and stuck pins. A visible change in the wrapper's position alone proves nothing about depth.
- Try a deep link, back/forward restoration and a resize in the middle. Exercise controls before and after. Check narrow and short views, enlarged text, initial and live reduced motion, a broken or absent enhancement and a second browser where possible. Never silently replace the existing application’s need for JavaScript with a claim that it works without it.
- Inspect the actual frames and play a continuous recording where possible. Test a media failure and delivery weight. Profile expensive motion in a real browser when warranted. Headless frame counts cannot establish smoothness on someone's phone.
- To collect repeatable local evidence run the [sampling script](../scripts/scroll-study.mjs) with a page, an empty folder, a stable wrapper selector and optionally a moving child selector. It resolves Playwright like the [page check](review.md#browser-evidence). It samples the reachable passage at phone and desktop sizes, including reverse, idle and reduced-motion comparisons. Use a selector that identifies a single rendered subject in each layout. The report tracks the first rendered match relative to both its wrapper and its immediate parent. It leaves distances unavailable when the chosen node changes between samples. A sticky child naturally changes position in the wrapper, so also verify the scene-specific consequence. Treat captures as stills. Document any skipped checks.

```sh
node "$S/scripts/scroll-study.mjs" ./index.html "$WORK/motion" "#voyage" ".boat"
```
