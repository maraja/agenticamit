# Working with the design tools

Use the existing system as the source of component behavior. Choose the visual direction once. A theme, a borrowed component and an illustration must share the same type, spacing and interaction language. Apply Unslop during [review](review.md). Source versions and licenses live in [sources.md](sources.md).

Set `S` to this skill's absolute root and `WORK` to a private writable scratch directory for this project. Run scripts from that scratch directory with absolute input paths. Keep tests, generated tokens and logs away from deployable assets. Node 18+ runs the bundled design tools. No Node available? Read a relevant theme's Markdown file, work from its roles, and review the result manually.

## Hallmark

Use on an open brief or a refit where changing direction is in scope. Prefer supplied brand tokens and specific art direction over dealing a random theme. Four genres are available, `editorial`, `modern-minimal`, `atmospheric` and `playful`.

```sh
H="$S/assets/hallmark"
node "$H/scripts/theme.mjs" list
node "$H/scripts/theme.mjs" deal --genre editorial --prompt "field recording catalogue" --log "$WORK/history.json"
node "$H/scripts/theme.mjs" draw --material product --job listen --theme almanac --log "$WORK/history.json"
node "$H/scripts/theme.mjs" scaffold almanac --dir "$WORK/almanac"
```

Substitute an accurate short brief without private details. `deal` creates a salt near the log. Compare the suggested `references/themes/<slug>.jpg` previews and read the chosen `.md` under `$H`. Use `draw` only for supported jobs and interpret its composition as a suggestion. For an existing app, map selected roles from `tokens.css` to its own system. Review `base.css` for resets and external font references before adopting any styles. Keep the theme's visual reasoning, replace the example's story, and never copy unverified audit claims from generated comments. Recheck contrast after all substitutions.

## Astryx

Prefer the project’s installed components and conventions. If a compatible React project uses Astryx, read its generated project guidance. On a new React surface that benefits from its component set, or when the user wants it, check React and React DOM 19+ and the current package peer requirements. Avoid migrating a working project to obtain a single button. Use the project's package manager, local binary and matching versions. Example setup for a new npm app, after checking the current [quick start](https://github.com/meta/astryx#-getting-started) and available versions:

```sh
npm install @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex
npm install -D @astryxdesign/cli
npx astryx init
npx astryx theme add neutral
npx astryx build "A searchable collection of field recordings"
npx astryx search "filter"
npx astryx component Button
```

`init` writes project guidance and `theme add` generates a registry. Review their diffs and preserve unrelated instructions. For an existing installation, match CLI to core exactly and skip completed setup. `build` suggests templates. Inspect dependencies and scaffold a suitable one into a new path using the command returned. For an existing route, compose inside its frame. Verify exact imports and props for this version. At 0.7.26, import `@astryxdesign/core/reset.css` then `@astryxdesign/core/astryx.css`, use `Theme` from `@astryxdesign/core/theme` around the tree with `theme={themes[defaultThemeSlug]}` from the generated registry. `Button` comes from `@astryxdesign/core/Button` and takes `label`. Customize theme roles at the provider. Check portal styles, focus and the production build. If unavailable, build reusable primitives with native semantics and the current stack.

## 21st.dev

