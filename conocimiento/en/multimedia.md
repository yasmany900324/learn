# Multimedia

At level AA, audio and video must also be accessible **live** and for people who **can't see** the picture.

## Criteria (level AA)
- **1.2.4 Captions (Live)**: **live** multimedia with audio (webinars, broadcasts) has **captions**.
- **1.2.5 Audio Description (Prerecorded)**: prerecorded videos have **audio description**: a voice that narrates, during pauses, the important visual information (actions, on-screen text, scene changes).

> At level A (1.2.3) audio description **or** a text alternative was enough. At AA, **audio description is required**.

## How to apply it
- Live: captions by **stenography/CART** (a person) or auto-captions **reviewed** in real time.
- If the visual information is already said in the audio ("as you can see in this chart, sales go up"), extra audio description may not be needed.
- Offer a version with audio description or an alternative audio track in the player.
- Use accessible players with keyboard controls and a captions button.

```html
<video controls>
  <source src="course.mp4" type="video/mp4">
  <track kind="captions" src="course.en.vtt" srclang="en" label="English" default>
  <track kind="descriptions" src="course-ad.en.vtt" srclang="en" label="Audio description">
</video>
```

## Common mistakes
- Live webinars without captions.
- Videos with on-screen text (data, names, titles) that nobody reads aloud.
- Unreviewed auto-captions at important events.
