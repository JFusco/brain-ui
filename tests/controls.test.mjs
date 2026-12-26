import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "../scripts/build.mjs";
test("offline consumers can use the controls without preflight or scanning", async () => {
  const css = await render(
    '@import "tailwindcss/theme.css" layer(theme); @import "../src/index.css";',
  );
  assert.match(css, /\.bui-button\s*\{/);
  for (const part of [
    ":focus-visible",
    ":disabled",
    ":hover",
    "prefers-reduced-motion",
    "data-variant",
    "outline-color: var(--color-action-focus)",
    "font-size: var(--text-label)",
    "background-color: var(--color-accent)",
  ])
    assert.ok(css.includes(part), part);
  assert.doesNotMatch(css, /@apply|@theme|@import|::file-selector-button/);
  for (const metric of [
    "height: 38px",
    "inset: 10px",
    "end: 32px",
    "icon: 18px",
  ])
    assert.ok(css.includes("--spacing-control-" + metric));
});
test("package exposes only tracked CSS entries", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.deepEqual(Object.keys(pkg.exports), [
    ".",
    "./tokens.css",
    "./button.css",
  ]);
  for (const path of Object.values(pkg.exports)) {
    assert.match(path, /^\.\/src\/[a-z]+\.css$/);
    assert.doesNotMatch(
      readFileSync(path, "utf8"),
      /url\(|@import\s+["']tailwindcss|\[\d+px\]/,
    );
  }
});
