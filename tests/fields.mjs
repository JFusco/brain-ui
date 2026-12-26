import assert from "node:assert/strict";
export async function checkFields(page, open) {
  await open("modules-dropdown--ready", "select.bui-select");
  const sort = page.getByRole("combobox", { name: "Sort projects" });
  assert.equal(
    await sort.evaluate(
      (el) => el instanceof HTMLSelectElement && !el.multiple && el.size <= 1,
    ),
    true,
  );
  assert.deepEqual(await sort.locator("option").allTextContents(), [
    "Name",
    "Last capture",
    "Saved lessons",
  ]);
  assert.equal(await sort.inputValue(), "Name");
  await sort.focus();
  await page.keyboard.press("l");
  assert.equal(await sort.inputValue(), "Last capture");
  assert(await sort.evaluate((el) => document.activeElement === el));
  await open("modules-dropdown--selected", "select.bui-select");
  assert.equal(await sort.inputValue(), "Last capture");
  await open("modules-dropdown--disabled", "select.bui-select");
  assert(await sort.isDisabled());
  await open("modules-project-controls--overview", "select.bui-select");
  assert.equal(await page.getByRole("combobox").count(), 2);
  assert.equal(await page.locator(".bui-dropdown, [role=listbox]").count(), 0);
  await sort.selectOption("Saved lessons");
  assert.equal(await sort.inputValue(), "Saved lessons");
  assert.equal(
    await page
      .getByRole("combobox", { name: "Project", exact: true })
      .inputValue(),
    "Beacon",
  );
  // Preserve the published command disclosure CSS for existing consumers.
  await page.evaluate(() => {
    const commands = document.createElement("details");
    commands.className = "bui-dropdown";
    commands.innerHTML =
      '<summary>Actions<svg aria-hidden="true"></svg></summary><div><button class="bui-button">Refresh</button></div>';
    document.body.append(commands);
  });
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
  const icon = trigger.locator("svg");
  assert.equal(
    await icon.evaluate(async (el) => {
      await Promise.all(
        el.getAnimations().map((animation) => animation.finished),
      );
      return getComputedStyle(el).rotate;
    }),
    "180deg",
  );
  await page.keyboard.press("Tab");
  assert.deepEqual(
    await panel
      .locator("button")
      .evaluate((el) => [
        el === document.activeElement,
        ["flow-start", "flex-start", "start"].includes(
          getComputedStyle(el).justifyContent,
        ),
      ]),
    [true, true],
  );
  await trigger.press("Enter");
  assert(await panel.isHidden());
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
