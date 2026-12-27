---
date: 2026-12-27
topics: [shared-styles]
plans: [2026-12-27-respect-native-visibility-on-shared-switches-4620fa7cf3.md]
issue: 'https://github.com/jfusco/brain-ui/issues/42'
issues: ['https://github.com/jfusco/brain-ui/issues/42']
---

# Honor native switch visibility

A hidden switch occupied layout space without preflight. Guard the switch
rule with the same zero-specificity visibility condition as the status label.
The theme-only Chromium regression exercises both hiding and restoring it.

See the [plan](../plans/2026-12-27-respect-native-visibility-on-shared-switches-4620fa7cf3.md), [tests](../../tests/controls.test.mjs),
[decision](../topics/shared-styles.md) and [issue](https://github.com/JFusco/brain-ui/issues/42).
