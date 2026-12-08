// Idioma del sitio (español / inglés).
//
// - El idioma elegido se guarda en este navegador (localStorage "idioma").
// - En el HTML: data-i18n="clave" cambia el texto; data-i18n-html="clave" el HTML;
//   data-i18n-placeholder, data-i18n-title y data-i18n-aria-label cambian esos atributos.
// - En JavaScript: t("clave") o t("clave", { n: 3 }) para textos con {n}.
// - Un elemento con [data-selector-idioma] recibe los botones Español / English.

const TEXTOS = {
  es: {
    "idioma.etiqueta": "Idioma",

    // Comunes
    "estado.pendiente": "Pendiente",
    "estado.en-curso": "En curso",
    "estado.completado": "Completado",
    "comun.mis-cursos": "Mis cursos",
    "comun.lo-que-se": "Lo que sé",
    "datos.error":
      "No pude cargar los datos. Abre la página desde GitHub Pages o con un servidor local " +
      "(por ejemplo, Live Server en VS Code), no con doble clic.",

    // Inicio
    "inicio.titulo-pagina": "Learn",
    "inicio.subtitulo": "Lo que aprendo.",
    "inicio.explorar": "Explorar lo que sé",
    "inicio.editar": "✎ Editar contenido",
    "inicio.filtros": "Filtros",
    "inicio.buscar": "Buscar curso...",
    "inicio.buscar-aria": "Buscar curso",
    "inicio.categoria": "Categoría",
    "inicio.todas-categorias": "Todas las categorías",
    "inicio.estado": "Estado",
    "inicio.todos": "Todos",
    "inicio.en-curso": "En curso",
    "inicio.pendientes": "Pendientes",
    "inicio.completados": "Completados",
    "inicio.vacio": "No hay cursos que coincidan con la búsqueda.",
    "inicio.pie": "Hecho con HTML, CSS y JavaScript.",
    "inicio.resumen-cursos": "cursos",
    "inicio.resumen-en-curso": "en curso",
    "inicio.resumen-completados": "completados",
    "inicio.general": "General",
    "inicio.progreso": "{n}% completado",

    // Curso
    "curso.titulo-pagina": "Curso",
    "curso.volver": "Todos los cursos",
    "curso.editar": "✎ Editar este curso",
    "curso.secciones": "Secciones",
    "curso.apuntes": "Mis apuntes",
    "curso.apuntes-ayuda": "Se guardan automáticamente en este navegador.",
    "curso.apuntes-placeholder": "Escribe aquí lo que vas aprendiendo...",
    "curso.no-encontrado": "No encontré ese curso",
    "curso.no-encontrado-ayuda": 'Revisa el <code>id</code> del curso en el <a href="editor.html">editor</a>.',
    "curso.abrir-udemy": "Abrir en Udemy",
    "curso.ejercicios": "Ver mis ejercicios",
    "curso.sin-secciones": "Agrega secciones desde el editor.",
    "curso.guardando": "Guardando...",
    "curso.guardado": "Guardado.",
    "curso.progreso": "{n}% completado · {estado}",
    "curso.progreso-seccion": "{n}% completado",

    // Lo que sé (mapa)
    "mapa.titulo-pagina": "Lo que sé",
    "mapa.buscar": "Buscar tema o etiqueta...",
    "mapa.buscar-aria": "Buscar tema",
    "mapa.grafo": "Mapa de temas",
    "mapa.pista": "Arrastra los nodos, haz clic en un tema para abrirlo y usa la rueda (o dos dedos en el móvil) para hacer zoom. En los temas con anillo, acércate para entrar a su submapa.",
    "mapa.tirador": "Cambiar ancho del panel",
    "mapa.tirador-title": "Arrastra para cambiar el ancho (doble clic: ancho normal)",
    "mapa.minimizar": "Minimizar",
    "mapa.minimizar-aria": "Minimizar panel",
    "mapa.cerrar": "Cerrar",
    "mapa.cerrar-aria": "Cerrar panel",
    "mapa.editar": "✎ Editar este tema",
    "mapa.relacionados": "Relacionados",
    "mapa.abrir-panel": "Abrir el panel",
    "mapa.otros": "Otros",
    "mapa.principal": "Mapa principal",
    "mapa.migas": "Ubicación en el mapa",
    "mapa.tiene-submapa": "Tiene un submapa con {n} temas. Acércate con la rueda, pellizcando o con doble clic para entrar.",
    "mapa.ver-submapa": "Ver su mapa ({n} temas)",
    "mapa.resultados": "Resultados ({n})",
    "mapa.sin-resultados": "No hay temas que coincidan.",
    "mapa.cerrar-resultados": "Cerrar resultados",
    "mapa.cargando": "Cargando apuntes...",
    "mapa.error-apuntes":
      "No pude cargar <code>{archivo}</code>. Si abriste la página con doble clic, ábrela con un " +
      "servidor local (por ejemplo, Live Server en VS Code) o desde GitHub Pages.",

    // Modo edición del mapa
    "edicion.modo": "✎ Editar mapa",
    "edicion.modo-activo": "✓ Modo edición",
    "edicion.nuevo-tema": "+ Nuevo tema",
    "edicion.pista-corta": "Clic derecho en un tema para ver acciones · Shift + arrastrar para conectar",
    "edicion.pista-mapa": "Modo edición: clic derecho en un tema (o en el fondo) para ver acciones, Shift + arrastrar de un tema a otro para conectarlos.",
    "edicion.conectando": "Conectando con GitHub…",
    "edicion.guardando": "Guardando en GitHub…",
    "edicion.guardado": "Guardado. La página publicada se actualiza en 1 o 2 minutos.",
    "edicion.ver-commit": "Ver el commit",
    "edicion.cambio-remoto": "El repositorio cambió desde que activaste el modo edición. Desactívalo y vuelve a activarlo para cargar la última versión.",
    "edicion.ya-conectados": "Esos temas ya están conectados.",
    "edicion.elige-destino": "Haz clic en el tema que quieres conectar con «{titulo}». Esc para cancelar.",
    "edicion.editar": "Editar tema",
    "edicion.nuevo-subtema": "Nuevo subtema",
    "edicion.conectar-con": "Conectar con…",
    "edicion.mover": "Mover a otro submapa",
    "edicion.eliminar": "Eliminar tema",
    "edicion.nuevo-aqui": "Nuevo tema aquí",
    "edicion.editando": "Editando",
    "edicion.nuevo": "Tema nuevo",
    "edicion.archivo": "archivo:",
    "edicion.idioma-textos": "Idioma de los textos",
    "edicion.incompleto": "incompleto",
    "edicion.campo-titulo": "Título",
    "edicion.campo-titulo-en": "Título en inglés",
    "edicion.titulo-placeholder": "Título del tema",
    "edicion.titulo-en-placeholder": "Title in English (opcional)",
    "edicion.campo-curso": "Curso",
    "edicion.campo-padre": "Dentro de",
    "edicion.sin-curso": "(Sin curso)",
    "edicion.campo-etiquetas": "Etiquetas",
    "edicion.campo-etiquetas-en": "Etiquetas en inglés",
    "edicion.etiqueta-placeholder": "+ etiqueta (Enter)",
    "edicion.quitar": "Quitar",
    "edicion.quitar-etiqueta": "Quitar la etiqueta {etiqueta}",
    "edicion.campo-apuntes": "Apuntes (Markdown)",
    "edicion.modo-apuntes": "Modo de los apuntes",
    "edicion.escribir": "Escribir",
    "edicion.previa": "Vista previa",
    "edicion.apuntes-placeholder": "# Título\n\n- Lo que aprendí...\n\n```js\ncódigo de ejemplo\n```",
    "edicion.sin-apuntes": "(Sin apuntes)",
    "edicion.cargando": "Cargando apuntes…",
    "edicion.error-apuntes": "No pude leer los apuntes: {detalle}",
    "edicion.conectado-con": "Conectado con",
    "edicion.conectar-con-boton": "+ Conectar con…",
    "edicion.conexiones-ayuda": "Las conexiones van al borrador al momento. También puedes hacer Shift + arrastrar de un tema a otro en el mapa.",
    "edicion.conexiones-nuevo": "Guarda el tema para poder conectarlo.",
    "edicion.sin-conexiones": "Todavía no está conectado con ningún tema.",
    "edicion.desconectar": "Desconectar",
    "edicion.desconectar-de": "Desconectar de {titulo}",
    "edicion.eliminar-tema": "Eliminar tema",
    "edicion.sin-guardar": "● Sin guardar",
    "edicion.cancelar": "Cancelar",
    "edicion.guardar": "Guardar",
    "edicion.aceptar": "Aceptar",
    "edicion.confirmar-titulo": "¿Estás seguro?",
    "edicion.descartar-pregunta": "Tienes cambios sin guardar en este tema. ¿Descartarlos?",
    "edicion.descartar": "Descartar",
    "edicion.falta-titulo": "Escribe el título del tema en español.",
    "edicion.confirmar-eliminar": "¿Eliminar el tema «{titulo}» y sus apuntes?",
    "edicion.aviso-submapa": "Los {n} temas de su submapa pasarán al mapa donde está ahora.",
    "edicion.eliminar-si": "Eliminar",
    "edicion.borrador-uno": "1 cambio sin publicar",
    "edicion.borrador-varios": "{n} cambios sin publicar",
    "edicion.publicar": "Publicar en GitHub",
    "edicion.descartar-borrador": "Descartar",
    "edicion.en-borrador": "Guardado en el borrador ({n} sin publicar). Cuando termines, pulsa «Publicar en GitHub».",
    "edicion.publicando": "Publicando {n} cambios en GitHub…",
    "edicion.publicado": "Publicado: {n} cambios en un commit. La página publicada se actualiza en 1 o 2 minutos.",
    "edicion.publicar-con-formulario": "El tema que tienes abierto tiene cambios sin guardar y no se van a publicar. ¿Publicar igualmente el borrador?",
    "edicion.conflicto": "El repositorio cambió en GitHub desde que empezaste el borrador (quizá por un cambio del chat). Si publicas igualmente, data/temas.json y los apuntes del borrador quedarán como están en tu borrador.",
    "edicion.publicar-igual": "Publicar igualmente",
    "edicion.descartar-borrador-pregunta": "¿Descartar los {n} cambios sin publicar? Se perderán.",
    "edicion.salir-con-borrador": "Tienes {n} cambios sin publicar. Quedan guardados en este navegador y volverán cuando actives de nuevo el modo edición.",
    "edicion.salir": "Salir del modo edición",
    "edicion.claude-abre": "Abriendo «{titulo}» en el panel…",
    "edicion.claude-nuevo": "Abriendo un tema nuevo en el panel…",
    "edicion.claude-relleno": "Rellené el panel. Revísalo y pulsa «Guardar».",

    // Chat
    "chat.titulo": "Preguntar sobre este tema",
    "chat.nueva": "Nueva conversación",
    "chat.clave-ayuda":
      "Para chatear, pega tu clave de API de Anthropic. Se guarda solo en este navegador, " +
      'nunca en el código ni en GitHub. Créala en <a href="https://platform.claude.com/settings/keys" ' +
      'target="_blank" rel="noopener">platform.claude.com</a>.',
    "chat.guardar": "Guardar",
    "chat.pregunta": "Ej.: ¿Cuándo conviene usar esto? Dame un ejercicio.",
    "chat.enviar": "Enviar",
    "chat.costo": "Cada pregunta se cobra a tu cuenta de Anthropic.",
    "chat.quitar-clave": "Quitar mi clave",
    "chat.rechazo": "Claude no pudo responder esta pregunta. Prueba a formularla de otra manera.",
    "chat.error-401": "La clave de API no es válida. Quítala y pega una nueva.",
    "chat.error-429": "Demasiadas preguntas seguidas. Espera un momento y vuelve a intentar.",
    "chat.error-saldo": "Tu cuenta de Anthropic no tiene saldo. Agrega créditos en platform.claude.com.",
    "chat.error": "No se pudo obtener respuesta ({detalle}).",
    "chat.idioma-respuesta": "Responde en español, de forma clara y breve, con ejemplos de código cuando ayuden.",

    // Editor
    "editor.titulo-pagina": "Editor · Mis cursos",
    "editor.subtitulo": "Agrega y modifica cursos. Cada cambio se guarda como un commit en GitHub.",
    "editor.conectar-titulo": "Conectar con GitHub",
    "editor.conectar-texto":
      "Para guardar cambios, la página necesita un token de GitHub. Se guarda <strong>solo en este navegador</strong>, nunca en el código.",
    "editor.paso1":
      'Abre <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → Fine-grained token nuevo</a>.',
    "editor.paso2": "Ponle un nombre y una <strong>fecha de vencimiento</strong> (por ejemplo, 90 días).",
    "editor.paso3":
      'En <strong>Repository access</strong> elige <em>Only select repositories</em> y marca solo <code id="nombre-repo"></code>.',
    "editor.paso4": "En <strong>Permissions → Repository permissions</strong>, pon <strong>Contents</strong> en <em>Read and write</em>. Nada más.",
    "editor.paso5": "Genera el token, cópialo y pégalo aquí.",
    "editor.conectar": "Conectar",
    "editor.conectado": "✓ Conectado a",
    "editor.desconectar": "Desconectar (quitar token)",
    "editor.cursos": "Cursos",
    "editor.temas": "Temas y apuntes",
    "editor.nuevo": "+ Nuevo",
    "editor.curso": "Curso",
    "editor.campo-titulo": "Título",
    "editor.campo-id": "Identificador",
    "editor.campo-id-title": "Minúsculas, números y guiones",
    "editor.campo-id-ayuda-curso": "Se usa en la URL. No se puede cambiar después de crearlo.",
    "editor.campo-instructor": "Instructor",
    "editor.campo-categoria": "Categoría",
    "editor.campo-estado": "Estado",
    "editor.campo-udemy": "Enlace a Udemy",
    "editor.campo-carpeta": "Carpeta de ejercicios",
    "editor.campo-descripcion": "Descripción",
    "editor.campo-secciones": "Secciones",
    "editor.campo-secciones-placeholder": "Una sección por línea",
    "editor.campo-secciones-ayuda": "Una por línea.",
    "editor.guardar": "Guardar en GitHub",
    "editor.eliminar-curso": "Eliminar curso",
    "editor.tema": "Tema",
    "editor.campo-id-ayuda-tema": "Se usa para el archivo de apuntes. No se puede cambiar después de crearlo.",
    "editor.campo-curso": "Curso",
    "editor.campo-etiquetas": "Etiquetas",
    "editor.campo-etiquetas-ayuda": "Separadas por comas.",
    "editor.campo-padre": "Dentro de (submapa)",
    "editor.campo-padre-ayuda": "El tema aparece dentro del mapa de ese tema. Vacío: mapa principal.",
    "editor.mapa-principal": "(Mapa principal)",
    "editor.campo-etiquetas-placeholder": "javascript, dom, eventos",
    "editor.version-en": "Versión en inglés (opcional)",
    "editor.version-en-ayuda": "Se muestra cuando el sitio está en inglés. Si dejas un campo vacío, se usa el español.",
    "editor.campo-titulo-en": "Título en inglés",
    "editor.campo-categoria-en": "Categoría en inglés",
    "editor.campo-descripcion-en": "Descripción en inglés",
    "editor.campo-secciones-en": "Secciones en inglés",
    "editor.campo-secciones-en-ayuda": "Una por línea, en el mismo orden que en español.",
    "editor.campo-etiquetas-en": "Etiquetas en inglés",
    "editor.apuntes-en": "Apuntes en inglés (Markdown)",
    "editor.campo-carpeta-placeholder": "cursos/mi-curso/",
    "editor.agregar-seccion": "+ Agregar sección",
    "editor.sin-secciones": "Todavía no hay secciones.",
    "editor.secciones-ayuda": "Los cambios en las secciones se guardan al pulsar «Guardar en GitHub».",
    "editor.nueva-seccion": "Nueva sección",
    "editor.editar-seccion": "Editar sección",
    "editor.eliminar-seccion": "Eliminar sección",
    "editor.confirmar-eliminar-seccion": '¿Eliminar la sección "{titulo}"?',
    "editor.campo-seccion": "Nombre de la sección",
    "editor.campo-seccion-en": "Nombre (opcional)",
    "editor.campo-subtitulo-seccion": "Subtítulo (opcional)",
    "editor.campo-subtitulo-seccion-en": "Subtítulo (opcional)",
    "editor.idioma-textos": "Idioma de los textos",
    "editor.campo-titulo-en-tab": "Título (opcional)",
    "editor.campo-categoria-en-tab": "Categoría (opcional)",
    "editor.campo-descripcion-en-tab": "Descripción (opcional)",
    "editor.seccion-en-ayuda": "Si dejas un campo vacío, se muestra el texto en español.",
    "editor.campo-progreso-seccion": "Progreso (%)",
    "editor.progreso-ayuda": "Un número de 0 a 100. Puede llevar decimales con coma, por ejemplo 45,5.",
    "editor.progreso-invalido": "Escribe un número de 0 a 100, por ejemplo 45,5.",
    "editor.cancelar": "Cancelar",
    "editor.aceptar": "Aceptar",
    "editor.confirmar-titulo": "¿Estás seguro?",
    "editor.eliminar": "Eliminar",
    "editor.descartar": "Descartar cambios",

    // Página de ejercicios de ejemplo
    "ejemplo.titulo": "Ejercicios: JavaScript moderno",
    "ejemplo.volver": "Volver al curso",
    "ejemplo.subtitulo": "Aquí van los ejercicios y proyectos de este curso.",
    "ejemplo.ejercicio1": "Ejercicio 1: contador",
    "ejemplo.ejercicio1-texto": "Un ejemplo pequeño. Crea un archivo .html por ejercicio y enlázalo desde esta página.",
    "ejemplo.sumar": "Sumar",
    "editor.conectado-con": "Conectado con",
    "editor.apuntes": "Apuntes (Markdown)",
    "editor.ver-previa": "Ver vista previa",
    "editor.volver-editar": "Volver a editar",
    "editor.apuntes-placeholder": "# Título\n\n- Lo que aprendí...\n\n```js\ncódigo de ejemplo\n```",
    "editor.eliminar-tema": "Eliminar tema",
    "editor.vacio": "Elige un elemento de la lista o crea uno nuevo.",
    "editor.ver-commit": " Ver el commit",
    "editor.conectando": "Conectando con GitHub…",
    "editor.sin-guardar": "Tienes cambios sin guardar. ¿Descartarlos?",
    "editor.editar-curso": "Editar curso",
    "editor.nuevo-curso": "Nuevo curso",
    "editor.curso-existe": 'Ya existe un curso con el identificador "{id}".',
    "editor.aviso-temas": '\n\n{n} tema(s) del mapa quedarán sin curso (se verán como "Otros").',
    "editor.confirmar-eliminar-curso": '¿Eliminar el curso "{titulo}"?{aviso}',
    "editor.editar-tema": "Editar tema",
    "editor.nuevo-tema": "Nuevo tema",
    "editor.sin-curso": "(Sin curso)",
    "editor.sin-otros-temas": "Todavía no hay otros temas.",
    "editor.cargando-apuntes": "Cargando apuntes…",
    "editor.error-apuntes": "No pude leer los apuntes: {detalle}",
    "editor.sin-apuntes": "(Sin apuntes)",
    "editor.tema-existe": 'Ya existe un tema con el identificador "{id}".',
    "editor.confirmar-eliminar-tema": '¿Eliminar el tema "{titulo}" y sus apuntes?',
    "editor.guardando": "Guardando en GitHub…",
    "editor.guardado": "Guardado. La página publicada se actualiza en 1 o 2 minutos.",
    "editor.desconectar-corto": "desconectar",
    "editor.token-aria": "Token de GitHub",
    "editor.buscar-curso": "Buscar curso…",
    "editor.sin-resultados": "No hay cursos que coincidan.",
    "editor.cuenta-cursos": "{n} cursos",
    "editor.cuenta-curso": "1 curso",
    "editor.nota-temas": 'Los temas y apuntes se editan en el <a href="conocimiento.html">mapa What I Know</a>, con «✎ Editar mapa».',
    "editor.url": "URL:",
    "editor.bloque-datos": "Datos",
    "editor.bloque-enlaces": "Enlaces",
    "editor.secciones-ayuda-orden": "Arrastra ⋮⋮ para cambiar el orden (o usa las flechas del teclado sobre él). Se guarda al pulsar «Guardar en GitHub».",
    "editor.vacio-cursos": "Elige un curso de la lista o crea uno nuevo.",
    "editor.descartar-boton": "Descartar",
    "editor.cambios-sin-guardar": "Cambios sin guardar",
    "editor.todo-guardado": "Todo guardado",
    "editor.sin-guardar-aun": "Curso nuevo, sin guardar",
    "editor.progreso-curso": "Progreso del curso: {n} %",
    "editor.mover-seccion": "Arrastra para cambiar el orden",
    "editor.mover-seccion-aria": "Mover la sección {titulo} (posición {n} de {total}). Usa las flechas arriba y abajo.",

    // Agente (chat que edita el sitio)
    "agente.abrir": "Pedirle cambios a Claude",
    "seleccion.barra": "Acciones con el texto seleccionado",
    "seleccion.copiar": "Copiar",
    "seleccion.copiado": "Copiado",
    "seleccion.leer": "Leer en voz alta",
    "seleccion.detener": "Detener la lectura",
    "seleccion.preguntar": "Preguntarle a Claude sobre esto",
    "seleccion.prefijo": "Sobre este texto del sitio:",
    "agente.titulo": "Claude · editar el sitio",
    "agente.nueva": "Nueva conversación",
    "agente.cerrar": "Cerrar",
    "agente.deshacer": "↶ Deshacer último cambio",
    "agente.placeholder": "Pide un cambio o pregunta algo sobre el sitio…",
    "agente.enviar": "Enviar",
    "dictado.empezar": "Dictar con la voz",
    "dictado.detener": "Dejar de dictar",
    "dictado.sin-permiso": "El navegador no tiene permiso para usar el micrófono. Actívalo en la configuración del sitio (el ícono a la izquierda de la dirección).",
    "dictado.error": "No pude escuchar el micrófono ({detalle}).",
    "agente.bienvenida":
      "Puedo leer y cambiar cualquier parte del sitio: textos, temas, apuntes, diseño o código. " +
      "Antes de guardar algo te muestro el cambio y tú decides si se aplica.",
    "agente.falta-clave": "Pega tu clave de API de Anthropic. Se guarda solo en este navegador.",
    "agente.falta-token":
      "Pega tu token de GitHub (el mismo del editor, con permiso Contents: Read and write). Se guarda solo en este navegador.",
    "agente.guardar": "Guardar",
    "agente.quitar-claves": "Quitar mis claves de este navegador",
    "agente.listando": "Revisando los archivos del sitio…",
    "agente.leyendo": "Leyendo {ruta}…",
    "agente.preparando": "Preparando los cambios…",
    "agente.propuesta": "Cambios propuestos",
    "agente.aplicar": "Aplicar",
    "agente.descartar": "Descartar",
    "agente.aplicando": "Guardando en GitHub…",
    "agente.aplicado": "Aplicado. La página publicada se actualiza en 1 o 2 minutos.",
    "agente.ver-commit": "Ver el commit",
    "agente.descartado": "Descartado.",
    "agente.tipo-nuevo": "nuevo",
    "agente.tipo-editado": "editado",
    "agente.tipo-reescrito": "reescrito",
    "agente.tipo-eliminar": "eliminado",
    "agente.ver-detalle": "Ver detalle",
    "agente.deshacer-confirmar": '¿Deshacer el último cambio que aplicó Claude ("{mensaje}")?',
    "agente.modal-titulo": "¿Estás seguro?",
    "agente.cancelar": "Cancelar",
    "agente.deshacer-boton": "Deshacer",
    "agente.deshecho": "Cambio deshecho. La página publicada se actualiza en 1 o 2 minutos.",
    "agente.deshacer-cambio":
      "El repositorio cambió después de ese commit, así que no lo deshago automáticamente. Puedes revertirlo desde GitHub.",
    "agente.nota-deshecho": "(Nota: deshice el último cambio que aplicaste; esos archivos volvieron a como estaban antes.)",
    "agente.idioma-respuesta": "Responde siempre en español, de forma clara y breve.",
    "agente.modelo": "Modelo de Claude (Sonnet: equilibrado · Opus: más capaz y caro · Haiku: muy barato, para tareas simples)",
    "agente.costo": "≈ {mensaje} este mensaje · {sesion} en esta sesión · {modelo}",
    "agente.costo-alto": "mensaje caro: prueba con Sonnet o Haiku, o una conversación nueva",
    "agente.limite": "Claude llegó al límite de {pasos} pasos en este mensaje. Escribe «sigue» si quieres que continúe.",
    "agente.limite-nota": "No se ejecutó: se alcanzó el límite de pasos de este mensaje. Resume lo que hiciste y lo que falta, y espera a que el usuario diga si sigues.",

    // GitHub
    "github.401": "El token no es válido o venció. Desconéctate y pega uno nuevo.",
    "github.403": 'GitHub rechazó la operación. Revisa que el token tenga "Contents: Read and write" en este repositorio. ({detalle})',
    "github.404": "No encontré el repositorio o el archivo. Revisa que el token tenga acceso a este repositorio.",
    "github.409": "El repositorio cambió mientras guardabas. Recarga el editor e inténtalo de nuevo. ({detalle})",
    "github.otro": "Error de GitHub {estado}: {detalle}",
    "github.solo-lectura": 'El token puede leer pero no escribir. Dale el permiso "Contents: Read and write".',
    "github.cambio":
      "El repositorio cambió desde que abriste el editor. Recarga la página para traer la última versión y vuelve a hacer el cambio.",
  },

  en: {
    "idioma.etiqueta": "Language",

    // Common
    "estado.pendiente": "Not started",
    "estado.en-curso": "In progress",
    "estado.completado": "Completed",
    "comun.mis-cursos": "My courses",
    "comun.lo-que-se": "What I Know",
    "datos.error":
      "Couldn't load the data. Open the page from GitHub Pages or with a local server " +
      "(for example, Live Server in VS Code), not by double-clicking the file.",

    // Home
    "inicio.titulo-pagina": "Learn",
    "inicio.subtitulo": "What I learn.",
    "inicio.explorar": "Explore knowledge",
    "inicio.editar": "✎ Edit content",
    "inicio.filtros": "Filters",
    "inicio.buscar": "Search courses...",
    "inicio.buscar-aria": "Search courses",
    "inicio.categoria": "Category",
    "inicio.todas-categorias": "All categories",
    "inicio.estado": "Status",
    "inicio.todos": "All",
    "inicio.en-curso": "In progress",
    "inicio.pendientes": "Not started",
    "inicio.completados": "Completed",
    "inicio.vacio": "No courses match your search.",
    "inicio.pie": "Made with HTML, CSS and JavaScript.",
    "inicio.resumen-cursos": "courses",
    "inicio.resumen-en-curso": "in progress",
    "inicio.resumen-completados": "completed",
    "inicio.general": "General",
    "inicio.progreso": "{n}% complete",

    // Course
    "curso.titulo-pagina": "Course",
    "curso.volver": "All courses",
    "curso.editar": "✎ Edit this course",
    "curso.secciones": "Sections",
    "curso.apuntes": "My notes",
    "curso.apuntes-ayuda": "Saved automatically in this browser.",
    "curso.apuntes-placeholder": "Write what you're learning here...",
    "curso.no-encontrado": "Course not found",
    "curso.no-encontrado-ayuda": 'Check the course <code>id</code> in the <a href="editor.html">editor</a>.',
    "curso.abrir-udemy": "Open in Udemy",
    "curso.ejercicios": "See my exercises",
    "curso.sin-secciones": "Add sections from the editor.",
    "curso.guardando": "Saving...",
    "curso.guardado": "Saved.",
    "curso.progreso": "{n}% complete · {estado}",
    "curso.progreso-seccion": "{n}% complete",

    // What I Know (map)
    "mapa.titulo-pagina": "What I Know",
    "mapa.buscar": "Search topic or tag...",
    "mapa.buscar-aria": "Search topic",
    "mapa.grafo": "Topic map",
    "mapa.pista": "Drag the nodes, click a topic to open it and use the wheel (or two fingers on mobile) to zoom. On topics with a ring, zoom in to enter their submap.",
    "mapa.tirador": "Resize panel",
    "mapa.tirador-title": "Drag to resize (double-click: default width)",
    "mapa.minimizar": "Minimize",
    "mapa.minimizar-aria": "Minimize panel",
    "mapa.cerrar": "Close",
    "mapa.cerrar-aria": "Close panel",
    "mapa.editar": "✎ Edit this topic",
    "mapa.relacionados": "Related",
    "mapa.abrir-panel": "Open the panel",
    "mapa.otros": "Other",
    "mapa.principal": "Main map",
    "mapa.migas": "Location in the map",
    "mapa.tiene-submapa": "Has a submap with {n} topics. Zoom in with the wheel, a pinch or a double-click to enter.",
    "mapa.ver-submapa": "See its map ({n} topics)",
    "mapa.resultados": "Results ({n})",
    "mapa.sin-resultados": "No topics match.",
    "mapa.cerrar-resultados": "Close results",
    "mapa.cargando": "Loading notes...",
    "mapa.error-apuntes":
      "Couldn't load <code>{archivo}</code>. If you opened the page by double-clicking, open it with a " +
      "local server (for example, Live Server in VS Code) or from GitHub Pages.",

    // Map edit mode
    "edicion.modo": "✎ Edit map",
    "edicion.modo-activo": "✓ Edit mode",
    "edicion.nuevo-tema": "+ New topic",
    "edicion.pista-corta": "Right-click a topic for actions · Shift + drag to connect",
    "edicion.pista-mapa": "Edit mode: right-click a topic (or the background) for actions, Shift + drag from one topic to another to connect them.",
    "edicion.conectando": "Connecting to GitHub…",
    "edicion.guardando": "Saving to GitHub…",
    "edicion.guardado": "Saved. The published page updates in 1 or 2 minutes.",
    "edicion.ver-commit": "See the commit",
    "edicion.cambio-remoto": "The repository changed since you turned on edit mode. Turn it off and on again to load the latest version.",
    "edicion.ya-conectados": "Those topics are already connected.",
    "edicion.elige-destino": "Click the topic you want to connect to “{titulo}”. Esc to cancel.",
    "edicion.editar": "Edit topic",
    "edicion.nuevo-subtema": "New subtopic",
    "edicion.conectar-con": "Connect to…",
    "edicion.mover": "Move to another submap",
    "edicion.eliminar": "Delete topic",
    "edicion.nuevo-aqui": "New topic here",
    "edicion.editando": "Editing",
    "edicion.nuevo": "New topic",
    "edicion.archivo": "file:",
    "edicion.idioma-textos": "Language of the texts",
    "edicion.incompleto": "incomplete",
    "edicion.campo-titulo": "Title",
    "edicion.campo-titulo-en": "Title in English",
    "edicion.titulo-placeholder": "Topic title (in Spanish)",
    "edicion.titulo-en-placeholder": "Title in English (optional)",
    "edicion.campo-curso": "Course",
    "edicion.campo-padre": "Inside",
    "edicion.sin-curso": "(No course)",
    "edicion.campo-etiquetas": "Tags",
    "edicion.campo-etiquetas-en": "Tags in English",
    "edicion.etiqueta-placeholder": "+ tag (Enter)",
    "edicion.quitar": "Remove",
    "edicion.quitar-etiqueta": "Remove the tag {etiqueta}",
    "edicion.campo-apuntes": "Notes (Markdown)",
    "edicion.modo-apuntes": "Notes mode",
    "edicion.escribir": "Write",
    "edicion.previa": "Preview",
    "edicion.apuntes-placeholder": "# Title\n\n- What I learned...\n\n```js\nexample code\n```",
    "edicion.sin-apuntes": "(No notes)",
    "edicion.cargando": "Loading notes…",
    "edicion.error-apuntes": "I couldn't read the notes: {detalle}",
    "edicion.conectado-con": "Connected to",
    "edicion.conectar-con-boton": "+ Connect to…",
    "edicion.conexiones-ayuda": "Connections go to the draft right away. You can also Shift + drag from one topic to another on the map.",
    "edicion.conexiones-nuevo": "Save the topic to be able to connect it.",
    "edicion.sin-conexiones": "It isn't connected to any topic yet.",
    "edicion.desconectar": "Disconnect",
    "edicion.desconectar-de": "Disconnect from {titulo}",
    "edicion.eliminar-tema": "Delete topic",
    "edicion.sin-guardar": "● Unsaved",
    "edicion.cancelar": "Cancel",
    "edicion.guardar": "Save",
    "edicion.aceptar": "OK",
    "edicion.confirmar-titulo": "Are you sure?",
    "edicion.descartar-pregunta": "You have unsaved changes in this topic. Discard them?",
    "edicion.descartar": "Discard",
    "edicion.falta-titulo": "Write the topic title in Spanish.",
    "edicion.confirmar-eliminar": "Delete the topic “{titulo}” and its notes?",
    "edicion.aviso-submapa": "The {n} topics in its submap will move to the map where it is now.",
    "edicion.eliminar-si": "Delete",
    "edicion.borrador-uno": "1 unpublished change",
    "edicion.borrador-varios": "{n} unpublished changes",
    "edicion.publicar": "Publish to GitHub",
    "edicion.descartar-borrador": "Discard",
    "edicion.en-borrador": "Saved to the draft ({n} unpublished). When you're done, click “Publish to GitHub”.",
    "edicion.publicando": "Publishing {n} changes to GitHub…",
    "edicion.publicado": "Published: {n} changes in one commit. The published page updates in 1 or 2 minutes.",
    "edicion.publicar-con-formulario": "The topic you have open has unsaved changes that won't be published. Publish the draft anyway?",
    "edicion.conflicto": "The repository changed on GitHub since you started the draft (maybe a change from the chat). If you publish anyway, data/temas.json and the draft's notes will end up as they are in your draft.",
    "edicion.publicar-igual": "Publish anyway",
    "edicion.descartar-borrador-pregunta": "Discard the {n} unpublished changes? They will be lost.",
    "edicion.salir-con-borrador": "You have {n} unpublished changes. They stay saved in this browser and come back when you turn on edit mode again.",
    "edicion.salir": "Leave edit mode",
    "edicion.claude-abre": "Opening “{titulo}” in the panel…",
    "edicion.claude-nuevo": "Opening a new topic in the panel…",
    "edicion.claude-relleno": "I filled in the panel. Review it and click “Save”.",

    // Chat
    "chat.titulo": "Ask about this topic",
    "chat.nueva": "New conversation",
    "chat.clave-ayuda":
      "To chat, paste your Anthropic API key. It's stored only in this browser, " +
      'never in the code or on GitHub. Create one at <a href="https://platform.claude.com/settings/keys" ' +
      'target="_blank" rel="noopener">platform.claude.com</a>.',
    "chat.guardar": "Save",
    "chat.pregunta": "E.g.: When should I use this? Give me an exercise.",
    "chat.enviar": "Send",
    "chat.costo": "Each question is billed to your Anthropic account.",
    "chat.quitar-clave": "Remove my key",
    "chat.rechazo": "Claude couldn't answer this question. Try asking it a different way.",
    "chat.error-401": "The API key isn't valid. Remove it and paste a new one.",
    "chat.error-429": "Too many questions in a row. Wait a moment and try again.",
    "chat.error-saldo": "Your Anthropic account has no credit. Add credits at platform.claude.com.",
    "chat.error": "Couldn't get an answer ({detalle}).",
    "chat.idioma-respuesta": "Answer in English, clearly and briefly, with code examples when they help.",

    // Editor
    "editor.titulo-pagina": "Editor · My courses",
    "editor.subtitulo": "Add and edit courses. Each change is saved as a commit on GitHub.",
    "editor.conectar-titulo": "Connect to GitHub",
    "editor.conectar-texto":
      "To save changes, the page needs a GitHub token. It's stored <strong>only in this browser</strong>, never in the code.",
    "editor.paso1":
      'Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → New fine-grained token</a>.',
    "editor.paso2": "Give it a name and an <strong>expiration date</strong> (for example, 90 days).",
    "editor.paso3":
      'Under <strong>Repository access</strong> choose <em>Only select repositories</em> and select only <code id="nombre-repo"></code>.',
    "editor.paso4": "Under <strong>Permissions → Repository permissions</strong>, set <strong>Contents</strong> to <em>Read and write</em>. Nothing else.",
    "editor.paso5": "Generate the token, copy it and paste it here.",
    "editor.conectar": "Connect",
    "editor.conectado": "✓ Connected to",
    "editor.desconectar": "Disconnect (remove token)",
    "editor.cursos": "Courses",
    "editor.temas": "Topics and notes",
    "editor.nuevo": "+ New",
    "editor.curso": "Course",
    "editor.campo-titulo": "Title",
    "editor.campo-id": "Identifier",
    "editor.campo-id-title": "Lowercase letters, numbers and hyphens",
    "editor.campo-id-ayuda-curso": "Used in the URL. It can't be changed after it's created.",
    "editor.campo-instructor": "Instructor",
    "editor.campo-categoria": "Category",
    "editor.campo-estado": "Status",
    "editor.campo-udemy": "Udemy link",
    "editor.campo-carpeta": "Exercises folder",
    "editor.campo-descripcion": "Description",
    "editor.campo-secciones": "Sections",
    "editor.campo-secciones-placeholder": "One section per line",
    "editor.campo-secciones-ayuda": "One per line.",
    "editor.guardar": "Save to GitHub",
    "editor.eliminar-curso": "Delete course",
    "editor.tema": "Topic",
    "editor.campo-id-ayuda-tema": "Used for the notes file. It can't be changed after it's created.",
    "editor.campo-curso": "Course",
    "editor.campo-etiquetas": "Tags",
    "editor.campo-etiquetas-ayuda": "Separated by commas.",
    "editor.campo-padre": "Inside (submap)",
    "editor.campo-padre-ayuda": "The topic shows up inside that topic's map. Empty: main map.",
    "editor.mapa-principal": "(Main map)",
    "editor.campo-etiquetas-placeholder": "javascript, dom, events",
    "editor.version-en": "English version (optional)",
    "editor.version-en-ayuda": "Shown when the site is in English. Any field left empty falls back to Spanish.",
    "editor.campo-titulo-en": "Title in English",
    "editor.campo-categoria-en": "Category in English",
    "editor.campo-descripcion-en": "Description in English",
    "editor.campo-secciones-en": "Sections in English",
    "editor.campo-secciones-en-ayuda": "One per line, in the same order as in Spanish.",
    "editor.campo-etiquetas-en": "Tags in English",
    "editor.apuntes-en": "Notes in English (Markdown)",
    "editor.campo-carpeta-placeholder": "cursos/my-course/",
    "editor.agregar-seccion": "+ Add section",
    "editor.sin-secciones": "There are no sections yet.",
    "editor.secciones-ayuda": "Section changes are saved when you click “Save to GitHub”.",
    "editor.nueva-seccion": "New section",
    "editor.editar-seccion": "Edit section",
    "editor.eliminar-seccion": "Delete section",
    "editor.confirmar-eliminar-seccion": 'Delete the section "{titulo}"?',
    "editor.campo-seccion": "Section name",
    "editor.campo-seccion-en": "Name (optional)",
    "editor.campo-subtitulo-seccion": "Subtitle (optional)",
    "editor.campo-subtitulo-seccion-en": "Subtitle (optional)",
    "editor.idioma-textos": "Language of the texts",
    "editor.campo-titulo-en-tab": "Title (optional)",
    "editor.campo-categoria-en-tab": "Category (optional)",
    "editor.campo-descripcion-en-tab": "Description (optional)",
    "editor.seccion-en-ayuda": "If you leave a field empty, the Spanish text is shown.",
    "editor.campo-progreso-seccion": "Progress (%)",
    "editor.progreso-ayuda": "A number from 0 to 100. It can have decimals, for example 45.5.",
    "editor.progreso-invalido": "Enter a number from 0 to 100, for example 45.5.",
    "editor.cancelar": "Cancel",
    "editor.aceptar": "OK",
    "editor.confirmar-titulo": "Are you sure?",
    "editor.eliminar": "Delete",
    "editor.descartar": "Discard changes",

    // Example exercises page
    "ejemplo.titulo": "Exercises: Modern JavaScript",
    "ejemplo.volver": "Back to the course",
    "ejemplo.subtitulo": "This is where this course's exercises and projects go.",
    "ejemplo.ejercicio1": "Exercise 1: counter",
    "ejemplo.ejercicio1-texto": "A small example. Create one .html file per exercise and link it from this page.",
    "ejemplo.sumar": "Add",
    "editor.conectado-con": "Connected to",
    "editor.apuntes": "Notes (Markdown)",
    "editor.ver-previa": "Show preview",
    "editor.volver-editar": "Back to editing",
    "editor.apuntes-placeholder": "# Title\n\n- What I learned...\n\n```js\nexample code\n```",
    "editor.eliminar-tema": "Delete topic",
    "editor.vacio": "Pick an item from the list or create a new one.",
    "editor.ver-commit": " See the commit",
    "editor.conectando": "Connecting to GitHub…",
    "editor.sin-guardar": "You have unsaved changes. Discard them?",
    "editor.editar-curso": "Edit course",
    "editor.nuevo-curso": "New course",
    "editor.curso-existe": 'A course with the identifier "{id}" already exists.',
    "editor.aviso-temas": '\n\n{n} topic(s) on the map will be left without a course (shown as "Other").',
    "editor.confirmar-eliminar-curso": 'Delete the course "{titulo}"?{aviso}',
    "editor.editar-tema": "Edit topic",
    "editor.nuevo-tema": "New topic",
    "editor.sin-curso": "(No course)",
    "editor.sin-otros-temas": "There are no other topics yet.",
    "editor.cargando-apuntes": "Loading notes…",
    "editor.error-apuntes": "Couldn't read the notes: {detalle}",
    "editor.sin-apuntes": "(No notes)",
    "editor.tema-existe": 'A topic with the identifier "{id}" already exists.',
    "editor.confirmar-eliminar-tema": 'Delete the topic "{titulo}" and its notes?',
    "editor.guardando": "Saving to GitHub…",
    "editor.guardado": "Saved. The published page updates in 1 or 2 minutes.",
    "editor.desconectar-corto": "disconnect",
    "editor.token-aria": "GitHub token",
    "editor.buscar-curso": "Search course…",
    "editor.sin-resultados": "No courses match.",
    "editor.cuenta-cursos": "{n} courses",
    "editor.cuenta-curso": "1 course",
    "editor.nota-temas": 'Topics and notes are edited on the <a href="conocimiento.html">What I Know map</a>, with “✎ Edit map”.',
    "editor.url": "URL:",
    "editor.bloque-datos": "Details",
    "editor.bloque-enlaces": "Links",
    "editor.secciones-ayuda-orden": "Drag ⋮⋮ to reorder (or use the arrow keys on it). Saved when you click “Save to GitHub”.",
    "editor.vacio-cursos": "Pick a course from the list or create a new one.",
    "editor.descartar-boton": "Discard",
    "editor.cambios-sin-guardar": "Unsaved changes",
    "editor.todo-guardado": "All saved",
    "editor.sin-guardar-aun": "New course, not saved yet",
    "editor.progreso-curso": "Course progress: {n}%",
    "editor.mover-seccion": "Drag to reorder",
    "editor.mover-seccion-aria": "Move the section {titulo} (position {n} of {total}). Use the up and down arrows.",

    // Agent (chat that edits the site)
    "agente.abrir": "Ask Claude for changes",
    "seleccion.barra": "Actions for the selected text",
    "seleccion.copiar": "Copy",
    "seleccion.copiado": "Copied",
    "seleccion.leer": "Read aloud",
    "seleccion.detener": "Stop reading",
    "seleccion.preguntar": "Ask Claude about this",
    "seleccion.prefijo": "About this text from the site:",
    "agente.titulo": "Claude · edit the site",
    "agente.nueva": "New conversation",
    "agente.cerrar": "Close",
    "agente.deshacer": "↶ Undo last change",
    "agente.placeholder": "Ask for a change or a question about the site…",
    "agente.enviar": "Send",
    "dictado.empezar": "Dictate with your voice",
    "dictado.detener": "Stop dictating",
    "dictado.sin-permiso": "The browser isn't allowed to use the microphone. Enable it in the site settings (the icon to the left of the address).",
    "dictado.error": "Couldn't listen to the microphone ({detalle}).",
    "agente.bienvenida":
      "I can read and change any part of the site: text, topics, notes, design or code. " +
      "Before saving anything I show you the change and you decide whether to apply it.",
    "agente.falta-clave": "Paste your Anthropic API key. It's stored only in this browser.",
    "agente.falta-token":
      "Paste your GitHub token (the same one as the editor, with Contents: Read and write). It's stored only in this browser.",
    "agente.guardar": "Save",
    "agente.quitar-claves": "Remove my keys from this browser",
    "agente.listando": "Looking through the site's files…",
    "agente.leyendo": "Reading {ruta}…",
    "agente.preparando": "Preparing the changes…",
    "agente.propuesta": "Proposed changes",
    "agente.aplicar": "Apply",
    "agente.descartar": "Discard",
    "agente.aplicando": "Saving to GitHub…",
    "agente.aplicado": "Applied. The published page updates in 1 or 2 minutes.",
    "agente.ver-commit": "See the commit",
    "agente.descartado": "Discarded.",
    "agente.tipo-nuevo": "new",
    "agente.tipo-editado": "edited",
    "agente.tipo-reescrito": "rewritten",
    "agente.tipo-eliminar": "deleted",
    "agente.ver-detalle": "Show details",
    "agente.deshacer-confirmar": 'Undo the last change Claude applied ("{mensaje}")?',
    "agente.modal-titulo": "Are you sure?",
    "agente.cancelar": "Cancel",
    "agente.deshacer-boton": "Undo",
    "agente.deshecho": "Change undone. The published page updates in 1 or 2 minutes.",
    "agente.deshacer-cambio":
      "The repository changed after that commit, so I won't undo it automatically. You can revert it from GitHub.",
    "agente.nota-deshecho": "(Note: I undid the last change you applied; those files are back to how they were before.)",
    "agente.idioma-respuesta": "Always answer in English, clearly and briefly.",
    "agente.modelo": "Claude model (Sonnet: balanced · Opus: most capable, pricier · Haiku: very cheap, for simple tasks)",
    "agente.costo": "≈ {mensaje} this message · {sesion} this session · {modelo}",
    "agente.costo-alto": "expensive message: try Sonnet or Haiku, or a new conversation",
    "agente.limite": "Claude reached the limit of {pasos} steps for this message. Type “continue” if you want it to keep going.",
    "agente.limite-nota": "Not run: this message reached its step limit. Summarize what you did and what is left, and wait for the user to say whether to continue.",

    // GitHub
    "github.401": "The token isn't valid or has expired. Disconnect and paste a new one.",
    "github.403": 'GitHub rejected the operation. Check that the token has "Contents: Read and write" on this repository. ({detalle})',
    "github.404": "Couldn't find the repository or the file. Check that the token has access to this repository.",
    "github.409": "The repository changed while you were saving. Reload the editor and try again. ({detalle})",
    "github.otro": "GitHub error {estado}: {detalle}",
    "github.solo-lectura": 'The token can read but not write. Give it the "Contents: Read and write" permission.',
    "github.cambio":
      "The repository changed since you opened the editor. Reload the page to get the latest version and make the change again.",
  },
};

