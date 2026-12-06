# Robust

> Content must be interpreted reliably by a wide variety of user agents, including assistive technologies.

## Guidelines

- **Compatible**: well-formed HTML and components with accessible name, role and state.
- **Status messages**: announce changes without moving focus (`role="status"`, `aria-live`).

## Practical examples

- Prefer semantic HTML; use ARIA only when no native element exists.
- Custom components with `role`, `aria-expanded`, `aria-label`, etc.
- Test with a screen reader (NVDA, VoiceOver).
