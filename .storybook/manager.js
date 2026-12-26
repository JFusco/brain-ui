import { addons } from "storybook/manager-api";
import { themes } from "storybook/theming";
addons.setConfig({
  showPanel: false,
  theme: { ...themes.dark, brandTitle: "Brain UI", brandUrl: "./" },
});
