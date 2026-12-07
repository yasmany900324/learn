# Navegación y orientación

En AA, además de poder moverse (nivel A), el usuario debe poder **encontrar** las páginas de varias formas y **entender** dónde está gracias a encabezados y etiquetas claros.

## Criterios (nivel AA)
- **2.4.5 Múltiples vías**: hay **más de una forma** de llegar a una página dentro del sitio (menú, buscador, mapa del sitio, índice, enlaces relacionados). Excepción: páginas que son un paso de un proceso (por ejemplo, el paso 3 de una compra).
- **2.4.6 Encabezados y etiquetas**: los encabezados y las etiquetas **describen** el tema o el propósito de lo que encabezan o etiquetan.

> 2.4.6 no exige que haya encabezados (eso lo cubre 1.3.1); exige que, **si los hay, sean descriptivos**.

## Cómo aplicarlo
- Combina menú principal con **buscador** o **mapa del sitio**.
- *Breadcrumbs* (migas de pan) para saber en qué parte del sitio estás.
- Encabezados que se entiendan **fuera de contexto**: los lectores de pantalla los listan solos.
- Etiquetas de formulario concretas: «Fecha de nacimiento (dd/mm/aaaa)» mejor que «Fecha».

```html
<nav aria-label="Migas de pan">
  <ol>
    <li><a href="/">Inicio</a></li>
    <li><a href="/cursos">Cursos</a></li>
    <li aria-current="page">WCAG 2.2</li>
  </ol>
</nav>
```

## Errores comunes
- Sitios grandes con solo un menú y sin buscador.
- Encabezados genéricos repetidos: «Más información», «Sección 1».
- Etiquetas ambiguas: «Nombre» cuando se piden nombre y apellidos por separado.
