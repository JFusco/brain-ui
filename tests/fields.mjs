import assert from "node:assert/strict";
export async function checkFields(page, open) {
  await open("modules-dropdown--closed", ".bui-dropdown");
  const trigger = page.locator(".bui-dropdown summary");
  const panel = page.locator(".bui-dropdown > div");
  const panelStyle = () =>
    panel.evaluate((el) => {
      const css = getComputedStyle(el);
      return [css.display, css.boxSizing];
    });
  assert.equal((await panelStyle())[0], "none");
  assert(await panel.isHidden());
  await trigger.focus();
  await page.keyboard.press("Tab");
  assert(!(await panel.evaluate((el) => el.contains(document.activeElement))));
  await trigger.focus();
  await page.keyboard.press("Enter");
  assert.deepEqual(await panelStyle(), ["grid", "border-box"]);
  await page.keyboard.press("Tab");
  assert(
    await page
      .getByRole("button", { name: "Name", exact: true })
      .evaluate((i) => i === document.activeElement),
  );
  await page.keyboard.press("Escape");
  assert(
    await trigger.evaluate(
      (i) => i === document.activeElement && !i.parentElement.open,
    ),
  );
  assert(await panel.isHidden());
  await trigger.click();
  await page.getByRole("button", { name: "Last capture" }).click();
  await page.getByText("Sorted by last capture").waitFor();
  await open("primitives-disclosure--collapsed", ".bui-disclosure");
  const summary = page.locator(".bui-disclosure summary");
  await summary.focus();
  await page.keyboard.press("Space");
  const body = page.locator(".bui-disclosure p");
  assert(await body.isVisible());
  await page.keyboard.press("Enter");
  assert(await body.isHidden());
  await open("primitives-select--loading", ".bui-select");
  assert(await page.getByRole("combobox").isDisabled());
  const field = page.locator(".bui-select");
  for (const dir of ["ltr", "rtl"]) {
    const metrics = await field.evaluate((el, dir) => {
      el.parentElement.dir = dir;
      const css = getComputedStyle(el);
      const icon = el.nextElementSibling.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const center = icon.left + icon.width / 2;
      return [
        icon.width,
        parseFloat(css.paddingInlineEnd),
        dir === "ltr" ? box.right - center : center - box.left,
        icon.top + icon.height / 2 - box.top - box.height / 2,
      ];
    }, dir);
    assert.deepEqual(metrics, [18, 32, 16, 0]);
  }
  await page.emulateMedia({ forcedColors: "active" });
  assert(await page.locator(".bui-select-wrap svg").isHidden());
  assert.equal(
    await field.evaluate((el) => getComputedStyle(el).appearance),
    "auto",
  );
  await page.emulateMedia({ forcedColors: "none" });
  await open("primitives-link--in-page", ".bui-link");
  await page.locator(".bui-link").focus();
  await page.keyboard.press("Enter");
  await page.locator("#saved-projects:focus").waitFor();
  await page.emulateMedia({
    reducedMotion: "no-preference",
    forcedColors: "none",
  });
  await open("primitives-loading--spinner", ".bui-spinner");
  const spinner = page.locator(".bui-spinner");
  assert.equal(
    await spinner.evaluate((i) => getComputedStyle(i).animationName),
    "spin",
  );
  await page.emulateMedia({ forcedColors: "active" });
  assert.deepEqual(
    await spinner.evaluate((i) => {
      const css = getComputedStyle(i);
      return [css.forcedColorAdjust, css.borderInlineEndColor, css.boxSizing];
    }),
    ["none", "rgba(0, 0, 0, 0)", "border-box"],
  );
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "none" });
  assert.equal(
    await page
      .locator(".bui-spinner")
      .evaluate((i) => getComputedStyle(i).animationName),
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
}
