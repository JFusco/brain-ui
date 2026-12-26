import test from "node:test";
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
  for (const file of readdirSync(".husky", { withFileTypes: true }).filter(
    (f) => f.isFile(),
  ))
    assert.doesNotMatch(
      readFileSync(".husky/" + file.name, "utf8"),
      /graphify\s+(extract|update)/,
    );
});
