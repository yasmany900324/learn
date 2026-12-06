# Promises and async/await

> Example notes.

- A promise represents a value that will arrive later.
- `async/await` makes asynchronous code read like synchronous code.

```js
async function load() {
  const res = await fetch("data.json");
  return res.json();
}
```
