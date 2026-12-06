# Promesas y async/await

> Apuntes de ejemplo.

- Una promesa representa un valor que llegará más tarde.
- `async/await` hace que el código asíncrono se lea como síncrono.

```js
async function cargar() {
  const res = await fetch("datos.json");
  return res.json();
}
```
