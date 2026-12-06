# Mis cursos de Udemy

Sitio hecho con HTML, CSS y JavaScript puro para organizar los cursos que estoy haciendo en Udemy: progreso por secciones, apuntes y ejercicios de cada curso.

## Cómo verlo

Abre `index.html` en el navegador. No hace falta instalar nada.

## Cómo agregar un curso

1. Abre `js/cursos.js`.
2. Copia uno de los cursos de la lista, pégalo al final y cambia sus datos (`id`, `titulo`, `secciones`, etc.).
3. (Opcional) Crea una carpeta en `cursos/` con un `index.html` para tus ejercicios y pon su ruta en el campo `carpeta`.

## What I Know: mapa de conocimiento

`conocimiento.html` muestra todo lo que aprendo como una red de temas conectados. Al hacer clic en un nodo se abren mis apuntes de ese tema, sus temas relacionados y un chat para preguntarle a Claude sobre él.

### Cómo agregar un tema

1. Escribe tus apuntes en un archivo Markdown dentro de `conocimiento/` (por ejemplo `conocimiento/flexbox.md`).
2. Agrega el tema en `js/temas.js` con su `id`, `titulo`, `curso`, `etiquetas`, `conexiones` (los temas con los que se une) y `archivo`.

Los apuntes se cargan con `fetch`, así que la página tiene que abrirse desde un servidor: GitHub Pages, o en tu computadora con una extensión como Live Server de VS Code. Con doble clic sobre el archivo no se cargan.

### Chat con Claude

La primera vez que preguntas, la página te pide una clave de API de Anthropic (se crea en https://platform.claude.com/settings/keys). La clave se guarda **solo en el `localStorage` de tu navegador**: nunca va en el código ni se sube a GitHub. Cada pregunta se cobra a tu cuenta de Anthropic. No la guardes en una computadora compartida, y puedes quitarla con el enlace "Quitar mi clave".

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
conocimiento.html Mapa "What I Know" con apuntes y chat
conocimiento/     Apuntes en Markdown, uno por tema
js/temas.js       Los temas del mapa y cómo se conectan
js/conocimiento.js El mapa de nodos (sin librerías)
js/markdown.js    Convierte los apuntes Markdown a HTML
js/chat.js        Chat con Claude sobre el tema abierto
```

Las conversaciones del chat se guardan por tema en el navegador, así que siguen ahí aunque cierres el panel o recargues la página. "Nueva conversación" borra la del tema abierto.

El progreso (secciones marcadas) y los apuntes se guardan en el `localStorage` del navegador, así que son de cada navegador y no se suben a GitHub. Si quieres conservar apuntes en el repositorio, guárdalos como archivos dentro de la carpeta del curso.
