---
status: "implemented"
executed: true
evidence: ["tests/controls.test.mjs"]
source_tool: "codex"
source: "https://github.com/JFusco/brain-ui/issues/42"
topics: ["shared-styles"]
digest: "4620fa7cf346cfae4133f1fe754777ed2613531db13417b859f13100b89654ba"
---

# Respect native visibility on shared switches

1. Reproduce the hidden switch in a synthetic theme-only build.
2. Apply the existing switch styles only when the input is visible.
3. Exercise hide, reveal, keyboard toggle and re-hide in Chromium.
4. Record the compatible correction for release and separate consumer review.
