import { block } from "./controls.js";
import { disclosure } from "./fields.js";
export default {
  title: "Primitives/Disclosure",
  render: ({ open }) => block("catalog", disclosure(open)),
};
export const Collapsed = {};
export const Expanded = { args: { open: true } };
