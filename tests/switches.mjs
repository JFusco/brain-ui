import assert from "node:assert/strict";

export async function checkSwitches(page, open) {
  await open("primitives-switch--overview", ".bui-switch");
  const switches = page.getByRole("switch");
  const toggle = switches.nth(1);
  await toggle.focus();
  const travel = () =>
    toggle.evaluate(
      (input) => getComputedStyle(input, "::before").marginInlineStart,
    );
  const initial = await travel();
  await page.keyboard.press("Space");
  assert(await toggle.isChecked());
  await toggle.evaluate(async (input) => {
    getComputedStyle(input, "::before").marginInlineStart;
    const transitions = input.getAnimations({ subtree: true });
    if (!transitions.length) throw Error("No switch transition");
    await Promise.all(transitions.map((t) => t.finished));
  });
  assert.notEqual(await travel(), initial);
  assert(await switches.nth(2).isDisabled());
  assert(await switches.nth(3).isChecked());
  await open("motion-transitions--button-bar", ".bui-indicator");
  const moved = await page.evaluate(() => {
    const marker = document.querySelector(".bui-indicator");
    const [a, b] = document.querySelectorAll(".bui-segments button");
    const start = marker.getBoundingClientRect().x;
    const label = b.getBoundingClientRect().x;
    b.click();
    const [slide] = marker.getAnimations();
    if (slide.effect.getTiming().duration !== 180)
      throw Error("Incorrect glide timing");
    slide.pause();
    slide.currentTime = slide.effect.getTiming().duration / 4;
    const mid = marker.getBoundingClientRect().x;
    const stable = label === b.getBoundingClientRect().x;
    a.click();
    const reverse = marker.getBoundingClientRect().x;
    return stable && mid > start && mid < label && Math.abs(mid - reverse) < 1;
  });
  assert(
    moved,
    "The indicator must reverse from its visible position without moving either label",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByText("By client").click();
  assert.equal(
    await page
      .locator(".bui-indicator")
      .evaluate((el) => el.getAnimations().length),
    0,
  );
  await open("primitives-switch--off", ".bui-switch");
  const input = page.getByRole("switch");
  await input.click();
  assert(await input.isChecked());
  assert.equal(
    await input.evaluate(
      (i) => getComputedStyle(i, "::before").transitionDuration,
    ),
    "0s",
  );
  await input.evaluate((i) => {
    i.dir = "rtl";
  });
  assert.equal(
    parseFloat(
      await input.evaluate((i) => getComputedStyle(i, "::before").marginRight),
    ),
    parseFloat(
      await input.evaluate((i) => getComputedStyle(i, "::before").width),
    ),
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
}
