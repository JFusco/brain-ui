import "../examples/style.css";
import { themes } from "storybook/theming";
export const parameters = {
  a11y: { test: "error" },
  layout: "fullscreen",
  backgrounds: { disable: true },
  docs: { theme: themes.dark },
};
