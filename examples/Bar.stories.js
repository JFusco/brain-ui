import { actions, block, frame } from "./controls.js";
export default {
  title: "Modules/Button bar",
  render: ({ busy, end }) => {
    const root = frame(
      "Button bar",
      "Modules",
      "Keep the primary action in the same place while saving.",
    );
    const bar = actions(busy);
    if (end) bar.dataset.align = "end";
    root.append(block("stage", bar));
    return root;
  },
};
export const Default = {};
export const EndAligned = { args: { end: true } };
export const Saving = { args: { busy: true } };
