import { expect, userEvent, within } from "storybook/test";
import { block, frame, toggle } from "./controls.js";
export default {
  title: "Primitives/Switch",
  render: ({ checked, disabled }) =>
    block("catalog", toggle("Show totals", checked, disabled)),
};
export const Overview = {
  render: () => {
    const root = frame(
      "Switches",
      "Primitives",
      "Click a switch or press Space to change a setting.",
    );
    root.append(
      block(
        "stage",
        toggle("Show project totals", true),
        toggle("Compact rows"),
        toggle("Show archived projects", false, true),
        toggle("Show project names", true, true),
      ),
    );
    return root;
  },
};
export const Off = { args: { checked: false } };
export const On = { args: { checked: true } };
export const DisabledOff = { args: { disabled: true } };
export const DisabledOn = { args: { checked: true, disabled: true } };
export const Keyboard = {
  async play({ canvasElement }) {
    const input = within(canvasElement).getByRole("switch", {
      name: "Show totals",
    });
    input.focus();
    await userEvent.keyboard(" ");
    await expect(input).toBeChecked();
    await userEvent.keyboard(" ");
    await expect(input).not.toBeChecked();
  },
};
