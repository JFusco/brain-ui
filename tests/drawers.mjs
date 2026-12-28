import assert from "node:assert/strict";
import { render } from "../scripts/build.mjs";

export async function checkDrawers(page, open, style) {
  const drawer = ".bui-drawer";
  const heading = ".bui-drawer-head";
  const row = ".bui-drawer-row";
  await page.setContent(`<!doctype html>
    <div class="bui-drawer">
      <div class="bui-drawer-head">Activity</div>
      <button class="bui-drawer-row" type="button">Recent changes</button>
    </div>
    <button class="bui-button" type="button">Done</button>`);
  const css = await render(
    '@import "tailwindcss/theme.css" layer(theme); @import "../src/index.css";',
  );
  await page.addStyleTag({ content: css });
  assert.equal((await page.locator(heading).boundingBox())?.height, 58);
  for (const selector of [heading, row])
    assert.equal(await style(selector, "borderWidth"), "0px 0px 1px", selector);
  assert.equal(
    await style(row, "fontFamily"),
    await style(".bui-button", "fontFamily"),
  );
  for (const selector of [drawer, heading, row]) {
    const element = page.locator(selector);
    await element.evaluate((el) => el.setAttribute("hidden", ""));
    assert.equal(await element.boundingBox(), null, selector);
    await element.evaluate((el) => el.removeAttribute("hidden"));
    assert.equal(await style(selector, "display"), "flex", selector);
  }

  for (const [theme, field, selected] of [
    ["default", "rgb(15, 33, 49)", "rgb(21, 54, 75)"],
    ["light", "rgb(255, 255, 255)", "rgb(234, 245, 251)"],
  ]) {
    await open("modules-drawer--" + theme, drawer);
    await page.keyboard.press("Tab");
    assert(await page.locator(row + ":focus-visible").isVisible(), theme);
    assert.equal(await style(row, "outlineStyle"), "solid", theme);
    assert.equal(await style(row, "outlineWidth"), "2px", theme);
    assert.equal(await style(row, "outlineOffset"), "-2px", theme);
    assert.equal(await style(heading, "height"), "58px");
    assert.equal(await style(".bui-drawer-page", "overflowY"), "auto");
    assert.equal(await style(drawer, "backgroundColor"), field);
    await page.locator(heading).hover();
    assert.equal(await style(row, "backgroundColor"), field, theme);
    assert.equal(await style(row, "opacity"), "1", theme);
    await page.locator(row).first().hover();
    assert.equal(await style(row, "backgroundColor"), selected, theme);
    const disabled = row + ":disabled";
    await page.locator(disabled).hover();
    assert(await page.locator(disabled + ":hover").isVisible());
    assert.equal(await style(disabled, "backgroundColor"), field, theme);
    assert.equal(await style(disabled, "opacity"), "0.45", theme);
    await page.emulateMedia({ forcedColors: "active" });
    assert.equal(await style(disabled, "opacity"), "1", theme);
    await page.emulateMedia({ forcedColors: "none" });
  }
}
