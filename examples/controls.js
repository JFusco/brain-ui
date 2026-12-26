// The stories share fixture builders. Only the CSS is exported to hosts.
export function button(label, { variant, disabled = false, click } = {}) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "bui-button";
  if (variant === "primary") node.dataset.variant = variant;
  node.disabled = disabled;
  node.textContent = label;
  if (click) node.addEventListener("click", click);
  return node;
}
export function block(className, ...children) {
  const node = document.createElement("div");
  node.className = className;
  node.append(...children);
  return node;
}
export function message(text, tone) {
  const node = document.createElement("span");
  node.className = "bui-status";
  node.textContent = text;
  if (tone) node.dataset.tone = tone;
  return node;
}
export function group(name, children, switcher = false) {
  const node = block(switcher ? "bui-switch" : "bui-actions", ...children);
  node.setAttribute("role", "group");
  node.setAttribute("aria-label", name);
  return node;
}
export function viewSwitch(labels, select = () => {}) {
  const buttons = labels.map((label, index) => {
    const node = button(label, {
      click: () => {
        buttons.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === node)),
        );
        select(index);
      },
    });
    node.setAttribute("aria-pressed", String(!index));
    return node;
  });
  return group("Group by", buttons, true);
}
export function frame(title, category, description) {
  const content = block("catalog");
  content.innerHTML = '<div class="kicker"></div><h1></h1><p></p>';
  content.querySelector(".kicker").textContent = category;
  content.querySelector("h1").textContent = title;
  content.querySelector("p").textContent = description;
  return content;
}
export function loading(label) {
  const state = block(
    "stack",
    message(label),
    block("bui-progress"),
    ...["large", "medium", "short"].map((size) =>
      block("bui-placeholder " + size),
    ),
  );
  state.setAttribute("role", "status");
  return state;
}
export function actions(busy = false, save, reset) {
  return group("Changes", [
    button("Cancel", { click: reset }),
    button(busy ? "Saving…" : "Save changes", {
      variant: "primary",
      disabled: busy,
      click: save,
    }),
  ]);
}
