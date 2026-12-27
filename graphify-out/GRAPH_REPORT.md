# Graph Report - brain-ui  (2026-12-27)

## Corpus Check
- 17 files · ~4,784 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .css 3)

## Summary
- 104 nodes · 200 edges · 8 communities
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d81bfcf4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map freshness and scope
- Map publication and checks
- Pull request validation
- Wiki synchronization policy
- Interactive code map
- npm-preview.mjs
- release-draft.mjs
- npm-change.mjs

## God Nodes (most connected - your core abstractions)
1. `mapOnly()` - 8 edges
2. `refresh()` - 7 edges
3. `check()` - 7 edges
4. `changedPaths()` - 6 edges
5. `releaseInputs()` - 6 edges
6. `buildCandidate()` - 6 edges
7. `packageInputs()` - 6 edges
8. `isMapInput()` - 5 edges
9. `verifyBase()` - 5 edges
10. `publish()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refresh()` --calls--> `writeDetailHtml()`  [EXTRACTED]
  scripts/graphify/refresh.cjs → scripts/graphify/detail-html.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `publish()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `verifyBase()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "Map freshness and scope"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 1 - "Map publication and checks"
Cohesion: 0.20
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 2 - "Pull request validation"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 3 - "Wiki synchronization policy"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 4 - "Interactive code map"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 5 - "npm-preview.mjs"
Cohesion: 0.19
Nodes (6): root, exports, packageInputs(), preview(), previewMetadata(), manifest()

### Community 6 - "release-draft.mjs"
Cohesion: 0.18
Nodes (7): api(), before(), remote, syncDraft(), checkInventory(), tagTarget(), files

### Community 7 - "npm-change.mjs"
Cohesion: 0.28
Nodes (14): buildCandidate(), candidate(), compareRelease(), releaseInputs(), atHead(), check(), git(), pathOf() (+6 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mapOnly()` connect `Map freshness and scope` to `Map publication and checks`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._