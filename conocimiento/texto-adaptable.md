# Texto adaptable

Las personas con baja visión **amplían**, **cambian el espaciado** o **giran** el dispositivo. El contenido debe **adaptarse** sin perderse ni romperse.

## Criterios (nivel AA)
- **1.3.4 Orientación**: el contenido funciona en **vertical y horizontal**; no se bloquea una orientación salvo que sea esencial.
- **1.3.5 Identificar el propósito de la entrada**: los campos con datos personales usan `autocomplete` (nombre, correo, teléfono…) para que se rellenen solos o se muestren con iconos.
- **1.4.4 Cambio de tamaño del texto**: se puede ampliar el texto al **200 %** sin perder contenido ni funciones.
- **1.4.5 Imágenes de texto**: se usa **texto real**, no imágenes con texto (salvo logotipos o casos esenciales).
- **1.4.10 Reajuste (reflow)**: a **320 px de ancho CSS** (equivale a un zoom del 400 % en 1280 px) todo se lee **sin scroll horizontal**, salvo tablas, mapas o similares.
- **1.4.12 Espaciado del texto**: no se pierde contenido si el usuario aplica: interlineado **1.5**, espacio entre párrafos **2×**, entre letras **0.12×** y entre palabras **0.16×** el tamaño de la fuente.
- **1.4.13 Contenido al pasar el ratón o enfocar**: los *tooltips* y menús emergentes se pueden **descartar** (`Esc`), son **persistentes** (se puede mover el ratón encima) y **no desaparecen solos**.

## Cómo aplicarlo
- Tamaños en `rem`/`em` y diseño *responsive* con `flex`, `grid` y `@media`.
- Nunca `user-scalable=no` ni `maximum-scale=1` en el `<meta viewport>`.
- Evita alturas fijas en contenedores de texto: usa `min-height`.
- Prueba con zoom del navegador al 200 % y 400 %, y con un *bookmarklet* de espaciado de texto.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<input type="email" id="correo" autocomplete="email">
```

```css
html { font-size: 100%; }
.tarjeta { min-height: 10rem; /* no height fija */ }
```

## Errores comunes
- Bloquear el zoom en móviles.
- Botones con `height` fija que cortan el texto al ampliar.
- *Tooltips* que desaparecen al intentar leerlos.
- Banners con texto incrustado en la imagen.
