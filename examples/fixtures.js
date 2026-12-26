import { block, button, frame, loading, message } from "./controls.js";
const rows = [
  ["Atlas", "12,408", "684"],
  ["Beacon", "32", "1,205"],
  ["Calendar", "0", "92"],
  ["Field Notes", "7", "380"],
];
export function feedback(state, retry) {
  if (state === "loading") return loading("Loading lessons…");
  const [heading, copy] = {
    empty: [
      "No lessons yet",
      "Suggestions appear here after you review your first task.",
    ],
    unavailable: [
      "Lessons unavailable",
      "Check your selected folders and try again.",
    ],
    partial: [
      "One project unavailable",
      "Check Calendar’s folders and try again.",
    ],
  }[state];
  const title = document.createElement("h2");
  title.textContent = heading;
  const description = document.createElement("p");
  description.textContent = copy;
  const copyGroup = block("", title, description);
  const group = block("stack", copyGroup);
  copyGroup.setAttribute("role", "status");
  if (state !== "empty")
    group.append(block("bui-actions", button("Retry", { click: retry })));
  return group;
}
export function lessons(state = "ready") {
  const root = frame(
    "Lessons",
    "Project Memory   /   By project",
    "Review suggestions or revisit saved lessons.",
  );
  const panel = block("stage");
  const live = block("announcement");
  live.setAttribute("role", "status");
  root.append(live, panel);
  function show(next) {
    const recover = () => {
      show("loading");
      setTimeout(() => {
        show("ready");
        root.querySelector("h1").tabIndex = -1;
        root.querySelector("h1").focus();
      }, 1000);
    };
    panel.replaceChildren();
    if (next !== "ready") {
      const notice = feedback(next, recover);
      notice.removeAttribute("role");
      notice.querySelector('[role="status"]')?.removeAttribute("role");
      panel.append(notice);
    }
    live.textContent =
      next === "ready"
        ? "4 projects loaded"
        : panel.querySelector("h2,span")?.textContent;
    if (!["ready", "partial"].includes(next)) return;
    const list = document.createElement("ul");
    for (const [name, pending, saved] of rows) {
      const row = document.createElement("li");
      row.className = "item";
      const title = document.createElement("h2");
      title.textContent = name;
      const counts = block("counts");
      for (const [label, value] of [
        ["For review", pending],
        ["Saved", saved],
      ]) {
        const caption = document.createElement("span");
        caption.textContent = label;
        counts.append(block("numbers", caption, value));
      }
      row.append(
        title,
        next === "partial" && name === "Calendar"
          ? message("Unavailable", "warning")
          : counts,
      );
      list.append(row);
    }
    panel.append(block("bui-enter", list));
  }
  show(state);
  return root;
}
