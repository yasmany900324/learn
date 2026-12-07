# Forms and predictable behavior

The page must **behave as expected**, and forms must **explain what they ask for** and **help fix** errors.

## Criteria (level A)
- **3.1.1 Language of Page**: the main language is set with `lang` on `<html>`, so screen readers pronounce it correctly.
- **3.2.1 On Focus**: focusing an element **doesn't cause a change of context** (opening windows, submitting, going to another page).
- **3.2.2 On Input**: changing a control's value **doesn't automatically change the context**, unless the user is warned beforehand.
- **3.2.6 Consistent Help** *(new in 2.2)*: if help mechanisms (contact, chat, FAQ) appear on several pages, they are **in the same relative order**.
- **3.3.1 Error Identification**: if an error is detected automatically, the **field is identified** and the **error is described in text**.
- **3.3.2 Labels or Instructions**: fields that ask for input have labels or instructions.
- **3.3.7 Redundant Entry** *(new in 2.2)*: information already entered in the same process is **auto-filled** or **selectable**, without retyping it (unless essential, for security, or no longer valid).

## How to apply it
- `<html lang="en">` on every page.
- A `<select>` shouldn't navigate when the option changes: add a "Go" button.
- Error messages next to the field, linked with `aria-describedby`, plus `aria-invalid="true"`.
- State formats and required fields in the label, not only in the placeholder.
- A "Billing address is the same as shipping" checkbox.

```html
<label for="phone">Phone (9 digits)</label>
<input id="phone" type="tel" aria-invalid="true" aria-describedby="phone-error">
<p id="phone-error">Error: enter 9 digits, no spaces.</p>
```

## Common mistakes
- Placeholder as the only label (it disappears when typing).
- Errors shown only with a red border.
- Forms that submit on their own when leaving the last field.
- Asking for the same email in several steps of a checkout.
