import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import {
  candidate,
  compareRelease,
  releaseInputs,
} from "../scripts/npm-candidate.mjs";

const version = "0.2.0";
const record = JSON.parse(readFileSync("releases/0.2.0.json"));

test("the baseline contains MIT terms, consumer docs and CSS only", () => {
  const { files } = releaseInputs(record.commit);
  expect(Object.keys(files).sort()).toEqual([
    "CHANGELOG.md",
    "LICENSE",
    "README.md",
    "package.json",
    "src/button.css",
    "src/index.css",
    "src/patterns.css",
    "src/tokens.css",
  ]);
  const metadata = JSON.parse(files["package.json"]);
  expect(Object.keys(metadata).sort()).toEqual([
    "description",
    "exports",
    "license",
    "name",
    "peerDependencies",
    "repository",
    "version",
  ]);
  expect(metadata.license).toBe("MIT");
  expect(metadata.name).toBe("@jfusco/brain-ui");
  expect(metadata.version).toBe(version);
  expect(files.LICENSE.toString()).toContain("Copyright (c) 2026 Joe Fusco");
  expect(files["README.md"].toString()).toContain('@import "@jfusco/brain-ui"');
});

test("reproduce and verify a recorded candidate before consumer adoption", () => {
  const result = candidate(version);
  try {
    const bytes = readFileSync(result.archive);
    expect(result.record).toEqual(record);
    expect(candidate(version, result.archive).record).toEqual(record);
    expect(
      JSON.parse(readFileSync(join(result.root, "package", "package.json"))),
    ).not.toHaveProperty("private");
    expect(JSON.parse(readFileSync("package.json")).private).toBe(true);
    expect(() =>
      compareRelease(record, version, Buffer.concat([bytes, Buffer.from("x")])),
    ).toThrow(/integrity/);
    for (const change of [
      { registry: "https://example.invalid/" },
      { kind: "private-preview" },
      { sha256: {} },
      { license: "UNLICENSED" },
      { version: "0.3.0" },
    ]) {
      expect(() =>
        compareRelease({ ...record, ...change }, version, bytes),
      ).toThrow();
    }
  } finally {
    rmSync(result.root, { recursive: true, force: true });
  }
}, 30000);

test("reject invalid candidate inputs before packing", () => {
  expect(() => candidate(version, "")).toThrow(/non-empty archive path/);
  for (const value of [
    "0.2.0-alpha",
    "../0.2.0",
    "v0.2.0",
    "00.2.0",
    "0.2.0+build",
    "99999.0.0",
  ])
    expect(() => candidate(value)).toThrow();
});
