---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-rehearse-private-css-packaging-dcbbafbdad.md]
issue: 'https://github.com/jfusco/brain-ui/issues/26'
issues: ['https://github.com/jfusco/brain-ui/issues/26']
---

# Check the private CSS preview

The [preview](../../scripts/npm-preview.mjs) verifies seven regular archive files
and records archive integrity separately from the four source digests.
An isolated registry fixture produced exact locks for both compiler paths.
The offline outputs matched the vendored baseline. A private preview cannot
establish public distribution rights or authorize consumer updates.

See the [plan](../plans/2026-12-27-rehearse-private-css-packaging-dcbbafbdad.md), [tests](../../tests/npm-preview.test.mjs),
[decision](../topics/shared-styles.md) and [issue](https://github.com/JFusco/brain-ui/issues/26).
