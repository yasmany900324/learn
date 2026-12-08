# WAI-ARIA

> Accessible Rich Internet Applications: the W3C standard (from its WAI initiative) that adds accessibility information to components.

- It uses attributes to tell assistive technologies an element's **role** (`role="dialog"`), **name** (`aria-label`) and **state** (`aria-expanded`, `aria-checked`).
- It is for components that HTML does not provide out of the box: tabs, dropdown menus, dialogs, regions that update (`aria-live`).
- ARIA only changes what is announced, not behavior: keyboard support and focus must be coded separately.
- First rule of ARIA: if a native HTML element already does what you need, use it instead of ARIA.
