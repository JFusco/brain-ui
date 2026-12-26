import { block } from "./controls.js";
import { dropdown } from "./fields.js";
export default {
  title: "Modules/Dropdown",
  render: ({ open }) => block("catalog", dropdown(open)),
};
export const Closed = {};
export const Open = { args: { open: true } };
