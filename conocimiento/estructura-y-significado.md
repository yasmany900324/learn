# Estructura y significado

La **estructura** y el **significado** del contenido deben estar en el código, no solo en cómo se ve. Así los lectores de pantalla y otras tecnologías pueden transmitirlos.

## Criterios (nivel A)
- **1.3.1 Información y relaciones**: encabezados, listas, tablas y etiquetas de formulario se marcan con el HTML adecuado.
- **1.3.2 Secuencia con significado**: el orden del código coincide con el orden lógico de lectura.
- **1.3.3 Características sensoriales**: las instrucciones no dependen solo de forma, tamaño, posición o sonido ("pulsa el botón redondo de la derecha").
- **1.4.1 Uso del color**: el color no es el único medio para transmitir información.

## Cómo aplicarlo
- Usa `<h1>`–`<h6>` en orden, sin saltar niveles por estética.
- Usa `<ul>`/`<ol>` para listas y `<table>` con `<th>` para datos tabulares.
- Asocia cada campo con su `<label for="...">`.
- No reordenes visualmente con CSS (`order`, `position`) si cambia el sentido.
- Acompaña el color con texto, iconos o subrayado (por ejemplo, enlaces subrayados y errores con mensaje).

```html
<label for="email">Correo</label>
<input id="email" type="email" aria-invalid="true">
<p class="error">⚠ Error: el correo no es válido</p>
```

## Errores comunes
- `<div class="titulo">` en lugar de un encabezado real.
- Campos obligatorios marcados solo en rojo.
- Tablas usadas para maquetar.
