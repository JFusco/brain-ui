import { frame, loading, block } from "./controls.js";
export default { title: "Primitives/Loading" };
export const Progress = {
  render: () => block("catalog", block("bui-progress")),
};
export const Placeholder = {
  render: () => block("catalog", block("bui-placeholder medium")),
};
export const Reading = {
  render: () => block("catalog", loading("Loading projects…")),
};
