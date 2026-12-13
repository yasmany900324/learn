# Mis cursos de Udemy

Sitio hecho con HTML, CSS y JavaScript puro para organizar los cursos que estoy haciendo en Udemy: progreso por secciones, apuntes y ejercicios de cada curso.

## Cómo verlo

El sitio es **privado**: se publica en Cloudflare y solo lo puede ver la cuenta de GitHub `yasmany900324`. Cualquier otra persona, en cualquier dirección del sitio, ve únicamente la página «Este sitio es privado». Para verlo en tu computadora, ábrelo con un servidor local (por ejemplo, Live Server en VS Code): los datos se cargan con `fetch` y con doble clic no funcionan.

## Sitio privado (Cloudflare)

`worker/index.js` es un portero que corre en Cloudflare antes de servir cualquier archivo (páginas, JSON, apuntes e imágenes):

- Sin sesión, todo devuelve la página «Este sitio es privado», sin botones ni formulario.
- **`/entrar`** es la entrada oculta. GitHub confirma que eres tú y el navegador guarda una cookie firmada que dura unos 6 meses. En un equipo nuevo, abre `/entrar` una vez.
- **`/salir`** cierra la sesión en ese navegador.
- Para cerrar la sesión en todos los equipos, cambia el secreto `CLAVE_SESION` en Cloudflare.

La configuración está en `wrangler.jsonc`. `.assetsignore` deja fuera del sitio el Worker, la configuración y este README.

### Configuración (una sola vez)

1. **OAuth App de GitHub.** En GitHub, ve a Settings → Developer settings → OAuth Apps → New OAuth App. Usa como *Homepage URL* la dirección del Worker y como *Authorization callback URL* esa misma dirección seguida de `/entrar/vuelta` (por ejemplo `https://learn.TU-SUBDOMINIO.workers.dev/entrar/vuelta`). Copia el *Client ID* y genera un *Client secret*.
2. **Cloudflare.** Crea una cuenta gratis y entra a Workers & Pages → Create → Import a repository. Conecta GitHub, dale acceso solo a este repositorio y elige la rama `main`. No hace falta comando de build, porque Cloudflare usa `wrangler.jsonc`.
3. **Secretos.** En el Worker, ve a Settings → Variables and Secrets y agrega como *Secret*:
   - `GITHUB_CLIENT_ID`: el Client ID.
   - `GITHUB_CLIENT_SECRET`: el Client secret.
   - `CLAVE_SESION`: un texto largo y aleatorio (por ejemplo, la salida de `openssl rand -base64 48`).
4. **Prueba.** Abre la dirección del Worker en una ventana privada: debe decir «Este sitio es privado». Luego abre `/entrar` y debería llevarte al sitio.
5. **Cierra lo público.** En el repositorio de GitHub, ve a Settings → Pages y apaga GitHub Pages. Después, en Settings → General → Danger Zone, cambia la visibilidad a **Private**. Cloudflare sigue publicando cada commit en `main`, también los que hacen el editor y el chat.

El token de GitHub del editor sigue funcionando con el repositorio privado, porque es un token fine-grained solo para este repositorio.

## Editor (agregar y modificar contenido desde la página)

`editor.html` tiene formularios para crear, editar y eliminar cursos. Los temas y sus apuntes se editan desde el propio mapa (`conocimiento.html`): con el token conectado aparece el botón «✎ Editar mapa», que permite crear temas, editarlos en el panel lateral, conectarlos (Shift + arrastrar o clic derecho → «Conectar con…»), moverlos de submapa y eliminarlos. Cada vez que guardas, la página hace **un commit en GitHub** usando la API, y GitHub Pages publica el cambio en 1 o 2 minutos.

Necesita un token de GitHub, que se guarda **solo en tu navegador** (nunca en el código):

