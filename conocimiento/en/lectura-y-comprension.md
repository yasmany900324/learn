# Reading and understanding

At AAA, content is written so that **as many people as possible** can understand it, including people with dyslexia, cognitive disabilities or limited command of the language.

## Criteria (level AAA)
- **3.1.3 Unusual Words**: there is a mechanism to find the meaning of **jargon, idioms and technical terms** (glossary, definition in the text, link to a dictionary).
- **3.1.4 Abbreviations**: there is a mechanism to find the **meaning or expanded form** of abbreviations.
- **3.1.5 Reading Level**: if the text requires a reading level **above lower secondary education** (about 9 years of schooling), a **simpler version** or supplemental content (summaries, images, audio) is provided.
- **3.1.6 Pronunciation**: if meaning depends on how a word is pronounced, **how to pronounce it** is provided.

## How to apply it
- Write short sentences with common words (plain language).
- Define technical terms the first time they appear or in a glossary.
- Use `<abbr>` with `title` for acronyms.
- Add a plain-language summary at the start of complex texts.
- For pronunciation, use phonetic transcription or `<ruby>` in languages like Japanese.

```html
<p>
  We comply with
  <abbr title="Web Content Accessibility Guidelines">WCAG</abbr> 2.2.
</p>
```

## Common mistakes
- Acronyms explained nowhere.
- Legal or technical texts with no simplified version.
- Internal jargon that only the team understands.
