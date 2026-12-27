import { test, expect, vi } from "vitest";
import { AssertionError } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { manifest } from "../scripts/release.mjs";
import { syncDraft } from "../scripts/release-draft.mjs";

vi.mock("node:child_process", () => ({ execFileSync: vi.fn() }));

const names = ["button.css", "index.css", "patterns.css", "tokens.css"];
const commit = "a".repeat(40);
function read(op, ...args) {
  if (op === "cat-file") return Buffer.from("commit\n");
  if (op === "merge-base") return;
  if (op === "ls-tree")
    return names.map((n) => "100644 blob " + commit + "\tsrc/" + n).join("\n");
  if (args[0].endsWith("package.json")) return '{"version":"0.10.0"}';
  if (args[0].endsWith("CHANGELOG.md")) return "## 0.10.0";
  return Buffer.from("test\r\n");
}
const pin = manifest(commit, read);
const digest = (data) => createHash("sha256").update(data).digest("hex");
function fixture() {
  const rows = [];
  let bytes;
  return {
    rows,
    inventory: () => rows,
    tagTarget: () => null,
    create(body) {
      const draft = {
        ...body,
        id: 1,
        author: { login: "github-actions[bot]" },
        assets: [],
      };
      rows.push(draft);
      return draft;
    },
    read: () => rows[0],
    upload(id, data) {
      bytes = data;
      rows[0].assets.push({
        id: 2,
        name: "brain-ui-manifest.json",
        state: "uploaded",
        digest: "sha256:" + digest(data),
      });
    },
    bytes: () => bytes,
  };
}
test("requires a reachable full SHA, matching heading and four regular blobs", () => {
  expect(Object.keys(pin.sha256)).toEqual(names);
  expect(pin.sha256["tokens.css"]).toBe(digest("test\r\n"));
  expect(() => manifest("main", read)).toThrow();
  for (const [op, bad] of [
    ["ls-tree", read("ls-tree").replace("100644", "120000")],
    ["show", '{"version":"1.0.0"}'],
  ]) {
    expect(() =>
      manifest(commit, (cmd, ...a) => (cmd === op ? bad : read(cmd, ...a))),
    ).toThrow();
  }
  const tag = "b".repeat(40);
  expect(() =>
    manifest(tag, (op, ...args) =>
      op === "cat-file" && args[0] === "-t" && args[1] === tag
        ? Buffer.from("tag\n")
        : read(op, ...args),
    ),
  ).toThrow("Expected a commit object");
  expect(() =>
    manifest(commit, (op, ...args) => {
      if (op === "merge-base") throw Error("unreachable");
      return read(op, ...args);
    }),
  ).toThrow("unreachable");
});
test("verification never writes, retries reconcile one draft and one asset", () => {
  const client = fixture();
  expect(syncDraft(pin, false, client)).toMatch(/Verified/);
  expect(syncDraft(pin, "true", client)).toMatch(/Verified/);
  expect(client.rows).toHaveLength(0);
  for (const method of ["create", "upload"]) {
    expect(() =>
      syncDraft(pin, true, {
        ...client,
        [method](...args) {
          client[method](...args);
          throw Error("timeout");
        },
      }),
    ).toThrow("timeout");
  }
  expect(syncDraft(pin, true, client)).toMatch(/Draft verified/);
  expect(client.rows).toHaveLength(1);
  expect(client.rows[0].assets).toHaveLength(1);
  Object.assign(client.rows[0], { immutable: true, draft: false });
  client.tagTarget = () => commit;
  expect(syncDraft(pin, true, client)).toMatch(/Already published/);
  expect(() =>
    syncDraft(pin, true, { ...client, bytes: () => Buffer.from("wrong") }),
  ).toThrow();
});
test.each([
  ["a changed target", { target_commitish: "b".repeat(40) }],
  ["a missing asset", { assets: [] }],
])("rejects a draft with %s in the final inventory", (_case, change) => {
  const client = fixture();
  syncDraft(pin, true, client);
  const [draft] = client.rows;
  const inventory = vi
    .fn()
    .mockReturnValueOnce([draft])
    .mockReturnValueOnce([{ ...draft, ...change }]);
  expect(() => syncDraft(pin, true, { ...client, inventory })).toThrow(
    AssertionError,
  );
});
test("blocks conflicting targets, orphan tags and out-of-order drafts", () => {
  const client = fixture();
  expect(() =>
    syncDraft(pin, true, { ...client, tagTarget: () => commit }),
  ).toThrow();
  syncDraft(pin, true, client);
  expect(() =>
    syncDraft({ ...pin, commit: "b".repeat(40) }, true, client),
  ).toThrow();
  expect(() => syncDraft({ ...pin, version: "1.0.0" }, true, client)).toThrow();
  client.rows[0].draft = false;
  expect(() => syncDraft({ ...pin, version: "0.9.0" }, true, client)).toThrow();
});
test("built-in draft writes check dispatch authorization before contacting GitHub", () => {
  const authorized = {
    GITHUB_EVENT_NAME: "workflow_dispatch",
    GITHUB_REPOSITORY: "JFusco/brain-ui",
    GITHUB_REF: "refs/heads/main",
    BRAIN_UI_DRAFT_SHA: commit,
    GITHUB_SHA: "b".repeat(40),
  };
  const exec = vi.mocked(execFileSync);
  exec.mockImplementation((command, args) => {
    if (command === "gh") throw Error("Mocked GitHub call");
    expect([command, ...args]).toEqual(["git", "rev-parse", "HEAD"]);
    return Buffer.from(authorized.GITHUB_SHA + "\n");
  });
  try {
    for (const [key, value] of Object.entries(authorized))
      vi.stubEnv(key, value);
    for (const [key, value] of [
      ["GITHUB_EVENT_NAME", "push"],
      ["GITHUB_REPOSITORY", "fork/brain-ui"],
      ["GITHUB_REF", "refs/heads/topic"],
      ["BRAIN_UI_DRAFT_SHA", "c".repeat(40)],
      ["GITHUB_SHA", "c".repeat(40)],
    ]) {
      vi.stubEnv(key, value);
      const candidate =
        key === "GITHUB_REPOSITORY" ? { ...pin, repository: value } : pin;
      expect(() => syncDraft(candidate, true)).toThrow(AssertionError);
      vi.stubEnv(key, authorized[key]);
    }
    expect(exec.mock.calls.map(([command]) => command)).not.toContain("gh");
    expect(() => syncDraft(pin, true)).toThrow("Mocked GitHub call");
  } finally {
    vi.unstubAllEnvs();
    exec.mockReset();
  }
});
test("only an authorized dispatch can prepare a draft after verification", () => {
  const workflow = readFileSync(".github/workflows/release.yml", "utf8");
  expect(workflow).toContain("needs: verify");
  expect(workflow).toContain(
    "github.ref == 'refs/heads/main' && inputs.prepare && vars.BRAIN_UI_DRAFT_SHA == inputs.commit",
  );
  expect(workflow.match(/contents: write/g)).toHaveLength(1);
  expect(workflow.split("  draft:")[0]).toContain("pnpm run verify:ci");
});
