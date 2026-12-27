---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-wait-for-delayed-npm-archive-availability-481ed1c640.md]
issue: 'https://github.com/jfusco/brain-ui/issues/46'
issues: ['https://github.com/jfusco/brain-ui/issues/46']
---

# Wait for delayed npm archives

An accepted upload can take several minutes to appear on npm. Allow up to
40 checks at 15-second intervals within a ten-minute polling window, then
fail if the archive remains unverified. Keep a single write attempt and
use the read-only audit to confirm a late download.

See the [plan](../plans/2026-12-27-wait-for-delayed-npm-archive-availability-481ed1c640.md), [tests](../../tests/npm-registry.test.mjs),
[decision](../topics/shared-styles.md) and [issue](https://github.com/JFusco/brain-ui/issues/46).
