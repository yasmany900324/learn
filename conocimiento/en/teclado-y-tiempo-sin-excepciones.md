# Keyboard and timing without exceptions

At AAA, the keyboard **always** works and time is **never** an obstacle: no limits, no forced interruptions, and no data loss when a session expires.

## Criteria (level AAA)
- **2.1.3 Keyboard (No Exception)**: **all** functionality can be operated with a keyboard, without the exception that A (2.1.1) allowed for actions that depend on the path of movement (like freehand drawing).
- **2.2.3 No Timing**: timing is **not an essential part** of the activity, except synchronized media or real-time events (a live auction, for example).
- **2.2.4 Interruptions**: interruptions (alerts, automatic updates, notifications) can be **postponed or suppressed**, except emergencies.
- **2.2.5 Re-authenticating**: if the session expires, the user can **log in again and continue** where they were **without losing data**.
- **2.2.6 Timeouts**: users are **warned** how long inactivity can last before data is lost, unless data is kept for **more than 20 hours**.

## How to apply it
- Drawing or signature tools: a keyboard alternative (for example, typing your name).
- Exams and forms with no countdown, or with an option to turn it off.
- Notification settings: "Do not disturb", postpone updates.
- Save drafts in `localStorage` or on the server while the user types.
- At the start of a long process: "If you're inactive for 30 minutes, your data will be lost".

```js
// Save the draft while typing
form.addEventListener("input", () => {
  localStorage.setItem("draft", JSON.stringify(getFormData()));
});
```

## Common mistakes
- Signature canvases that only work with a mouse or finger.
- Chat pop-ups or surveys that interrupt with no way to turn them off.
- Logging back in and finding the form empty.
