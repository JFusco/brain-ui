import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { syncDraft } from "./release-draft.mjs";

const files = ["button.css", "index.css", "patterns.css", "tokens.css"];
const git = (...args) => execFileSync("git", args);
export function manifest(commit, read = git) {
  assert.match(commit, /^[0-9a-f]{40}$/);
  assert.equal(
    read("cat-file", "-t", commit).toString().trim(),
    "commit",
    "Expected a commit object",
  );
  read("merge-base", "--is-ancestor", commit, "HEAD");
  const file = (path) => read("show", commit + ":" + path);
  const { version } = JSON.parse(file("package.json"));
  assert.equal(typeof version, "string");
  assert.match(version, /^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/);
  assert.equal(
    file("CHANGELOG.md")
      .toString()
      .split(/\r?\n/)
      .filter((line) => line === "## " + version).length,
    1,
    "Expected one changelog entry",
  );
  const tree = read("ls-tree", "-r", commit, "--", "src")
    .toString()
    .trimEnd()
    .split("\n");
  assert.deepEqual(
    tree.map((line) => line.replace(/^100644 blob [\da-f]{40}\tsrc\//, "")),
    files,
  );
  const sha256 = Object.fromEntries(
    files.map((name) => [
      name,
      createHash("sha256")
        .update(file("src/" + name))
        .digest("hex"),
    ]),
  );
  return { repository: "JFusco/brain-ui", version, commit, sha256 };
}

if (import.meta.main) {
  const [commit, mode = "--verify"] = process.argv.slice(2);
  const pin = manifest(commit);
  if (mode === "--manifest")
    process.stdout.write(JSON.stringify(pin, null, 2) + "\n");
  else {
    assert.ok(["--verify", "--draft"].includes(mode));
    const status = await syncDraft(pin, mode === "--draft");
    console.log(status, JSON.stringify(pin, null, 2));
  }
}