Use a connected 21st MCP server or signed-in CLI when searching would resolve a specific gap. Check the tools actually exposed. The official server is `https://21st.dev/api/mcp`. Follow [current setup](https://dev.21st.dev/mcp) if connection is requested. Never put a key in the project, prompt or log.

1. State the component's interaction contract, such as “multi-select filters, visible count, keyboard removal and clear all”. Search with a short generic query. Current MCP uses `find` with `{"query":"multi select filter removable chips"}`, CLI `21st find "multi select filter removable chips"`. Older servers may expose `search`.
2. Compare previews, framework compatibility, semantics, bundle cost, license, dependencies and assets before pulling code. Prefer an existing primitive if the only gain is cosmetic.
3. Retrieving source is metered. At the recorded snapshot free accounts share two retrievals a day across channels. Check the actual plan. Use one justified result within the requested scope and allowance. Pass its returned component ID to `find` as `id`, or `21st get <id>`. Older servers may expose `get_component`. Reuse the result. Avoid paid generation, publishing, or retries after a quota error.
4. Inspect the source and usage terms. Keep required attribution, remove demo data, tracking, remote dependencies and global styles that do not belong. Adapt behavior and tokens to the local system. Test keyboard, phone and incomplete data. If disconnected, over quota, or terms are unclear, implement the interaction contract locally. Disclose which route was used.

## Hairline

Use a figure when movement explains the subject. A print process can separate into paper, ink and varnish. A booking form rarely benefits. Start with one legible silhouette at rest, one gesture and an observable response. Design the rest pose before motion. Provide the information in adjacent text and, where interaction conveys meaning, an equivalent tap and keyboard control. Hide purely decorative SVG from assistive tech and keep it out of the focus order.

If the subject requires a different medium, retain the useful interaction constraints and build with the appropriate native element. For example, a two-ink printing lesson needs transparent colour and direct dragging. Use layered SVG with a fixed hit area, bounded travel, pointer cancellation and labelled sliders. Describe this as a custom illustration. Use the Hairline name for a figure built with its engine.

**Ready-made.** In a compatible project using `@lucasmarkes/hairline`, import e.g. `Terrain` from `@lucasmarkes/hairline/react` or call `terrain(element, {play:false})` from the main package. Reserve a 5:4 box. Use the returned instance's `update` and `destroy` for changes and teardown. Check the actual package version, options and reduced-motion behavior. Keep scrolling available on touch.

**Custom.** The local authoring kit is `$S/assets/hairline`. Read `concepts.md` and `rules.md` there, the API comment at the top of `kernel.js` and the closest example, `examples/riffle.js` for discrete parts or `examples/terrain.js` for a continuous field. Work on a new figure source in scratch. Keep the kernel and bench untouched.

- Compose in the 400 × 320 viewBox. Place rounded solids back to front. Hit-test the resting geometry. Limit travel and let the engine sleep. A meaningful accent comes from changing the stroke. Keep readouts outside the drawing.
- Implement `mount({stage, svg, read}, value)` returning `{set, destroy}`. End with `hairline({name, means, rules, range, tour, mount})` using literal metadata as in the examples. Give the slider a monotone three-value range. Choose three to six tour stops in viewBox coordinates, optionally ending in `null`. Preserve register/dispose cleanup.
- Build and check a self-contained study, substituting your own file names.

```sh
F="$S/assets/hairline"
node "$F/build.mjs" "$WORK/figure.js" "$WORK/study.html"
node "$F/validate.mjs" "$WORK/study.html"
```

For browser contact sheets use the bundled [look guide](../assets/hairline/look.md) and `node "$F/look.mjs" "$WORK/figure.js" --answer 200,160 --edge 160,160` in a writable scratch folder. Replace those viewBox points with an active location and an edge of the actual drawing. The optional look and SVG reader tools may install playwright-core in their cache. Set `HAIRLINE_LOOK_CACHE` to an existing directory containing `node_modules/playwright-core` to reuse it. If installs are outside scope, inspect the study with the available browser. For a trusted source SVG use `node "$F/read.mjs" mark.svg` and [source notes](../assets/hairline/source.md) to identify its characteristic parts.

Inspect at rest, center, edges, leave, touch, keyboard, reduced motion and at both ends of the intensity slider. Check framing, readout and console. The bench is a study. For production use a package component or integrate just the drawing with lifecycle cleanup and the source license. Keep tuning controls off the public site unless useful. Do not put an entire studio bench inside a hero.

## ScrollTrigger

For a GSAP project or a complex timeline that benefits from it, consult the [official agent skill](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-scrolltrigger/SKILL.md) and [plugin documentation](https://gsap.com/docs/v3/Plugins/ScrollTrigger/). Apply the [scroll design](scroll.md) decisions first. Reuse the project's installation and scroller. Register the plugin once. Keep the pinned shell stable and transform a child. Use direct scrub with a linear timeline for data alignment. Set start and end using the actual reading area. Refresh after real changes in layout. Scope triggers and matchMedia contexts to their owner and revert them at teardown. Verify the normal flow before enabling an enhanced branch. A second smoothing provider can create drift between controls and content.
