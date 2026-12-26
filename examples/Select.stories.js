import { block } from "./controls.js";
import { selectField } from "./fields.js";
import { expect, within, userEvent } from "storybook/test";
export default {
  title: "Primitives/Select",
  render: ({ state }) => block("catalog", selectField(state)),
};
export const Empty = {};
export const Selected = { args: { state: "selected" } };
export const Loading = { args: { state: "loading" } };
export const Disabled = { args: { state: "disabled" } };
export const Invalid = {
  args: { state: "invalid" },
  async play({ canvasElement }) {
    const input = within(canvasElement).getByRole("combobox", {
      name: "Project",
    });
    await expect(input).toHaveAccessibleDescription(
      "Choose a project to continue.",
    );
    await userEvent.selectOptions(input, "Atlas");
    await expect(input).toHaveValue("Atlas");
    await expect(input).not.toHaveAttribute("aria-describedby");
    await expect(
      within(canvasElement).getByText("Choose a project to continue."),
    ).not.toBeVisible();
    await expect(input).toHaveAttribute("aria-invalid", "false");
    await userEvent.selectOptions(input, "");
  },
};
