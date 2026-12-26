import assert from "node:assert/strict";
export async function checkFields(page, open) {
  await open("modules-dropdown--closed", ".bui-dropdown");
  const trigger = page.locator(".bui-dropdown summary");
  await trigger.focus();
  await page.keyboard.press("Enter");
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
  await open("primitives-link--in-page", ".bui-link");
  await page.locator(".bui-link").focus();
  await page.keyboard.press("Enter");
  await page.locator("#saved-projects:focus").waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open("primitives-loading--spinner", ".bui-spinner");
  assert.equal(
    await page
      .locator(".bui-spinner")
      .evaluate((i) => getComputedStyle(i).animationName),
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
}
