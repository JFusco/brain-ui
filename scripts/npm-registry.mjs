import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import { readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

const name = "@jfusco/brain-ui";
const registry = "https://registry.npmjs.org/";
const metadata = registry + "@jfusco%2fbrain-ui";
const stable = /^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/;
const digest = (bytes) =>
  "sha512-" + createHash("sha512").update(Buffer.from(bytes)).digest("base64");

async function get(url) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  assert.ok(response.ok, "npm registry HTTP " + response.status);
  return response;
}

function newer(a, b) {
  const left = a.split(".").map(BigInt);
  const right = b.split(".").map(BigInt);
  const i = left.findIndex((v, i) => v !== right[i]);
  return i >= 0 && left[i] > right[i];
}

export async function inspect(record, request = get) {
  const { version, integrity } = record;
  assert.match(version, stable);
  assert.equal(record.name, name);
  assert.equal(record.registry, registry);
  const info = await (await request(metadata)).json();
  assert.equal(info.name, name);
  const latest = info["dist-tags"].latest;
  assert.match(latest, stable);
  assert.equal(info.versions[latest].version, latest);
  assert.ok(!info.time?.unpublished);
  for (const key of Object.keys(info.versions))
    if (stable.test(key))
      assert.ok(!newer(key, version), "A newer version exists");
  if (!Object.hasOwn(info.versions, version)) {
    assert.ok(
      !Object.hasOwn(info.time ?? {}, version) && newer(version, latest),
      "Unexpected registry history",
    );
    return false;
  }
  const published = info.versions[version];
  assert.ok(published, "Invalid registry version metadata");
  assert.equal(published.name, name);
  assert.equal(published.version, version);
  assert.equal(published.license, "MIT");
  assert.ok(!published.deprecated, "Withdrawn version");
  assert.equal(
    published.dist.integrity,
    integrity,
    "Registry integrity mismatch",
  );
  const url = registry + name + "/-/brain-ui-" + version + ".tgz";
  assert.equal(published.dist.tarball, url);
  assert.equal(
    digest(await (await request(url)).arrayBuffer()),
    integrity,
    "Download mismatch",
  );
  assert.equal(latest, version, "Unexpected latest tag");
  return true;
}

export function publish(path, run = execFileSync, env = process.env) {
  assert.equal(env.GITHUB_REPOSITORY, "JFusco/brain-ui");
  assert.equal(env.GITHUB_REF, "refs/heads/main");
  assert.equal(env.GITHUB_EVENT_NAME, "push");
  assert.ok(env.ACTIONS_ID_TOKEN_REQUEST_URL);
  run(
    "npm",
    [
      "publish",
      path,
      "--registry=" + registry,
      "--tag=latest",
      "--access=public",
      "--ignore-scripts",
      "--provenance",
      "--fetch-retries=0",
      "--fetch-timeout=60000",
    ],
    { stdio: "inherit", cwd: dirname(path), timeout: 120000 },
  );
}

export async function deliver(
  record,
  path,
  send = publish,
  verify = inspect,
  pause = wait,
) {
  assert.equal(
    digest(readFileSync(path)),
    record.integrity,
    "Unexpected local archive",
  );
  if (await verify(record)) return "Already published and verified";
  // A timeout can mean npm accepted the write. Only retry reads.
  let failure;
  try {
    send(path);
  } catch (error) {
    failure = error;
  }
  // Metadata can arrive minutes before the archive. Count network time too.
  const attempts = 40;
  const interval = 15_000;
  const deadline = performance.now() + attempts * interval;
  let readError;
  for (let i = 0; i < attempts; i++) {
    const remaining = deadline - performance.now();
    if (remaining <= 0) break;
    await pause(Math.min(interval, remaining));
    try {
      if (await verify(record)) return "Public archive verified";
      readError = undefined;
    } catch (error) {
      readError = error;
    }
  }
  throw (
    readError ??
    failure ??
    new Error("Publication unconfirmed. Inspect npm before rerunning.")
  );
}