1. Crea un [fine-grained token](https://github.com/settings/personal-access-tokens/new) con fecha de vencimiento.
2. En *Repository access* elige *Only select repositories* y marca solo este repositorio.
3. En *Repository permissions*, pon **Contents** en *Read and write*. Nada más.
4. Pégalo en el editor.

Si sospechas que alguien lo consiguió, revócalo en GitHub. Como todo queda en commits, cualquier cambio se puede deshacer desde el historial.

## Cómo agregar un curso a mano

Los datos están en `data/cursos.json`. Copia uno de los cursos, pégalo al final y cambia sus datos (`id`, `titulo`, `secciones`, etc.). Cada sección es un objeto con `id` (único dentro del curso y que no cambia), `titulo`, `subtitulo` y `progreso` (un número de 0 a 100, puede tener decimales); en inglés usa `tituloEn` y `subtituloEn`. El progreso del curso es el promedio de sus secciones. Para tus ejercicios, crea una carpeta en `cursos/` con un `index.html` y pon su ruta en el campo `carpeta`.

## What I Know: mapa de conocimiento

`conocimiento.html` muestra todo lo que aprendo como una red de temas conectados. Al hacer clic en un nodo se abren mis apuntes de ese tema, sus temas relacionados y un chat para preguntarle a Claude sobre él.

### Cómo agregar un tema

1. Escribe tus apuntes en un archivo Markdown dentro de `conocimiento/` (por ejemplo `conocimiento/flexbox.md`).
2. Agrega el tema en `data/temas.json` (o usa el modo edición del mapa) con su `id`, `titulo`, `curso`, `etiquetas`, `conexiones` (los temas con los que se une) y `archivo`.

Los apuntes se cargan con `fetch`, así que la página tiene que abrirse desde un servidor: GitHub Pages, o en tu computadora con una extensión como Live Server de VS Code. Con doble clic sobre el archivo no se cargan.

### Chat con Claude

La primera vez que preguntas, la página te pide una clave de API de Anthropic (se crea en https://platform.claude.com/settings/keys). La clave se guarda **solo en el `localStorage` de tu navegador**: nunca va en el código ni se sube a GitHub. Cada pregunta se cobra a tu cuenta de Anthropic. No la guardes en una computadora compartida, y puedes quitarla con el enlace "Quitar mi clave".

## Estructura

```
index.html        Lista de cursos con buscador y filtros
curso.html        Detalle de un curso (secciones, progreso y apuntes)
css/estilos.css   Estilos (incluye modo oscuro automático)
editor.html       Editor de cursos (guarda con commits)
data/cursos.json  Los datos de tus cursos
data/temas.json   Los temas del mapa y cómo se conectan
js/datos.js       Carga los JSON y luego los scripts de cada página
js/github.js      Lectura y commits con la API de GitHub
js/editor.js      Lógica del editor
js/mapa-edicion.js  Modo edición del mapa (temas y apuntes)
js/vendor/        SDK de Anthropic guardado en el repo (no depende de terceros)
js/comun.js       Funciones compartidas
js/inicio.js      Lógica de la página de inicio
js/curso.js       Lógica de la página de curso
cursos/           Una carpeta por curso con tus ejercicios
worker/index.js   Portero del sitio privado en Cloudflare
wrangler.jsonc    Configuración de Cloudflare
conocimiento.html Mapa "What I Know" con apuntes y chat
conocimiento/     Apuntes en Markdown, uno por tema
js/conocimiento.js El mapa de nodos (sin librerías)
js/markdown.js    Convierte los apuntes Markdown a HTML
js/chat.js        Chat con Claude sobre el tema abierto
```

Las conversaciones del chat se guardan por tema en el navegador, así que siguen ahí aunque cierres el panel o recargues la página. "Nueva conversación" borra la del tema abierto.

El progreso de cada sección se guarda en `data/cursos.json` (se cambia desde el editor). Los apuntes se guardan en el `localStorage` del navegador, así que son de cada navegador y no se suben a GitHub. Si quieres conservar apuntes en el repositorio, guárdalos como archivos dentro de la carpeta del curso.