const IDIOMAS = { es: "Español", en: "English" };

const IDIOMA = (() => {
  const guardado = localStorage.getItem("idioma");
  if (guardado in TEXTOS) return guardado;
  return (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
})();

function t(clave, vars = {}) {
  const texto = TEXTOS[IDIOMA][clave] ?? TEXTOS.es[clave] ?? clave;
  return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

// Alias para usar en los demás scripts (ahí "t" suele ser una variable local).
const traducir = t;

// Contenido (cursos y temas): en inglés usa el campo "...En" si existe, si no el original.
// Ej.: traducido(tema, "titulo") devuelve tema.tituloEn o tema.titulo.
function traducido(objeto, campo) {
  if (!objeto) return undefined;
  const en = objeto[campo + "En"];
  const vacio = en == null || en === "" || (Array.isArray(en) && !en.length);
  return IDIOMA === "en" && !vacio ? en : objeto[campo];
}

function traducirPagina(raiz = document) {
  document.documentElement.lang = IDIOMA;
  raiz.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  raiz.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  for (const atributo of ["placeholder", "title", "aria-label"]) {
    const dato = "i18n" + atributo.replace(/(^|-)(\w)/g, (_, __, l) => l.toUpperCase());
    raiz.querySelectorAll(`[data-i18n-${atributo}]`).forEach((el) => el.setAttribute(atributo, t(el.dataset[dato])));
  }
  const titulo = document.querySelector("title[data-i18n-titulo]");
  if (titulo) document.title = t(titulo.dataset.i18nTitulo);
}

function pintarSelectorIdioma() {
  document.querySelectorAll("[data-selector-idioma]").forEach((caja) => {
    caja.classList.add("selector-idioma");
    caja.setAttribute("role", "group");
    caja.setAttribute("aria-label", t("idioma.etiqueta"));
    caja.replaceChildren(
      ...Object.entries(IDIOMAS).map(([codigo, nombre]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.lang = codigo;
        b.textContent = nombre;
        b.setAttribute("aria-pressed", String(codigo === IDIOMA));
        b.addEventListener("click", () => {
          if (codigo === IDIOMA) return;
          localStorage.setItem("idioma", codigo);
          location.reload(); // vuelve a pintar todo, también lo que arma JavaScript
        });
        return b;
      })
    );
  });
}

traducirPagina();
pintarSelectorIdioma();

// Dictado por voz (Web Speech API del navegador; funciona en Chrome y Edge).
// Agrega un botón de micrófono antes de "referencia" que escribe lo que dices en "textarea",
// en el idioma elegido. Si el navegador no lo soporta, no agrega nada y devuelve null.
function activarDictado(textarea, referencia) {
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconocimiento) return null;

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-dictado";
  boton.innerHTML =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/>' +
    '<path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const marcar = (grabando) => {
    boton.classList.toggle("grabando", grabando);
    boton.setAttribute("aria-pressed", String(grabando));
    boton.title = traducir(grabando ? "dictado.detener" : "dictado.empezar");
    boton.setAttribute("aria-label", boton.title);
  };
  marcar(false);

  // Usa la variante regional del navegador si coincide (es-UY, en-GB...).
  const idiomaVoz =
    (navigator.languages || []).find((l) => l.toLowerCase().startsWith(IDIOMA)) || (IDIOMA === "en" ? "en-US" : "es-ES");

  let reconocimiento = null;
  boton.addEventListener("click", () => {
    if (reconocimiento) return reconocimiento.stop();
    reconocimiento = new Reconocimiento();
    reconocimiento.lang = idiomaVoz;
    reconocimiento.continuous = true;
    reconocimiento.interimResults = true;
    // Lo dictado se agrega a lo que ya estaba escrito.
    const previo = textarea.value.trim() ? textarea.value.replace(/s*$/, " ") : "";
    reconocimiento.onresult = (ev) => {
      const dicho = [...ev.results].map((r) => r[0].transcript).join("").trim();
      textarea.value = previo + dicho;
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    };
    reconocimiento.onerror = (ev) => {
      if (ev.error === "no-speech" || ev.error === "aborted") return;
      alert(
        ev.error === "not-allowed" || ev.error === "service-not-allowed"
          ? traducir("dictado.sin-permiso")
          : traducir("dictado.error", { detalle: ev.error })
      );
    };
    reconocimiento.onend = () => {
      reconocimiento = null;
      marcar(false);
      textarea.focus();
    };
    reconocimiento.start();
    marcar(true);
  });

  referencia.before(boton);
  return { detener: () => reconocimiento?.stop() };
}
