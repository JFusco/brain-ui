import assert from "node:assert/strict";

export async function checkModals(page, open) {
  for (const [mode, focusColor] of [
    ["default", "rgb(152, 230, 255)"],
    ["light", "rgb(11, 101, 144)"],
  ]) {
    await open("modules-modal--" + mode, ".catalog > .bui-button");
    const trigger = page.getByRole("button", { name: "View notes" });
    const dialog = page.getByRole("dialog", { name: "Release notes" });
    const panel = page.locator(".bui-modal");
    const close = page.getByRole("button", { name: "Close" });
    const transitions = (waitForFinish = false) =>
      panel.evaluate(async (el, waitForFinish) => {
        const animations = el
          .getAnimations({ subtree: true })
          .filter(
            (animation) =>
              animation instanceof CSSTransition &&
              animation.effect.target === el &&
              (animation.effect.pseudoElement === null ||
                animation.effect.pseudoElement === "::backdrop"),
          );
        const properties = { panel: [], backdrop: [] };
        for (const { effect, transitionProperty } of animations) {
          const surface =
            effect.pseudoElement === "::backdrop" ? "backdrop" : "panel";
          properties[surface].push(transitionProperty);
        }
        if (waitForFinish)
          await Promise.all(animations.map((animation) => animation.finished));
        return properties;
      }, waitForFinish);
    await trigger.click();
    const entry = await transitions(true);
    assert(entry.panel.includes("transform"), `${mode} panel entry movement`);
    assert(entry.panel.includes("opacity"), `${mode} panel entry opacity`);
    assert(
      entry.backdrop.includes("opacity"),
      `${mode} backdrop entry opacity`,
    );
    await dialog.waitFor();
    assert(await close.evaluate((el) => el === document.activeElement));
    const body = dialog.locator(".bui-modal-body");
    await page.keyboard.press("Tab");
    assert.deepEqual(
      await body.evaluate((el) => {
        const { outlineStyle, outlineWidth, outlineOffset, outlineColor } =
          getComputedStyle(el);
        return {
          focused:
            el === document.activeElement && el.matches(":focus-visible"),
          outlineStyle,
          outlineWidth,
          outlineOffset,
          outlineColor,
        };
      }),
      {
        focused: true,
        outlineStyle: "solid",
        outlineWidth: "2px",
        outlineOffset: "-2px",
        outlineColor: focusColor,
      },
      `${mode} modal body focus outline`,
    );
    await page.keyboard.press("End");
    await page.waitForFunction(
      () => document.querySelector(".bui-modal-body").scrollTop > 0,
    );
    assert(
      await close.evaluate(
        (el) =>
          el.getBoundingClientRect().top >= 0 &&
          el.getBoundingClientRect().bottom <= innerHeight,
      ),
    );
    await page.keyboard.press("Escape");
    const exit = await transitions(true);
    assert(exit.panel.includes("transform"), `${mode} panel exit movement`);
    assert(exit.panel.includes("opacity"), `${mode} panel exit opacity`);
    assert(exit.backdrop.includes("opacity"), `${mode} backdrop exit opacity`);
    assert(exit.panel.includes("display"), `${mode} panel exit display`);
    assert.equal(await panel.boundingBox(), null);
    assert(await trigger.evaluate((el) => el === document.activeElement));
    await page.emulateMedia({
      reducedMotion: "reduce",
      forcedColors: "active",
    });
    await trigger.click();
    const noTransitions = { panel: [], backdrop: [] };
    assert.deepEqual(
      await transitions(),
      noTransitions,
      `${mode} reduced-motion entry`,
    );
    await close.click();
    assert.deepEqual(
      await transitions(),
      noTransitions,
      `${mode} reduced-motion exit`,
    );
    assert.equal(await panel.boundingBox(), null);
    await page.emulateMedia({
      reducedMotion: "no-preference",
      forcedColors: "none",
    });
  }
}
