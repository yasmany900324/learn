# Contrast

With low contrast, content **can't be distinguished** by people with low vision, color blindness or simply a screen in the sun.

## Criteria (level AA)
- **1.4.3 Contrast (Minimum)**: text has a contrast ratio of at least **4.5:1** against its background.
  - **Large text** (≥ 24 px regular or ≥ 18.66 px bold): **3:1** is enough.
  - Exceptions: decorative or disabled text, logos, or text in an unimportant image.
- **1.4.11 Non-text Contrast**: at least **3:1** for:
  - **UI components**: input and button borders, focus indicator, states (checked, selected).
  - **Graphics** needed to understand the content: icons, chart lines, pie slices.

## How to apply it
- Measure with tools: **WebAIM Contrast Checker**, **Colour Contrast Analyser** or the DevTools inspector.
- Also check `:hover`, `:focus` and `:disabled` states, and placeholder text.
- Text over images: add a dark overlay or a solid background behind the text.
- Define the palette with valid contrasts from the start (CSS variables).

```css
/* #767676 on white = 4.54:1 → passes AA for normal text */
.secondary-text { color: #767676; background: #fff; }

/* Visible input border: #8a8a8a on white ≈ 3.4:1 */
input { border: 1px solid #8a8a8a; }
```

## Common mistakes
- Light gray on white for secondary text or placeholders.
- Form fields with an almost invisible border.
- Buttons with white text on pastel colors.
- Checking only light mode and forgetting dark mode.
