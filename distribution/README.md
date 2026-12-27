# Brain UI

Shared source CSS for Tailwind CSS v4. The package provides semantic
tokens, reusable controls and component styles. The consuming application
owns markup, keyboard behavior, scanning, preflight and global styles.

Install an exact reviewed version as a development dependency. Import the
default entry after the Tailwind theme and before application overrides.

```css
@import "tailwindcss";
@import "@jfusco/brain-ui";
```

Hosts with a native reset can import the theme and utilities separately
and omit preflight. The default entry loads the tokens, button and pattern
stylesheets together. The individual exports are `./tokens.css`,
`./button.css` and `./patterns.css`.

```html
<button type="button" class="bui-button" data-variant="primary">Save</button>
```

Use native disabled states and keep focus indicators visible. Verify both
keyboard and pointer interaction, compact layouts, forced colors and reduced
motion before adopting an update. Review all intervening changelog entries.

## License

MIT. Include the accompanying license notice when redistributing the styles.
