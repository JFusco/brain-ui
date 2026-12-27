import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const repository = "JFusco/brain-ui";
const repo = "repos/" + repository;
const asset = "brain-ui-manifest.json";
const stable = /^v(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/;
function before(a, b) {
  const left = a.slice(1).split(".").map(BigInt),
    right = b.slice(1).split(".").map(BigInt);
  const i = left.findIndex((x, j) => x !== right[j]);
  return i >= 0 && left[i] < right[i];
}
function api(path, body) {
  const raw = execFileSync(
    "gh",
    ["api", repo + "/" + path, ...(body ? ["--input", "-"] : [])],
    { input: body && JSON.stringify(body) },
  );
  return JSON.parse(raw);
}
function inventory() {
  const releases = JSON.parse(
    execFileSync("gh", [
      "api",
      repo + "/releases?per_page=100",
      "--paginate",
      "--slurp",
    ]),
  ).flat();
  return releases.filter((r) => stable.test(r.tag_name));
}
function tagTarget(tag) {
  const ref = api("git/matching-refs/tags/" + tag).find(
    (item) => item.ref === "refs/tags/" + tag,
  );
  if (!ref) return null;
  const obj =
    ref.object.type === "tag"
      ? api("git/tags/" + ref.object.sha).object
      : ref.object;
  assert.equal(obj.type, "commit");
  return obj.sha;
}
const remote = {
  inventory,
  tagTarget,
  create: (body) => api("releases", body),
  read: (id) => api("releases/" + id),
  upload(id, data) {
    execFileSync(
      "gh",
      [
        "api",
        "https://uploads.github.com/" +
          repo +
          "/releases/" +
          id +
          "/assets?name=" +
          asset,
        "-H",
        "Content-Type: application/json",
        "-H",
        "Content-Length: " + data.length,
        "--input",
        "-",
      ],
      { input: data },
    );
  },
  bytes: (id) =>
    execFileSync("gh", [
      "api",
      repo + "/releases/assets/" + id,
      "-H",
      "Accept: application/octet-stream",
    ]),
};
export function syncDraft(pin, write, client = remote) {
  const canWrite = write === true;
  if (canWrite && client === remote) {
    const env = process.env;
    assert.equal(env.GITHUB_EVENT_NAME, "workflow_dispatch");
    assert.equal(env.GITHUB_REPOSITORY, repository);
    assert.equal(env.GITHUB_REF, "refs/heads/main");
    assert.match(pin.commit, /^[0-9a-f]{40}$/, "Invalid draft SHA");
    assert.equal(env.BRAIN_UI_DRAFT_SHA, pin.commit);
    assert.equal(
      env.GITHUB_SHA,
      execFileSync("git", ["rev-parse", "HEAD"]).toString().trim(),
    );
  }
  const tag = "v" + pin.version;
  const data = Buffer.from(JSON.stringify(pin, null, 2) + "\n");
  const body =
    "Reviewed source candidate at " +
    pin.commit +
    "\n\n[Changelog](https://github.com/JFusco/brain-ui/blob/" +
    pin.commit +
    "/CHANGELOG.md#" +
    pin.version.replaceAll(".", "") +
    ")";
  const all = client.inventory();
  const same = all.filter((r) => r.tag_name === tag);
  assert.ok(same.length <= 1, "Conflicting releases");
  let release = same[0];
  const target = client.tagTarget(tag);
  function verifyAssetMetadata(r) {
    assert.equal(r.assets.length, 1);
    const [a] = r.assets;
    assert.equal(a.name, asset);
    assert.equal(a.state, "uploaded");
    assert.equal(
      a.digest,
      "sha256:" + createHash("sha256").update(data).digest("hex"),
    );
    return a.id;
  }
  if (release && !release.draft) {
    assert.ok(
      release.immutable && !release.prerelease && target === pin.commit,
      "Conflicting published release",
    );
    assert.deepEqual(client.bytes(verifyAssetMetadata(release)), data);
    return "Already published";
  }
  assert.ok(!target, "Tag already exists without a published release");
  function checkInventory(rows) {
    assert.ok(
      rows.every(
        (r) => r.tag_name === tag || (!r.draft && before(r.tag_name, tag)),
      ),
      "Resolve pending drafts or version regression",
    );
  }
  checkInventory(all);
  const expected = {
    tag_name: tag,
    target_commitish: pin.commit,
    body,
    draft: true,
    prerelease: false,
  };
  function verifyDraft(r) {
    for (const [key, value] of Object.entries(expected))
      assert.equal(r[key], value);
    assert.equal(r.author.login, "github-actions[bot]");
    assert.ok(Number.isSafeInteger(r.id));
  }
  if (!release) {
    if (!canWrite) return "Verified candidate";
    release = client.create(expected);
  }
  verifyDraft(release);
  const current = client.read(release.id);
  verifyDraft(current);
  assert.equal(current.id, release.id);
  if (current.assets.length === 0) {
    if (!canWrite) return "Matching draft awaiting asset";
    client.upload(current.id, data);
  }
  const saved = client.read(current.id);
  verifyDraft(saved);
  assert.equal(saved.id, current.id);
  const assetId = verifyAssetMetadata(saved);
  assert.deepEqual(client.bytes(assetId), data);
  const after = client.inventory();
  checkInventory(after);
  const finalMatches = after.filter((r) => r.tag_name === tag);
  assert.deepEqual(
    finalMatches.map((r) => r.id),
    [saved.id],
  );
  verifyDraft(finalMatches[0]);
  assert.equal(verifyAssetMetadata(finalMatches[0]), assetId);
  assert.equal(client.tagTarget(tag), null);
  return "Draft verified for manual review";
}
