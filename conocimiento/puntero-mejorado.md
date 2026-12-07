# Puntero mejorado

En AAA, los objetivos táctiles son **grandes y cómodos**, y el usuario puede **combinar formas de entrada** (táctil, ratón, teclado, voz) cuando quiera.

## Criterios (nivel AAA)
- **2.5.5 Tamaño del objetivo (mejorado)**: los objetivos miden al menos **44 × 44 px CSS** (en AA, 2.5.8 pedía 24 × 24). Excepciones:
  - **Equivalente**: hay otro control que hace lo mismo y sí cumple.
  - **En línea**: enlaces dentro de un párrafo de texto.
  - **Control del navegador**: el tamaño lo decide el navegador y el autor no lo cambió.
  - **Esencial**: el tamaño es imprescindible.
- **2.5.6 Mecanismos de entrada simultáneos**: el contenido **no limita** el uso de las formas de entrada disponibles. Si alguien usa una tableta con teclado y ratón, puede alternar entre tocar, hacer clic y teclear **cuando quiera**.

## Cómo aplicarlo
- Botones e iconos de al menos **44 × 44 px** (es también la recomendación de Apple y similar a los 48 dp de Android).
- Agranda el área táctil con `padding` aunque el icono sea pequeño.
- No desactives el ratón o el teclado al detectar una pantalla táctil.
- Usa *Pointer Events* (`pointerdown`, `pointerup`), que funcionan con cualquier puntero.

```css
.boton-icono {
  min-width: 44px;
  min-height: 44px;
  display: inline-grid;
  place-items: center;
}
```

```js
// Funciona con ratón, dedo o lápiz
boton.addEventListener("pointerup", accion);
```

## Errores comunes
- Iconos de 16–24 px como únicos controles en móvil.
- Detectar «es táctil» y ocultar los controles de teclado o ratón.
- Escuchar solo `touchstart` y romper el uso con ratón.
