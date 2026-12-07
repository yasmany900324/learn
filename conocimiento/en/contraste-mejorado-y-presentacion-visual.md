# Enhanced contrast and visual presentation

AAA aims for **maximum readability**: more contrast, comfortable blocks of text, controlled background audio and no text in images.

## Criteria (level AAA)
- **1.4.6 Contrast (Enhanced)**: at least **7:1** for normal text and **4.5:1** for large text (AA required 4.5:1 and 3:1).
- **1.4.7 Low or No Background Audio**: in prerecorded audio with speech, background sound is **absent**, **can be turned off**, or is at least **20 dB lower** than the speech.
- **1.4.8 Visual Presentation**: for blocks of text, users can **choose text and background colors**, and also:
  - Lines of **80 characters at most** (40 for Chinese, Japanese or Korean).
  - Text is **not justified** (aligned to one side).
  - Line spacing of at least **1.5** and paragraph spacing **1.5 times** larger than the line spacing.
  - Text can be resized to **200%** without horizontal scrolling.
- **1.4.9 Images of Text (No Exception)**: images of text are used only if **decorative** or **essential** (for example, logos). AA (1.4.5) had more exceptions.

## How to apply it
- Near-black body text on white: `#333` on `#fff` = 12.6:1.
- Limit text width with `max-width` in `ch`.
- Respect system colors and high contrast mode (`forced-colors`).
- In podcasts and videos, keep music very low or remove it when someone speaks.

```css
.article {
  max-width: 70ch;
  line-height: 1.5;
  text-align: left; /* never justify */
  color: #333;
  background: #fff;
}
.article p { margin-bottom: 1.5em; }
```

## Common mistakes
- Justified text with "rivers" of space between words.
- Paragraphs spanning the full width of a large screen.
- Background music drowning out the voice in explainer videos.
