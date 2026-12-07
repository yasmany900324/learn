# Nombre, función, valor

Las tecnologías de apoyo (lectores de pantalla, control por voz) solo pueden usar un control si saben **cómo se llama**, **qué es** y **en qué estado está**.

## Criterio (nivel A)
- **4.1.2 Nombre, función, valor**: todo componente de interfaz tiene:
  - **Nombre** accesible: «Buscar», «Menú», «Cerrar».
  - **Función** (rol): botón, enlace, casilla, pestaña, diálogo…
  - **Estados, propiedades y valores** que se puedan leer y que **se notifiquen cuando cambian**: marcado, expandido, seleccionado, valor de un deslizador…

> **Nota:** el antiguo criterio **4.1.1 Procesamiento** (*Parsing*) quedó **obsoleto y se eliminó** en WCAG 2.2. Los navegadores actuales ya corrigen los errores de sintaxis del HTML.

## Cómo aplicarlo
- **Primero HTML nativo**: `<button>`, `<a href>`, `<input type="checkbox">`, `<select>`, `<details>` ya traen nombre, rol y estado.
- Si creas un componente propio, añade el `role` y los estados ARIA, y **actualízalos con JavaScript**.
- Botones de solo icono: nombre con `aria-label` o texto oculto visualmente.
- Primera regla de ARIA: si existe un elemento nativo, úsalo antes que ARIA.

```html
<!-- Botón de menú que se despliega -->
<button type="button" aria-expanded="false" aria-controls="menu">
  Menú
</button>
<ul id="menu" hidden>…</ul>

<!-- Interruptor propio -->
<button type="button" role="switch" aria-checked="true">
  Modo oscuro
</button>
```

## Errores comunes
- Botones de icono sin nombre (el lector dice solo «botón»).
- `<div>` o `<span>` usados como controles sin rol ni estado.
- `aria-expanded` que nunca cambia de valor.
- Roles ARIA que contradicen al elemento (`<button role="link">`).
