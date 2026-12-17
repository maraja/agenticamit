# Review the rendered work

## Diagnose before changing

Use a consistent route, data, scroll position, theme and viewport for comparisons. Capture the original when available. If you only have an image, identify assumptions. Never invent a before frame. List the critical content and behaviors that must survive. For each issue record **where it occurs, what the visitor experiences, the design change and the test that could prove it worked**. Start with blocked tasks, inaccessible controls and lost context. Address visual hierarchy before isolated polish.

Use [Unslop's diagnostic examples](../assets/unslop/signs.md) when the result feels generic. For applicable language systems consult the [RTL](../assets/unslop/rtl.md) or [CJK](../assets/unslop/cjk.md) notes. Check actual localized copy, logical layout properties, bidi numerals, truncation and script-specific font metrics. Preserve intentional brand choices. For substantial work check all nine layers in order. Keep a layer unchanged when it earns its place. In a recorded build capture the first full render, then the finding, edit or reason to keep, and verification for each pass.

## Review the first draft while there is still time to change it

Run this on the first working build of a new site or substantial redesign, even when all tests pass. For a targeted fix use the relevant checks. Inspect the rendered screens yourself. Keep the evidence in working notes or the requested production log.

1. **First glance.** Capture the opening viewport on a phone and a desktop, the next meaningful view and a result after input. At small size, identify what wins attention. At normal size, read the first concrete fact and the first available action. If a visitor must dismiss a panel or guess what the page contains, change the opening.
2. **Remove borrowed identity.** In a temporary preview hide the brand, then the largest image or decorative layer, preserving layout. Look for subject-specific language, relationships, navigation and controls. A visual asset can be the subject. In that case judge the framing, caption and next choice. Restore the artwork and explain what it adds. If the rest could belong to any business, replace a generic part with useful evidence.
3. **Try a substitution.** Substitute a different brief for the brand in your critique. Could you keep the same order, dominant object and action sequence? Compare neighboring builds too. A match across unrelated jobs deserves a structural change. If it's a necessary convention, preserve it and differentiate through actual content and task behavior.
4. **Explore.** Follow the main action. Pick a different item or revisit the result. Can a visitor see their choice, consequence and next move without starting over? On a narrative page read the whole sequence. Is the second view worth reaching? On a concise page check the outcome and recovery. Remove features added solely to increase length.
5. **Make a decision.** Name the weakest concrete observation, what to change and how to verify it. If the idea fails, return to the [structural studies](design.md), revise, render and compare again before styling further. Keep the earlier draft as evidence. If it works, preserve the good decisions. Avoid artificial scores or a quota of changes.

For comparable local builds, use [the comparison tool](review.md#compare-local-pages) or equivalent browser captures. The tool cannot judge creativity.

## Compare local pages

For any of the three browser scripts, set `STUDIO_BROWSER_CHANNEL=chrome` to use installed Chrome when the Playwright Chromium binary is unavailable. Leave it unset for bundled Chromium. For local file URLs the axe scan skips its separate asset preload because browsers can block repeated CSS reads. Check the served build as well when linked styles matter. With local Playwright and Chromium, run from a project directory or set `STUDIO_MODULES` to its absolute `node_modules` folder. Use a fresh folder outside the public site and only inputs safe to photograph.

```sh
node "$S/scripts/compare.mjs" "$WORK/directions" "Agenda" ./agenda.html "Floor plan" ./map.html
```

Accepts two to four label and local page pairs. File paths and loopback URLs work. Open the resulting `index.html` locally. Switch layouts, compare grayscale structure and blurred groups, and inspect the full pages. To cover identity, specify a selector list via `STUDIO_HIDE='.brand, .hero-photo'` for a separate masked view. Check the reported match count. Keep real actions usable. These captures show the initial state. Separately inspect actual interaction and recovery in a running browser. The local pages can load their own resources. Do not use this on confidential or live transactional screens.

## Redline in passes

Adapted from [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Apply each relevant pass across the screen. Do not restart the design after every pass.

| Pass | Decision | Verification |
|---|---|---|
| Spacing | Group related facts, align edges, normalize interior padding. | Blur or squint. Do the right clusters survive? |
| Color | Concentrate contrast on the key task and content. Separate neutral chrome from status. | Check contrast in every state and remove color as the only cue. |
| Icons | Use one visual family. Keep labels for unfamiliar actions. | Inspect optical weight, accessible names and hit regions. |
| Copy | Name the actual object, outcome and consequence. Remove promises without evidence. | Read only headings, links and action labels in order. |
| Type | Use roles for display, body, controls and figures. | Inspect wrapping, numeral alignment, texture, fallback fonts and zoom. |
| Layout | Remove unnecessary wrappers. Vary density by function. | Follow the task on a phone, then a wide view. Preserve meaningful DOM order. |
| Details | Resolve borders, radii, selections, disabled states, focus, error and loading feedback. | Operate by keyboard. Check edges and sticky controls. |
| Visuals | Give the best real subject sufficient area. Lose generic decoration. | Cover the logo. Identify the specific product by evidence still visible. |
| Motion | Keep transitions that explain a change or provide feedback. | Interrupt, reverse and reduce motion. Preserve the result and prevent layout jumps. For a scroll scene, [inspect the passage](scroll.md#review-in-motion) and confirm controls work before, during and after it. |

## Browser evidence

Use project tests and its browser tooling where available. For a quick repeatable sweep from a project with Node, Playwright and Chromium, run the bundled script from that project. It resolves dependencies there or from `STUDIO_MODULES` (an absolute node_modules directory). It needs an empty output location. Use a local page with non-sensitive data.

```sh
node "$S/scripts/check-page.mjs" http://localhost:3000 "$WORK/after"
node "$S/scripts/check-page.mjs" ./index.html "$WORK/before" 320,390,768,1440
```

The report includes screenshots, heading levels, missing alt attributes, document overflow, unloaded images in view, browser errors and optional axe-core findings. A nonzero exit requires inspection. Review screenshots directly. The sweep does not operate the task, verify subjective quality, or prove WCAG conformance. When unavailable use another browser and record which checks ran.

For elements that must stay apart, pass explicit selector pairs to the same sweep. Check the primary title against the stepper, for instance.

```sh
STUDIO_SEPARATE='[["h1","#prev, #next"]]' node "$S/scripts/check-page.mjs" ./index.html "$WORK/spacing" 320,390,820,1280
```

The optional check compares visible CSS rectangles in the initial state, including content below the fold. It flags intersections over one CSS pixel in both dimensions, reports groups by position and warns when no pair was checked. Use precise selectors on unrelated elements. An intentional overlay, rotated artwork, clipped content or parent and child can have intersecting boxes. Inspect the screenshot and test the actual pointer target. Separately change states and check again.

For source-level pattern checks run `node "$S/assets/hallmark/scripts/sloplint.mjs" /absolute/path/to/page --scope page --json` from scratch. Choose `app` or `component` scope where applicable. Treat results as leads. Inspect the browser for false positives. Never change a brand or add meaningless metadata to appease a style rule. Optionally run `--before` and later `--kept` in the same scratch directory to compare retained content. Use the same target pathname for both versions inside a separate scratch directory for each site. Keep originals intact and verify the retained behavior directly. The optional `--render` path requires compatible Chrome and Puppeteer. The bundled browser sweep is independent.

## Check the consequence independently

Use the [decision test](decision.md#verify-the-decision) as part of the steps here. For comparisons name the intervention and match inputs, capabilities and starting state. For a recorded build keep before, changed and corrected views alongside the expected result.

Use a known input and predict the result from the brief, source data or an independent calculation. Then change the input, reverse it and verify the real output. Two views can agree because they share the same stale state.

| What looked successful | Stronger test |
|---|---|
| The exported image matches the preview | Change the source palette or layer. Check the actual exported colors against the chosen source as well as the preview. |
| The print dialog opened and a PDF has one page | Open or extract the PDF. Check titles, selected rows and quantities. Inspect the last line, page count, blank sheets and stray controls. |
| A play icon changed or a WAV downloaded | Check the media clock advances, stops and seeks. Decode the file or read its format, duration and signal. Test changing items during playback. |
| A saved count increased | Refresh, reopen and compare the selected item. Simulate unavailable storage and confirm the message and fallback match real behavior. |
| A combined total changed | Hand-calculate a second example with multiple items, fractions and unlike units. Test removing one item and returning. |
| The page has no horizontal overflow | Inspect real bounds of the label, title, persistent controls and artwork. At narrow and intermediate widths, test for intersections between elements meant to be separate and hit-test the intended control. Include the longest title and enlarged text. |

For each product choose only the relevant tests. Check the delivered artifact in its actual location and mode. If shipping a portable archive, extract into a clean directory, check links, rebuild if promised and repeat a primary action. See [production evidence](record.md) when recording.

## Check by hand

- Inspect the widest, narrowest and an awkward middle layout. Include 320 CSS px and test text enlargement to 200%. Fix the overflowing child. Check horizontal data tools separately. Do not conceal clipped actions with page-wide overflow suppression. Check Safari or another engine where feasible.
- Navigate by Tab and Shift+Tab. Check logical order, visible unobscured focus, skip navigation where appropriate, dialog focus containment and restoration, Escape, correct buttons and links, screen-reader names, form labels, errors and announced status. Use a screen reader when available and report if untested.
- Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Normal text generally needs 4.5:1 contrast, large text 3:1 and required UI boundaries or graphics 3:1 against adjacent colors. Aim for at least 24 × 24 CSS px targets subject to [spacing and other exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Prefer larger comfortable touch areas when possible. Ensure touch and keyboard alternatives to drag and hover. Check reduced motion and forced colors for affected interactions.
- Operate the actual primary journey, a failure or empty path and its recovery. Try long content, a slow or failed request and refresh/back. Confirm navigation and persisted results where expected. Keep tests local or mocked for irreversible actions.
- Verify production build and relevant lint and tests. Inspect console, failed requests, image sizes, font shifts and late hydration. [Core Web Vitals](https://web.dev/articles/vitals) good thresholds are LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile, separately for mobile and desktop. Label lab observations as such. A local screenshot cannot establish field performance.
- Rerender changed states and compare against the original acceptance criteria. Separate fixed issues, remaining tradeoffs and checks that could not run. Never turn a checklist into a made-up score.
