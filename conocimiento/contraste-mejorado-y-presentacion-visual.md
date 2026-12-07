# Contraste mejorado y presentación visual

En AAA se busca la **máxima legibilidad**: más contraste, bloques de texto cómodos de leer, audio de fondo controlado y nada de texto en imágenes.

## Criterios (nivel AAA)
- **1.4.6 Contraste mejorado**: al menos **7:1** para texto normal y **4.5:1** para texto grande (en AA eran 4.5:1 y 3:1).
- **1.4.7 Sonido de fondo bajo o ausente**: en audio pregrabado con voz, el fondo **no existe**, **se puede apagar** o está al menos **20 dB por debajo** de la voz.
- **1.4.8 Presentación visual**: en bloques de texto, el usuario puede **elegir colores** de texto y fondo, y además:
  - Líneas de **80 caracteres como máximo** (40 en chino, japonés o coreano).
  - Texto **no justificado** (alineado a un lado).
  - Interlineado de al menos **1.5** y espacio entre párrafos **1.5 veces** mayor que el interlineado.
  - Texto ampliable al **200 %** sin scroll horizontal.
- **1.4.9 Imágenes de texto (sin excepciones)**: solo se usan imágenes de texto si son **decorativas** o **esenciales** (por ejemplo, logotipos). En AA (1.4.5) había más excepciones.

## Cómo aplicarlo
- Texto principal casi negro sobre blanco: `#333` sobre `#fff` = 12.6:1.
- Limita el ancho del texto con `max-width` en `ch`.
- Respeta los colores del sistema y el modo de alto contraste (`forced-colors`).
- En podcasts y vídeos, mezcla la música muy baja o quítala cuando alguien habla.

```css
.articulo {
  max-width: 70ch;
  line-height: 1.5;
  text-align: left; /* nunca justify */
  color: #333;
  background: #fff;
}
.articulo p { margin-bottom: 1.5em; }
```

## Errores comunes
- Texto justificado con «ríos» de espacios entre palabras.
- Párrafos que ocupan todo el ancho de una pantalla grande.
- Música de fondo que tapa la voz en vídeos explicativos.
