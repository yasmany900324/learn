# Lectura y comprensión

En AAA el contenido se escribe para que lo entienda **la mayor cantidad de gente posible**, incluidas las personas con dislexia, discapacidad cognitiva o que no dominan el idioma.

## Criterios (nivel AAA)
- **3.1.3 Palabras inusuales**: hay un mecanismo para conocer el significado de **jerga, modismos y términos técnicos** (glosario, definición en el texto, enlace a un diccionario).
- **3.1.4 Abreviaturas**: hay un mecanismo para conocer el **significado o la forma expandida** de las abreviaturas.
- **3.1.5 Nivel de lectura**: si el texto requiere un nivel de lectura **superior a primaria** (unos 9 años de escolaridad), se ofrece una **versión más simple** o contenido complementario (resúmenes, imágenes, audio).
- **3.1.6 Pronunciación**: si el significado depende de cómo se pronuncia una palabra, se indica **cómo se pronuncia**.

## Cómo aplicarlo
- Escribe con frases cortas y palabras comunes (lenguaje claro).
- Define los términos técnicos la primera vez que aparecen o en un glosario.
- Usa `<abbr>` con `title` para siglas.
- Añade un resumen en lenguaje sencillo al inicio de los textos complejos.
- Para pronunciaciones, usa transcripción fonética o `<ruby>` en idiomas como el japonés.

```html
<p>
  Cumplimos con las
  <abbr title="Web Content Accessibility Guidelines">WCAG</abbr> 2.2.
</p>
```

## Errores comunes
- Siglas sin explicar en ningún sitio.
- Textos legales o técnicos sin ninguna versión simplificada.
- Jerga interna que solo entiende el equipo.
