# Animaciones

Algunas personas sufren **mareos, náuseas o migrañas** con el movimiento en pantalla (trastornos vestibulares), y los destellos pueden provocar **crisis epilépticas**. En AAA se eliminan esos riesgos.

## Criterios (nivel AAA)
- **2.3.2 Tres destellos**: nada destella **más de 3 veces por segundo**, sin excepciones (en A, 2.3.1 permitía destellos por debajo de ciertos umbrales).
- **2.3.3 Animación por interacción**: las animaciones de movimiento **provocadas por una interacción** (al hacer scroll, al pulsar) se pueden **desactivar**, salvo que sean esenciales.

## Cómo aplicarlo
- Respeta la preferencia del sistema `prefers-reduced-motion`.
- Ofrece un interruptor «Reducir animaciones» en la propia web.
- Cambia los movimientos grandes (deslizar, hacer zoom, *parallax*) por transiciones suaves de opacidad.
- Evita el *parallax* y los efectos de scroll que mueven mucho el contenido.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Errores comunes
- Efectos *parallax* sin forma de desactivarlos.
- Elementos que entran volando o girando al hacer scroll.
- Ignorar la opción «Reducir movimiento» del sistema operativo.
