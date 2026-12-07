# Advanced navigation and focus

At AAA, users always **know where they are**, understand **each link on its own**, content is **organized into sections**, and focus is **highly visible and never covered**.

## Criteria (level AAA)
- **2.4.8 Location**: there is information about **where the user is** within the site (breadcrumbs, site map, current section highlighted in the menu).
- **2.4.9 Link Purpose (Link Only)**: the **link text alone** explains where it goes, without relying on context (at A, 2.4.4 allowed using context).
- **2.4.10 Section Headings**: content is **organized with section headings**.
- **2.4.12 Focus Not Obscured (Enhanced)** *(new in 2.2)*: the focused element is **not covered at all** by author content (at AA, 2.4.11 allowed partial overlap).
- **2.4.13 Focus Appearance** *(new in 2.2)*: the focus indicator is:
  - At least **as large as a 2 px border** around the element.
  - At least **3:1** contrast between the focused and unfocused states.

## How to apply it
- Mark the current page in the menu with `aria-current="page"` and a visible style.
- Links like "Read more about WCAG 2.2" instead of "Read more".
- Break long texts with `<h2>`/`<h3>` and use `<section>` with a heading.
- A thick focus outline offset from the element.

```css
:focus-visible {
  outline: 3px solid #0b3d91; /* ≥ 2 px and good contrast */
  outline-offset: 3px;
}
nav a[aria-current="page"] {
  font-weight: bold;
  text-decoration: underline;
}
```

## Common mistakes
- Repeated "Here", "View" or "More" links on the page.
- A 1 px dotted focus ring that's hard to see.
- Sticky headers that partly cover the focused element.
- Long texts without any intermediate heading.
