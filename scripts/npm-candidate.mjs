import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, rmSync } from "node:fs";
import { pack, packageInputs, verifyArchive } from "./npm-preview.mjs";

const registry = "https://registry.npmjs.org/";
const kind = "npm-candidate";

export function releaseInputs(commit) {
  const { pin, files, metadata, read } = packageInputs(commit);
  const license = read("distribution/LICENSE");
  assert.match(license.toString(), /^MIT License\r?\n/);
  const published = {
    ...metadata,
    license: "MIT",
    description: "Shared Tailwind CSS v4 source tokens and controls",
  };
  delete published.private;
  files["package.json"] = Buffer.from(
    JSON.stringify(published, null, 2) + "\n",
  );
  files["LICENSE"] = license;
  files["README.md"] = read("distribution/README.md");
  return { pin, files };
}

export function buildCandidate(commit) {
  const result = pack(releaseInputs(commit), kind);
  result.record.registry = registry;
  result.record.license = "MIT";
  return result;
}

export function compareRelease(record, version, bytes) {
  assert.equal(record.version, version);
  const integrity =
    "sha512-" + createHash("sha512").update(bytes).digest("base64");
  assert.equal(integrity, record.integrity, "Archive integrity mismatch");
  const { pin, files } = releaseInputs(record.commit);
  assert.deepEqual(record, {
    kind,
    ...pin,
    name: "@jfusco/brain-ui",
    integrity,
    registry,
    license: "MIT",
  });
  verifyArchive(bytes, files);
}

export function candidate(version, archive) {
  assert.match(version, /^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/);
  const record = JSON.parse(
    readFileSync("releases/" + version + ".json", "utf8"),
  );
  if (archive !== undefined) {
    assert.notEqual(archive, "", "Expected a non-empty archive path");
    compareRelease(record, version, readFileSync(archive));
    return { archive, record };
  }
  const result = buildCandidate(record.commit);
  try {
    assert.equal(record.version, version);
    assert.deepEqual(result.record, record);
    return result;
  } catch (error) {
    rmSync(result.root, { recursive: true, force: true });
    throw error;
  }
}

if (import.meta.main) {
  assert.ok([3, 4].includes(process.argv.length), "Expected VERSION [TARBALL]");
  console.log(JSON.stringify(candidate(...process.argv.slice(2)), null, 2));
}
