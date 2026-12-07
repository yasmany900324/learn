# Teclado

Mucha gente navega **sin ratón**: con teclado, con lectores de pantalla o con dispositivos que imitan al teclado (pulsadores, control por voz). Todo debe poder usarse así.

## Criterios (nivel A)
- **2.1.1 Teclado**: toda la funcionalidad se puede usar con el teclado, sin exigir tiempos concretos de pulsación.
- **2.1.2 Sin trampas para el foco del teclado**: si el foco entra en un componente, también puede salir con el teclado (por ejemplo, con `Tab` o `Esc`).
- **2.1.4 Atajos de teclado de un solo carácter**: si hay atajos de una sola tecla (letra, número, signo), se pueden desactivar, cambiar o solo funcionan cuando el componente tiene el foco.

## Cómo aplicarlo
- Usa elementos nativos (`<button>`, `<a href>`, `<input>`): ya funcionan con teclado.
- Si usas un `<div>` interactivo, necesita `tabindex="0"`, un `role` y manejar `Enter` y `Espacio`… mejor evitarlo.
- En modales: lleva el foco dentro, permite cerrar con `Esc` y devuelve el foco al botón que lo abrió.
- Prueba la página solo con `Tab`, `Shift + Tab`, `Enter`, `Espacio` y las flechas.

```html
<!-- Mal: no recibe foco ni responde a Enter -->
<div onclick="guardar()">Guardar</div>

<!-- Bien -->
<button type="button" onclick="guardar()">Guardar</button>
```

## Errores comunes
- Menús desplegables que solo se abren al pasar el ratón.
- Reproductores o mapas incrustados de los que el foco no puede salir.
- Atajos de una letra que se activan sin querer al usar control por voz.
