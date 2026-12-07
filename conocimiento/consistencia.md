# Consistencia

Cuando las cosas **están siempre en el mismo sitio** y **se llaman igual**, el sitio es más fácil de aprender. Ayuda sobre todo a personas con discapacidad cognitiva, baja visión (que ven solo una parte de la pantalla ampliada) o que usan lector de pantalla.

## Criterios (nivel AA)
- **3.1.2 Idioma de las partes**: los fragmentos en **otro idioma** se marcan con `lang`, para que el lector de pantalla cambie de pronunciación. Excepciones: nombres propios, términos técnicos y palabras ya integradas en el idioma.
- **3.2.3 Navegación consistente**: los menús y bloques de navegación que se repiten en varias páginas aparecen **en el mismo orden relativo** (salvo que el usuario lo cambie).
- **3.2.4 Identificación consistente**: los componentes con **la misma función** se identifican **igual** en todo el sitio (mismo texto, mismo icono, mismo `alt`).

## Cómo aplicarlo
- Usa plantillas compartidas para cabecera, menú y pie.
- Elige un nombre por acción y mantenlo: si es «Buscar», que no sea «Encontrar» en otra página.
- Mismo icono = misma función (y misma alternativa de texto).
- Marca citas, títulos de obras o frases en otro idioma.

```html
<html lang="es">
…
<p>El lema de WCAG es <span lang="en">"Web for all"</span>.</p>
```

## Errores comunes
- Menús que cambian de orden según la sección.
- El icono de lupa con `alt="Buscar"` en una página y `alt="Lupa"` en otra.
- Botones de «Descargar» con textos distintos para la misma acción.
- Frases en inglés leídas con pronunciación española.
