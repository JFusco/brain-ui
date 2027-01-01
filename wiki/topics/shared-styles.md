# Shared styles

The browser and desktop hosts need the same visual controls with different
resets and loaders. [Export CSS](../../src/index.css) with namespaced theme
values and utility recipes. Keep markup and behavior in each host. Review
each adoption with the source commit and file digests so offline builds
never need another checkout.

[Storybook](../../examples/Button.stories.js) owns examples with synthetic
content. [Vitest](../../vitest.config.js) checks the stories in Chromium and
the CSS exports under both Vite and an offline compiler. These tools stay
in development dependencies. Run the checks in the [guide](../../README.md).

[Interaction patterns](../../src/patterns.css) and buttons share the same
tokens. Composition stays in the examples so both hosts can supply their own
state. The [motion examples](../../examples/Motion.stories.js) pair visual
feedback with a text status. Use the browser suite to check keyboard use,
reduced motion, forced colors and readability at compact widths.

A labelled native switch toggles a setting. A segmented group selects one
view. The indicator follows the selected button without moving the labels.
Keep the marker stationary across wrapped rows and with reduced motion.

## Verify CSS release candidates

The library keeps its CSS-only contract. Generate a manifest from raw Git blobs so both offline build paths can verify the same reviewed input. Only a maintainer can publish a verified draft.

See the [delivery record](../journal/2026-12-27-release-manifest.md) and [operator instructions](../../README.md).

## Private packaging rehearsal

Keep vendoring until a separate release and adoption decision. A private
[preview](../../scripts/npm-preview.mjs) pairs archived bytes with a full
source commit and checks the source-only export contract. Its local receipt
cannot authorize a release. See the [rehearsal record](../journal/2026-12-27-private-preview.md).

## MIT CSS package candidate

The [candidate record](../../releases/0.2.0.json) binds an eight-file archive to
a full source commit. The [verification command](../../scripts/npm-candidate.mjs)
checks the package independently of the registry. Only a verified public download
can proceed to a separate adoption review. See the [delivery record](../journal/2026-12-27-mit-candidate.md).

## Review package changes before merging

Generate one record from a clean commit and reproduce it against the PR head.
The release check enforces version floors for named CSS changes. Reviewers
classify visual and state changes. Keep a merge commit for source ancestry.
See the [delivery record](../journal/2026-12-27-prepare-npm.md).

## Publish reviewed CSS archives from main

Only an approved release merge can promote its reviewed archive. Isolate the
trusted publish job, verify the downloaded bytes and use read-only audits
for recovery. Keep package adoption in separate consumer reviews.
See the [delivery record](../journal/2026-12-27-publish-npm.md).

## Honor native switch visibility

A hidden switch occupied layout space without preflight. Guard the switch
rule with the same zero-specificity visibility condition as the status label.
The theme-only Chromium regression exercises both hiding and restoring it.
See the [delivery record](../journal/2026-12-27-switch-hidden.md).

## Wait for delayed npm archives

An accepted upload can take several minutes to appear on npm. Allow up to
40 checks at 15-second intervals within a ten-minute polling window, then
fail if the archive remains unverified. Keep a single write attempt and
use the read-only audit to confirm a late download.
See the [delivery record](../journal/2026-12-27-npm-registry-delay.md).

## Scoped themes and drawers

Apply `data-bui-theme="light"` to the container for a light surface.
Keep default controls dark elsewhere. Use [drawer examples](../../examples/Drawer.stories.js)
for the header, scroll region and button list. Hosts implement the
interaction and honor reduced motion. See the [change record](../journal/2026-12-27-scoped-theme.md).

## Native modal

Keep the dialog mounted through native dismissal. This lets the browser
restore focus and finish the exit transition. The [catalog check](../../tests/modals.mjs)
opens the [example](../../examples/Modal.stories.js) in both themes.
See the [change record](../journal/2026-12-28-modal.md).

## Example and release guidance

The [examples guide](../../examples/AGENTS.md) covers synthetic interaction states. The [build guide](../../scripts/AGENTS.md) distinguishes a local rehearsal from an approved release. The repository description and README no longer identify a retired consumer. Public metadata comes from the candidate builder and the distribution README.

[Decision and verification](../journal/2027-01-01-instruction-boundaries.md)
