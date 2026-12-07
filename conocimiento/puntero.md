# Puntero

Ratón, dedo, lápiz o control por voz: todos son **punteros**. Hay personas con temblores, movilidad reducida o que usan un solo dedo o un puntero en la cabeza.

## Criterios (nivel A)
- **2.5.1 Gestos del puntero**: lo que se hace con gestos **multipunto** (pellizcar con dos dedos) o **basados en trayectoria** (deslizar dibujando un recorrido) también se puede hacer con **un solo puntero sin trayectoria** (tocar, clic), salvo que el gesto sea esencial.
- **2.5.2 Cancelación del puntero**: la acción se ejecuta al **soltar** (evento *up*), no al pulsar, o se puede deshacer o cancelar apartando el puntero antes de soltar.
- **2.5.3 Etiqueta en el nombre**: si un control tiene texto visible, su **nombre accesible lo contiene** (idealmente al principio). Así el control por voz funciona diciendo lo que se ve.
- **2.5.4 Activación por movimiento**: lo que se activa **moviendo o agitando el dispositivo** también se puede hacer con un control normal, y se puede desactivar.

## Cómo aplicarlo
- Mapas y carruseles: añade botones **+ / −** y **anterior / siguiente** además de los gestos.
- Usa `click` (se dispara al soltar) en lugar de `mousedown` o `touchstart` para acciones importantes.
- No pongas un `aria-label` distinto del texto visible.
- «Agitar para deshacer»: ofrece también un botón «Deshacer».

```html
<!-- Mal: se ve «Buscar», pero el nombre accesible es otro -->
<button aria-label="Iniciar consulta">Buscar</button>

<!-- Bien: el nombre accesible contiene el texto visible -->
<button aria-label="Buscar productos">Buscar</button>
```

## Errores comunes
- Deslizadores (*sliders*) que solo funcionan arrastrando.
- Botones que actúan al pulsar (`mousedown`) sin posibilidad de cancelar.
- Iconos con `aria-label` que no coincide con su texto o *tooltip* visible.
