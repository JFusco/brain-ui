import { checkFields } from "./fields.mjs";
import { checkSwitches } from "./switches.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve("dist/storybook");
const entries = JSON.parse(readFileSync(resolve(root, "index.json"))).entries;
assert.deepEqual(
  [
    ...new Set(
      Object.values(entries).map((entry) => entry.title.split("/")[0]),
    ),
  ],
  ["Styleguide", "Primitives", "Modules", "Pages", "Motion"],
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 680 } });
  const failures = [];
  page.on("pageerror", (e) => failures.push(e.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const file = resolve(root, "." + url.pathname);
    if (
      url.origin !== "http://localhost:6006" ||
      !file.startsWith(root + "/") ||
      !existsSync(file)
    )
      return route.abort();
    return route.fulfill({ path: file });
  });
  async function open(id, selector) {
    assert.equal(entries[id]?.type, "story", id);
    await page.goto(
      "http://localhost:6006/iframe.html?id=" + id + "&viewMode=story",
    );
    await page.locator(selector).first().waitFor({ timeout: 10000 });
    assert(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      id,
    );
  }
  const style = (selector, key) =>
    page
      .locator(selector)
      .first()
      .evaluate((node, k) => getComputedStyle(node)[k], key);
  for (const state of [
    "populated",
    "empty",
    "partial",
    "loading",
    "unavailable",
    "recovery",
  ])
    assert(entries["pages-lessons--" + state]);
  await open("styleguide-foundations--light", ".light-example");
  assert.equal(await style(".bui-select", "colorScheme"), "light");
  assert.equal(
    await style(".bui-select", "backgroundColor"),
    "rgb(255, 255, 255)",
  );
  assert.equal(
    await style("[data-variant=primary]", "backgroundColor"),
    "rgb(16, 107, 85)",
  );
  for (const theme of ["default", "light"]) {
    await open("modules-drawer--" + theme, ".bui-drawer");
    const row = page.locator(".bui-drawer-row").first();
    await row.focus();
    assert.equal(await style(".bui-drawer-head", "height"), "58px");
    assert.equal(await style(".bui-drawer-page", "overflowY"), "auto");
    assert.equal(
      await style(".bui-drawer", "backgroundColor"),
      theme === "default" ? "rgb(15, 33, 49)" : "rgb(255, 255, 255)",
    );
  }
  await checkSwitches(page, open);
  await checkFields(page, open);
  await open("motion-transitions--button-bar", ".bui-segments");
  assert.equal(await style(".bui-indicator", "borderTopWidth"), "1px");
  assert.equal(
    await style(".bui-indicator", "borderTopColor"),
    "rgb(157, 234, 202)",
  );
  const save = page.getByRole("button", { name: "Save changes" });
  const cancel = page.getByRole("button", { name: "Cancel" });
  await cancel.focus();
  await page.keyboard.press("Tab");
  assert(await save.evaluate((el) => el.matches(":focus-visible")));
  const primary = '.bui-button[data-variant="primary"]';
  const color = await style(primary, "backgroundColor");
  await save.hover();
  await save.evaluate(async (el) => {
    getComputedStyle(el).backgroundColor;
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  assert.notEqual(await style(primary, "backgroundColor"), color);
  await page.keyboard.press("Enter");
  assert(await page.getByRole("button", { name: "Saving…" }).isDisabled());
  await cancel.click();
  await page.getByText("Changes cancelled").waitFor();
  assert(await save.isEnabled());
  await save.click();
  await page.getByText("Changes saved").waitFor();
  await open("modules-feedback--unavailable", ".bui-actions button");
  await page.getByRole("button", { name: "Retry" }).click();
  assert(
    await page
      .getByRole("status")
      .evaluate((node) => node === document.activeElement),
  );
  await open("primitives-loading--reading", ".bui-progress");
  assert.equal(await style(".bui-progress", "animationName"), "bui-progress");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await style(".bui-progress", "animationName"), "none");
  assert.equal(await style(".bui-placeholder", "animationName"), "none");
  await open("motion-transitions--loading-to-content", ".bui-enter");
  await page.getByText("4 projects loaded").waitFor();
  assert.equal(await style(".bui-enter", "animationName"), "none");
  await page.emulateMedia({
    forcedColors: "active",
    reducedMotion: "no-preference",
  });
  await open("primitives-button--standard-disabled", "button:disabled");
  assert.equal(await style("button", "opacity"), "1");
  await open("motion-transitions--button-bar", ".bui-indicator");
  assert.equal(await style(".bui-indicator", "forcedColorAdjust"), "none");
  assert.equal(
    await style(".bui-indicator", "backgroundColor"),
    "rgba(0, 0, 0, 0)",
  );
  assert.equal(await style(".bui-indicator", "borderTopWidth"), "2px");
  await open("primitives-loading--progress", ".bui-progress");
  assert.equal(await style(".bui-progress", "forcedColorAdjust"), "none");
  assert.equal(await style(".bui-progress", "animationName"), "none");
  await open("primitives-switch--overview", ".bui-switch:disabled");
  assert.equal(await style(".bui-switch:disabled", "opacity"), "1");
  await open("primitives-loading--placeholder", ".bui-placeholder");
  assert.equal(await style(".bui-placeholder", "borderTopWidth"), "1px");
  assert.deepEqual(failures, []);
  console.log(
    "PASS built Storybook, keyboard, hover, saving, cancel, compact, reduced motion and forced colors",
  );
} finally {
  await browser.close();
}
