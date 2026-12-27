# Brain UI

Shared Tailwind CSS v4 source for Brain and Project Memory. The first release
covers the dark palette, native input metric tokens and standard and primary actions.
The library ships no runtime code, data, preflight or network dependencies.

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

Use an immutable reviewed release commit. Copy all four CSS files under src/
together into a versioned vendor directory and record the commit and each file's
SHA-256 in the consumer. Verify those bytes in CI. Vendor updates belong to
separate consumer PRs. Do not edit the copies or import a sibling checkout.
The npm manifest uses `private: true` to prevent accidental npm publication.

```css
@import "tailwindcss";
@import "./vendor/brain-ui/index.css";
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

## Rehearse npm packaging locally

Run `pnpm run preview:npm "$(git rev-parse HEAD)"` from a Git checkout
with npm and tar available. Supply a full reachable source commit. The command
uses committed files and ignores working tree edits. It prints the temporary
directory, archive location and a private preview record. Remove that
directory after inspecting the result. No registry or publish token is needed.

The stage and root both stay private. The preview declares `UNLICENSED`
pending a rights decision. It includes four CSS sources, a consumer readme,
the changelog and a minimal package manifest with a Tailwind peer. It excludes
development hooks and runtime code. The command checks the actual archive
against those inputs, then records its SHA-512 integrity and the four
SHA-256 digests in a separate local `preview.json`.

Keep the preview out of releases. Before public distribution, verify scope
control, publisher identity, version availability, approved license and notices.
A public candidate needs a new integrity record reviewed against its own bytes.
Consumers keep their vendored revisions until separate adoption PRs.

## Verify the MIT package candidate

The [0.2.0 record](releases/0.2.0.json) identifies the [MIT CSS](distribution/LICENSE)
candidate. Run both commands offline from a clean, trusted checkout of the reviewed
record with full Git history, Node 24.14.0, npm 11.9.0 and tar.

```sh
pnpm run candidate:npm 0.2.0
pnpm run candidate:npm 0.2.0 "$ARCHIVE"
```

The first command rebuilds and checks the candidate. Remove its temporary directory afterward.
For the second, set `ARCHIVE` to an absolute tarball path outside the repository. It checks
SHA-512 before comparing all eight files to the recorded Git source. Neither command publishes.

For future versions, commit the reviewed inputs, then use [`buildCandidate(fullCommit)`](scripts/npm-candidate.mjs)
to generate a record for separate review. Preserve prior records and their Git ancestry.
Publishing requires explicit approval, publisher authentication and an available version.
Verify a public download before separate consumer adoption. Hold adoption proposals and merges during withdrawal.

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

## Verify a release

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
