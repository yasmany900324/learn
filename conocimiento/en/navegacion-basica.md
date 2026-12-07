# Basic navigation

Helps people **find their way** and **move around** the page and the site without getting lost, especially with a keyboard or a screen reader.

## Criteria (level A)
- **2.4.1 Bypass Blocks**: there is a way to skip content repeated on every page (header, menu).
- **2.4.2 Page Titled**: each page has a `<title>` that describes its topic or purpose.
- **2.4.3 Focus Order**: focus moves through elements in an order that preserves meaning and operability.
- **2.4.4 Link Purpose (In Context)**: the purpose of each link can be understood from its text or its context (sentence, paragraph, cell or list).

## How to apply it
- First focusable element: a "Skip to content" link pointing to `<main>`.
- Use landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) and headings: they also help skipping.
- Titles like "Page – Section – Site", from most specific to most general.
- Avoid `tabindex` greater than 0: it breaks the natural order.
- Descriptive link text: "Download the report (PDF)" instead of "Click here".

```html
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>…</header>
  <nav>…</nav>
  <main id="main" tabindex="-1">…</main>
</body>
```

## Common mistakes
- A skip link that exists but doesn't move focus.
- Every page with the same `<title>`.
- Several "Read more" links with no context to tell them apart.
- Modals or menus placed at the end of the code that focus never reaches.
