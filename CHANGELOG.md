# Changes

## Unreleased · minor

Add native modal, heading and scroll body styles with a themed backdrop,
entry and exit motion, and immediate reduced-motion dismissal.
Use `bui-modal`, `bui-modal-head` and `bui-modal-body` with
`--spacing-bui-modal` for width, `--spacing-bui-modal-inset` for inset,
`--radius-bui-modal` for radius, `--color-bui-modal-scrim` for the backdrop,
`--bui-modal-enter` and `--bui-modal-exit` for duration, `--spacing-bui-modal-travel`
for vertical motion, and `--ease-bui-modal-in` and `--ease-bui-modal-out` for easing.
Use `bui-modal-close` for a host-supplied close icon with an accessible name.

## 0.3.0

Add drawer dimensions, easing, duration tokens and reusable panel, heading,
scroll region and navigation row styles. The panel, heading and rows respect
native `hidden` without Tailwind Preflight. Disabled rows dim and retain full
opacity in forced colors.

Add a scoped light palette and native select scheme with
`data-bui-theme="light"`. Unscoped consumers keep the dark palette.

## 0.2.1

Switches now respect the native `hidden` attribute in hosts that omit Tailwind
preflight. Visible switches keep the same styling and keyboard behavior.

## 0.2.0

Status labels respect `hidden`. The spinner keeps its open arc in forced colors.

Use `bui-select-wrap` with `bui-select-face` and `bui-chevron` recipes.
`--spacing-bui-chevron-inset` centers the icon in the reserved end space.

Add `bui-field`, `bui-text-action`, `bui-select`, `bui-dropdown`,
`bui-disclosure`, `bui-link` and `bui-spinner`. The shared field color is
`--color-bui-field`. Invalid selects use `aria-invalid`, disclosures use `open`.

Add animated switches, a sliding selection indicator, action groups, status labels, pressed views, loading indicators and
a reduced-motion-aware entrance. Storybook includes page and motion examples.
The index imports patterns.css. Update all four source files together.

The new classes are `bui-actions`, `bui-segments`, `bui-indicator`,
`bui-switch`, `bui-status`, `bui-progress`, `bui-placeholder` and
`bui-enter`. Switches support on, off, disabled and keyboard focus.
The host script’s `--bui-glide` timing and `--animate-bui-*` tokens control motion.
The highlight and system ink tokens support forced colors.

Hosts can apply `bui-actions-style`, `bui-indicator-style`,
`bui-progress-style` and `bui-enter-style`. Use `data-align="end"` on
action groups, `data-tone="good"` or `data-tone="warning"` on status
labels and `aria-pressed` on segment buttons.

## 0.1.0

Initial dark theme, shared input metrics, button states and offline source exports.

Shared theme entries reserve the bui- namespace. Button stories exercise
standard, primary, disabled, keyboard and compact states. Vitest checks
both consumption paths and runs the stories in Chromium.
