# Adaptable text

People with low vision **zoom in**, **change spacing** or **rotate** their device. Content must **adapt** without being lost or breaking.

## Criteria (level AA)
- **1.3.4 Orientation**: content works in **portrait and landscape**; orientation isn't locked unless essential.
- **1.3.5 Identify Input Purpose**: fields for personal data use `autocomplete` (name, email, phone…) so they can be auto-filled or shown with icons.
- **1.4.4 Resize Text**: text can be resized up to **200%** without losing content or functionality.
- **1.4.5 Images of Text**: **real text** is used, not images of text (except logos or essential cases).
- **1.4.10 Reflow**: at **320 CSS px wide** (equivalent to 400% zoom at 1280 px) everything is readable **without horizontal scrolling**, except tables, maps and similar.
- **1.4.12 Text Spacing**: no content is lost if the user applies: line height **1.5**, paragraph spacing **2×**, letter spacing **0.12×** and word spacing **0.16×** the font size.
- **1.4.13 Content on Hover or Focus**: tooltips and pop-ups are **dismissible** (`Esc`), **hoverable** (the pointer can move over them) and **persistent** (they don't vanish on their own).

## How to apply it
- Sizes in `rem`/`em` and responsive layout with `flex`, `grid` and `@media`.
- Never `user-scalable=no` or `maximum-scale=1` in the `<meta viewport>`.
- Avoid fixed heights on text containers: use `min-height`.
- Test with browser zoom at 200% and 400%, and with a text spacing bookmarklet.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<input type="email" id="email" autocomplete="email">
```

```css
html { font-size: 100%; }
.card { min-height: 10rem; /* not a fixed height */ }
```

## Common mistakes
- Blocking zoom on mobile.
- Buttons with a fixed `height` that clip text when zoomed.
- Tooltips that disappear when you try to read them.
- Banners with text baked into the image.
