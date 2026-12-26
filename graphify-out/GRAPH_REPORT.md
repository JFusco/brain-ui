# Graph Report - brain-ui  (2026-12-26)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 65 nodes · 109 edges · 6 communities (5 shown, 1 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b64b00b2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map freshness and scope
- Map publication and checks
- Pull request validation
- Wiki synchronization policy
- Interactive code map
- Tailwind CSS build

## God Nodes (most connected - your core abstractions)
1. `mapOnly()` - 7 edges
2. `refresh()` - 7 edges
3. `changedPaths()` - 6 edges
4. `isMapInput()` - 5 edges
5. `publish()` - 5 edges
6. `validatePullRequestBody()` - 5 edges
7. `refreshNeeded()` - 4 edges
8. `verifyBase()` - 4 edges
9. `writeDetailHtml()` - 4 edges
10. `readRefreshPR()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `publish()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs
- `refresh()` --calls--> `writeDetailHtml()`  [EXTRACTED]
  scripts/graphify/refresh.cjs → scripts/graphify/detail-html.cjs

## Import Cycles
- None detected.

## Communities (6 total, 1 thin omitted)

### Community 0 - "Map freshness and scope"
Cohesion: 0.24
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

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mapOnly()` connect `Map freshness and scope` to `Map publication and checks`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `isMapInput()` (e.g. with `map-files.cjs` and `verifyBase()`) actually correct?**
  _`isMapInput()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Why does `isMapInput()` connect `Map freshness and scope` to `Map publication and checks`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._