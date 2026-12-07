# Structure and meaning

The **structure** and **meaning** of content must be in the code, not only in how it looks. That way screen readers and other technologies can convey them.

## Criteria (level A)
- **1.3.1 Info and Relationships**: headings, lists, tables and form labels are marked up with the right HTML.
- **1.3.2 Meaningful Sequence**: the code order matches the logical reading order.
- **1.3.3 Sensory Characteristics**: instructions don't rely only on shape, size, position or sound ("press the round button on the right").
- **1.4.1 Use of Color**: color is not the only way to convey information.

## How to apply it
- Use `<h1>`–`<h6>` in order, without skipping levels for looks.
- Use `<ul>`/`<ol>` for lists and `<table>` with `<th>` for tabular data.
- Associate each field with its `<label for="...">`.
- Don't reorder visually with CSS (`order`, `position`) if it changes the meaning.
- Pair color with text, icons or underline (for example, underlined links and errors with a message).

```html
<label for="email">Email</label>
<input id="email" type="email" aria-invalid="true">
<p class="error">⚠ Error: the email is not valid</p>
```

## Common mistakes
- `<div class="title">` instead of a real heading.
- Required fields marked only in red.
- Tables used for layout.
