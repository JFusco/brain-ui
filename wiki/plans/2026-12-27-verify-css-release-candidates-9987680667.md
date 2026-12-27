---
status: "implemented"
executed: true
evidence: ["tests/release.test.mjs"]
source_tool: "codex"
source: "https://github.com/JFusco/brain-ui/issues/21"
topics: ["shared-styles"]
digest: "9987680667886ca8ef5a3f7f4105a223fd5a5279e6f896975e0fb84753ef9ce9"
---

# Verify CSS release candidates

1. Use reviewed main tooling to inspect a full candidate commit and hash
   the four fixed CSS blobs. Validate the version and changelog.
2. Check the candidate in a separate read-only job using its own lockfile.
3. Reconcile draft state and assets only on an authorized manual request.
   Never publish or overwrite assets. Keep the write variable unset.
4. Test synthetic failures and retries, both compilation paths and stories.
   Leave live publication, repository settings and rollout for separate approval.
