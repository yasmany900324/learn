# Operable

> Los componentes de la interfaz y la navegación deben poder usarse.

## Pautas

- **Accesible por teclado**: todo funciona con teclado y sin trampas de foco.
- **Tiempo suficiente**: permitir pausar, ampliar o quitar límites de tiempo.
- **Convulsiones**: nada que destelle más de 3 veces por segundo.
- **Navegable**: títulos de página claros, orden de foco lógico, foco visible y enlaces descriptivos.
- **Modalidades de entrada**: gestos simples y áreas táctiles suficientemente grandes.

## Ejemplos prácticos

- No quitar `outline` sin dar otro estilo de foco (`:focus-visible`).
- Enlace "Saltar al contenido" al inicio de la página.
- Usar `<button>` en vez de `<div onclick>`.
