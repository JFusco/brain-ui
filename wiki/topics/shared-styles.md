# Shared styles

The browser and desktop hosts need the same visual controls with different
resets and loaders. [Export CSS](../../src/index.css) with namespaced theme
values and utility recipes. Keep markup and behavior in each host. Review
each adoption with the source commit and file digests so offline builds
never need another checkout.

[Storybook](../../examples/Button.stories.js) owns examples with synthetic
content. [Vitest](../../vitest.config.js) checks the stories in Chromium and
the CSS exports under both Vite and an offline compiler. These tools stay
in development dependencies. Run the checks in the [guide](../../README.md).
