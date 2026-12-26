import { expect, userEvent, within } from "storybook/test";
import page from "./index.html?raw";

export default {
  title: "Controls/Button",
  argTypes: {
    variant: { control: "radio", options: ["standard", "primary"] },
    disabled: { control: "boolean" },
    label: { control: "text" },
  },
  args: { variant: "standard", disabled: false, label: "View details" },
  parameters: { layout: "centered" },
  render: ({ variant, disabled, label }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bui-button";
    if (variant === "primary") button.dataset.variant = "primary";
    button.disabled = disabled;
    button.textContent = label;
    return button;
  },
};
export const Overview = {
  parameters: { layout: "fullscreen", controls: { disable: true } },
  async play({ canvasElement }) {
    const [first, locked, next, last] =
      within(canvasElement).getAllByRole("button");
    await expect(locked).toBeDisabled();
    await expect(last).toBeDisabled();
    first.focus();
    await userEvent.tab();
    await expect(next).toHaveFocus();
    await expect(next).toHaveAccessibleName("Save changes");
    await expect(getComputedStyle(next).outlineStyle).toBe("solid");
    await expect(getComputedStyle(next).backgroundColor).not.toBe(
      getComputedStyle(first).backgroundColor,
    );
  },
  render: () =>
    new DOMParser().parseFromString(page, "text/html").querySelector("main"),
};
export const Standard = {};
export const Primary = { args: { variant: "primary", label: "Save changes" } };
export const StandardDisabled = { args: { disabled: true } };
export const Compact = {
  ...Overview,
  async play(context) {
    await Overview.play(context);
    const main = context.canvasElement.querySelector("main");
    await expect(main.clientWidth).toBeLessThan(640);
    await expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
export const PrimaryDisabled = { args: { ...Primary.args, disabled: true } };
