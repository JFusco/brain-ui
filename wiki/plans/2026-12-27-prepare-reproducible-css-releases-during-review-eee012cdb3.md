---
status: "implemented"
executed: true
evidence: ["tests/npm-change.test.mjs"]
source_tool: "codex"
source: "https://github.com/JFusco/brain-ui/issues/34"
topics: ["shared-styles"]
digest: "eee012cdb3d9425bd942ddd60c046aedc89013ecb9026cc36d21a1b820f260a3"
---

# Prepare reproducible CSS releases during review

1. Derive one immutable record from a clean source commit.
2. Compare the package against the review base and check version and notes.
3. Reproduce the exact archive in CI and exercise refusal cases offline.
4. Leave publication to a separate approved change.
