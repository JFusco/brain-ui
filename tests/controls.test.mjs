import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { render } from "../scripts/build.mjs";
test("offline consumers can use the controls without preflight or scanning", async () => {
  const css = await render(
    '@import "tailwindcss/theme.css" layer(theme); @import "../src/index.css";',
  );
  assert.match(css, /\.bui-button\s*\{/);
  for (const part of [
    ".bui-actions",
    ".bui-progress",
    ".bui-segments",
    ".bui-switch",
    ".bui-select",
    ".bui-link",
    ".bui-disclosure",
    ".bui-dropdown",
    ".bui-spinner",
    ".bui-indicator",
    ".bui-enter",
    ".bui-placeholder",
    ".bui-status",
    ":focus-visible",
    ":disabled",
    ":hover",
    "prefers-reduced-motion",
    "forced-colors",
    "data-variant",
    "outline-color: var(--color-bui-action-focus)",
    "font-size: var(--text-bui-label)",
    "background-color: var(--color-bui-accent)",
  ])
    assert.ok(css.includes(part), part);
  assert.doesNotMatch(css, /@apply|@theme|@import|::file-selector-button/);
  for (const metric of [
    "height: 38px",
    "inset: 10px",
    "end: 32px",
    "icon: 18px",
  ])
    assert.ok(css.includes("--spacing-bui-control-" + metric));
});
test("switches respect native hidden without preflight", async () => {
  const css = await render(
    '@import "tailwindcss/theme.css" layer(theme); @import "../src/index.css";',
  );
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(
      '<input type="checkbox" role="switch" aria-label="Show totals" class="bui-switch" hidden>',
    );
    await page.addStyleTag({ content: css });
    const input = page.locator(".bui-switch");
    assert.equal(await input.boundingBox(), null);
    await input.evaluate((el) => {
      el.hidden = false;
    });
    assert.equal(
      await input.evaluate((el) => getComputedStyle(el).display),
      "inline-flex",
    );
    await input.focus();
    await page.keyboard.press("Space");
    assert.ok(await input.isChecked());
    await input.evaluate((el) => {
      el.hidden = true;
    });
    assert.equal(await input.boundingBox(), null);
  } finally {
    await browser.close();
  }
}, 30000);

test("package exposes only tracked CSS entries", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.deepEqual(Object.keys(pkg.exports), [
    ".",
    "./tokens.css",
    "./button.css",
    "./patterns.css",
  ]);
  for (const path of Object.values(pkg.exports)) {
    assert.match(path, /^\.\/src\/[a-z]+\.css$/);
    assert.doesNotMatch(
      readFileSync(path, "utf8"),
      /url\(|@import\s+["']tailwindcss|\[\d+px\]/,
    );
  }
});

test("Vite builds the public contract with Tailwind preflight", async () => {
  const { build } = await import("vite");
  const { default: tailwind } = await import("@tailwindcss/vite");
  const { output } = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [tailwind()],
    build: {
      write: false,
      cssMinify: false,
      rolldownOptions: { input: "examples/index.html" },
    },
  });
  const css = output.find((entry) => entry.fileName.endsWith(".css")).source;
  assert.match(css, /\.bui-button/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.match(css, /grid-template-columns: repeat\(2,/);
  assert.doesNotMatch(css, /@apply|@theme|@import/);
}, 30000);

test("host button hooks reuse both variants without scanning", async () => {
  const css = await render(
    '@import "tailwindcss/theme.css" layer(theme); @import "../src/index.css"; .host { @apply bui-action; } .host.primary { @apply bui-primary; }',
  );
  assert.match(css, /\.host\s*\{[^}]*--color-bui-action\)/);
  assert.match(css, /\.host\.primary\s*\{[^}]*--color-bui-accent\)/);
  assert.match(
    css.slice(css.indexOf(".host.primary")),
    /--color-bui-action-highlight\)/,
  );
});
