---
status: "implemented"
executed: true
evidence: ["tests/npm-registry.test.mjs"]
source_tool: "codex"
source: "https://github.com/JFusco/brain-ui/issues/46"
topics: ["shared-styles"]
digest: "481ed1c640204bdf8cc5da3c3b2b54dac9c17fc0d337894a9abe74a5c02461ef"
---

# Wait for delayed npm archive availability

1. Reproduce the one-minute cutoff with an offline delayed registry.
2. Extend the bounded read window and job budget without retrying writes.
3. Exercise delayed metadata, unavailable downloads and the deadline.
4. Verify unchanged package inputs and document read-only recovery.
