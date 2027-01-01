# Build and release checks

Follow the [design contract](../AGENTS.md#design-contract) and
[release runbook](../RELEASING.md). Run commands from the repository root.

- `build.mjs` compiles the example stylesheet offline. Compare it with
  the Storybook Vite path. Check the affected [examples](../examples/AGENTS.md),
  run `pnpm run verify:ci` and verify the same public names in both paths.
- `release.mjs` reads committed blobs. The manifest expects exactly
  `button.css`, `index.css`, `patterns.css` and `tokens.css` in `src/`.
  Use `node scripts/release.mjs "$(git rev-parse HEAD)" --manifest`
  to inspect the source commit, version and four digests. Keep other
  files outside this tree. Verify compatibility and the changelog together.
- `preview:npm` is a private rehearsal of a committed revision.
  `npm-candidate.mjs` uses the distribution README and license for the MIT
  archive. Check the archive contents and integrity against the reviewed
  record. Verify a mismatch is rejected by the release and npm tests.
- For tooling-only changes, confirm `node scripts/npm-change.mjs check <base-sha>`
  reports no package changes on the committed branch. A real release
  needs its own source, version, changelog, record and approval as described
  in the runbook. Keep preview receipts out of releases. Only the trusted
  workflow can publish.
