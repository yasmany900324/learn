# Visible and unobscured focus

Keyboard users need to **see where they are** at all times. Focus is their "cursor".

## Criteria (level AA)
- **2.4.7 Focus Visible**: any element that receives keyboard focus shows a **visible indicator**.
- **2.4.11 Focus Not Obscured (Minimum)** *(new in 2.2)*: when an element receives focus, it is **not entirely hidden** by author-created content (sticky headers, cookie banners, floating chats). Partial overlap is allowed at AA; at AAA (2.4.12) nothing may cover it.

## How to apply it
- **Never** `outline: none` without an alternative focus style.
- Use `:focus-visible` to show focus for keyboard users without bothering mouse clicks.
- An indicator with good contrast (3:1, see 1.4.11) and enough thickness (2 px or more).
- Sticky headers: add `scroll-padding-top` so the focused element isn't hidden underneath.
- Cookie banners and chats: they shouldn't cover content, or they should be dismissible.

```css
:focus-visible {
  outline: 3px solid #1a5fb4;
  outline-offset: 2px;
}

/* 64 px sticky header */
html { scroll-padding-top: 5rem; }
```

## Common mistakes
- CSS resets that remove `outline` from everything.
- A focus indicator whose color is similar to the background.
- A cookie banner fixed at the bottom covering footer links while tabbing.
- Dropdown menus left open on top of the next focused element.
