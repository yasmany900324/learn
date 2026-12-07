# Status messages

When something changes on the page **without moving focus** ("Saved", "3 results", "Item added to cart"), sighted users notice it, but the screen reader **says nothing** unless we tell it to.

## Criterion (level AA)
- **4.1.3 Status Messages**: messages that report the **result of an action**, **progress**, an **error** or the **state of the app**, and that **don't receive focus**, are marked with a **role or property** so assistive technologies announce them without interrupting the task.

## Roles and properties
- `role="status"` (same as `aria-live="polite"`): informative; announced when the screen reader finishes what it's saying. E.g.: "Changes saved", "12 results".
- `role="alert"` (same as `aria-live="assertive"`): urgent; it interrupts. E.g.: "Error: your session has expired".
- `role="log"`: messages that keep being added (chat, history).
- `role="progressbar"` or progress text inside a `status`.

## How to apply it
- The live container must **exist on the page before** you insert the message; then just change its text.
- Use `alert` sparingly: it interrupts the user.
- Short, clear messages.
- Not needed if focus already moves to the message (for example, a dialog).

```html
<div role="status" id="status"></div>

<script>
  // After adding to cart
  document.getElementById("status").textContent =
    "Item added. You have 3 items in your cart.";
</script>
```

## Common mistakes
- Toasts or notices that appear and disappear without being announced.
- Creating the `aria-live` container at the same time as the message (many screen readers won't read it).
- Using `role="alert"` for everything and overwhelming the user.
- Filtered search results without announcing how many there are.
