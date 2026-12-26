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
      /graphify\s+(extract|update)/,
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
