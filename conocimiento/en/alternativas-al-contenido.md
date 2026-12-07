# Content alternatives

Anything that **isn't text** (images, audio, video) needs an **alternative** for people who can't see or hear it.

## Criteria (level A)
- **1.1.1 Non-text Content**: every image or non-text control has an equivalent text alternative.
- **1.2.1 Audio-only and Video-only (Prerecorded)**: audio has a transcript; silent video has a transcript or an audio track.
- **1.2.2 Captions (Prerecorded)**: videos with audio have captions.
- **1.2.3 Audio Description or Media Alternative (Prerecorded)**: what is only shown visually is described, or there is a text alternative.

## How to apply it
- Informative image: an `alt` that explains **what it communicates**, not what it looks like.
- Decorative image: `alt=""` so screen readers skip it.
- Image used as a link or button: the `alt` describes **the action or destination**.
- Meaningful SVG icons: `role="img"` and `aria-label`, or visually hidden text.

```html
<img src="chart.png" alt="Sales grew 20% in 2024">
<img src="decoration.svg" alt="">
<a href="/"><img src="logo.svg" alt="Home"></a>
```

## Common mistakes
- `alt="image"` or the file name as alt text.
- Unreviewed auto-generated captions.
- Important text inside an image that isn't repeated in the `alt`.
