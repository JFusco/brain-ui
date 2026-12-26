import { block } from "./controls.js";
import { feedback } from "./fixtures.js";
export default {
  title: "Modules/Feedback",
  render: ({ state }) => {
    const content = block("catalog");
    const retry = () => {
      const status = content.querySelector('[role="status"]');
      const loading = feedback("loading");
      loading.removeAttribute("role");
      status.replaceChildren(loading);
      status.nextElementSibling?.remove();
      status.tabIndex = -1;
      status.focus();
    };
    content.append(feedback(state, retry));
    return content;
  },
};
export const Loading = { args: { state: "loading" } };
export const Empty = { args: { state: "empty" } };
export const Unavailable = { args: { state: "unavailable" } };
