# Help and error prevention

At AAA the site **supports** the user: contextual help, **full prevention** of errors and a login with **no cognitive tests**.

## Criteria (level AAA)
- **3.2.5 Change on Request**: changes of context (opening a window, changing page) **only happen when the user asks for them**, or there is an option to turn them off.
- **3.3.5 Help**: **contextual help** is available (instructions next to the field, a help link, examples).
- **3.3.6 Error Prevention (All)**: **every** submission of user information is **reversible, checkable or confirmable** (at AA, 3.3.4 was limited to legal, financial or data cases).
- **3.3.9 Accessible Authentication (Enhanced)** *(new in 2.2)*: no login step requires a **cognitive function test**, with **no exception** for recognizing objects or personal content (at AA, 3.3.8 did allow them).

## How to apply it
- A help text or an example next to each tricky field: "Format: 600 123 456".
- Avoid opening new windows or submitting forms when a dropdown changes; use an "Apply" button.
- A review step before submitting any form.
- Login alternatives: magic link by email, passkeys, biometrics or a password manager.
- Always allow paste and autofill.

```html
<label for="tel">Phone</label>
<input id="tel" type="tel" autocomplete="tel"
       aria-describedby="tel-help">
<p id="tel-help">Example: 600 123 456</p>
```

## Common mistakes
- Page changes when selecting an option in a `<select>`.
- Forms with no help at all.
- Captchas with images or distorted text in the login.
