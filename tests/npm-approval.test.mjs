import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { approved, authorize, releasePR } from "../scripts/npm-approval.mjs";
import { check } from "../scripts/npm-change.mjs";

vi.mock("node:child_process", () => ({ execFileSync: vi.fn() }));
vi.mock("node:fs", async (importOriginal) => ({
  ...(await importOriginal()),
  readFileSync: vi.fn(),
}));
vi.mock("../scripts/npm-change.mjs", () => ({ check: vi.fn() }));

const merge = "b".repeat(40);
const head = "a".repeat(40);
const repo = { full_name: "JFusco/brain-ui" };
const user = { id: 123 };
const pr = {
  number: 1,
  user,
  base: { ref: "main", repo },
  head: { sha: head, repo },
  merged_at: "2026-12-03T00:00:00Z",
  merge_commit_sha: merge,
};
const created_at = "2026-12-02T00:00:00Z";
const later = "2026-12-04T00:00:00Z";
const review = {
  user,
  state: "APPROVED",
  commit_id: head,
  submitted_at: created_at,
};
const comment = {
  user,
  created_at,
  updated_at: created_at,
  body: "/approve-npm 1.2.0 " + head,
};
const allowed = (reviews, comments = []) =>
  approved(pr, "123", "1.2.0", reviews, comments);

test("require exactly one same-repository merge on main at this head", () => {
  expect(releasePR([pr], merge, head)).toEqual(pr);
  for (const pulls of [
    [],
    [pr, pr],
    [{ ...pr, merged_at: null }],
    [{ ...pr, base: { ref: "topic", repo } }],
    [{ ...pr, head: { sha: head, repo: null } }],
  ])
    expect(() => releasePR(pulls, merge, head)).toThrow();
  expect(() => releasePR([pr], merge, "other")).toThrow();
  expect(() => releasePR([pr], "other", head)).toThrow();
});

test("require an explicit current owner decision before merge", () => {
  expect(allowed([review])).toBe(true);
  expect(allowed([], [comment])).toBe(true);
  for (const change of [
    { user: { id: 124 } },
    { state: "CHANGES_REQUESTED" },
    { state: "DISMISSED" },
    { commit_id: "old" },
    { submitted_at: pr.merged_at },
    { submitted_at: later },
  ])
    expect(allowed([{ ...review, ...change }])).toBe(false);
  for (const change of [
    { user: { id: 124 } },
    { created_at: pr.merged_at, updated_at: pr.merged_at },
    { created_at: later, updated_at: later },
    { updated_at: later },
    { body: "/approve-npm 1.2.1 " + head },
    { body: "/approve-npm 1.2.0 old" },
  ])
    expect(allowed([], [{ ...comment, ...change }])).toBe(false);
  expect(
    allowed([review, { ...review, state: "CHANGES_REQUESTED" }], [comment]),
  ).toBe(false);
  expect(allowed([])).toBe(false);
});

test("reserve comment approval for the owner's own PR", () => {
  const otherPR = { ...pr, user: { id: 124 } };
  const unknownAuthorPR = { ...pr };
  delete unknownAuthorPR.user;
  expect(approved(otherPR, "123", "1.2.0", [], [comment])).toBe(false);
  expect(approved(unknownAuthorPR, "123", "1.2.0", [], [comment])).toBe(false);
  expect(approved(otherPR, "123", "1.2.0", [review], [])).toBe(true);
});

test("authorize a current release merge and skip a maintenance push", ({
  onTestFinished,
}) => {
  const base = "c".repeat(40);
  const record = { version: "1.2.0", commit: "d".repeat(40) };
  const archive = "fixture.tgz";
  const eventPath = "event.json";
  const event = { before: base, after: merge, forced: false };
  const metadata = JSON.stringify({
    name: "@jfusco/brain-ui",
    version: record.version,
    private: true,
    exports: {
      ".": "./src/index.css",
      "./tokens.css": "./src/tokens.css",
      "./button.css": "./src/button.css",
      "./patterns.css": "./src/patterns.css",
    },
    peerDependencies: { tailwindcss: "^4.3.5" },
  });
  const parents = "git rev-list --parents -1 HEAD";
  const mainHistory = "git rev-list --first-parent origin/main";
  const diff = "git diff --exit-code ";
  const packagePaths = " -- src distribution CHANGELOG.md ";
  const releasePath = "releases/" + record.version + ".json";
  const mainDiff = diff + merge + " origin/main" + packagePaths + "releases";
  const api = "gh api --paginate --slurp repos/" + repo.full_name + "/";
  const output = {
    [parents]: [merge, base, head].join(" "),
    [mainHistory]: [merge, base].join("\n"),
    [mainDiff]: "",
    ["git merge-base --is-ancestor " + record.commit + " " + head]: "",
    ["git show " + head + ":" + releasePath]: JSON.stringify(record),
    [diff + head + " " + merge + packagePaths + releasePath]: "",
    ["git show " + head + ":package.json"]: metadata,
    ["git show origin/main:package.json"]: metadata,
    [api + "commits/" + merge + "/pulls"]: JSON.stringify([[pr]]),
    [api + "pulls/" + pr.number + "/reviews"]: JSON.stringify([[review]]),
    [api + "issues/" + pr.number + "/comments"]: "[[]]",
  };

  onTestFinished(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });
  vi.stubEnv("GITHUB_EVENT_PATH", eventPath);
  vi.stubEnv("GITHUB_SHA", merge);
  vi.stubEnv("GITHUB_REPOSITORY_OWNER_ID", "123");
  vi.mocked(readFileSync).mockImplementation((path) => {
    expect(path).toBe(eventPath);
    return JSON.stringify(event);
  });
  vi.mocked(execFileSync).mockImplementation((command, args) => {
    const key = [command, ...args].join(" ");
    if (!Object.hasOwn(output, key))
      throw new Error("Unexpected command " + key);
    const result = output[key];
    if (result instanceof Error) throw result;
    return result;
  });
  vi.mocked(check).mockReturnValue(record);

  expect(authorize(archive)).toEqual(record);
  expect(check).toHaveBeenLastCalledWith(base, archive);

  output[parents] = [merge, base].join(" ");
  vi.mocked(check).mockReturnValueOnce(null);
  expect(authorize(archive)).toBeNull();
  expect(() => authorize(archive)).toThrow("Expected a two-parent merge");

  output[parents] = [merge, base, head].join(" ");
  event.before = "e".repeat(40);
  expect(() => authorize(archive)).toThrow(
    "Expected a single fast-forward update to main",
  );

  event.before = base;
  output[mainHistory] = ["f".repeat(40), merge, base].join("\n");
  const stale = new Error("Package diff on origin/main");
  output[mainDiff] = stale;
  expect(() => authorize(archive)).toThrow(stale);
});
