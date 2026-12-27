import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { deliver, inspect, publish } from "../scripts/npm-registry.mjs";

const file = "distribution/README.md";
const bytes = readFileSync(file);
const record = {
  version: "1.10.0",
  name: "@jfusco/brain-ui",
  registry: "https://registry.npmjs.org/",
  integrity: "sha512-" + createHash("sha512").update(bytes).digest("base64"),
};
const { name, version, registry, integrity } = record;
const tarball = registry + name + "/-/brain-ui-" + version + ".tgz";
function info() {
  return {
    name,
    "dist-tags": { latest: version },
    versions: {
      "1.9.0": { version: "1.9.0" },
      [version]: {
        name,
        version,
        license: "MIT",
        dist: { integrity, tarball },
      },
    },
  };
}
const request =
  (data, content = bytes) =>
  async (url) => {
    if (url === tarball) return new Response(content);
    expect(url).toBe(registry + "@jfusco%2fbrain-ui");
    return Response.json(data);
  };

test("allow an absent newer version, verify a matching download", async () => {
  const data = info();
  expect(await inspect(record, request(data))).toBe(true);
  delete data.versions[version];
  data["dist-tags"].latest = "1.9.0";
  expect(await inspect(record, request(data))).toBe(false);
  data.time = { [version]: "removed" };
  await expect(inspect(record, request(data))).rejects.toThrow();
});

test.each([
  ["versions", "Invalid registry version metadata"],
  ["time", "Unexpected registry history"],
])("refuse to publish with a null entry in %s", async (field, message) => {
  const data = info();
  data["dist-tags"].latest = "1.9.0";
  delete data.versions[version];
  data.time = {};
  data[field][version] = null;

  const send = vi.fn();
  const verify = (candidate) => inspect(candidate, request(data));
  await expect(verify(record)).rejects.toThrow(message);
  await expect(deliver(record, file, send, verify, vi.fn())).rejects.toThrow(
    message,
  );
  expect(send).not.toHaveBeenCalled();
});

test("fail closed on public conflicts, withdrawal, stale releases or download drift", async () => {
  for (const edit of [
    (data) => (data.versions[version].deprecated = "withdrawn"),
    (data) => (data.versions[version].dist.integrity = "changed"),
    (data) => (data.versions[version].dist.tarball = "https://example.invalid"),
    (data) => (data.versions["1.11.0"] = { version: "1.11.0" }),
    (data) => (data["dist-tags"].latest = "1.9.0"),
    (data) => (data.time = { unpublished: {} }),
    (data) => (data.name = "other"),
  ]) {
    const data = info();
    edit(data);
    await expect(inspect(record, request(data))).rejects.toThrow();
  }
  await expect(inspect(record, request(info(), "tampered"))).rejects.toThrow(
    /Download/,
  );
});

test("never retry a write when the response is lost", async () => {
  const send = vi.fn(() => {
    throw new Error("timeout");
  });
  const verify = vi
    .fn()
    .mockResolvedValueOnce(false)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(true);
  await expect(deliver(record, file, send, verify, vi.fn())).resolves.toMatch(
    /verified/,
  );
  await deliver(record, file, send, verify, vi.fn());
  expect(send).toHaveBeenCalledExactlyOnceWith(file);
});

test("refuse to write on uncertain preflight, bad archive or unconfirmed retry", async () => {
  const send = vi.fn();
  const down = vi.fn().mockRejectedValue(new Error("unavailable"));
  await expect(deliver(record, file, send, down)).rejects.toThrow(
    /unavailable/,
  );
  await expect(deliver(record, "package.json", send, down)).rejects.toThrow(
    /archive/,
  );
  expect(send).not.toHaveBeenCalled();
  await expect(
    deliver(record, file, send, () => false, vi.fn()),
  ).rejects.toThrow(/unconfirmed/);
  expect(send).toHaveBeenCalledTimes(1);
});

test("bound npm itself to a single write on the trusted runner", () => {
  const run = vi.fn();
  const archive = "/tmp/fixture.tgz";
  const env = {
    GITHUB_REF: "refs/heads/main",
    GITHUB_REPOSITORY: "JFusco/brain-ui",
    GITHUB_EVENT_NAME: "push",
    ACTIONS_ID_TOKEN_REQUEST_URL: "https://example.invalid",
  };
  expect(() =>
    publish(archive, run, { ...env, GITHUB_EVENT_NAME: "workflow_dispatch" }),
  ).toThrow();
  expect(run).not.toHaveBeenCalled();
  publish(archive, run, env);
  expect(run).toHaveBeenCalledExactlyOnceWith(
    "npm",
    [
      "publish",
      archive,
      "--registry=" + registry,
      "--tag=latest",
      "--access=public",
      "--ignore-scripts",
      "--provenance",
      "--fetch-retries=0",
      "--fetch-timeout=60000",
    ],
    { cwd: "/tmp", stdio: "inherit", timeout: 120000 },
  );
});
