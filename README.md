# Mis cursos de Udemy

Sitio hecho con HTML, CSS y JavaScript puro para organizar los cursos que estoy haciendo en Udemy: progreso por secciones, apuntes y ejercicios de cada curso.

## Cómo verlo

Abre `index.html` en el navegador. No hace falta instalar nada.

## Cómo agregar un curso

1. Abre `js/cursos.js`.
2. Copia uno de los cursos de la lista, pégalo al final y cambia sus datos (`id`, `titulo`, `secciones`, etc.).
3. (Opcional) Crea una carpeta en `cursos/` con un `index.html` para tus ejercicios y pon su ruta en el campo `carpeta`.

## Estructura

```
index.html        Lista de cursos con buscador y filtros
curso.html        Detalle de un curso (secciones, progreso y apuntes)
css/estilos.css   Estilos (incluye modo oscuro automático)
js/cursos.js      Los datos de tus cursos: lo único que necesitas editar
js/comun.js       Funciones compartidas
js/inicio.js      Lógica de la página de inicio
js/curso.js       Lógica de la página de curso
cursos/           Una carpeta por curso con tus ejercicios
```

El progreso (secciones marcadas) y los apuntes se guardan en el `localStorage` del navegador, así que son de cada navegador y no se suben a GitHub. Si quieres conservar apuntes en el repositorio, guárdalos como archivos dentro de la carpeta del curso.
