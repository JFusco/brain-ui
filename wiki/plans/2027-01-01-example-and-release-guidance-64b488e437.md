---
status: "implemented"
executed: true
evidence: ["`tests/instructions.test.mjs` verifies both guide pairs, imports and root links. `pnpm run verify:ci` exercises Chromium stories, offline compilation and browser checks. Compare the four manifest digests and run `node scripts/npm-change.mjs check <base-sha>` on the commit to ensure the release inputs are unchanged."]
source_tool: "repository"
source: "https://github.com/JFusco/brain-ui/issues/68"
topics: ["shared-styles"]
digest: "64b488e437b1b8c2749915439166d2b78b0dae6bb56cfb82c4feb72fd7963e8c"
---

# Example and release guidance

Route examples and release tooling separately. Keep instructions outside the CSS manifest. Verify synthetic browser states and compare public package inputs against the base.
