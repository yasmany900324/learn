# Animations

Some people experience **dizziness, nausea or migraines** from on-screen motion (vestibular disorders), and flashes can trigger **seizures**. AAA removes those risks.

## Criteria (level AAA)
- **2.3.2 Three Flashes**: nothing flashes **more than 3 times per second**, with no exceptions (at A, 2.3.1 allowed flashes below certain thresholds).
- **2.3.3 Animation from Interactions**: motion animation **triggered by an interaction** (on scroll, on click) can be **disabled**, unless it's essential.

## How to apply it
- Respect the system preference `prefers-reduced-motion`.
- Offer a "Reduce animations" toggle on the site itself.
- Replace large movements (sliding, zooming, parallax) with gentle opacity transitions.
- Avoid parallax and scroll effects that move content a lot.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Common mistakes
- Parallax effects with no way to turn them off.
- Elements that fly or spin in on scroll.
- Ignoring the operating system's "Reduce motion" setting.
