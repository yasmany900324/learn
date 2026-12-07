# Navegación y foco avanzados

En AAA, el usuario siempre **sabe dónde está**, entiende **cada enlace por sí solo**, el contenido está **organizado por secciones** y el foco es **muy visible y nunca queda tapado**.

## Criterios (nivel AAA)
- **2.4.8 Ubicación**: hay información sobre **dónde está el usuario** dentro del sitio (migas de pan, mapa del sitio, sección actual marcada en el menú).
- **2.4.9 Propósito de los enlaces (solo enlace)**: el **texto del enlace por sí solo** explica adónde lleva, sin depender del contexto (en A, 2.4.4 permitía usar el contexto).
- **2.4.10 Encabezados de sección**: el contenido se **organiza con encabezados de sección**.
- **2.4.12 Foco no oculto (mejorado)** *(nuevo en 2.2)*: el elemento con el foco **no queda tapado en absoluto** por contenido del autor (en AA, 2.4.11 permitía taparlo en parte).
- **2.4.13 Apariencia del foco** *(nuevo en 2.2)*: el indicador de foco es:
  - Al menos **tan grande como un borde de 2 px** alrededor del elemento.
  - Con un contraste de al menos **3:1** entre el estado con foco y sin foco.

## Cómo aplicarlo
- Marca la página actual en el menú con `aria-current="page"` y un estilo visible.
- Enlaces del tipo «Leer más sobre WCAG 2.2» en lugar de «Leer más».
- Divide los textos largos con `<h2>`/`<h3>` y usa `<section>` con encabezado.
- Foco con contorno grueso y separado del elemento.

```css
:focus-visible {
  outline: 3px solid #0b3d91; /* ≥ 2 px y buen contraste */
  outline-offset: 3px;
}
nav a[aria-current="page"] {
  font-weight: bold;
  text-decoration: underline;
}
```

## Errores comunes
- Enlaces «Aquí», «Ver» o «Más» repetidos en la página.
- Foco de 1 px de puntos, difícil de ver.
- Cabeceras *sticky* que tapan parte del elemento enfocado.
- Textos largos sin ningún encabezado intermedio.
