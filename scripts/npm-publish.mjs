import assert from "node:assert/strict";
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { authorize } from "./npm-approval.mjs";
import { deliver, inspect } from "./npm-registry.mjs";
import { candidate } from "./npm-candidate.mjs";

const {
  GITHUB_REF,
  GITHUB_REPOSITORY,
  GITHUB_EVENT_NAME,
  GITHUB_OUTPUT,
  EXPECTED_INTEGRITY,
} = process.env;
const mode = process.argv[2];
assert.equal(GITHUB_REPOSITORY, "JFusco/brain-ui");
assert.equal(GITHUB_REF, "refs/heads/main");

if (mode === "audit") {
  assert.equal(GITHUB_EVENT_NAME, "workflow_dispatch");
  const { version } = JSON.parse(readFileSync("package.json"));
  const result = candidate(version);
  try {
    assert.ok(await inspect(result.record), "Version is missing on npm");
    console.log("Public package verified", version, result.record.integrity);
  } finally {
    rmSync(result.root, { recursive: true, force: true });
  }
} else {
  assert.equal(GITHUB_EVENT_NAME, "push");
  assert.ok(["verify", "publish"].includes(mode));
  const temp = mkdtempSync(join(tmpdir(), "npm-release-"));
  try {
    const archive = join(temp, "release.tgz");
    const record = authorize(archive);
    if (mode === "verify") {
      if (record) {
        await inspect(record);
        appendFileSync(GITHUB_OUTPUT, "integrity=" + record.integrity + "\n");
      } else console.log("No package change");
    } else {
      assert.ok(record && EXPECTED_INTEGRITY);
      assert.equal(record.integrity, EXPECTED_INTEGRITY);
      console.log(
        await deliver(record, archive),
        record.version,
        record.integrity,
      );
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
