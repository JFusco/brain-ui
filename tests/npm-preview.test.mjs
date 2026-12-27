import { test, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  readFileSync,
  rmSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  preview,
  previewMetadata,
  verifyArchive,
} from "../scripts/npm-preview.mjs";
import { manifest } from "../scripts/release.mjs";

const source = JSON.parse(readFileSync("package.json"));
test("a preview cannot inherit build hooks, extra exports or publication settings", () => {
  const data = previewMetadata({
    ...source,
    dependencies: { bad: "*" },
    publishConfig: { access: "public" },
  });
  expect(data.private).toBe(true);
  expect(data.license).toBe("UNLICENSED");
  expect(data.peerDependencies).toEqual(source.peerDependencies);
  expect(data.exports).toEqual(source.exports);
  for (const key of [
    "scripts",
    "dependencies",
    "devDependencies",
    "publishConfig",
    "bin",
    "packageManager",
  ])
    expect(data).not.toHaveProperty(key);
  for (const change of [
    { private: false },
    { name: "different" },
    { exports: { ...source.exports, "./code": "./code.js" } },
    { peerDependencies: {} },
  ])
    expect(() => previewMetadata({ ...source, ...change })).toThrow();
});

test("pack the full commit offline and keep the receipt outside the seven files", () => {
  const commit = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const { root, archive, record } = preview(commit);
  try {
    const bytes = readFileSync(archive);
    expect(record).toEqual({
      ...manifest(commit),
      kind: "private-preview",
      name: source.name,
      integrity:
        "sha512-" + createHash("sha512").update(bytes).digest("base64"),
    });
    expect(JSON.parse(readFileSync(join(root, "preview.json")))).toEqual(
      record,
    );
    const expected = [
      "package.json",
      "CHANGELOG.md",
      "README.md",
      ...Object.keys(record.sha256).map((n) => "src/" + n),
    ];
    const files = Object.fromEntries(
      expected.map((p) => [p, readFileSync(join(root, "package", p))]),
    );
    expect(verifyArchive(bytes, files)).toBe(record.integrity);
    expect(() =>
      verifyArchive(bytes, {
        ...files,
        "src/button.css": Buffer.from("changed"),
      }),
    ).toThrow();
    delete files["package.json"];
    expect(() => verifyArchive(bytes, files)).toThrow();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30000);

test("reject linked members even with an expected name", () => {
  const cwd = mkdtempSync(join(tmpdir(), "preview-links-"));
  try {
    const path = join(cwd, "file");
    writeFileSync(path, "data");
    mkdirSync(join(cwd, "package"));
    symlinkSync("../file", join(cwd, "package/file"));
    const archive = execFileSync("tar", ["-czf", "-", "package/file"], { cwd });
    expect(() =>
      verifyArchive(archive, { file: Buffer.from("data") }),
    ).toThrow();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
