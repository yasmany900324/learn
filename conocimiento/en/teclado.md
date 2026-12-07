# Keyboard

Many people browse **without a mouse**: with a keyboard, a screen reader or devices that emulate a keyboard (switches, voice control). Everything must be usable that way.

## Criteria (level A)
- **2.1.1 Keyboard**: all functionality can be operated with a keyboard, without requiring specific keystroke timings.
- **2.1.2 No Keyboard Trap**: if focus can move into a component, it can also move out with the keyboard (for example, with `Tab` or `Esc`).
- **2.1.4 Character Key Shortcuts**: single-key shortcuts (letter, number, symbol) can be turned off, remapped, or only work when the component has focus.

## How to apply it
- Use native elements (`<button>`, `<a href>`, `<input>`): they already work with the keyboard.
- An interactive `<div>` needs `tabindex="0"`, a `role` and handling for `Enter` and `Space`… better to avoid it.
- In modals: move focus inside, allow closing with `Esc` and return focus to the button that opened it.
- Test the page using only `Tab`, `Shift + Tab`, `Enter`, `Space` and the arrow keys.

```html
<!-- Bad: not focusable and ignores Enter -->
<div onclick="save()">Save</div>

<!-- Good -->
<button type="button" onclick="save()">Save</button>
```

## Common mistakes
- Dropdown menus that only open on mouse hover.
- Embedded players or maps that focus can't escape.
- Single-letter shortcuts triggered by accident when using voice control.
