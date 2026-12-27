# Graph Report - brain-ui  (2026-12-27)

## Corpus Check
- 15 files · ~4,142 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .css 3)

## Summary
- 94 nodes · 169 edges · 8 communities (7 shown, 1 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2fc3574b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map freshness and scope
- Map publication and checks
- Pull request validation
- Wiki synchronization policy
- Interactive code map
- Tailwind CSS build
- release-draft.mjs
- npm-preview.mjs

## God Nodes (most connected - your core abstractions)
1. `mapOnly()` - 8 edges
2. `refresh()` - 7 edges
3. `changedPaths()` - 6 edges
4. `packageInputs()` - 6 edges
5. `isMapInput()` - 5 edges
6. `verifyBase()` - 5 edges
7. `publish()` - 5 edges
8. `pack()` - 5 edges
9. `syncDraft()` - 5 edges
10. `validatePullRequestBody()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refresh()` --calls--> `writeDetailHtml()`  [EXTRACTED]
  scripts/graphify/refresh.cjs → scripts/graphify/detail-html.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs
- `refresh()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (8 total, 1 thin omitted)

### Community 0 - "Map freshness and scope"
Cohesion: 0.27
Nodes (10): changedPaths(), { execFileSync }, files, isMapInput(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit(), rebuildMap() (+2 more)

### Community 1 - "Map publication and checks"
Cohesion: 0.19
Nodes (10): mapOnly(), { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState() (+2 more)

### Community 2 - "Pull request validation"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 3 - "Wiki synchronization policy"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 4 - "Interactive code map"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 6 - "release-draft.mjs"
Cohesion: 0.18
Nodes (7): api(), before(), remote, syncDraft(), checkInventory(), tagTarget(), files

### Community 7 - "npm-preview.mjs"
Cohesion: 0.31
Nodes (11): buildCandidate(), candidate(), compareRelease(), releaseInputs(), exports, pack(), packageInputs(), preview() (+3 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mapOnly()` connect `Map publication and checks` to `Map freshness and scope`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._