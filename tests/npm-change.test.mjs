import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";
import { classify } from "../scripts/npm-policy.mjs";

function sample(version, css, notes = "Fix a typo.") {
  return {
    pin: { version },
    files: {
      "src/button.css": Buffer.from(css),
      "CHANGELOG.md": Buffer.from("## " + version + "\n\n" + notes),
    },
  };
}

test.each([".bui-switch", "@utility bui-stack", "--color-bui-bg: red;"])(
  "enforce version floors for %s",
  (name) => {
    const old = sample("1.2.3", "");
    const next = sample("1.3.0", name);
    expect(classify(old, next)).toBe("1.3.0");
    expect(() => classify(old, sample("1.2.4", name))).toThrow(/minor/);
    expect(() => classify(next, sample("1.4.0", "/* " + name + " */"))).toThrow(
      /major/,
    );
    expect(classify(next, sample("2.0.0", ""))).toBe("2.0.0");
  },
);

test.each([
  ".bui-segments .bui-button { color: blue; }",
  ".bui-segments { gap: 0; .bui-button {} }",
  ".bui-toolbar :is(.bui-link, .bui-button) {}",
])("protect a standalone class referenced by %s", (contextualRule) => {
  const old = sample("1.2.3", ".bui-button { color: red; } " + contextualRule);
  const css = ".bui-btn { color: red; } " + contextualRule;
  expect(() => classify(old, sample("1.3.0", css))).toThrow(/major/);
  expect(classify(old, sample("2.0.0", css))).toBe("2.0.0");
});

test.each([".wrap .bui-sample", ".bui-button.bui-sample"])(
  "detect contextual names in %s",
  (selector) => {
    const old = sample("1.2.3", selector + " {}");
    expect(() => classify(old, sample("1.2.4", ".bui-button {}"))).toThrow(
      /major/,
    );
  },
);

test("protect individual CSS exports when a class moves", () => {
  const old = sample("1.2.3", ".bui-action {}");
  old.files["src/patterns.css"] = Buffer.from("");
  const next = sample("1.2.4", "");
  next.files["src/patterns.css"] = old.files["src/button.css"];
  expect(() => classify(old, next)).toThrow(/major/);
});

test("reject missing notes, empty releases and nonsequential versions", () => {
  const old = sample("1.2.3", "a");
  for (const version of ["1.2.3", "1.2.1", "1.2.5", "2.1.0"])
    expect(() => classify(old, sample(version, "b"))).toThrow();
  expect(() => classify(old, sample("1.2.4", "a"))).toThrow();
  expect(() => classify(old, sample("1.2.4", "b", " "))).toThrow();
  expect(classify(old, sample("1.2.4", "b"))).toBe("1.2.4");
});

test("require visible notes in the first changelog section", () => {
  const old = sample("1.2.3", "a");
  const olderSection = "\n\n## 1.2.3\n\nOld notes.";
  const comment = "<!-- TODO -->";
  expect(() =>
    classify(old, sample("1.2.4", "b", comment + olderSection)),
  ).toThrow(/CHANGELOG\.md/);
  const notes = comment + "\n\nFix a typo." + olderSection;
  expect(classify(old, sample("1.2.4", "b", notes))).toBe("1.2.4");
});

test("prepare and recheck a committed release in an isolated history", () => {
  const root = mkdtempSync(join(tmpdir(), "css-release-"));
  const cwd = join(root, "fixture");
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
  );
  env.HOME = env.XDG_CONFIG_HOME = root;
  env.GIT_CONFIG_GLOBAL = devNull;
  env.GIT_CONFIG_NOSYSTEM = "1";
  const run = (file, ...args) =>
    execFileSync(file, args, {
      cwd,
      env,
      encoding: "utf8",
      stdio: "pipe",
    }).trim();
  const git = (...args) => run("git", ...args);
  const cli = (...args) =>
    run(process.execPath, resolve("scripts/npm-change.mjs"), ...args);
  const write = (file, text) => writeFileSync(join(cwd, file), text);
  function commit() {
    git("add", ".");
    git(
      "-c",
      "user.name=Fixture",
      "-c",
      "user.email=fixture@example.invalid",
      "commit",
      "-m",
      "test: record sample",
    );
    return git("rev-parse", "HEAD");
  }
  function source(version) {
    const { name, exports, peerDependencies } = JSON.parse(
      readFileSync("package.json"),
    );
    write(
      "package.json",
      JSON.stringify({
        name,
        exports,
        peerDependencies,
        private: true,
        version,
      }),
    );
    write("CHANGELOG.md", "## " + version + "\n\nAdjust the sample.");
    write("src/button.css", "/* " + version + " */");
  }
  try {
    mkdirSync(cwd);
    git("init");
    for (const dir of ["src", "distribution", "releases"])
      mkdirSync(join(cwd, dir));
    for (const file of ["index", "tokens", "patterns"])
      write("src/" + file + ".css", "");
    write("distribution/LICENSE", "MIT License\n");
    write("distribution/README.md", "Sample");
    source("1.0.0");
    const base = commit();
    write("README.md", "Notes");
    commit();
    expect(cli("check", base)).toMatch(/No package/);
    source("1.0.1");
    expect(() => cli("prepare")).toThrow(/Commit the inputs/);
    commit();
    expect(() => cli("check", base)).toThrow(/new release record/);
    const record = cli("prepare");
    expect(record).toBe("releases/1.0.1.json");
    commit();
    expect(cli("check", base)).toBe("Verified 1.0.1");
    expect(() => cli("prepare")).toThrow(/EEXIST/);
    write("distribution/README.md", "Changed later");
    commit();
    expect(() => cli("check", base)).toThrow(/Stale source/);
    write("releases/1.0.0.json", "{}");
    commit();
    expect(() => cli("check", base)).toThrow(/new release record/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30000);
