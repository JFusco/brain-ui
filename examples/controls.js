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
  const node = block(switcher ? "bui-segments" : "bui-actions", ...children);
  node.setAttribute("role", "group");
  node.setAttribute("aria-label", name);
  return node;
}
export function viewSwitch(labels, select = () => {}) {
  const marker = document.createElement("span");
  marker.className = "bui-indicator";
  marker.setAttribute("aria-hidden", "true");
  const buttons = labels.map((label, index) => {
    const node = button(label, {
      click: () => {
        buttons.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === node)),
        );
        glide(marker, node);
        select(index);
      },
    });
    node.setAttribute("aria-pressed", String(!index));
    return node;
  });
  buttons[0].append(marker);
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

// Measure the painted marker before interruption. The text never moves.
function glide(marker, button) {
  if (button.contains(marker)) return;
  const from = marker.getBoundingClientRect();
  marker.getAnimations().forEach((animation) => animation.cancel());
  button.append(marker);
  const to = marker.getBoundingClientRect();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (
    document.hidden ||
    reduced.matches ||
    !from.width ||
    !to.width ||
    from.y !== to.y
  )
    return;
  const css = getComputedStyle(marker);
  // Production minification can express milliseconds in seconds.
  const time = css.getPropertyValue("--bui-glide").trim();
  const animation = marker.animate(
    [
      {
        transform: `translateX(${from.x - to.x}px) scaleX(${from.width / to.width})`,
      },
      { transform: "none" },
    ],
    {
      duration: parseFloat(time) * (time.endsWith("ms") ? 1 : 1000),
      easing: css.getPropertyValue("--ease-bui-action").trim(),
    },
  );
  const settle = () => animation.cancel();
  reduced.addEventListener("change", settle);
  animation.finished
    .catch(() => {})
    .finally(() => reduced.removeEventListener("change", settle));
}
export function toggle(label, checked = false, disabled = false) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("role", "switch");
  input.className = "bui-switch";
  input.checked = checked;
  input.disabled = disabled;
  const row = document.createElement("label");
  row.className = "item";
  row.append(label, input);
  return row;
}
