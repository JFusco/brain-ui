import tailwindcss from "@tailwindcss/vite";
export default {
  framework: "@storybook/html-vite",
  addons: ["@storybook/addon-vitest", "@storybook/addon-a11y"],
  storySorts: [
    {
      order: [
        "Styleguide",
        ["Foundations"],
        "Primitives",
        ["Button", "Switch", "Status", "Loading"],
        "Modules",
        ["Button bar", "View switch", "Feedback"],
        "Pages",
        "Motion",
      ],
    },
  ],
  stories: ["../examples/*.stories.js"],
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
};
