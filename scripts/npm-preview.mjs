import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { manifest } from "./release.mjs";

const name = "@jfusco/brain-ui";
const exports = {
  ".": "./src/index.css",
  "./tokens.css": "./src/tokens.css",
  "./button.css": "./src/button.css",
  "./patterns.css": "./src/patterns.css",
};

export function previewMetadata(source) {
  assert.equal(source.private, true);
  assert.equal(source.name, name);
  assert.deepEqual(source.exports, exports);
  assert.deepEqual(source.peerDependencies, { tailwindcss: "^4.3.5" });
  return {
    name,
    version: source.version,
    private: true,
    license: "UNLICENSED",
    description: "Private rehearsal of shared Tailwind CSS v4 sources",
    repository: {
      type: "git",
      url: "git+https://github.com/JFusco/brain-ui.git",
    },
    exports,
    peerDependencies: source.peerDependencies,
  };
}

// Inspect only the archive generated here. Never extract members to disk.
export function verifyArchive(bytes, files) {
  const tar = (...args) =>
    execFileSync("tar", args, {
      input: bytes,
      env: { ...process.env, LC_ALL: "C" },
    });
  const paths = tar("-tzf", "-").toString().trimEnd().split("\n");
  assert.deepEqual(
    paths.sort(),
    Object.keys(files)
      .map((f) => "package/" + f)
      .sort(),
  );
  const entries = tar("-tvzf", "-").toString().trimEnd().split("\n");
  assert.equal(entries.length, paths.length);
  assert.ok(
    entries.every((line) => line.startsWith("-")),
    "Expected regular files",
  );
  for (const [path, data] of Object.entries(files)) {
    assert.deepEqual(tar("-xOzf", "-", "package/" + path), data, path);
  }
  return "sha512-" + createHash("sha512").update(bytes).digest("base64");
}

export function packageInputs(commit) {
  const pin = manifest(commit);
  const read = (path) => execFileSync("git", ["show", commit + ":" + path]);
  const metadata = previewMetadata(JSON.parse(read("package.json")));
  const files = {
    "package.json": Buffer.from(JSON.stringify(metadata, null, 2) + "\n"),
    "CHANGELOG.md": read("CHANGELOG.md"),
    "README.md": Buffer.from(
      "# Private CSS rehearsal\n\nThis archive is for local verification only. Do not publish.\n\n" +
        'Import `@import "@jfusco/brain-ui";` after the Tailwind v4 theme and before host overrides. ' +
        "The host owns preflight, scanning, markup and behavior. Use native controls and preserve visible focus.\n",
    ),
  };
  for (const [file, digest] of Object.entries(pin.sha256)) {
    const raw = read("src/" + file);
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
    files["src/" + file] = raw;
  }
  return { pin, files, metadata, read };
}

export function pack({ pin, files }, kind) {
  const root = mkdtempSync(join(tmpdir(), "brain-ui-pack-"));
  try {
    const cwd = join(root, "package");
    mkdirSync(join(cwd, "src"), { recursive: true });
    for (const [path, data] of Object.entries(files)) {
      writeFileSync(join(cwd, path), data);
      chmodSync(join(cwd, path), 0o644);
    }
    execFileSync(
      "npm",
      ["pack", "--ignore-scripts", "--offline", "--pack-destination", root],
      { cwd, stdio: ["ignore", "pipe", "pipe"] },
    );
    const archive = join(root, "jfusco-brain-ui-" + pin.version + ".tgz");
    const integrity = verifyArchive(readFileSync(archive), files);
    const record = { kind, ...pin, name, integrity };
    return { root, archive, record };
  } catch (error) {
    rmSync(root, { recursive: true, force: true });
    throw error;
  }
}

export function preview(commit) {
  const result = pack(packageInputs(commit), "private-preview");
  try {
    writeFileSync(
      join(result.root, "preview.json"),
      JSON.stringify(result.record, null, 2) + "\n",
    );
    return result;
  } catch (error) {
    rmSync(result.root, { recursive: true, force: true });
    throw error;
  }
}

if (import.meta.main)
  console.log(JSON.stringify(preview(process.argv[2]), null, 2));
