# Pointer

Mouse, finger, stylus or voice control: they are all **pointers**. Some people have tremors, limited mobility, or use a single finger or a head pointer.

## Criteria (level A)
- **2.5.1 Pointer Gestures**: anything done with **multipoint** gestures (two-finger pinch) or **path-based** gestures (swiping along a path) can also be done with a **single pointer without a path** (tap, click), unless the gesture is essential.
- **2.5.2 Pointer Cancellation**: the action runs on **release** (*up* event), not on press, or it can be undone or aborted by moving the pointer away before releasing.
- **2.5.3 Label in Name**: if a control has visible text, its **accessible name contains it** (ideally at the start). That way voice control works by saying what is shown.
- **2.5.4 Motion Actuation**: anything triggered by **moving or shaking the device** can also be done with a regular control, and can be turned off.

## How to apply it
- Maps and carousels: add **+ / −** and **previous / next** buttons alongside gestures.
- Use `click` (fires on release) instead of `mousedown` or `touchstart` for important actions.
- Don't set an `aria-label` that differs from the visible text.
- "Shake to undo": also offer an "Undo" button.

```html
<!-- Bad: shows "Search" but the accessible name is different -->
<button aria-label="Start query">Search</button>

<!-- Good: the accessible name contains the visible text -->
<button aria-label="Search products">Search</button>
```

## Common mistakes
- Sliders that only work by dragging.
- Buttons that act on press (`mousedown`) with no way to cancel.
- Icons whose `aria-label` doesn't match their visible text or tooltip.
