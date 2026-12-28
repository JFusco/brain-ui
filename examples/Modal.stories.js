import { block, button } from "./controls.js";

export default { title: "Modules/Modal" };

function example(light) {
  const dialog = document.createElement("dialog");
  dialog.className = "bui-modal";
  if (light) dialog.dataset.buiTheme = "light";
  const title = document.createElement("h2");
  title.id = "title-" + crypto.randomUUID();
  title.textContent = "Release notes";
  dialog.setAttribute("aria-labelledby", title.id);
  const close = button("", { click: () => dialog.close() });
  close.setAttribute("aria-label", "Close");
  close.className = "bui-modal-close";
  close.innerHTML =
    '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6 18 18M6 18 18 6"/></svg>';
  const body = block("bui-modal-body");
  body.tabIndex = 0;
  body.textContent =
    "Search now includes archived entries. Open an entry to read its full history. ".repeat(
      30,
    );
  dialog.append(block("bui-modal-head", title, close), body);
  const open = button("View notes", { click: () => dialog.showModal() });
  return block("catalog", open, dialog);
}

export const Default = { render: () => example(false) };
export const Light = { render: () => example(true) };
