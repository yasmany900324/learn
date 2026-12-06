# Operable

> Interface components and navigation must be operable.

## Guidelines

- **Keyboard accessible**: everything works with the keyboard, with no focus traps.
- **Enough time**: let users pause, extend or turn off time limits.
- **Seizures**: nothing flashes more than 3 times per second.
- **Navigable**: clear page titles, logical focus order, visible focus and descriptive links.
- **Input modalities**: simple gestures and large enough touch targets.

## Practical examples

- Don't remove `outline` without another focus style (`:focus-visible`).
- A "Skip to content" link at the top of the page.
- Use `<button>` instead of `<div onclick>`.
