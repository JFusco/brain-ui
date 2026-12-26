import { frame, block } from "./controls.js";
export default { title: "Styleguide/Foundations" };
export const Color = {
  render() {
    const root = frame(
      "Color",
      "Brain UI   /   Styleguide",
      "Use semantic names so components follow the same dark palette.",
    );
    const list = block("swatches stage");
    for (const [name, usage] of Object.entries({
      canvas: "Page background",
      ink: "Main text",
      muted: "Supporting text",
      accent: "Primary action",
      selected: "Selected view",
      warning: "Needs attention",
    })) {
      const label = block("stack", usage);
      const code = document.createElement("code");
      code.textContent = "--color-bui-" + name;
      label.append(code);
      list.append(block("sample", block("chip " + name), label));
    }
    root.append(list);
    return root;
  },
};
export const Typography = {
  render() {
    const root = frame(
      "Typography",
      "Brain UI   /   Styleguide",
      "Keep numbers aligned and supporting labels easy to scan.",
    );
    root.innerHTML +=
      '<div class="stage"><div class="item">Heading<h2>Projects</h2></div><div class="item">Supporting text<span class="caption">Across all worktrees</span></div><div class="item">Counts<span class="numbers">12,804</span></div></div>';
    return root;
  },
};
