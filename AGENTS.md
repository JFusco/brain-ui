# Brain UI

Brain UI is a public CSS source library for Brain and Project Memory. Consumers own
their HTML, application state, actions, permissions, native code and data access.
Keep project names, screenshots, paths and private data out of examples and issues.
Use synthetic fixtures. Never enable capture as part of UI work.

## Code and folder structure

Keep CSS in `src/`, synthetic examples in `examples/`, checks in `tests/`
and build or release tooling in `scripts/`. Keep Storybook configuration
in `.storybook/` and follow the design contract below.

Follow the existing file names and keep component styles with their related
recipes. Check changed behavior with a matching synthetic example.

### Project workflows

[Verification and delivery](#development-and-delivery) · [Graphify](#graphify) · [Context wiki](#context-wiki)

## Design contract

- Define semantic values once in src/tokens.css using Tailwind v4 @theme.
  Use shared @utility recipes and namespaced component classes in @layer components.
  Keep preflight, global styles and scanning in the consuming application.
- Preserve native keyboard behavior and test hover, focus-visible, disabled,
  compact, reduced-motion and forced-color states. No inline styling. Document
  any one-off value and why a reusable utility cannot express it.
- Keep the published surface CSS only. No runtime dependencies, network calls,
  app data, project workflows or secrets. Check both the Vite and offline
  compilation paths before changing the public contract.
- Record token, class and state changes in CHANGELOG.md. Removing or renaming a
  public class or token requires a major version. Additive features and visual
  changes require a minor version. Never silently update another checkout.
  Only the trusted npm workflow may publish an approved release PR merged
  to main. Follow RELEASING.md and never publish from a working copy.
  A consumer adopts a reviewed revision in its own PR.

## Development and delivery

Use Node 24.14+ and the pnpm pinned in package.json. Run pnpm install
--frozen-lockfile, pnpm exec playwright install chromium, pnpm run verify:ci and review the Storybook states and offline build. Keep Husky,
commitlint, the PR template and all checks enabled. Organize files by responsibility.
Keep related code together. Split a file when it takes on a separate
responsibility that can change independently.

The Office runs hands-off delivery for the private Brain UI project board.
New issues enter Backlog.
Triage moves eligible work to Ready. Respect Block, project holds, prerequisites
and explicit ownership. Board membership grants no capture or data access.

For Office assignments, follow the stage instructions. Writer stages commit to
their assigned candidate only. The Office owns publication, board moves, review,
merge and closeout. Leave Pin Courier and retained Dependabot PRs to The Office.
Only canonical wiki and Graphify automation owns its generated updates.

For interactive work, start from updated main in an isolated checkout. File or
reuse one scoped issue and verify the saved labels including an area label.
Use codex/<issue>-<slug>. Never push to main. Review staged changes and privacy.
Use a conventional imperative subject with a lowercase scope, 50 character
subject and 72 character body lines. Push the branch, validate the completed
PR template with pnpm run lint:pr and link the issue with Closes. Check the saved
PR, resolve independent review findings, and verify green checks on the exact
head. Merge only with explicit approval. Confirm the merge, issue and board.
Remove only verified merged branches and clean worktrees owned by this task.
Preserve unrelated files, changes and active sessions.

Use Storybook for synthetic component examples. Group by component and
name the variant before its state. Use Vitest for source and browser tests.
Verify each intended story ran in Chromium. A build alone cannot prove it.
The managed wiki pre-commit step is advisory. Pre-push and CI require the
wiki check. Keep managed wiki scripts separate from source formatting.

## Graphify

Use .agents/skills/graphify/SKILL.md for the maintained code map. Keep the
merge driver and the six tracked map files. GitHub refreshes the map from main.
Never install a local rebuild hook or publish local caches.

<!-- wiki-skill:start -->
## Context wiki

Use `wiki/` as this repository's durable record of executed plans, decisions, and substantive change history. Never bulk-load `wiki/`.

- For an exact current-code, file, symbol, or command question, inspect the named source or use targeted source `rg`; do not load history.
- For a direct single-topic history or rationale question, start at `wiki/INDEX.md` when it exists and open only the page it routes to.
- Only for a cross-page why, wiring, ownership, or impact question, run `node scripts/wiki/navigate.cjs --intent why --query "<terms>"` before opening wiki pages. Use `wiring` for ownership/dependencies and `impact` for change scope.
- Query with exact slugs, identifiers, symbols, or repository-qualified GitHub references. Never use a bare issue or PR number such as `#123`.
- When both endpoints are known, use exact `--from` and `--to` node IDs.
- Trust the router's deterministic weighted shortest route, which accounts for relationship cost, hubs, and page bytes. Open only its itinerary; never add candidates, neighbors, or adjacent pages.
- Read itinerary pages sequentially, never speculatively in parallel, and stop as soon as the answer is grounded.
- If resolution is ambiguous, rerun with one returned exact ID; never open every candidate.
- Never use `grep`, `find`, or recursive `rg` as initial wiki discovery. After a router miss, run at most one root-scoped exact search: `rg -n --fixed-strings "<exact term>" wiki/`. If it fails, inspect one known source path or ask one focused question; never widen the search.
- After executing a Claude, Codex, or Cursor plan, archive it and add the journal/topic updates in the same delivery per `wiki/MECHANICS.md`.
- Run `node scripts/wiki/discover-plans.cjs` to recover missed plans and `node scripts/wiki/check.cjs` before completion.
- The router builds relationships directly from Markdown under `wiki/`; never add code nodes.

This managed block was installed for Codex, Cursor, and Claude (via `@AGENTS.md` in `CLAUDE.md`).
<!-- wiki-skill:end -->
