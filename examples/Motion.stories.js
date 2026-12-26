import {
  actions,
  block,
  button,
  frame,
  loading,
  message,
  viewSwitch,
} from "./controls.js";
import { lessons } from "./fixtures.js";
export default { title: "Motion/Transitions" };
export const ButtonBar = {
  render() {
    const root = frame(
      "Button bar",
      "Motion   /   Transitions",
      "Switch views, then save or cancel a change.",
    );
    const status = block("state");
    status.setAttribute("role", "status");
    const show = (text) =>
      status.replaceChildren(block("bui-enter", message(text, "good")));
    let timer;
    const reset = () => {
      clearTimeout(timer);
      save.textContent = "Save changes";
      save.disabled = false;
      show("Changes cancelled");
    };
    const bar = actions(
      false,
      () => {
        save.disabled = true;
        save.textContent = "Saving…";
        status.replaceChildren(
          block("stack", message("Saving changes…"), block("bui-progress")),
        );
        timer = setTimeout(() => {
          save.disabled = false;
          save.textContent = "Save changes";
          show("Changes saved");
        }, 1800);
      },
      reset,
    );
    const save = bar.lastElementChild;
    const views = viewSwitch(
      ["By project", "By client"],
      (index) =>
        !save.disabled &&
        show(index ? "Grouped by client" : "Grouped by project"),
    );
    root.append(block("stage line", views, bar), status);
    return root;
  },
};
export const LoadingToContent = {
  render() {
    const root = frame(
      "Loading to content",
      "Motion   /   Transitions",
      "Loading gives way to a short fade. Replay to inspect the change.",
    );
    const status = block("");
    status.setAttribute("role", "status");
    const content = block("");
    const stage = block("stage", status, content);
    let timer;
    function replay() {
      clearTimeout(timer);
      const skeleton = loading("Loading lessons…");
      skeleton.removeAttribute("role");
      content.replaceChildren();
      status.replaceChildren(skeleton);
      timer = setTimeout(() => {
        const list = lessons().querySelector("ul");
        status.replaceChildren(message("4 projects loaded", "good"));
        content.replaceChildren(block("bui-enter", list));
      }, 2000);
    }
    root.append(block("state", button("Replay", { click: replay })), stage);
    replay();
    return root;
  },
};
