---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-prepare-reproducible-css-releases-during-review-eee012cdb3.md]
issue: 'https://github.com/jfusco/brain-ui/issues/34'
issues: ['https://github.com/jfusco/brain-ui/issues/34']
---

# Review package changes before merging

Generate one record from a clean commit and reproduce it against the PR head.
The release check enforces version floors for named CSS changes. Reviewers
classify visual and state changes. Keep a merge commit for source ancestry.

See the [plan](../plans/2026-12-27-prepare-reproducible-css-releases-during-review-eee012cdb3.md), [tests](../../tests/npm-change.test.mjs),
[decision](../topics/shared-styles.md) and [issue](https://github.com/JFusco/brain-ui/issues/34).
