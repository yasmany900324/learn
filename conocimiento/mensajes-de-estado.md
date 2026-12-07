# Mensajes de estado

Cuando algo cambia en la página **sin mover el foco** («Guardado», «3 resultados», «Producto añadido al carrito»), quien ve la pantalla lo nota, pero el lector de pantalla **no dice nada** si no se lo indicamos.

## Criterio (nivel AA)
- **4.1.3 Mensajes de estado**: los mensajes que informan del **resultado de una acción**, del **progreso**, de un **error** o del **estado de la aplicación**, y que **no reciben el foco**, se marcan con un **rol o propiedad** para que las tecnologías de apoyo los anuncien sin interrumpir la tarea.

## Roles y propiedades
- `role="status"` (equivale a `aria-live="polite"`): informativo; se anuncia cuando el lector termina lo que está diciendo. Ej.: «Cambios guardados», «12 resultados».
- `role="alert"` (equivale a `aria-live="assertive"`): urgente; interrumpe. Ej.: «Error: la sesión ha caducado».
- `role="log"`: mensajes que se van añadiendo (chat, historial).
- `role="progressbar"` o texto de progreso dentro de un `status`.

## Cómo aplicarlo
- El contenedor *live* debe **existir en la página antes** de meter el mensaje; luego solo cambias su texto.
- Usa `alert` con moderación: interrumpe al usuario.
- Mensajes cortos y claros.
- No hace falta si el foco ya se mueve al mensaje (por ejemplo, un diálogo).

```html
<div role="status" id="estado"></div>

<script>
  // Tras añadir al carrito
  document.getElementById("estado").textContent =
    "Producto añadido. Tienes 3 artículos en el carrito.";
</script>
```

## Errores comunes
- *Toasts* o avisos que aparecen y desaparecen sin anunciarse.
- Crear el contenedor con `aria-live` a la vez que el mensaje (muchos lectores no lo leen).
- Usar `role="alert"` para todo y saturar al usuario.
- Resultados de búsqueda filtrados sin anunciar cuántos hay.
