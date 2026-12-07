# Navigation and orientation

At AA, besides being able to move around (level A), users must be able to **find** pages in several ways and **understand** where they are thanks to clear headings and labels.

## Criteria (level AA)
- **2.4.5 Multiple Ways**: there is **more than one way** to reach a page within the site (menu, search, site map, table of contents, related links). Exception: pages that are a step in a process (for example, step 3 of a checkout).
- **2.4.6 Headings and Labels**: headings and labels **describe** the topic or purpose of what they head or label.

> 2.4.6 doesn't require headings to exist (that's covered by 1.3.1); it requires that, **if they exist, they are descriptive**.

## How to apply it
- Combine the main menu with a **search** or a **site map**.
- Breadcrumbs to show which part of the site you are in.
- Headings that make sense **out of context**: screen readers list them on their own.
- Specific form labels: "Date of birth (dd/mm/yyyy)" is better than "Date".

```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/courses">Courses</a></li>
    <li aria-current="page">WCAG 2.2</li>
  </ol>
</nav>
```

## Common mistakes
- Large sites with only a menu and no search.
- Repeated generic headings: "More information", "Section 1".
- Ambiguous labels: "Name" when first and last names are asked for separately.
