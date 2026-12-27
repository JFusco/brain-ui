---
status: "implemented"
executed: true
evidence: ["tests/npm-registry.test.mjs"]
source_tool: "codex"
source: "https://github.com/JFusco/brain-ui/issues/35"
topics: ["shared-styles"]
digest: "755fd496e0fe286eafa9cdc93334c82743db51b675b1d2d968c00e1ffcc6de0d"
---

# Publish approved CSS archives from the default branch

1. Authenticate a merged release PR and its approval at the recorded head.
2. Verify the merged code before an isolated trusted publisher reproduces the archive.
3. Reject conflicting versions, confirm public bytes and support safe recovery.
4. Audit the existing public package without creating a new release.
