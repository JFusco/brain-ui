import { busy } from "./fields.js";
import { message, loading, block } from "./controls.js";
export default { title: "Primitives/Loading" };
function preview(part) {
  const state = block("stack", message("Loading projects…"), block(part));
  state.setAttribute("role", "status");
  return block("catalog", state);
}
export const Progress = {
  render: () => preview("bui-progress"),
};
export const Placeholder = {
  render: () => preview("bui-placeholder medium"),
};
export const Reading = {
  render: () => block("catalog", loading("Loading projects…")),
};
export const Spinner = { render: () => block("catalog", busy()) };
