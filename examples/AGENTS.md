# Synthetic examples

Use the [design contract](../AGENTS.md#design-contract) for public CSS.
Examples demonstrate the host's responsibilities. Keep markup, handlers and
synthetic state here. Never connect to a host, load private fixtures or enable capture.

- Group stories by component. Name the variant before its state, as in
  `Button.stories.js` → `PrimaryDisabled`. Reuse controls and fixtures
  for the same interaction in the catalog and Storybook.
- Exercise native keyboard use and visible focus. Verify that disabled
  actions cannot fire. Check compact layouts for clipping, forced colors
  for visible state and reduced motion for equivalent feedback.
- Test story interactions in the story. Use `tests/catalog.browser.mjs`
  and its helpers for the built catalog. From the root, run
  `pnpm exec vitest run --project stories` and confirm the intended story
  ran in Chromium. Use the verbose reporter to check individual names.
  Run `pnpm run verify:ci` for the full build and browser suite.

If the behavior requires a new public recipe, follow the
[build and release checks](../scripts/AGENTS.md) too.
