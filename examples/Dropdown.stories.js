import { block } from "./controls.js";
import { dropdown } from "./fields.js";
export default {
  title: "Modules/Dropdown",
  render: ({ state }) => block("catalog", dropdown(state)),
};
export const Ready = {};
export const Selected = { args: { state: "selected" } };
export const Disabled = { args: { state: "disabled" } };
