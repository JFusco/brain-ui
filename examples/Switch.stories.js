import { expect, within, userEvent } from "storybook/test";
import { viewSwitch } from "./controls.js";
export default {
  title: "Modules/View switch",
  parameters: { layout: "centered" },
};
export const ByProject = {
  render: () => viewSwitch(["By project", "By client"]),
  async play({ canvasElement }) {
    const [first, last] = within(canvasElement).getAllByRole("button");
    await expect(first).toHaveAttribute("aria-pressed", "true");
    last.focus();
    await userEvent.keyboard("{Enter}");
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(first);
  },
};
