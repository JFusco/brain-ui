# Plan ledger

Executed-plan bodies are archived beside this file. Every historical candidate remains represented here after audit, including candidates that were not implemented or were outside this repository.

| Date | Plan | Status | Evidence | Topics |
| --- | --- | --- | --- | --- |
| 2026-12-27 | [Verify CSS release candidates](./2026-12-27-verify-css-release-candidates-9987680667.md) | implemented | tests/release.test.mjs | shared-styles <!-- plan:9987680667886ca8ef5a3f7f4105a223fd5a5279e6f896975e0fb84753ef9ce9 --> |
| 2026-12-27 | [Rehearse private CSS packaging](./2026-12-27-rehearse-private-css-packaging-dcbbafbdad.md) | implemented | scripts/npm-preview.mjs | shared-styles <!-- plan:dcbbafbdad295198eae0cfa777f7a1d0abca4dfe060ca67aa3c6c27c46c47ef1 --> |
| 2026-12-27 | [Prepare a verified MIT CSS package](./2026-12-27-prepare-a-verified-mit-css-package-4625a2e03b.md) | implemented | releases/0.2.0.json | shared-styles <!-- plan:4625a2e03b33a3bf933682a61b355cbaac8f3e2fff786b8efd68f1d6c9875986 --> |
| 2026-12-27 | [Prepare reproducible CSS releases during review](./2026-12-27-prepare-reproducible-css-releases-during-review-eee012cdb3.md) | implemented | tests/npm-change.test.mjs | shared-styles <!-- plan:eee012cdb3d9425bd942ddd60c046aedc89013ecb9026cc36d21a1b820f260a3 --> |
| 2026-12-27 | [Publish approved CSS archives from the default branch](./2026-12-27-publish-approved-css-archives-from-the-default-branch-755fd496e0.md) | implemented | tests/npm-registry.test.mjs | shared-styles <!-- plan:755fd496e0fe286eafa9cdc93334c82743db51b675b1d2d968c00e1ffcc6de0d --> |
| 2026-12-27 | [Respect native visibility on shared switches](./2026-12-27-respect-native-visibility-on-shared-switches-4620fa7cf3.md) | implemented | tests/controls.test.mjs | shared-styles <!-- plan:4620fa7cf346cfae4133f1fe754777ed2613531db13417b859f13100b89654ba --> |
| 2026-12-27 | [Wait for delayed npm archive availability](./2026-12-27-wait-for-delayed-npm-archive-availability-481ed1c640.md) | implemented | tests/npm-registry.test.mjs | shared-styles <!-- plan:481ed1c640204bdf8cc5da3c3b2b54dac9c17fc0d337894a9abe74a5c02461ef --> |
| 2026-12-27 | [Scoped light theme and drawer primitives](./2026-12-27-scoped-light-theme-and-drawer-primitives-bc3752b247.md) | implemented | examples/Drawer.stories.js and tests/catalog.browser.mjs | shared-styles <!-- plan:bc3752b247a69544fa4ed9c81e2a41901a63933c74411aa97dbcfdc5d6258541 --> |
| 2026-12-28 | [Native modal with entry and exit motion](./2026-12-28-native-modal-with-entry-and-exit-motion-8af428fc45.md) | implemented | examples/Modal.stories.js and tests/modals.mjs | shared-styles <!-- plan:8af428fc453e383ff31adad9a7c78236c0018433536982236f4d53e7285827d3 --> |
| 2027-01-01 | [Example and release guidance](./2027-01-01-example-and-release-guidance-64b488e437.md) | implemented | Run `pnpm run verify:ci` for the instruction tests, Chromium stories, offline compilation and browser checks. Compare the four manifest digests and run `node scripts/npm-change.mjs check <base-sha>` on the commit to ensure the release inputs are unchanged. | shared-styles <!-- plan:64b488e437b1b8c2749915439166d2b78b0dae6bb56cfb82c4feb72fd7963e8c --> |
<!-- wiki-plan-rows -->
