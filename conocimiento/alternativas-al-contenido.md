# Alternativas al contenido

Todo lo que **no es texto** (imágenes, audio, vídeo) necesita una **alternativa** para quien no puede verlo u oírlo.

## Criterios (nivel A)
- **1.1.1 Contenido no textual**: toda imagen o control no textual tiene una alternativa de texto equivalente.
- **1.2.1 Solo audio y solo vídeo (pregrabado)**: el audio tiene transcripción; el vídeo sin sonido tiene transcripción o pista de audio.
- **1.2.2 Subtítulos (pregrabado)**: los vídeos con audio tienen subtítulos.
- **1.2.3 Audiodescripción o alternativa multimedia (pregrabado)**: se describe lo que solo se ve en el vídeo, o hay una alternativa en texto.

## Cómo aplicarlo
- Imagen informativa: `alt` que explique **lo que comunica**, no cómo se ve.
- Imagen decorativa: `alt=""` para que el lector de pantalla la ignore.
- Imagen que es un enlace o botón: el `alt` describe **la acción o el destino**.
- Iconos SVG con significado: `role="img"` y `aria-label`, o texto oculto visualmente.

```html
<img src="grafico.png" alt="Las ventas subieron un 20 % en 2024">
<img src="adorno.svg" alt="">
<a href="/"><img src="logo.svg" alt="Inicio"></a>
```

## Errores comunes
- `alt="imagen"` o el nombre del archivo como texto alternativo.
- Subtítulos automáticos sin revisar.
- Texto importante dentro de una imagen sin repetirlo en el `alt`.
