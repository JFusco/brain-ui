import { block, button, frame, message } from "./controls.js";

export function selectField(state = "ready") {
  const label = document.createElement("label");
  label.className = "stack";
  const select = document.createElement("select");
  select.className = "bui-select";
  const busy = state === "loading";
  select.disabled = busy || state === "disabled";
  select.add(new Option(busy ? "Loading projects…" : "Choose a project", ""));
  if (!busy)
    for (const name of ["Atlas", "Beacon", "Field Notes"])
      select.add(new Option(name, name));
  if (state === "selected") select.value = "Beacon";
  const face = document.createElement("span");
  face.className = "bui-select-wrap";
  face.append(select);
  face.insertAdjacentHTML(
    "beforeend",
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m7 10 5 5 5-5"/></svg>',
  );
  label.append("Project", face);
  const result = block("stack", label);
  if (state === "invalid") {
    const hint = message("Choose a project to continue.", "warning");
    hint.id = "project-error";
    select.setAttribute("aria-invalid", "true");
    select.setAttribute("aria-describedby", hint.id);
    result.append(hint);
    select.addEventListener("change", () => {
      hint.hidden = !!select.value;
      if (select.value) select.removeAttribute("aria-describedby");
      else select.setAttribute("aria-describedby", hint.id);
      select.setAttribute("aria-invalid", String(!select.value));
    });
  }
  return result;
}
function details(label, kind, open) {
  const el = document.createElement("details");
  el.className = kind;
  const trigger = document.createElement("summary");
  trigger.textContent = label;
  el.append(trigger);
  el.open = open;
  return el;
}
export function disclosure(open = false) {
  const el = details("What gets saved?", "bui-disclosure", open);
  const body = document.createElement("p");
  body.textContent = "Only the folders you choose appear in this list.";
  el.append(body);
  return el;
}
export function dropdown(open = false) {
  const el = details("Sort projects", "bui-dropdown", open);
  const trigger = el.firstElementChild;
  trigger.insertAdjacentHTML(
    "beforeend",
    '<svg aria-hidden="true" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="2" d="m3 6 5 5 5-5"/></svg>',
  );
  const status = message("Sorted by name");
  status.setAttribute("role", "status");
  const close = () => {
    el.open = false;
    trigger.focus();
  };
  el.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && el.open) {
      event.preventDefault();
      close();
    }
  });
  el.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !el.contains(event.relatedTarget))
      el.open = false;
  });
  const options = ["Name", "Last capture", "Saved lessons"].map((label) =>
    button(label, {
      click() {
        status.textContent = "Sorted by " + label.toLowerCase();
        close();
      },
    }),
  );
  el.append(block("", ...options));
  return block("stack", el, status);
}
export function link() {
  const a = document.createElement("a");
  a.className = "bui-link";
  a.href = "#saved-projects";
  a.textContent = "Jump to saved projects";
  const target = block("item", "Saved projects");
  target.tabIndex = -1;
  target.id = "saved-projects";
  return block("stack", a, target);
}
export function busy() {
  const status = message("Loading projects…");
  status.setAttribute("role", "status");
  const spinner = document.createElement("span");
  spinner.className = "bui-spinner";
  spinner.setAttribute("aria-hidden", "true");
  status.prepend(spinner);
  return status;
}
export function showcase() {
  const content = frame(
    "Project controls",
    "Primitives",
    "Choose a project, change the order or reveal more detail.",
  );
  const controls = block(
    "stage stack",
    selectField("selected"),
    disclosure(true),
    link(),
    busy(),
    dropdown(true),
  );
  content.append(controls);
  return content;
}
