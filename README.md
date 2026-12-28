# Brain UI

Shared Tailwind CSS v4 source for Brain and Project Memory. The first release
covers the dark palette, native input metric tokens and standard and primary actions.
The library ships no runtime code, data, preflight or network dependencies.

## Light mode

Set `data-bui-theme="light"` on a container around the controls. Use
`bg-bui-canvas` and `text-bui-ink` there for the surrounding surface.
Remove the attribute to restore the default dark theme. The host owns
theme preferences and applies the attribute to any separate portal roots.

## Preview

Use Node 24.14 or later and the pnpm pinned in package.json.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm run verify:ci
pnpm storybook
```

Vitest runs the offline and Vite contracts in Node and the named stories
in headless Chromium with accessibility violations set to fail. Repeat
the browser install after Playwright upgrades. The built Storybook is
under dist/storybook. Open dist/index.html for the standalone sample.
Check the static build at narrow and wide widths, keyboard focus, hover,
forced colors and reduced motion. Automated tests cover only part of
accessibility. Development tools stay outside the CSS exports.

## Consume

Pin an exact version of [@jfusco/brain-ui](https://www.npmjs.com/package/@jfusco/brain-ui)
and its lockfile integrity. Check the download against the reviewed
[release record](releases/) from a trusted revision. Adopt each update in
a separate consumer PR. Keep the repository root private.

```css
@import "tailwindcss";
@import "@jfusco/brain-ui";
```

For an app with a native reset, import Tailwind's theme and utilities separately
and omit preflight. Keep the library before app overrides. The CSS-only exports
are index.css, tokens.css, button.css and patterns.css. The index is the default export.
Use the native disabled attribute and preserve the focus indicator.

```html
<button type="button" class="bui-button">View details</button>
<button type="button" class="bui-button" data-variant="primary">Save changes</button>
```

Applications with existing hooks can apply the `bui-action` utility and
`bui-primary` modifier in their own named controls. Applications own event
handling, accessible labels and rendering. Keep native palette extraction,
permissions, capture, charts, data models and navigation in the host.

## npm releases

See [release instructions](RELEASING.md) for private packaging rehearsals,
independent archive verification and preparing a release PR.

## Maintenance

See [agent guidance](AGENTS.md), [the wiki](wiki/INDEX.md),
[release notes](CHANGELOG.md), and [the code map guide](.agents/skills/graphify/SKILL.md).
Track work on the linked private project board.
The Office handles eligible tickets and trusted dependency PRs. Pin Courier
uses the standard preset through the central runner. Its isolated selector is
`brain_ui_only`. Dependabot handles security updates. GitHub Actions requires
the repository-scoped BOT_TOKEN for wiki and Graphify writers.

## Storybook

Start with Styleguide for colors and typography. Primitives covers buttons,
status and loading. Modules composes the same controls into button bars,
feedback and a view switch. Pages shows the Lessons states with invented
records. Motion lets you replay saving and loading without any data writes.

Use native buttons in a labelled group. The host owns disabled and pressed
states. Update a persistent status region alongside decorative progress. Add the entry
class when mounting new content. Motion follows the device preference.

```html
<div class="bui-actions" role="group" aria-label="Changes">
  <button class="bui-button" type="button">Cancel</button>
  <button class="bui-button" type="button" data-variant="primary">Save</button>
</div>
<div role="status">
  <span class="bui-status">Loading…</span>
  <span class="bui-progress"></span>
</div>
```

Run `pnpm test` for Vitest and axe. Run `pnpm run verify:ci` to also build
and test the static Storybook in Chromium. The browser checks use the local
build with intercepted requests. No listening server is required.

Use a labelled native checkbox with `role="switch"` and `class="bui-switch"`
for binary settings. Keep keyboard input, checked state and disabled state
native. For segmented views, put one decorative `bui-indicator` inside the
pressed button in a labelled `bui-segments` group. See
[the example](examples/controls.js) for handling reversals, unequal widths
and reduced motion. A host supplies its own interaction logic.

Use `bui-select` on a labelled native select. Keep the operating system
picker for every single choice, including sorting. Describe invalid values
with linked help text. See the [select examples](examples/fields.js).
Use `bui-link` on an anchor with a real destination. Apply `bui-disclosure` to details
with a summary. Use `bui-dropdown` on details with a summary and a div of
actions only for command lists. The host restores focus on activation or
Escape. Add `bui-spinner` as an
aria-hidden decoration beside visible loading text in a persistent status.

Wrap a select and a decorative SVG sibling in `bui-select-wrap` to use
the shared chevron. The icon sits midway through the reserved end space
in either direction. Keep the SVG aria-hidden. In forced colors the
browser draws its native arrow. Unwrapped selects retain the native arrow.

## Verify a separate GitHub release

Run `node scripts/release.mjs FULL_COMMIT_SHA --manifest` from reviewed main
to print the deterministic release asset offline. Use `--verify` with an
authenticated GitHub CLI to inspect tags and releases without writing.
The read-only workflow cannot see draft releases, so check for pending drafts
with a maintainer's `gh` login that has push access.
The asset is named `brain-ui-manifest.json`. It records the repository,
stable version, full commit and a `sha256` object for the four raw CSS files.

Dispatch **Verify CSS release** from main with the exact reviewed SHA.
The candidate must pass the full suite. Review the rendered states and
changelog. Additive and visual changes need a minor version. Removing or
renaming a public class or token needs a major version.

Leave `BRAIN_UI_DRAFT_SHA` unset. Only after approving the publication
process, enabling immutable releases and restricting tag creation, an
authorized maintainer may set it to that exact SHA and dispatch with
`prepare` checked. Clear the variable after the attempt. The isolated
writer can prepare one draft. It never publishes. After a timeout, inspect
saved state and rerun the same verified request. Resolve conflicting or
abandoned drafts manually. Never replace a published asset or move a tag.

Before manually publishing, the maintainer must confirm there is no other
pending stable draft or newer version, then compare the draft target and
downloaded asset to the verified commit and local manifest. Publication is
the approval signal. Confirm immutability, dereferenced tag and asset bytes
afterward. To withdraw a release from new adoption, mark it as a prerelease
and verify the saved state. Existing pins require separate owner recovery.

## Drawer layout

Use `bui-drawer` on a flex panel, `bui-drawer-head` for the fixed heading,
`bui-drawer-page` for each scrollable region and `bui-drawer-row` on native
buttons. Keep positioning, responsive overrides, focus, navigation and
dismissal in the host. Read the `--bui-drawer-enter`, `--bui-drawer-exit`
and `--bui-drawer-page` durations with `--ease-bui-drawer` or
`--ease-bui-drawer-close`. Skip motion when reduced motion is requested.

## Modal

Keep a native `<dialog class="bui-modal">` mounted with an accessible name.
Use `bui-modal-head` for the title and close button and `bui-modal-body` for
scrollable content. Give a `bui-modal-close` icon button an accessible name.
Use `showModal()` and `close()` to preserve native Escape
and focus return. Keep the element and its contents mounted through dismissal.
The panel and backdrop use discrete CSS transitions for entry and exit in
supporting browsers. Reduced motion skips both transitions. See the
[interactive example](examples/Modal.stories.js).
