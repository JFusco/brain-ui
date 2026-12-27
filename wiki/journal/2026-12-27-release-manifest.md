---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-verify-css-release-candidates-9987680667.md]
issue: 'https://github.com/jfusco/brain-ui/issues/21'
issues: ['https://github.com/jfusco/brain-ui/issues/21']
---

# Verify CSS release candidates

The library keeps its CSS-only contract. Generate a manifest from raw Git blobs so both offline build paths can verify the same reviewed input. Only a maintainer can publish a verified draft.

See the [plan](../plans/2026-12-27-verify-css-release-candidates-9987680667.md), [implementation](../../scripts/release.mjs),
[tests](../../tests/release.test.mjs) and [decision](../topics/shared-styles.md).
The [delivery issue](https://github.com/JFusco/brain-ui/issues/21) covers tooling only. No live rollout was performed.
