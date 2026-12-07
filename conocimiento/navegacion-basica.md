# Navegación básica

Ayuda a **orientarse** y a **moverse** por la página y el sitio sin perderse, sobre todo con teclado o lector de pantalla.

## Criterios (nivel A)
- **2.4.1 Evitar bloques**: hay una forma de saltar el contenido que se repite en cada página (cabecera, menú).
- **2.4.2 Página titulada**: cada página tiene un `<title>` que describe su tema o propósito.
- **2.4.3 Orden del foco**: el foco recorre los elementos en un orden que conserva el significado y la operabilidad.
- **2.4.4 Propósito de los enlaces (en contexto)**: se entiende adónde lleva cada enlace por su texto o por su contexto (frase, párrafo, celda o lista).

## Cómo aplicarlo
- Primer elemento enfocable: un enlace «Saltar al contenido» hacia `<main>`.
- Usa *landmarks* (`<header>`, `<nav>`, `<main>`, `<footer>`) y encabezados: también sirven para saltar.
- Títulos del tipo «Página – Sección – Sitio», del más específico al más general.
- Evita `tabindex` mayor que 0: rompe el orden natural.
- Textos de enlace descriptivos: «Descargar el informe (PDF)» en lugar de «Haz clic aquí».

```html
<body>
  <a class="saltar" href="#principal">Saltar al contenido</a>
  <header>…</header>
  <nav>…</nav>
  <main id="principal" tabindex="-1">…</main>
</body>
```

## Errores comunes
- Enlace de salto que existe pero no mueve el foco.
- Todas las páginas con el mismo `<title>`.
- Varios enlaces «Leer más» sin contexto que los distinga.
- Modales o menús que se abren al final del código y el foco no llega a ellos.
