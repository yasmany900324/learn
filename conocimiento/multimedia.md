# Multimedia

En el nivel AA, el audio y el vídeo deben ser accesibles también **en directo** y para quien **no ve** la imagen.

## Criterios (nivel AA)
- **1.2.4 Subtítulos (en directo)**: el contenido multimedia **en directo** con audio (webinars, retransmisiones) tiene **subtítulos**.
- **1.2.5 Audiodescripción (pregrabado)**: los vídeos pregrabados tienen **audiodescripción**: una voz que narra en las pausas la información visual importante (acciones, textos en pantalla, cambios de escena).

> En el nivel A (1.2.3) bastaba con audiodescripción **o** una alternativa en texto. En AA la **audiodescripción es obligatoria**.

## Cómo aplicarlo
- Directo: subtítulos por **estenotipia/CART** (persona) o subtítulos automáticos **revisados** en tiempo real.
- Si la información visual ya se dice en el audio («como veis en esta gráfica, las ventas suben»), puede no hacer falta audiodescripción extra.
- Ofrece una versión con audiodescripción o una pista de audio alternativa en el reproductor.
- Usa reproductores accesibles con controles de teclado y botón de subtítulos.

```html
<video controls>
  <source src="curso.mp4" type="video/mp4">
  <track kind="captions" src="curso.es.vtt" srclang="es" label="Español" default>
  <track kind="descriptions" src="curso-ad.es.vtt" srclang="es" label="Audiodescripción">
</video>
```

## Errores comunes
- Webinars en directo sin subtítulos.
- Vídeos con texto en pantalla (datos, nombres, rótulos) que nadie lee en voz.
- Subtítulos automáticos sin revisar en eventos importantes.
