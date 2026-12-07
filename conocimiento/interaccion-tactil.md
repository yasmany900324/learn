# Interacción táctil

Dos criterios **nuevos en WCAG 2.2** pensados para personas con temblores, poca precisión o que usan punteros alternativos (y para cualquiera con el móvil en una mano).

## Criterios (nivel AA)
- **2.5.7 Movimientos de arrastre** *(nuevo en 2.2)*: todo lo que se hace **arrastrando** también se puede hacer con **un solo puntero sin arrastrar** (tocar o hacer clic), salvo que arrastrar sea esencial.
- **2.5.8 Tamaño del objetivo (mínimo)** *(nuevo en 2.2)*: los objetivos táctiles miden al menos **24 × 24 px CSS**. Excepciones:
  - **Espaciado**: un objetivo más pequeño vale si un círculo de 24 px centrado en él no toca otro objetivo ni el círculo de otro objetivo.
  - **Equivalente**: hay otro control que hace lo mismo y sí cumple.
  - **En línea**: enlaces dentro de un párrafo de texto.
  - **Control del navegador**: el tamaño lo decide el navegador y el autor no lo cambió.
  - **Esencial**: el tamaño es imprescindible (por ejemplo, puntos en un mapa).

> En AAA (2.5.5) el tamaño sube a **44 × 44 px**.

## Cómo aplicarlo
- Listas reordenables: añade botones **subir / bajar** o un menú «Mover a…».
- Deslizadores (*sliders*): permite tocar en la pista y usar botones **+ / −** o un campo numérico.
- Iconos pequeños: amplía el área táctil con `padding` o `min-width`/`min-height`.
- Deja espacio entre botones pequeños (paginación, iconos de redes sociales).

```css
.boton-icono {
  min-width: 24px;
  min-height: 24px;
  padding: 4px; /* agranda el área táctil sin cambiar el icono */
}
```

## Errores comunes
- *Kanban* o listas que solo se reordenan arrastrando.
- Botones «×» de cerrar de 12–16 px pegados a otros controles.
- Paginación con números diminutos y juntos.
