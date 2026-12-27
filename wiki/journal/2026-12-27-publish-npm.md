---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-publish-approved-css-archives-from-the-default-branch-755fd496e0.md]
issue: 'https://github.com/jfusco/brain-ui/issues/35'
issues: ['https://github.com/jfusco/brain-ui/issues/35']
---

# Publish reviewed CSS archives from main

Only an approved release merge can promote its reviewed archive. Isolate the
trusted publish job, verify the downloaded bytes and use read-only audits
for recovery. Keep package adoption in separate consumer reviews.

See the [plan](../plans/2026-12-27-publish-approved-css-archives-from-the-default-branch-755fd496e0.md), [tests](../../tests/npm-registry.test.mjs),
[decision](../topics/shared-styles.md) and [issue](https://github.com/JFusco/brain-ui/issues/35).
