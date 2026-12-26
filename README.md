# Brain UI

Shared Tailwind CSS v4 source for Brain and Project Memory. The first release
covers the dark palette, native input metrics and standard and primary actions.
The library ships no runtime code, data, preflight or network dependencies.

## Preview

Use Node 24.14 or later and the pnpm pinned in package.json.

```sh
pnpm install --frozen-lockfile
pnpm run verify:ci
open dist/index.html
```

## Consume

Use an immutable reviewed release commit. Copy the three files under src/
together into a versioned vendor directory and record the commit and each file's
SHA-256 in the consumer. Verify those bytes in CI. Vendor updates belong to
separate consumer PRs. Do not edit the copies or import a sibling checkout.
The source package is private to prevent accidental npm publication.

```css
@import "tailwindcss";
@import "./vendor/brain-ui/index.css";
```

For an app with a native reset, import Tailwind's theme and utilities separately
and omit preflight. Keep the library before app overrides. The CSS-only exports
are index.css, tokens.css and button.css. The index is the default export.
Use the native disabled attribute and preserve the focus indicator.

```html
<button type="button" class="bui-button">View details</button>
<button type="button" class="bui-button" data-variant="primary">Save changes</button>
```

Applications with existing hooks can apply the `bui-action` utility and
`bui-primary` modifier in their own named controls. Applications own event
handling, accessible labels and rendering. Keep native palette extraction,
permissions, capture, charts, data models and navigation in the host.

## Maintenance

See [agent guidance](AGENTS.md), [the wiki](wiki/INDEX.md),
[release notes](CHANGELOG.md), and [the code map guide](.agents/skills/graphify/SKILL.md).
Open the private delivery board with `gh project view 16 --owner JFusco --web`.
The Office handles eligible tickets and trusted dependency PRs. Pin Courier
uses the standard preset through the central runner. Its isolated selector is
`brain_ui_only`. Dependabot handles security updates. GitHub Actions requires
the repository-scoped BOT_TOKEN for wiki and Graphify writers.
