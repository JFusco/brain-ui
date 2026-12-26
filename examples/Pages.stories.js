import { expect, userEvent, within, waitFor } from "storybook/test";
import { lessons } from "./fixtures.js";
export default {
  title: "Pages/Lessons",
  render: ({ state }) => lessons(state),
};
export const Populated = {
  args: { state: "ready" },
  async play({ canvasElement }) {
    const ui = within(canvasElement);
    await waitFor(() => expect(ui.getByText("12,408")).toBeVisible());
    await expect(ui.getAllByRole("listitem")).toHaveLength(4);
  },
};
export const Loading = { args: { state: "loading" } };
export const Empty = { args: { state: "empty" } };
export const Partial = { args: { state: "partial" } };
export const Unavailable = { args: { state: "unavailable" } };
export const Recovery = {
  ...Unavailable,
  async play({ canvasElement }) {
    const ui = within(canvasElement);
    await userEvent.click(ui.getByRole("button", { name: "Retry" }));
    await expect(ui.getByRole("status")).toHaveTextContent("Loading lessons");
    await waitFor(() => expect(ui.getByText("12,408")).toBeVisible(), {
      timeout: 5000,
    });
    await expect(ui.getByRole("heading", { name: "Lessons" })).toHaveFocus();
  },
};
