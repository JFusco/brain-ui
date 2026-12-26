import { block } from "./controls.js";
import { link } from "./fields.js";
export default { title: "Primitives/Link" };
export const InPage = { render: () => block("catalog", link()) };
