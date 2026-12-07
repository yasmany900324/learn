# Name, role, value

Assistive technologies (screen readers, voice control) can only use a control if they know **what it's called**, **what it is** and **what state it's in**.

## Criterion (level A)
- **4.1.2 Name, Role, Value**: every user interface component has:
  - An accessible **name**: "Search", "Menu", "Close".
  - A **role**: button, link, checkbox, tab, dialog…
  - **States, properties and values** that can be read and that **are announced when they change**: checked, expanded, selected, slider value…

> **Note:** the former criterion **4.1.1 Parsing** became **obsolete and was removed** in WCAG 2.2. Modern browsers already fix HTML syntax errors.

## How to apply it
- **Native HTML first**: `<button>`, `<a href>`, `<input type="checkbox">`, `<select>`, `<details>` already have name, role and state.
- If you build a custom component, add the `role` and ARIA states, and **update them with JavaScript**.
- Icon-only buttons: a name via `aria-label` or visually hidden text.
- First rule of ARIA: if a native element exists, use it instead of ARIA.

```html
<!-- Menu button that expands -->
<button type="button" aria-expanded="false" aria-controls="menu">
  Menu
</button>
<ul id="menu" hidden>…</ul>

<!-- Custom switch -->
<button type="button" role="switch" aria-checked="true">
  Dark mode
</button>
```

## Common mistakes
- Icon buttons with no name (the screen reader just says "button").
- `<div>` or `<span>` used as controls with no role or state.
- `aria-expanded` that never changes its value.
- ARIA roles that contradict the element (`<button role="link">`).
