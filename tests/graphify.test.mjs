import { createRequire } from "node:module";
const requireForTest = createRequire(import.meta.url);
import { test } from "vitest";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import map from "../scripts/graphify/map-files.cjs";
test("the shared map tracks source and excludes local files", () => {
  for (const file of ["src/button.css", "scripts/build.mjs"])
    assert.equal(map.isMapInput(file), true);
  for (const file of [
    "dist/style.css",
    "scripts/wiki/check.cjs",
    "tests/foo.js",
    "node_modules/test.js",
  ])
    assert.equal(map.isMapInput(file), false);
  assert.equal(
    map.mapOnly(["graphify-out/graph.json", "src/tokens.css"]),
    false,
  );
  for (const file of readdirSync(".husky", {
    withFileTypes: true,
    recursive: true,
  }).filter((f) => f.isFile()))
    assert.doesNotMatch(
      readFileSync(file.parentPath + "/" + file.name, "utf8"),
      /graphify\s+(extract|update)|graphify-(?:checkout-|merge-|rewrite-)?hook-start|graphify\.watch/,
    );
});

test("an ordinary PR cannot use a writer template exception", () => {
  const { isRefreshPR } = requireForTest("../scripts/graphify/refresh-pr.cjs");
  const { hasCanonicalWikiBody } = requireForTest(
    "../scripts/validate_wiki_pr_body.cjs",
  );
  const event = {
    repository: { full_name: "owner/library" },
    pull_request: {
      base: { ref: "main" },
      head: { ref: "codex/1", repo: { full_name: "owner/library" } },
      user: { id: 486049, login: "JFusco" },
      body: "",
    },
  };
  assert.equal(isRefreshPR(event), false);
  assert.equal(hasCanonicalWikiBody(event), false);
});

test("a newer map prevents publication from a queued older source", async () => {
  const { publish } = requireForTest("../scripts/graphify/publish-refresh.cjs");
  const calls = [];
  await publish({
    git(cmd) {
      calls.push(cmd);
      return "abc";
    },
    paths: (range) =>
      range === "HEAD"
        ? ["graphify-out/graph.json"]
        : ["wiki/INDEX.md", "graphify-out/graph.json"],
  });
  assert.deepEqual(calls, ["rev-parse", "fetch"]);
});

test("canonical templates reject other authors and unrelated files", () => {
  const { branch, title, body, isRefreshPR } = requireForTest(
    "../scripts/graphify/refresh-pr.cjs",
  );
  const { hasCanonicalWikiBody } = requireForTest(
    "../scripts/validate_wiki_pr_body.cjs",
  );
  const repo = { full_name: "JFusco/brain-ui" };
  for (const [rule, ref, name, text, path] of [
    [isRefreshPR, branch, title, body, "graphify-out/graph.json"],
    [
      hasCanonicalWikiBody,
      "bot/wiki-sync/3",
      "docs(wiki): reconcile PR #3",
      "Automated, reviewable wiki reconciliation for merged PR #3.",
      "wiki/journal/2026-12-26-pr-3.md",
    ],
  ]) {
    const pull = {
      base: { ref: "main", sha: "a".repeat(40) },
      head: { repo, ref, sha: "b".repeat(40) },
      user: { login: "JFusco", id: 486049 },
      title: name,
      body: text,
    };
    const event = { repository: repo, pull_request: pull };
    assert.equal(
      rule(event, () => [path]),
      true,
    );
    assert.equal(
      rule(event, () => [path, "src/button.css"]),
      false,
    );
    pull.user.id++;
    assert.equal(
      rule(event, () => [path]),
      false,
    );
  }
});
