# Touch interaction

Two criteria **new in WCAG 2.2**, designed for people with tremors, limited precision or alternative pointers (and anyone holding a phone in one hand).

## Criteria (level AA)
- **2.5.7 Dragging Movements** *(new in 2.2)*: anything done by **dragging** can also be done with a **single pointer without dragging** (tap or click), unless dragging is essential.
- **2.5.8 Target Size (Minimum)** *(new in 2.2)*: touch targets are at least **24 × 24 CSS px**. Exceptions:
  - **Spacing**: a smaller target is fine if a 24 px circle centered on it doesn't touch another target or another target's circle.
  - **Equivalent**: another control does the same thing and meets the size.
  - **Inline**: links inside a paragraph of text.
  - **User agent control**: the browser sets the size and the author didn't change it.
  - **Essential**: the size is required (for example, pins on a map).

> At AAA (2.5.5) the size goes up to **44 × 44 px**.

## How to apply it
- Reorderable lists: add **move up / move down** buttons or a "Move to…" menu.
- Sliders: allow tapping on the track and **+ / −** buttons or a number field.
- Small icons: enlarge the touch area with `padding` or `min-width`/`min-height`.
- Leave space between small buttons (pagination, social media icons).

```css
.icon-button {
  min-width: 24px;
  min-height: 24px;
  padding: 4px; /* enlarges the touch area without changing the icon */
}
```

## Common mistakes
- Kanban boards or lists that can only be reordered by dragging.
- 12–16 px "×" close buttons right next to other controls.
- Pagination with tiny numbers packed together.
