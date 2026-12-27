---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-prepare-a-verified-mit-css-package-4625a2e03b.md]
issue: 'https://github.com/jfusco/brain-ui/issues/30'
issues: ['https://github.com/jfusco/brain-ui/issues/30']
---

# Verify a separate MIT package candidate

Keep the [candidate record](../../releases/0.2.0.json) outside the tarball.
Consumers can compare archive integrity and source bytes against an independent
Git revision. Both offline compiler fixtures matched the vendored baseline.
A registry download and separate adoption reviews remain necessary.

See the [plan](../plans/2026-12-27-prepare-a-verified-mit-css-package-4625a2e03b.md), [tests](../../tests/npm-candidate.test.mjs),
[decision](../topics/shared-styles.md) and [issue](https://github.com/JFusco/brain-ui/issues/30).
