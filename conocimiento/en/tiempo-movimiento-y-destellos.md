# Timing, motion and flashes

Some people need **more time** to read or act, are distracted by **motion**, or can have seizures triggered by **flashes**.

## Criteria (level A)
- **2.2.1 Timing Adjustable**: if there is a time limit, the user can **turn it off**, **adjust it** (at least 10 times longer) or **extend it** (with a warning and a simple action, at least 10 times). Exceptions: real-time events, when the limit is essential, or if it exceeds 20 hours.
- **2.2.2 Pause, Stop, Hide**: content that moves, blinks or scrolls automatically for **more than 5 seconds** (alongside other content) can be paused, stopped or hidden. The same applies to auto-updating content.
- **2.3.1 Three Flashes or Below Threshold**: nothing flashes **more than 3 times per second**, unless the flashes are below the general flash and red flash thresholds.

## How to apply it
- Warn before a session expires and offer "I need more time".
- Carousels and tickers: a visible pause button and no auto-advance if possible.
- Background videos and animated GIFs: controls to stop them.
- Check videos and animations with the **PEAT** tool if they contain flashes.

```html
<div class="carousel" aria-roledescription="carousel">
  <button type="button" aria-pressed="false">Pause</button>
  <!-- slides -->
</div>
```

## Common mistakes
- Forms that close due to inactivity without warning.
- Auto-playing carousels with no pause button.
- Ad banners that blink endlessly.
