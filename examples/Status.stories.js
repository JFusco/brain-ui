import { message } from "./controls.js";
export default {
  title: "Primitives/Status",
  parameters: { layout: "centered" },
  render: ({ label, tone }) => message(label, tone),
};
export const Active = { args: { label: "Capturing", tone: "good" } };
export const Paused = { args: { label: "Paused" } };
export const Unavailable = { args: { label: "Unavailable", tone: "warning" } };
