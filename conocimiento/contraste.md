# Contraste

Con poco contraste, el contenido **no se distingue** para personas con baja visión, daltonismo o, simplemente, con una pantalla al sol.

## Criterios (nivel AA)
- **1.4.3 Contraste mínimo**: el texto tiene un contraste de al menos **4.5:1** con su fondo.
  - **Texto grande** (≥ 24 px normal o ≥ 18.66 px en negrita): basta con **3:1**.
  - Excepciones: texto decorativo, deshabilitado, logotipos o texto que forma parte de una imagen sin importancia.
- **1.4.11 Contraste no textual**: al menos **3:1** para:
  - **Componentes de interfaz**: bordes de campos y botones, indicador de foco, estados (marcado, seleccionado).
  - **Gráficos** necesarios para entender el contenido: iconos, líneas de un gráfico, sectores de una tarta.

## Cómo aplicarlo
- Mide con herramientas: **WebAIM Contrast Checker**, **Colour Contrast Analyser** o el inspector de DevTools.
- Revisa también los estados `:hover`, `:focus` y `:disabled`, y el texto del *placeholder*.
- Texto sobre imágenes: añade una capa oscura o un fondo sólido detrás del texto.
- Define la paleta con contrastes válidos desde el principio (variables CSS).

```css
/* #767676 sobre blanco = 4.54:1 → cumple AA para texto normal */
.texto-secundario { color: #767676; background: #fff; }

/* Borde de campo visible: #8a8a8a sobre blanco ≈ 3.4:1 */
input { border: 1px solid #8a8a8a; }
```

## Errores comunes
- Gris claro sobre blanco para textos secundarios o *placeholders*.
- Campos de formulario con borde casi invisible.
- Botones con texto blanco sobre colores pastel.
- Revisar solo el modo claro y olvidar el modo oscuro.
