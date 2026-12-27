# Graph Report - brain-ui  (2026-12-27)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 118 nodes · 243 edges · 11 communities
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b90c8212`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map freshness and scope
- Map publication and checks
- Pull request validation
- Wiki synchronization policy
- Interactive code map
- validate_wiki_pr_body.cjs
- validate_pr_body.cjs
- detail-html.cjs
- refresh.cjs
- map-files.cjs
- isMapInput

## God Nodes (most connected - your core abstractions)
1. `check()` - 9 edges
2. `mapOnly()` - 8 edges
3. `authorize()` - 7 edges
4. `refresh()` - 7 edges
5. `buildCandidate()` - 6 edges
6. `candidate()` - 6 edges
7. `releaseInputs()` - 6 edges
8. `packageInputs()` - 6 edges
9. `changedPaths()` - 6 edges
10. `prepare()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `releaseInputs()` --calls--> `packageInputs()`  [EXTRACTED]
  scripts/npm-candidate.mjs → scripts/npm-preview.mjs
- `authorize()` --calls--> `check()`  [EXTRACTED]
  scripts/npm-approval.mjs → scripts/npm-change.mjs
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `verifyBase()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (11 total, 0 thin omitted)

### Community 0 - "Map freshness and scope"
Cohesion: 0.18
Nodes (5): root, deliver(), digest(), inspect(), newer()

### Community 1 - "Map publication and checks"
Cohesion: 0.29
Nodes (14): buildCandidate(), candidate(), compareRelease(), releaseInputs(), atHead(), check(), git(), pathOf() (+6 more)

### Community 2 - "Pull request validation"
Cohesion: 0.18
Nodes (7): api(), before(), remote, syncDraft(), checkInventory(), tagTarget(), files

### Community 3 - "Wiki synchronization policy"
Cohesion: 0.26
Nodes (9): approved(), authorize(), git(), releasePR(), exports, packageInputs(), preview(), previewMetadata() (+1 more)

### Community 4 - "Interactive code map"
Cohesion: 0.24
Nodes (6): { execFileSync }, publish(), { setTimeout: delay }, readRefreshPR(), mergeCheckState(), required

### Community 5 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 6 - "validate_pr_body.cjs"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 7 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 8 - "refresh.cjs"
Cohesion: 0.43
Nodes (7): changedPaths(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit(), rebuildMap(), refresh(), refreshNeeded()

### Community 9 - "map-files.cjs"
Cohesion: 0.47
Nodes (4): { execFileSync }, files, mapOnly(), isRefreshPR()

### Community 10 - "isMapInput"
Cohesion: 0.67
Nodes (3): isMapInput(), git(), verifyBase()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mapOnly()` connect `map-files.cjs` to `refresh.cjs`, `isMapInput`, `Interactive code map`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._