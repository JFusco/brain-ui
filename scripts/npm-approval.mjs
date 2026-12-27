import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { previewMetadata } from "./npm-preview.mjs";
import { check } from "./npm-change.mjs";

const repo = "JFusco/brain-ui";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
function list(resource) {
  return JSON.parse(
    execFileSync(
      "gh",
      ["api", "--paginate", "--slurp", "repos/" + repo + "/" + resource],
      { encoding: "utf8" },
    ),
  ).flat();
}

export function releasePR(pulls, merge, head) {
  const matches = pulls.filter(
    (pr) =>
      pr.merged_at &&
      pr.merge_commit_sha === merge &&
      pr.base.ref === "main" &&
      pr.base.repo.full_name === repo &&
      pr.head.repo?.full_name === repo &&
      pr.head.sha === head,
  );
  assert.equal(
    matches.length,
    1,
    "Expected a merged same-repository release PR",
  );
  return matches[0];
}

// A repository owner cannot approve their own PR using a GitHub review.
export function approved(pr, owner, version, reviews, comments) {
  assert.match(owner, /^[1-9]\d*$/);
  const byOwner = (event) => String(event.user?.id) === owner;
  const decision = reviews
    .filter(
      (r) =>
        byOwner(r) &&
        ["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(r.state),
    )
    .at(-1);
  if (decision)
    return (
      decision.state === "APPROVED" &&
      decision.commit_id === pr.head.sha &&
      decision.submitted_at < pr.merged_at
    );
  if (!byOwner(pr)) return false;
  const approval = comments
    .filter((c) => byOwner(c) && c.body.startsWith("/approve-npm "))
    .at(-1);
  return Boolean(
    approval &&
    approval.created_at === approval.updated_at &&
    approval.created_at < pr.merged_at &&
    approval.body.trim() === "/approve-npm " + version + " " + pr.head.sha,
  );
}

export function authorize(archive) {
  const { GITHUB_EVENT_PATH, GITHUB_SHA, GITHUB_REPOSITORY_OWNER_ID } =
    process.env;
  const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH));
  const [merge, base, head, ...others] = git(
    "rev-list",
    "--parents",
    "-1",
    "HEAD",
  ).split(" ");
  assert.equal(merge, GITHUB_SHA);
  assert.equal(event.after, merge);
  assert.equal(event.forced, false);
  const record = check(event.before, archive);
  if (!record) return null;
  assert.equal(
    event.before,
    base,
    "Expected a single fast-forward update to main",
  );

  assert.ok(head && !others.length, "Expected a two-parent merge");
  const path = "releases/" + record.version + ".json";
  git("merge-base", "--is-ancestor", record.commit, head);
  assert.deepEqual(JSON.parse(git("show", head + ":" + path)), record);
  git(
    "diff",
    "--exit-code",
    head,
    merge,
    "--",
    "src",
    "distribution",
    "CHANGELOG.md",
    path,
  );
  assert.ok(
    git("rev-list", "--first-parent", "origin/main")
      .split("\n")
      .includes(merge),
  );
  git(
    "diff",
    "--exit-code",
    merge,
    "origin/main",
    "--",
    "src",
    "distribution",
    "CHANGELOG.md",
    "releases",
  );
  // Bind published fields but allow independent tooling changes.
  for (const ref of [head, "origin/main"]) {
    const metadata = previewMetadata(
      JSON.parse(git("show", ref + ":package.json")),
    );
    assert.equal(metadata.version, record.version);
  }
  const pr = releasePR(list("commits/" + merge + "/pulls"), merge, head);
  assert.ok(
    approved(
      pr,
      GITHUB_REPOSITORY_OWNER_ID,
      record.version,
      list("pulls/" + pr.number + "/reviews"),
      list("issues/" + pr.number + "/comments"),
    ),
    "Missing owner approval on the exact release PR head before merge",
  );
  console.log("Verified release PR", pr.number, record.version, head);
  return record;
}
