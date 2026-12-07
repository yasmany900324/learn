# Enhanced pointer

At AAA, touch targets are **large and comfortable**, and users can **combine input methods** (touch, mouse, keyboard, voice) whenever they want.

## Criteria (level AAA)
- **2.5.5 Target Size (Enhanced)**: targets are at least **44 × 44 CSS px** (at AA, 2.5.8 required 24 × 24). Exceptions:
  - **Equivalent**: another control does the same thing and meets the size.
  - **Inline**: links inside a paragraph of text.
  - **User agent control**: the browser sets the size and the author didn't change it.
  - **Essential**: the size is required.
- **2.5.6 Concurrent Input Mechanisms**: content **doesn't restrict** the use of available input methods. Someone using a tablet with a keyboard and mouse can switch between tapping, clicking and typing **at any time**.

## How to apply it
- Buttons and icons of at least **44 × 44 px** (also Apple's recommendation, and close to Android's 48 dp).
- Enlarge the touch area with `padding` even if the icon is small.
- Don't disable mouse or keyboard when a touchscreen is detected.
- Use Pointer Events (`pointerdown`, `pointerup`), which work with any pointer.

```css
.icon-button {
  min-width: 44px;
  min-height: 44px;
  display: inline-grid;
  place-items: center;
}
```

```js
// Works with mouse, finger or stylus
button.addEventListener("pointerup", action);
```

## Common mistakes
- 16–24 px icons as the only controls on mobile.
- Detecting "is touch" and hiding keyboard or mouse controls.
- Listening only to `touchstart` and breaking mouse use.
