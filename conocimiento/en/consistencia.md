# Consistency

When things are **always in the same place** and **have the same name**, a site is easier to learn. This especially helps people with cognitive disabilities, low vision (who only see part of the magnified screen) or who use a screen reader.

## Criteria (level AA)
- **3.1.2 Language of Parts**: passages in **another language** are marked with `lang`, so the screen reader switches pronunciation. Exceptions: proper names, technical terms and words already adopted into the language.
- **3.2.3 Consistent Navigation**: menus and navigation blocks repeated across pages appear **in the same relative order** (unless the user changes it).
- **3.2.4 Consistent Identification**: components with **the same function** are identified **the same way** across the site (same text, same icon, same `alt`).

## How to apply it
- Use shared templates for the header, menu and footer.
- Pick one name per action and keep it: if it's "Search", it shouldn't be "Find" on another page.
- Same icon = same function (and same text alternative).
- Mark quotes, titles of works or phrases in another language.

```html
<html lang="en">
…
<p>The motto is <span lang="fr">"l'accessibilité pour tous"</span>.</p>
```

## Common mistakes
- Menus that change order depending on the section.
- The magnifier icon with `alt="Search"` on one page and `alt="Magnifier"` on another.
- "Download" buttons with different texts for the same action.
- Foreign phrases read with the wrong pronunciation.
