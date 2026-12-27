---
status: "implemented"
executed: true
evidence: ["scripts/npm-preview.mjs"]
source_tool: "codex"
source: "Private CSS packaging rehearsal"
topics: ["shared-styles"]
digest: "dcbbafbdad295198eae0cfa777f7a1d0abca4dfe060ca67aa3c6c27c46c47ef1"
---

# Rehearse private CSS packaging

1. Stage a minimal private package from the existing release manifest and a
   full Git commit. Verify raw archive contents and write a separate receipt.
2. Test both build paths with generated locks and fresh offline directories.
   Compare outputs to the vendored baseline and exercise failed integrity checks.
3. Keep both consumers and all publisher settings unchanged. Require separate
   review of rights, registry ownership, release evidence and consumer checks
   before any public release or migration.
