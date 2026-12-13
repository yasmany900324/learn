// Chat flotante con Claude que puede leer y cambiar cualquier archivo del sitio.
//
// - Usa la API de Claude con herramientas (tool use): listar archivos, leer archivos
//   y proponer cambios.
// - Ningún cambio se guarda sin que lo apruebes: cada propuesta muestra los archivos y
//   el detalle, y solo se guarda (como un commit en GitHub) si tocas "Aplicar".
// - "Deshacer último cambio" crea un commit que devuelve los archivos a como estaban.
//
// Seguridad: la clave de Anthropic y el token de GitHub se guardan SOLO en el
// localStorage de este navegador (las mismas que usan el chat del mapa y el editor).
//
// Necesita js/idioma.js antes. Carga js/github.js y js/markdown.js si la página no los tiene.

(() => {
  // Modelos que se pueden elegir en el chat, con su precio en USD por millón de tokens
  // (entrada, salida y lectura de caché) para mostrar cuánto cuesta cada mensaje.
  const MODELOS = {
    "claude-sonnet-5-5": { nombre: "Sonnet 5.5", entrada: 2, salida: 10, cache: 0.1 },
    "claude-opus-5-5": { nombre: "Opus 5.5", entrada: 4, salida: 20, cache: 0.2 },
    "claude-haiku-5-5": { nombre: "Haiku 5.5", entrada: 0.1, salida: 0.5, cache: 0.01 },
  };
  const MODELO_POR_DEFECTO = "claude-sonnet-5-5";
  const CLAVE_MODELO = "agente:modelo";
  const CLAVE_GASTO = "agente:gasto-sesion";
  const MAX_PASOS = 15; // herramientas por mensaje antes de parar y preguntar
  const MAX_TURNOS = 10; // mensajes tuyos (con sus respuestas) que se le reenvían a Claude
  const MAX_VIEJO = 1500; // caracteres que se conservan de resultados y entradas de turnos anteriores
  const AVISO_GASTO = 1; // USD por mensaje a partir de los que se muestra un aviso
  const CLAVE_API = "anthropic-api-key";
  // Dónde se crean las credenciales. El enlace de GitHub abre el formulario del token
  // fine-grained ya con nombre, vencimiento de 90 días y Contents: Read and write.
  const URL_CLAVE_API = "https://platform.claude.com/keys/api-keys";
  const URL_TOKEN_GITHUB =
    "https://github.com/settings/personal-access-tokens/new?name=learn&description=Editor%20y%20panel%20Claude%20del%20sitio%20learn&expires_in=90&contents=write";
  const CLAVE_HISTORIAL = "agente:historial";
  const CLAVE_ULTIMO = "agente:ultimo-commit";
  const CLAVE_ABIERTO = "agente:abierto";
  const MAX_LECTURA = 30000; // caracteres por lectura; para archivos más largos Claude pide un rango de líneas

  // Archivos que el agente no puede tocar (él mismo y lo que necesita para funcionar).
  // También el portero del sitio privado (worker/ y su configuración).
  const BLOQUEADOS = [
    /^js\/agente\.js$/,
    /^css\/agente\.css$/,
    /^js\/github\.js$/,
    /^js\/vendor\//,
    /^worker\//,
    /^wrangler\.jsonc$/,
    /^\.assetsignore$/,
  ];
  const bloqueado = (ruta) => BLOQUEADOS.some((r) => r.test(ruta));
  const normalizar = (ruta) => String(ruta || "").trim().replace(/^\.?\//, "");

  const urlScript = document.currentScript.src;
  const desdeAqui = (ruta) => new URL(ruta, urlScript).href;

  // ---------- Estilos y estructura ----------
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = desdeAqui("../css/agente.css");
  document.head.append(css);

  const raiz = document.createElement("div");
  raiz.className = "agente";
  raiz.innerHTML = `
    <button type="button" class="agente-boton" aria-expanded="false">
      <span aria-hidden="true">✦</span> <span class="agente-boton-texto"></span>
    </button>
    <section class="agente-panel" hidden>
      <header class="agente-cabecera">
        <strong class="agente-titulo"></strong>
        <select class="agente-modelo"></select>
        <button type="button" class="agente-enlace agente-nueva"></button>
        <button type="button" class="agente-x agente-cerrar">×</button>
      </header>
      <button type="button" class="agente-deshacer" hidden></button>
      <div class="agente-claves" hidden>
        <label class="agente-fila-clave" data-que="api">
          <span class="agente-ayuda agente-texto-clave"></span>
          <a class="agente-obtener agente-obtener-clave" target="_blank" rel="noopener"></a>
          <span class="agente-fila"><input type="password" placeholder="sk-ant-..." autocomplete="off" /><button type="button"></button></span>
        </label>
        <label class="agente-fila-clave" data-que="github">
          <span class="agente-ayuda agente-texto-token"></span>
          <a class="agente-obtener agente-obtener-token" target="_blank" rel="noopener"></a>
          <span class="agente-fila"><input type="password" placeholder="github_pat_..." autocomplete="off" /><button type="button"></button></span>
        </label>
        <p class="agente-error" hidden></p>
      </div>
      <div class="agente-mensajes" aria-live="polite"></div>
      <form class="agente-form">
        <textarea rows="2"></textarea>
        <button type="submit" class="agente-enviar"></button>
      </form>
      <button type="button" class="agente-enlace agente-quitar"></button>
    </section>`;
  document.body.append(raiz);

  const $ = (sel) => raiz.querySelector(sel);
  const boton = $(".agente-boton");
  const panel = $(".agente-panel");
  const mensajes = $(".agente-mensajes");
  const form = $(".agente-form");
  const entrada = form.querySelector("textarea");
  const enviar = $(".agente-enviar");
  const dictado = typeof activarDictado === "function" ? activarDictado(entrada, enviar) : null;
  const deshacer = $(".agente-deshacer");

  $(".agente-boton-texto").textContent = traducir("agente.abrir");
  boton.title = traducir("agente.abrir");
  $(".agente-titulo").textContent = traducir("agente.titulo");
  $(".agente-nueva").textContent = traducir("agente.nueva");

  // Modelo elegido (se recuerda en este navegador).
  const selectorModelo = $(".agente-modelo");
  selectorModelo.title = traducir("agente.modelo");
  selectorModelo.setAttribute("aria-label", traducir("agente.modelo"));
  for (const [id, m] of Object.entries(MODELOS)) selectorModelo.add(new Option(m.nombre, id));
  const modeloActual = () => (MODELOS[localStorage.getItem(CLAVE_MODELO)] ? localStorage.getItem(CLAVE_MODELO) : MODELO_POR_DEFECTO);
  selectorModelo.value = modeloActual();
  selectorModelo.addEventListener("change", () => localStorage.setItem(CLAVE_MODELO, selectorModelo.value));
  $(".agente-cerrar").setAttribute("aria-label", traducir("agente.cerrar"));
  $(".agente-cerrar").title = traducir("agente.cerrar");
  deshacer.textContent = traducir("agente.deshacer");
  $(".agente-texto-clave").textContent = traducir("agente.falta-clave");
  $(".agente-texto-token").textContent = traducir("agente.falta-token");
  $(".agente-obtener-clave").href = URL_CLAVE_API;
  $(".agente-obtener-clave").textContent = traducir("agente.obtener-clave");
  $(".agente-obtener-token").href = URL_TOKEN_GITHUB;
  $(".agente-obtener-token").textContent = traducir("agente.obtener-token");
  raiz.querySelectorAll(".agente-fila button").forEach((b) => (b.textContent = traducir("agente.guardar")));
  entrada.placeholder = traducir("agente.placeholder");
  enviar.textContent = traducir("agente.enviar");
  $(".agente-quitar").textContent = traducir("agente.quitar-claves");

  // En el mapa, el panel del tema ocupa la derecha: el chat se corre a su izquierda.
  const panelTema = document.querySelector(".panel-tema");
  function reubicar() {
    const ancho = panelTema?.classList.contains("abierto") ? panelTema.offsetWidth : 0;
    raiz.style.setProperty("--agente-derecha", `${ancho + 20}px`);
  }
  if (panelTema) {
    new MutationObserver(reubicar).observe(panelTema, { attributes: true, attributeFilter: ["class", "style"] });
    addEventListener("resize", reubicar);
  }
  reubicar();

  // ---------- Scripts que hacen falta ----------
  function cargarScript(ruta) {
    return new Promise((listo, fallo) => {
      const s = document.createElement("script");
      s.src = desdeAqui(ruta);
      s.onload = listo;
      s.onerror = () => fallo(new Error(`No se pudo cargar ${ruta}`));
      document.body.append(s);
    });
  }
  let preparado = null;
  function preparar() {
    preparado ||= Promise.all([
      typeof GitHub === "undefined" ? cargarScript("github.js") : null,
      typeof markdownAHtml === "undefined" ? cargarScript("markdown.js") : null,
    ]);
    return preparado;
  }

  // ---------- Claves ----------
  const hayClave = () => !!localStorage.getItem(CLAVE_API);
  const hayToken = () => typeof GitHub !== "undefined" && !!GitHub.token();

  function actualizarClaves() {
    const filaApi = raiz.querySelector('[data-que="api"]');
    const filaGh = raiz.querySelector('[data-que="github"]');
    filaApi.hidden = hayClave();
    filaGh.hidden = hayToken();
    $(".agente-claves").hidden = hayClave() && hayToken();
    form.hidden = !(hayClave() && hayToken());
    $(".agente-quitar").hidden = !(hayClave() || hayToken());
  }

  raiz.querySelectorAll(".agente-fila-clave").forEach((fila) => {
    const input = fila.querySelector("input");
    const guardar = async () => {
      const valor = input.value.trim();
      if (!valor) return;
      const error = $(".agente-error");
      error.hidden = true;
      if (fila.dataset.que === "api") {
        localStorage.setItem(CLAVE_API, valor);
        cliente = null;
      } else {
        GitHub.guardarToken(valor);
        try {
          await GitHub.verificar();
        } catch (e) {
          GitHub.quitarToken();
          error.textContent = e.message;
          error.hidden = false;
        }
      }
      input.value = "";
      actualizarClaves();
    };
    fila.querySelector("button").addEventListener("click", guardar);
    input.addEventListener("keydown", (ev) => ev.key === "Enter" && (ev.preventDefault(), guardar()));
  });

  $(".agente-quitar").addEventListener("click", () => {
    localStorage.removeItem(CLAVE_API);
    if (typeof GitHub !== "undefined") GitHub.quitarToken();
    cliente = null;
    actualizarClaves();
  });

  // ---------- Abrir y cerrar ----------
  async function abrir() {
    panel.hidden = false;
    boton.setAttribute("aria-expanded", "true");
    sessionStorage.setItem(CLAVE_ABIERTO, "1");
    await preparar();
    actualizarClaves();
    actualizarDeshacer();
    if (!mensajes.childElementCount) pintarHistorial();
    (form.hidden ? raiz.querySelector(".agente-fila-clave:not([hidden]) input") : entrada)?.focus();
  }
  function cerrar() {
    panel.hidden = true;
    boton.setAttribute("aria-expanded", "false");
    sessionStorage.removeItem(CLAVE_ABIERTO);
  }
  boton.addEventListener("click", () => (panel.hidden ? abrir() : cerrar()));
  $(".agente-cerrar").addEventListener("click", cerrar);
  if (sessionStorage.getItem(CLAVE_ABIERTO)) abrir();

  // ---------- Acciones con el texto seleccionado ----------
  // Al seleccionar texto en la página aparecen tres íconos junto al botón de Claude:
  // copiar, leer en voz alta y preguntarle a Claude sobre ese texto.
  const ICONOS = {
    copiar:
      '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    copiado: '<path d="M5 12l5 5 9-10"/>',
    leer:
      '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    detener: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
    preguntar:
      '<path d="M4 5h16v11H9l-5 4V5z"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4M12 15h.01"/>',
  };
  const icono = (nombre) =>
    `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ` +
    `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre]}</svg>`;

  const barra = document.createElement("div");
  barra.className = "agente-seleccion";
  barra.setAttribute("role", "toolbar");
  barra.setAttribute("aria-label", traducir("seleccion.barra"));
  barra.hidden = true;
  const accion = (nombre, clave) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `agente-seleccion-${nombre}`;
    b.innerHTML = icono(nombre);
    b.title = traducir(clave);
    b.setAttribute("aria-label", b.title);
    // Que el clic no borre la selección antes de usarla.
    b.addEventListener("pointerdown", (ev) => ev.preventDefault());
    barra.append(b);
    return b;
  };
  const btnCopiar = accion("copiar", "seleccion.copiar");
  const hayVoz = "speechSynthesis" in window;
  const btnLeer = hayVoz ? accion("leer", "seleccion.leer") : null;
  const btnPreguntar = accion("preguntar", "seleccion.preguntar");
  raiz.append(barra);

  let textoElegido = "";
  let leyendo = false;

  // La barra va a la izquierda del botón de Claude.
  const ubicarBarra = () => raiz.style.setProperty("--agente-ancho-boton", `${boton.offsetWidth}px`);

  function textoSeleccionado() {
    const activo = document.activeElement;
    // En campos de texto la selección es para editar: no se muestra la barra.
    if (activo && (activo.tagName === "TEXTAREA" || (activo.tagName === "INPUT" && activo.type !== "button"))) return "";
    return String(getSelection() || "").trim();
  }

  let espera;
  document.addEventListener("selectionchange", () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      const texto = textoSeleccionado();
      if (texto) textoElegido = texto;
      barra.hidden = !texto && !leyendo;
      if (!barra.hidden) ubicarBarra();
    }, 150);
  });

  btnCopiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(textoElegido);
    } catch {
      document.execCommand("copy"); // navegadores sin permiso para el portapapeles
    }
    btnCopiar.innerHTML = icono("copiado");
    btnCopiar.title = traducir("seleccion.copiado");
    btnCopiar.classList.add("hecho");
    setTimeout(() => {
      btnCopiar.innerHTML = icono("copiar");
      btnCopiar.title = traducir("seleccion.copiar");
      btnCopiar.classList.remove("hecho");
    }, 1500);
  });

  function marcarLectura(activa) {
    leyendo = activa;
    btnLeer.innerHTML = icono(activa ? "detener" : "leer");
    btnLeer.title = traducir(activa ? "seleccion.detener" : "seleccion.leer");
    btnLeer.setAttribute("aria-label", btnLeer.title);
    btnLeer.classList.toggle("activo", activa);
    if (!activa && !textoSeleccionado()) barra.hidden = true;
  }
  btnLeer?.addEventListener("click", () => {
    if (leyendo) {
      speechSynthesis.cancel();
      return marcarLectura(false);
    }
    const voz = new SpeechSynthesisUtterance(textoElegido);
    voz.lang = IDIOMA === "en" ? "en-US" : "es-ES";
    voz.onend = voz.onerror = () => marcarLectura(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(voz);
    marcarLectura(true);
  });
  addEventListener("pagehide", () => hayVoz && speechSynthesis.cancel());

  btnPreguntar.addEventListener("click", async () => {
    const texto = textoElegido.length > 4000 ? textoElegido.slice(0, 4000) + "…" : textoElegido;
    const cita = texto.split("\n").map((l) => `> ${l}`).join("\n");
    getSelection()?.removeAllRanges();
    barra.hidden = !leyendo;
    await abrir();
    entrada.value = `${traducir("seleccion.prefijo")}\n${cita}\n\n`;
    // Se agranda el cuadro para que se vea la cita completa (hasta un límite).
    entrada.style.height = `${Math.min(entrada.scrollHeight + 2, 200)}px`;
    entrada.focus();
    entrada.setSelectionRange(entrada.value.length, entrada.value.length);
    entrada.scrollTop = entrada.scrollHeight;
  });

  // ---------- Conversación (se guarda en este navegador y sigue entre páginas) ----------
  let historial = compactar(leerHistorial());
  let notaPendiente = "";
  let ocupado = false;

  function leerHistorial() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_HISTORIAL)) || [];
    } catch {
      return [];
    }
  }
  function guardarHistorial() {
    try {
      localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
    } catch {
      // Si no cabe, se queda solo en memoria.
    }
  }

  $(".agente-nueva").addEventListener("click", () => {
    if (ocupado) return;
    historial = [];
    guardarHistorial();
    pintarHistorial();
  });

  const textoDe = (content) =>
    typeof content === "string"
      ? content
      : content.filter((b) => b.type === "text").map((b) => b.text).join("");

  function pintarHistorial() {
    mensajes.replaceChildren();
    burbuja("sistema", traducir("agente.bienvenida"));
    historial.forEach((m) => {
      const texto = textoDe(m.content).trim();
      if (!texto) return;
      if (m.role === "user") burbuja("usuario", texto.replace(/^\[Página abierta: [^\]]*\]\s*/, ""));
      else pintarMarkdown(burbuja("claude"), texto);
    });
  }

  function burbuja(rol, texto = "") {
    const div = document.createElement("div");
    div.className = `agente-msj agente-msj-${rol}`;
    div.textContent = texto;
    mensajes.append(div);
    mensajes.scrollTop = mensajes.scrollHeight;
    return div;
  }

  function pintarMarkdown(div, texto) {
    div.innerHTML = typeof markdownAHtml === "function" ? markdownAHtml(texto) || "…" : "";
    if (typeof markdownAHtml !== "function") div.textContent = texto;
  }

  // ---------- Cliente de la API ----------
  let cliente = null;
  async function obtenerCliente() {
    if (cliente) return cliente;
    const { default: Anthropic } = await import(desdeAqui("vendor/anthropic-sdk.js"));
    // La clave es tuya y vive solo en tu navegador; por eso se permite llamar desde aquí.
    cliente = new Anthropic({ apiKey: localStorage.getItem(CLAVE_API), dangerouslyAllowBrowser: true });
    return cliente;
  }

  function instrucciones() {
    const { owner, repo } = GitHub.repo();
    return [
      `Eres el asistente del sitio personal "Learn" de Yasmany (repositorio GitHub ${owner}/${repo}, rama main, publicado con GitHub Pages).`,
      "Puedes leer cualquier archivo del repositorio y proponer cambios con tus herramientas. El usuario revisa cada propuesta y decide si se aplica; si la aplica, se guarda como un commit.",
      "",
      "Estructura del sitio (HTML, CSS y JavaScript sin frameworks ni compilación):",
      "- index.html (inicio con los cursos), curso.html (detalle de un curso con su temario), clase.html (una clase con sus bloques; css/clase.css y js/clase.js), conocimiento.html (mapa de temas 'What I Know' con chat; con el modo edición se crean, editan, conectan y eliminan temas desde el propio mapa, en js/mapa-edicion.js), editor.html (editor de cursos).",
      "- css/estilos.css (inicio, curso y editor), css/conocimiento.css (mapa), css/editor.css.",
      "- js/idioma.js tiene TODOS los textos de la interfaz en español (es) e inglés (en). Si agregas o cambias un texto visible, ponlo en los dos idiomas y úsalo con data-i18n / data-i18n-placeholder / data-i18n-title en el HTML o con traducir(\"clave\") en JavaScript.",
      "- data/cursos.json (cursos: id, titulo, instructor, categoria, estado, urlUdemy, carpeta, descripcion, secciones, y opcionales tituloEn, categoriaEn, descripcionEn). Cada sección es un objeto { id, titulo, tituloEn?, subtitulo?, subtituloEn?, progreso, clases? }: id es estable y único dentro del curso, progreso es un número de 0 a 100 (puede tener decimales). Cada clase es { id (único en el curso), titulo, tituloEn?, vista?, bloques } y cada bloque es { tipo: \"video\", url, minutos? } | { tipo: \"presentacion\", diapositivas? (Markdown, una línea --- entre diapositivas), diapositivasEn?, url? (Google Slides o PDF) } | { tipo: \"texto\", texto (Markdown), textoEn? }. Si una sección tiene clases, su progreso es el porcentaje de clases vistas; si no, el número progreso. El progreso del curso es el promedio de sus secciones. Las clases se ven en clase.html?curso=<id>&clase=<id>.",
      "- data/temas.json (temas: id, titulo, tituloEn, curso, padre, etiquetas, etiquetasEn, conexiones, archivo, archivoEn). \"padre\" es el id del tema dentro de cuyo submapa aparece; sin padre, el tema está en el mapa principal. No crees ciclos.",
      "- conocimiento/<id>.md son los apuntes en español y conocimiento/en/<id>.md en inglés (Markdown).",
      "",
      "Reglas:",
      "- Lee los archivos antes de cambiarlos. Para cambios pequeños usa reemplazos; para archivos nuevos usa contenido.",
      "- Agrupa en una sola propuesta todo lo que hace falta para un pedido. Mantén el estilo del código existente (nombres en español, comentarios breves).",
      "- Si agregas un tema, actualiza data/temas.json y crea sus apuntes; si puedes, también la versión en inglés.",
      "- No puedes modificar js/agente.js, css/agente.css, js/github.js ni js/vendor/.",
      "- Si el pedido es ambiguo o riesgoso (por ejemplo, borrar mucho contenido), pregunta antes de proponer.",
      "- Después de aplicar, recuerda que la página publicada tarda 1 o 2 minutos en actualizarse.",
      "- Puedes usar Markdown en tus respuestas. No incluyas etiquetas internas en XML.",
      "",
      "Cada mensaje del usuario empieza con [Página abierta: ...], la página que tiene abierta en ese momento.",
      ...(herramientasPagina() ? ["", herramientasPagina().instrucciones()] : []),
      traducir("agente.idioma-respuesta"),
    ].join("\n");
  }

  const HERRAMIENTAS = [
    {
      name: "listar_archivos",
      description: "Lista todas las rutas de archivos del repositorio del sitio, con su tamaño en bytes.",
      input_schema: { type: "object", properties: {}, required: [] },
    },
    {
      name: "leer_archivo",
      description:
        `Lee el contenido actual (en GitHub) de un archivo del repositorio. Devuelve como mucho ${MAX_LECTURA} caracteres; ` +
        "en archivos grandes lee solo el rango de líneas que necesitas (desde_linea, hasta_linea), por ejemplo después de buscar dónde está lo que cambias.",
      input_schema: {
        type: "object",
        properties: {
          ruta: { type: "string", description: "Ruta desde la raíz, por ejemplo css/estilos.css" },
          desde_linea: { type: "integer", description: "Opcional: primera línea a leer (desde 1)." },
          hasta_linea: { type: "integer", description: "Opcional: última línea a leer (incluida)." },
        },
        required: ["ruta"],
      },
    },
    {
      name: "proponer_cambios",
      description:
        "Propone cambios en uno o varios archivos. El usuario los ve y decide si aplicarlos; si los aplica, se guardan juntos en un commit. " +
        "Cada cambio es uno de estos: {ruta, reemplazos: [{buscar, reemplazar}]} para editar un archivo existente (cada 'buscar' debe aparecer exactamente una vez, copiado tal cual, con espacios y saltos de línea); " +
        "{ruta, contenido} para crear un archivo o reescribirlo entero; {ruta, eliminar: true} para borrarlo. " +
        "La respuesta dice si se aplicó o si el usuario lo descartó.",
      input_schema: {
        type: "object",
        properties: {
          resumen: { type: "string", description: "Qué cambia y por qué, en una o dos frases, para el usuario." },
          mensaje_commit: { type: "string", description: "Mensaje corto del commit." },
          cambios: {
            type: "array",
            items: {
              type: "object",
              properties: {
                ruta: { type: "string" },
                reemplazos: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: { buscar: { type: "string" }, reemplazar: { type: "string" } },
                    required: ["buscar", "reemplazar"],
                  },
                },
                contenido: { type: "string" },
                eliminar: { type: "boolean" },
              },
              required: ["ruta"],
            },
          },
        },
        required: ["resumen", "mensaje_commit", "cambios"],
      },
    },
  ];

  // Herramientas extra que ofrece la página abierta (por ejemplo, el panel de edición
  // del mapa en js/mapa-edicion.js): window.herramientasPagina = { instrucciones(), herramientas, ejecutar(nombre, entrada) }.
  const herramientasPagina = () => window.herramientasPagina || null;
  const todasLasHerramientas = () => [...HERRAMIENTAS, ...(herramientasPagina()?.herramientas || [])];

  // ---------- Herramientas ----------
  async function ejecutar(uso) {
    const resultado = (contenido, error = false) => ({
      type: "tool_result",
      tool_use_id: uso.id,
      content: contenido,
      ...(error ? { is_error: true } : {}),
    });
    try {
      if (uso.name === "listar_archivos") {
        aviso(traducir("agente.listando"));
        const lista = await GitHub.archivos();
        return resultado(lista.map((a) => `${a.ruta} (${a.tamano} B)${bloqueado(a.ruta) ? " [no editable]" : ""}`).join("\n"));
      }
      if (uso.name === "leer_archivo") {
        const ruta = normalizar(uso.input.ruta);
        aviso(traducir("agente.leyendo", { ruta }));
        if (/^js\/vendor\//.test(ruta)) return resultado("Esa es una librería externa; no hace falta leerla.", true);
        const texto = await GitHub.leer(ruta);
        if (texto == null) return resultado(`No existe el archivo ${ruta}.`, true);
        return resultado(recortarLectura(texto, uso.input.desde_linea, uso.input.hasta_linea));
      }
      if (uso.name === "proponer_cambios") {
        aviso(traducir("agente.preparando"));
        return resultado(await proponer(uso.input));
      }
      const pagina = herramientasPagina();
      if (pagina?.herramientas.some((h) => h.name === uso.name)) {
        return resultado(await pagina.ejecutar(uso.name, uso.input || {}, aviso));
      }
      return resultado(`Herramienta desconocida: ${uso.name}`, true);
    } catch (error) {
      return resultado(error.message || String(error), true);
    }
  }

  function aviso(texto) {
    burbuja("aviso", texto);
  }

  // Devuelve el rango de líneas pedido (o el archivo entero) sin pasar de MAX_LECTURA caracteres.
  function recortarLectura(texto, desde, hasta) {
    const lineas = texto.split("\n");
    const total = lineas.length;
    const ini = Math.max(1, Math.floor(desde) || 1);
    const fin = Math.min(total, Math.floor(hasta) || total);
    let parte = lineas.slice(ini - 1, fin).join("\n");
    let ultima = fin;
    if (parte.length > MAX_LECTURA) {
      parte = parte.slice(0, MAX_LECTURA);
      parte = parte.slice(0, parte.lastIndexOf("\n") + 1 || parte.length);
      ultima = ini + parte.split("\n").length - 2;
    }
    const rango = ini > 1 || ultima < total ? `[Líneas ${ini}-${ultima} de ${total}. Pide otro rango con desde_linea/hasta_linea si necesitas más.]\n` : "";
    return rango + parte;
  }

  // Calcula el contenido final de cada archivo y valida antes de mostrar la propuesta.
  async function prepararCambios(cambios) {
    if (!Array.isArray(cambios) || !cambios.length) throw new Error("La propuesta no tiene cambios.");
    const base = await GitHub.shaRama();
    const actuales = new Map(); // ruta -> contenido (con los cambios anteriores de esta propuesta)
    const tipos = new Map();
    const detalles = new Map();
    const leerActual = async (ruta) => {
      if (!actuales.has(ruta)) actuales.set(ruta, await GitHub.leer(ruta));
      return actuales.get(ruta);
    };

    for (const c of cambios) {
      const ruta = normalizar(c.ruta);
      if (!ruta || ruta.includes("..")) throw new Error(`Ruta no válida: ${c.ruta}`);
      if (bloqueado(ruta)) throw new Error(`No tengo permitido modificar ${ruta}.`);
      const previo = await leerActual(ruta);
      const detalle = detalles.get(ruta) || [];

      if (c.eliminar) {
        if (previo == null) throw new Error(`No se puede eliminar ${ruta}: no existe.`);
        actuales.set(ruta, null);
        tipos.set(ruta, "eliminar");
      } else if (typeof c.contenido === "string") {
        actuales.set(ruta, c.contenido);
        if (!tipos.has(ruta)) tipos.set(ruta, previo == null ? "nuevo" : "reescrito");
        detalle.push(c.contenido.length > 6000 ? c.contenido.slice(0, 6000) + "\n…" : c.contenido);
      } else if (Array.isArray(c.reemplazos) && c.reemplazos.length) {
        if (previo == null) throw new Error(`No existe ${ruta}; para crearlo usa "contenido".`);
        let texto = previo;
        for (const r of c.reemplazos) {
          const veces = texto.split(r.buscar).length - 1;
          if (!r.buscar || veces !== 1) {
            throw new Error(
              `En ${ruta}, el texto a buscar aparece ${veces} veces (tiene que aparecer exactamente 1). ` +
                `Vuelve a leer el archivo y copia el texto tal cual. Texto: ${String(r.buscar).slice(0, 200)}`
            );
          }
          texto = texto.replace(r.buscar, () => r.reemplazar);
          detalle.push(`- ${r.buscar}\n+ ${r.reemplazar}`);
        }
        actuales.set(ruta, texto);
        if (!tipos.has(ruta)) tipos.set(ruta, "editado");
      } else {
        throw new Error(`El cambio en ${ruta} no dice qué hacer (reemplazos, contenido o eliminar).`);
      }
      detalles.set(ruta, detalle);

      const final = actuales.get(ruta);
      if (final != null && ruta.endsWith(".json")) {
        try {
          JSON.parse(final);
        } catch (e) {
          throw new Error(`${ruta} quedaría con JSON inválido: ${e.message}`);
        }
      }
    }

    const lista = [...tipos.keys()].map((ruta) => ({
      ruta,
      contenido: actuales.get(ruta),
      tipo: tipos.get(ruta),
      detalle: (detalles.get(ruta) || []).join("\n\n"),
    }));
    return { base, lista };
  }

  async function proponer({ resumen, mensaje_commit, cambios }) {
    const { base, lista } = await prepararCambios(cambios);

    const tarjeta = document.createElement("div");
    tarjeta.className = "agente-propuesta";
    const titulo = document.createElement("strong");
    titulo.textContent = traducir("agente.propuesta");
    const texto = document.createElement("p");
    texto.textContent = resumen || "";
    const ul = document.createElement("ul");
    lista.forEach((c) => {
      const li = document.createElement("li");
      const nombre = document.createElement("code");
      nombre.textContent = c.ruta;
      const tipo = document.createElement("span");
      tipo.className = `agente-tipo agente-tipo-${c.tipo}`;
      tipo.textContent = traducir(`agente.tipo-${c.tipo}`);
      li.append(nombre, " ", tipo);
      if (c.detalle) {
        const det = document.createElement("details");
        const sum = document.createElement("summary");
        sum.textContent = traducir("agente.ver-detalle");
        const pre = document.createElement("pre");
        pre.textContent = c.detalle;
        det.append(sum, pre);
        li.append(det);
      }
      ul.append(li);
    });
    const acciones = document.createElement("div");
    acciones.className = "agente-acciones";
    const aplicar = document.createElement("button");
    aplicar.type = "button";
    aplicar.className = "agente-aplicar";
    aplicar.textContent = traducir("agente.aplicar");
    const descartar = document.createElement("button");
    descartar.type = "button";
    descartar.className = "agente-descartar";
    descartar.textContent = traducir("agente.descartar");
    const estado = document.createElement("p");
    estado.className = "agente-estado";
    acciones.append(aplicar, descartar);
    tarjeta.append(titulo, texto, ul, acciones, estado);
    mensajes.append(tarjeta);
    mensajes.scrollTop = mensajes.scrollHeight;

    // Espera a que el usuario decida.
    const decision = await new Promise((listo) => {
      aplicar.addEventListener("click", () => listo(true), { once: true });
      descartar.addEventListener("click", () => listo(false), { once: true });
    });
    aplicar.disabled = descartar.disabled = true;

    if (!decision) {
      estado.textContent = traducir("agente.descartado");
      tarjeta.classList.add("agente-propuesta-descartada");
      return "El usuario descartó estos cambios; no se guardó nada.";
    }

    estado.textContent = traducir("agente.aplicando");
    try {
      const nuevo = await GitHub.commit(
        lista.map(({ ruta, contenido }) => ({ ruta, contenido })),
        mensaje_commit || resumen || "Cambios desde el chat",
        base
      );
      localStorage.setItem(CLAVE_ULTIMO, JSON.stringify({ sha: nuevo.sha, mensaje: mensaje_commit || resumen || "" }));
      actualizarDeshacer();
      estado.textContent = traducir("agente.aplicado") + " ";
      const a = document.createElement("a");
      a.href = nuevo.html_url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = traducir("agente.ver-commit");
      estado.append(a);
      tarjeta.classList.add("agente-propuesta-aplicada");
      return `Cambios aplicados en el commit ${nuevo.sha.slice(0, 7)}. La página publicada se actualiza en 1 o 2 minutos.`;
    } catch (error) {
      estado.textContent = error.message;
      estado.classList.add("agente-error");
      aplicar.disabled = descartar.disabled = false;
      return `No se pudo guardar: ${error.message}`;
    }
  }

  // ---------- Modal de confirmación (en lugar de confirm() del navegador) ----------
  // Se muestra encima del panel. Devuelve una promesa: true si confirma, false si cancela.
  // Esc, un clic fuera del cuadro o "Cancelar" cuentan como cancelar.
  function confirmar({ titulo, mensaje, textoConfirmar }) {
    return new Promise((responder) => {
      const fondo = document.createElement("div");
      fondo.className = "agente-modal-fondo";
      fondo.innerHTML = `
        <div class="agente-modal" role="alertdialog" aria-modal="true"
             aria-labelledby="agente-modal-titulo" aria-describedby="agente-modal-texto">
          <h3 id="agente-modal-titulo"></h3>
          <p id="agente-modal-texto"></p>
          <div class="agente-modal-acciones">
            <button type="button" class="agente-modal-cancelar"></button>
            <button type="button" class="agente-modal-confirmar"></button>
          </div>
        </div>`;
      const cuadro = fondo.querySelector(".agente-modal");
      const cancelar = fondo.querySelector(".agente-modal-cancelar");
      const aceptar = fondo.querySelector(".agente-modal-confirmar");
      fondo.querySelector("h3").textContent = titulo;
      fondo.querySelector("p").textContent = mensaje;
      cancelar.textContent = traducir("agente.cancelar");
      aceptar.textContent = textoConfirmar;

      const anterior = document.activeElement;
      const terminar = (valor) => {
        document.removeEventListener("keydown", teclas, true);
        document.removeEventListener("pointerdown", clicFuera, true);
        fondo.remove();
        anterior?.focus?.();
        responder(valor);
      };
      // En captura, para que Esc no llegue a otros atajos de la página (como minimizar el panel del mapa).
      function teclas(ev) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          ev.stopPropagation();
          terminar(false);
        } else if (ev.key === "Tab") {
          // El foco se queda entre los dos botones.
          ev.preventDefault();
          (document.activeElement === cancelar ? aceptar : cancelar).focus();
        }
      }
      function clicFuera(ev) {
        if (!cuadro.contains(ev.target)) {
          ev.preventDefault();
          ev.stopPropagation();
          terminar(false);
        }
      }

      cancelar.addEventListener("click", () => terminar(false));
      aceptar.addEventListener("click", () => terminar(true));
      document.addEventListener("keydown", teclas, true);
      document.addEventListener("pointerdown", clicFuera, true);
      panel.append(fondo);
      cancelar.focus();
    });
  }

  // ---------- Deshacer ----------
  function actualizarDeshacer() {
    deshacer.hidden = !localStorage.getItem(CLAVE_ULTIMO) || !hayToken();
  }
  deshacer.addEventListener("click", async () => {
    let ultimo;
    try {
      ultimo = JSON.parse(localStorage.getItem(CLAVE_ULTIMO));
    } catch {}
    if (!ultimo?.sha || panel.querySelector(".agente-modal-fondo")) return;
    const seguro = await confirmar({
      titulo: traducir("agente.modal-titulo"),
      mensaje: traducir("agente.deshacer-confirmar", { mensaje: ultimo.mensaje }),
      textoConfirmar: traducir("agente.deshacer-boton"),
    });
    if (!seguro) return;
    deshacer.disabled = true;
    try {
      await GitHub.revertir(ultimo.sha, `Deshacer: ${ultimo.mensaje}`);
      localStorage.removeItem(CLAVE_ULTIMO);
      notaPendiente = traducir("agente.nota-deshecho");
      burbuja("aviso", traducir("agente.deshecho"));
    } catch (error) {
      if (error.status === 409) localStorage.removeItem(CLAVE_ULTIMO);
      burbuja("error", error.message);
    } finally {
      deshacer.disabled = false;
      actualizarDeshacer();
    }
  });

  // Quita los bloques de razonamiento (thinking) de los turnos anteriores a "desde".
  // La API no los necesita y, si el prompt de sistema cambió (otra página, otra versión del
  // sitio o una conversación guardada), los rechaza con "Invalid signature in thinking block".
  // Los del turno actual se conservan: hacen falta mientras Claude usa herramientas.
  function sinRazonamientoViejo(lista, desde) {
    return lista.map((m, i) => {
      if (i >= desde || m.role !== "assistant" || !Array.isArray(m.content)) return m;
      const content = m.content.filter((b) => b.type !== "thinking" && b.type !== "redacted_thinking");
      return { ...m, content: content.length ? content : [{ type: "text", text: "…" }] };
    });
  }

  // Achica la conversación guardada para que reenviarla cueste poco:
  // - se queda con los últimos MAX_TURNOS mensajes del usuario y sus respuestas;
  // - quita el razonamiento de Claude;
  // - recorta los resultados de herramientas y las entradas largas (archivos leídos,
  //   contenido de propuestas), que ya no hacen falta enteros.
  // Se aplica al terminar cada mensaje, así durante un mensaje la conversación no cambia
  // y la caché de la API sirve en cada paso.
  function esInicioDeTurno(m) {
    return m.role === "user" && (typeof m.content === "string" || m.content.some((b) => b.type === "text"));
  }
  function recortarViejo(valor) {
    if (typeof valor === "string")
      return valor.length > MAX_VIEJO ? `${valor.slice(0, MAX_VIEJO)}\n[...recortado; vuelve a leerlo si lo necesitas...]` : valor;
    if (Array.isArray(valor)) return valor.map(recortarViejo);
    if (valor && typeof valor === "object") return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, recortarViejo(v)]));
    return valor;
  }
  function compactar(lista) {
    const inicios = lista.map((m, i) => (esInicioDeTurno(m) ? i : -1)).filter((i) => i >= 0);
    const corte = inicios.length > MAX_TURNOS ? inicios[inicios.length - MAX_TURNOS] : 0;
    return sinRazonamientoViejo(lista.slice(corte), Infinity).map((m, i) => {
      if (!Array.isArray(m.content)) return m;
      // Si el corte cae en un mensaje que también trae resultados de herramientas, esos
      // resultados ya no tienen a qué responder: se quitan.
      if (i === 0) m = { ...m, content: m.content.filter((b) => b.type !== "tool_result") };
      return {
        ...m,
        content: m.content.map((b) =>
          b.type === "tool_result" ? { ...b, content: recortarViejo(b.content) } : b.type === "tool_use" ? { ...b, input: recortarViejo(b.input) } : b
        ),
      };
    });
  }

  // ---------- Costo ----------
  // Precio aproximado de una respuesta según su uso de tokens. Escribir en la caché
  // cuesta 1,25 veces la entrada normal; leerla, una fracción.
  function costoDe(usage, modelo) {
    const p = MODELOS[modelo] || MODELOS[MODELO_POR_DEFECTO];
    const u = usage || {};
    return (
      ((u.input_tokens || 0) * p.entrada +
        (u.cache_creation_input_tokens || 0) * p.entrada * 1.25 +
        (u.cache_read_input_tokens || 0) * p.cache +
        (u.output_tokens || 0) * p.salida) /
      1e6
    );
  }
  const dolares = (n) => `$${n < 0.01 ? n.toFixed(3) : n.toFixed(2)}`;
  function mostrarCosto(costo, modelo) {
    const sesion = (parseFloat(sessionStorage.getItem(CLAVE_GASTO)) || 0) + costo;
    sessionStorage.setItem(CLAVE_GASTO, String(sesion));
    const div = burbuja(
      "costo",
      traducir("agente.costo", { mensaje: dolares(costo), sesion: dolares(sesion), modelo: MODELOS[modelo]?.nombre || modelo })
    );
    if (costo >= AVISO_GASTO) {
      div.classList.add("caro");
      div.textContent += ` · ${traducir("agente.costo-alto")}`;
    }
  }

  // ---------- Enviar ----------
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    dictado?.detener();
    const texto = entrada.value.trim();
    if (!texto || ocupado) return;
    entrada.value = "";
    entrada.style.height = "";
    burbuja("usuario", texto);

    const largoAntes = historial.length;
    // La página abierta va en el mensaje (no en el prompt de sistema): el prompt de sistema
    // tiene que ser siempre el mismo para que la API acepte los bloques de razonamiento anteriores.
    const pagina = `[Página abierta: ${location.pathname.split("/").pop() || "index.html"}${location.search}${location.hash}]`;
    const textoUsuario = `${pagina}\n\n${notaPendiente ? `${notaPendiente}\n\n` : ""}${texto}`;
    const ultimo = historial[historial.length - 1];
    // Si el mensaje anterior se cortó por el límite de pasos, la conversación termina en
    // resultados de herramientas: el texto nuevo va en ese mismo mensaje.
    const pegado = ultimo?.role === "user" && Array.isArray(ultimo.content);
    if (pegado) historial[historial.length - 1] = { ...ultimo, content: [...ultimo.content, { type: "text", text: textoUsuario }] };
    else historial.push({ role: "user", content: textoUsuario });
    const ultimoAntes = ultimo;
    notaPendiente = "";
    ocupado = enviar.disabled = true;

    const modelo = modeloActual();
    let costo = 0;
    try {
      const api = await obtenerCliente();
      for (let paso = 1; ; paso++) {
        const div = burbuja("claude", "…");
        const stream = api.beta.messages.stream({
          model: modelo,
          max_tokens: 64000,
          output_config: { effort: "low" },
          // Caché automática: lo que ya se envió (instrucciones, herramientas y conversación)
          // se cobra a una fracción del precio en los pasos siguientes.
          cache_control: { type: "ephemeral" },
          // Haiku no tiene modelo de respaldo si rechaza una pregunta.
          ...(modelo === "claude-haiku-5-5" ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
          system: instrucciones(),
          tools: todasLasHerramientas(),
          messages: sinRazonamientoViejo(historial, largoAntes),
        });

        let escrito = "";
        for await (const evento of stream) {
          if (evento.type === "content_block_delta" && evento.delta.type === "text_delta") {
            escrito += evento.delta.text;
            pintarMarkdown(div, escrito);
            mensajes.scrollTop = mensajes.scrollHeight;
          }
        }
        const final = await stream.finalMessage();
        costo += costoDe(final.usage, modelo);

        if (final.stop_reason === "refusal") {
          div.textContent = traducir("chat.rechazo");
          deshacerEnvio();
          return;
        }
        const textoFinal = textoDe(final.content).trim();
        if (textoFinal) pintarMarkdown(div, textoFinal);
        else div.remove();
        historial.push({ role: "assistant", content: final.content });

        const usos = final.content.filter((b) => b.type === "tool_use");
        if (final.stop_reason !== "tool_use" || !usos.length) break;
        const resultados = [];
        if (paso >= MAX_PASOS) {
          // Límite de pasos: no se ejecuta nada más y se le pregunta al usuario si sigue.
          for (const uso of usos)
            resultados.push({ type: "tool_result", tool_use_id: uso.id, content: traducir("agente.limite-nota"), is_error: true });
          historial.push({ role: "user", content: resultados });
          burbuja("aviso", traducir("agente.limite", { pasos: MAX_PASOS }));
          break;
        }
        for (const uso of usos) resultados.push(await ejecutar(uso));
        historial.push({ role: "user", content: resultados });
      }
      historial = compactar(historial);
      guardarHistorial();
    } catch (error) {
      deshacerEnvio();
      const estado = error?.status;
      burbuja(
        "error",
        estado === 401
          ? traducir("chat.error-401")
          : estado === 429
          ? traducir("chat.error-429")
          : estado === 400 && /credit/i.test(error?.message || "")
          ? traducir("chat.error-saldo")
          : traducir("chat.error", { detalle: error?.message || error })
      );
    } finally {
      if (costo) mostrarCosto(costo, modelo);
      ocupado = enviar.disabled = false;
      entrada.focus();
    }

    function deshacerEnvio() {
      historial.length = largoAntes;
      if (pegado) historial[largoAntes - 1] = ultimoAntes;
    }
  });

  entrada.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && !ev.shiftKey) {
      ev.preventDefault();
      form.requestSubmit();
    }
  });
})();
