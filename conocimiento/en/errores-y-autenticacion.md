# Errors and authentication

At AA it's not enough to **flag** the error (level A): you must **help fix it**, **prevent** serious errors, and not turn logging in into a memory test.

## Criteria (level AA)
- **3.3.3 Error Suggestion**: if an error is detected and the fix is known, a **correction is suggested** (unless it would compromise security).
- **3.3.4 Error Prevention (Legal, Financial, Data)**: for actions with legal or financial consequences, or that delete or modify user data, the submission is at least one of:
  - **Reversible** (it can be undone).
  - **Checked**: data is checked and the user can correct it.
  - **Confirmed**: there is a step to review and confirm before submitting.
- **3.3.8 Accessible Authentication (Minimum)** *(new in 2.2)*: no login step requires a **cognitive function test** (remembering a password, transcribing characters, solving a calculation or puzzle) unless there is:
  - An **alternative method** without that test.
  - A **mechanism to assist**: allowing **paste** and password manager **autofill**.
  - Recognition of **objects** or the user's **own content** (for example, photos they uploaded). *At AAA (3.3.9) this exception no longer applies.*

## How to apply it
- Errors with a suggestion: "The email must include @. Did you mean ana@mail.com?".
- A summary page before paying or submitting an official request.
- An "I have reviewed the data" checkbox or an "Undo" button after deleting.
- **Never** block paste in password or code fields.
- Offer passkeys, magic email links or sign-in with providers (OAuth).

```html
<label for="password">Password</label>
<input id="password" type="password" autocomplete="current-password">
<!-- No onpaste="return false" -->
```

## Common mistakes
- Generic messages: "Invalid form".
- Blocking paste in passwords or verification codes.
- Distorted-text CAPTCHAs with no alternative.
- One-click purchases with no summary or way to cancel.
