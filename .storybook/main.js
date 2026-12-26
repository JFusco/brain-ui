import tailwindcss from "@tailwindcss/vite";
export default {
  framework: "@storybook/html-vite",
  addons: ["@storybook/addon-vitest", "@storybook/addon-a11y"],
  stories: ["../examples/*.stories.js"],
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
};
