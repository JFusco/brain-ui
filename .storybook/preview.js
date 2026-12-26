import "../examples/style.css";
import { themes } from "storybook/theming";
export default {
  parameters: {
    a11y: { test: "error" },
    layout: "fullscreen",
    backgrounds: { disable: true },
    docs: { theme: themes.dark },
  },
};
