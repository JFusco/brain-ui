import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, rmSync, writeFileSync } from "node:fs";
import { buildCandidate, candidate, releaseInputs } from "./npm-candidate.mjs";
import { classify } from "./npm-policy.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const atHead = () => git("rev-parse", "HEAD");
const pathOf = (version) => "releases/" + version + ".json";

export function prepare() {
  const head = atHead();
  assert.equal(git("status", "--porcelain"), "", "Commit the inputs first");
  const result = buildCandidate(head);
  try {
    const path = pathOf(result.record.version);
    writeFileSync(path, JSON.stringify(result.record, null, 2) + "\n", {
      flag: "wx",
    });
    return path;
  } finally {
    rmSync(result.root, { recursive: true, force: true });
  }
}

export function check(base, archive) {
  assert.match(base, /^[0-9a-f]{40}$/);
  const head = atHead();
  const start = git("merge-base", base, head);
  const after = releaseInputs(head);
  const version = classify(releaseInputs(start), after);
  const diff = git(
    "diff",
    "--no-renames",
    "--name-status",
    start,
    head,
    "--",
    "releases",
  );
  assert.equal(
    diff,
    version ? "A\t" + pathOf(version) : "",
    "Expected only the new release record",
  );
  if (!version) return null;
  const path = pathOf(version);
  assert.match(git("ls-tree", head, "--", path), /^100644 blob /);
  const record = JSON.parse(git("show", head + ":" + path));
  assert.deepEqual(
    releaseInputs(record.commit).files,
    after.files,
    "Stale source",
  );
  const result = candidate(version);
  try {
    assert.deepEqual(result.record, record);
    if (archive) copyFileSync(result.archive, archive);
    return record;
  } finally {
    rmSync(result.root, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const [, , mode, base] = process.argv;
  if (mode === "prepare") console.log(prepare());
  else {
    assert.equal(mode, "check");
    const record = check(base);
    console.log(record ? "Verified " + record.version : "No package changes");
  }
}
