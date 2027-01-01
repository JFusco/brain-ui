---
topics: [shared-styles]
plans: [2027-01-01-example-and-release-guidance-64b488e437.md]
issue: 'https://github.com/jfusco/brain-ui/issues/68'
issues: ['https://github.com/jfusco/brain-ui/issues/68']
---

# Example and release guidance

[Issue #68](https://github.com/JFusco/brain-ui/issues/68) identifies the change.

The [examples guide](../../examples/AGENTS.md) covers synthetic interaction states. The [build guide](../../scripts/AGENTS.md) distinguishes a local rehearsal from an approved release. The repository description and README no longer identify a retired consumer. Public metadata comes from the candidate builder and the distribution README.

## Verification

`tests/instructions.test.mjs` verifies both guide pairs, imports and root links. `pnpm run verify:ci` exercises Chromium stories, offline compilation and browser checks. Compare the four manifest digests and run `node scripts/npm-change.mjs check <base-sha>` on the commit to ensure the release inputs are unchanged.

See the [maintained decision](../topics/shared-styles.md) and [executed plan](../plans/2027-01-01-example-and-release-guidance-64b488e437.md).
