// Modo edición del mapa "What I Know": crear, editar, conectar, mover y eliminar temas
// desde el propio mapa. Cada cambio se guarda como un commit en GitHub (js/github.js).
//
// - Solo aparece si este navegador tiene el token de GitHub (se conecta en editor.html).
// - Mientras está activo, los datos y los apuntes se leen de GitHub (lo publicado en
//   GitHub Pages tarda 1 o 2 minutos en actualizarse después de guardar).
// - Las conexiones se guardan al momento; los cambios del formulario, al pulsar «Guardar».
//
// Usa lo que define js/conocimiento.js (TEMAS, nodos, abrirTema, construirNivel...).

(() => {
  const $ = (id) => document.getElementById(id);
  const RUTA_TEMAS = "data/temas.json";
  const RUTA_CURSOS = "data/cursos.json";
  const CLAVE_ACTIVO = "mapa-edicion";

  let activo = false;
  let base = null; // commit sobre el que se está editando
  const apuntes = new Map(); // ruta -> texto leído de GitHub (null si no existe)
  const posiciones = new Map(); // id de tema nuevo -> { x, y } donde debe aparecer

  // ---------- Utilidades ----------
  const aJson = (datos) => JSON.stringify(datos, null, 2) + "\n";
  const slug = (t) =>
    t
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  const titulo = (t) => traducido(t, "titulo") || t.id;
  const crearEl = (etiqueta, props = {}) => Object.assign(document.createElement(etiqueta), props);

  function idLibre(texto, excepto) {
    const raiz = slug(texto) || "tema";
    let id = raiz;
    for (let n = 2; TEMAS.some((t) => t.id === id && t.id !== excepto); n++) id = `${raiz}-${n}`;
    return id;
  }

  // ---------- Aviso (abajo, centrado en el mapa) ----------
  function aviso(texto, tipo = "info", enlace) {
    const caja = $("aviso-edicion");
    caja.hidden = false;
    caja.className = `aviso-edicion aviso-${tipo}`;
    caja.textContent = texto;
    if (enlace) {
      caja.append(" ", crearEl("a", { href: enlace, target: "_blank", rel: "noopener", textContent: traducir("edicion.ver-commit") }));
    }
    clearTimeout(aviso.t);
    if (tipo !== "error") aviso.t = setTimeout(() => (caja.hidden = true), tipo === "ok" ? 7000 : 4000);
  }
  $("aviso-edicion").addEventListener("click", (ev) => ev.target.tagName !== "A" && ($("aviso-edicion").hidden = true));

  // ---------- Confirmación ----------
  function confirmar(mensaje, textoAceptar) {
    const d = $("dialogo-confirmar");
    $("confirmar-texto").textContent = mensaje;
    $("confirmar-si").textContent = textoAceptar || traducir("edicion.aceptar");
    d.returnValue = "";
    d.showModal();
    $("confirmar-no").focus();
    return new Promise((listo) => d.addEventListener("close", () => listo(d.returnValue === "si"), { once: true }));
  }
  $("confirmar-si").addEventListener("click", () => $("dialogo-confirmar").close("si"));
  $("confirmar-no").addEventListener("click", () => $("dialogo-confirmar").close());

  // ---------- Activar / desactivar ----------
  const botonModo = $("modo-edicion");
  const hayToken = () => typeof GitHub !== "undefined" && !!GitHub.token();

  function pintarBotonModo() {
    $("herramientas-edicion").hidden = !hayToken();
    botonModo.setAttribute("aria-pressed", String(activo));
    botonModo.textContent = traducir(activo ? "edicion.modo-activo" : "edicion.modo");
    $("nuevo-tema").hidden = !activo;
    $("pista-edicion").hidden = !activo;
    document.body.classList.toggle("modo-edicion", activo);
    const pista = document.querySelector(".pista");
    if (pista) pista.textContent = traducir(activo ? "edicion.pista-mapa" : "mapa.pista");
  }

  async function activar() {
    if (!hayToken()) return;
    botonModo.disabled = true;
    aviso(traducir("edicion.conectando"));
    try {
      await recargarDatos();
      aplicarBorrador();
      activo = true;
      localStorage.setItem(CLAVE_ACTIVO, "1");
      pintarBotonModo();
      pintarBorrador();
      $("aviso-edicion").hidden = true;
      if (temaAbierto) abrirTema(temaAbierto.id); // vuelve a leer sus apuntes de GitHub
    } catch (error) {
      aviso(error.message, "error");
    } finally {
      botonModo.disabled = false;
    }
  }

  async function desactivar() {
    if (formulario.abierto && !(await descartarCambios())) return;
    cerrarFormulario();
    cancelarConexion();
    if (cuantosCambios() && !(await confirmar(traducir("edicion.salir-con-borrador", { n: cuantosCambios() }), traducir("edicion.salir")))) return;
    activo = false;
    localStorage.removeItem(CLAVE_ACTIVO);
    // Con borrador, se recarga para volver a mostrar lo publicado (el borrador queda guardado).
    if (cuantosCambios()) return location.reload();
    pintarBotonModo();
    pintarBorrador();
    if (temaAbierto) alAbrirTema(temaAbierto);
  }

  botonModo.addEventListener("click", () => (activo ? desactivar() : activar()));

  // Lee de GitHub los datos actuales y redibuja el mapa con ellos.
  async function recargarDatos() {
    base = await GitHub.shaRama();
    const [t, c] = await Promise.all([GitHub.leer(RUTA_TEMAS), GitHub.leer(RUTA_CURSOS)]);
    TEMAS.splice(0, TEMAS.length, ...(t ? JSON.parse(t) : []));
    CURSOS.splice(0, CURSOS.length, ...(c ? JSON.parse(c) : []));
    apuntes.clear();
    redibujar();
  }

  function redibujar() {
    recalcularDatos();
    pintarLeyenda();
    if (temaAbierto) temaAbierto = temaPorId[temaAbierto.id] || null;
    const destino = nivel && !temaPorId[nivel] ? null : nivel;
    construirNivel(destino && hijosDe(destino).length ? destino : nivelDe(temaPorId[destino]) ?? null, true);
    if (temaAbierto) nodoPorId[temaAbierto.id]?.g.classList.add("seleccionado");
  }

  // ---------- Borrador: los cambios se acumulan aquí y se publican juntos ----------
  // Se guarda en este navegador (localStorage), así que sobrevive a recargar la página.
  // borrador = { base, temas, archivos: { ruta: contenido|null }, descripciones: [] }
  const CLAVE_BORRADOR = "mapa-borrador";
  let borrador = null;
  try {
    borrador = JSON.parse(localStorage.getItem(CLAVE_BORRADOR)) || null;
  } catch {}

  const cuantosCambios = () => borrador?.descripciones.length || 0;

  function guardarBorrador() {
    if (borrador) localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(borrador));
    else localStorage.removeItem(CLAVE_BORRADOR);
    pintarBorrador();
  }

  function pintarBorrador() {
    const n = cuantosCambios();
    $("borrador").hidden = !activo || !n;
    $("pista-edicion").hidden = !activo || n > 0; // deja sitio a la barra del borrador
    $("borrador-texto").textContent = traducir(n === 1 ? "edicion.borrador-uno" : "edicion.borrador-varios", { n });
    $("borrador-lista").replaceChildren(...(borrador?.descripciones || []).map((d) => crearEl("li", { textContent: d })));
  }

  // Aplica en el mapa los cambios del borrador (al activar el modo edición).
  function aplicarBorrador() {
    if (!borrador) return;
    TEMAS.splice(0, TEMAS.length, ...borrador.temas);
    Object.entries(borrador.archivos).forEach(([ruta, contenido]) => apuntes.set(ruta, contenido));
    redibujar();
  }

  // "Guardar": el cambio queda en el borrador (no va a GitHub todavía).
  // cambios: [{ ruta, contenido }] (contenido null = borrar). nuevos: lista de temas resultante.
  async function guardar(cambios, mensaje, nuevos) {
    borrador ||= { base, temas: [], archivos: {}, descripciones: [] };
    cambios.forEach((c) => {
      if (c.ruta !== RUTA_TEMAS) borrador.archivos[c.ruta] = c.contenido;
      apuntes.set(c.ruta, c.contenido);
    });
    borrador.temas = nuevos;
    borrador.descripciones.push(mensaje);
    TEMAS.splice(0, TEMAS.length, ...nuevos);
    redibujar();
    guardarBorrador();
    aviso(traducir("edicion.en-borrador", { n: cuantosCambios() }), "ok");
    return true;
  }

  // Publica todo el borrador en un solo commit.
  async function publicar(forzar = false) {
    if (!cuantosCambios()) return;
    if (formulario.sucio && !(await confirmar(traducir("edicion.publicar-con-formulario"), traducir("edicion.publicar")))) return;
    const n = cuantosCambios();
    const mensaje =
      n === 1 ? borrador.descripciones[0] : `Cambios en el mapa (${n})\n\n` + borrador.descripciones.map((d) => `- ${d}`).join("\n");
    const cambios = [
      { ruta: RUTA_TEMAS, contenido: aJson(borrador.temas) },
      ...Object.entries(borrador.archivos).map(([ruta, contenido]) => ({ ruta, contenido })),
    ];
    const boton = $("publicar");
    boton.disabled = true;
    aviso(traducir("edicion.publicando", { n }));
    try {
      if (forzar) base = await GitHub.shaRama();
      // Un archivo creado y borrado dentro del mismo borrador no existe en GitHub: no hace falta borrarlo.
      const existentes = await Promise.all(cambios.map((c) => (c.contenido === null ? GitHub.leer(c.ruta) : "")));
      const commit = await GitHub.commit(cambios.filter((c, i) => existentes[i] !== null), mensaje, base);
      base = commit.sha;
      borrador = null;
      guardarBorrador();
      aviso(traducir("edicion.publicado", { n }), "ok", commit.html_url);
    } catch (error) {
      if (error.status === 409 && !forzar) {
        $("aviso-edicion").hidden = true;
        if (await confirmar(traducir("edicion.conflicto"), traducir("edicion.publicar-igual"))) return publicar(true);
        return;
      }
      aviso(error.message, "error");
    } finally {
      boton.disabled = false;
    }
  }

  async function descartarBorrador() {
    if (!cuantosCambios()) return;
    if (!(await confirmar(traducir("edicion.descartar-borrador-pregunta", { n: cuantosCambios() }), traducir("edicion.descartar")))) return;
    if (formulario.abierto) cerrarFormulario();
    borrador = null;
    guardarBorrador();
    try {
      await recargarDatos();
      if (temaAbierto) abrirTema(temaAbierto.id);
      else cerrarPanel();
    } catch (error) {
      aviso(error.message, "error");
    }
  }

  $("publicar").addEventListener("click", () => publicar());
  $("descartar-borrador").addEventListener("click", descartarBorrador);
  // Avisa al cerrar la pestaña solo si hay un formulario a medio escribir; el borrador queda guardado.

  async function leerApuntes(ruta) {
    if (!activo || !ruta) return undefined;
    if (!apuntes.has(ruta)) apuntes.set(ruta, await GitHub.leer(ruta));
    return apuntes.get(ruta) ?? undefined;
  }

  // ---------- Conexiones (se guardan al momento) ----------
  async function conectar(a, b) {
    if (a === b) return;
    if (vecinos(a).includes(b)) return aviso(traducir("edicion.ya-conectados"));
    const nuevos = TEMAS.map((t) => (t.id === a ? { ...t, conexiones: [...(t.conexiones || []), b] } : t));
    await guardar([{ ruta: RUTA_TEMAS, contenido: aJson(nuevos) }], `Conectar: ${temaPorId[a].titulo} ↔ ${temaPorId[b].titulo}`, nuevos);
    if (formulario.abierto) pintarConexionesForm();
  }

  async function desconectar(a, b) {
    const nuevos = TEMAS.map((t) =>
      t.id === a || t.id === b ? { ...t, conexiones: (t.conexiones || []).filter((c) => c !== a && c !== b) } : t
    );
    await guardar([{ ruta: RUTA_TEMAS, contenido: aJson(nuevos) }], `Desconectar: ${temaPorId[a].titulo} ↔ ${temaPorId[b].titulo}`, nuevos);
    if (formulario.abierto) pintarConexionesForm();
  }

  // Shift + arrastrar de un tema a otro
  let conexion = null; // { desde: nodo, linea }
  // "Conectar con…": el siguiente clic en un tema lo conecta
  let conectarCon = null; // id del tema de origen

  function nodoBajo(ev) {
    const g = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".nodo");
    return nodos.find((m) => m.g === g) || null;
  }

  function empezarConexion(ev, n) {
    if (!activo || !ev.shiftKey) return false;
    ev.preventDefault();
    const linea = document.createElementNS("http://www.w3.org/2000/svg", "line");
    linea.setAttribute("class", "linea-conexion");
    capa.insertBefore(linea, capaNodos);
    conexion = { desde: n, linea };
    const mover = (e) => {
      const p = aMundo(e);
      linea.setAttribute("x1", n.x);
      linea.setAttribute("y1", n.y);
      linea.setAttribute("x2", p.x);
      linea.setAttribute("y2", p.y);
      const destino = nodoBajo(e);
      nodos.forEach((m) => m.g.classList.toggle("destino-conexion", m === destino && m !== n));
    };
    const soltar = (e) => {
      removeEventListener("pointermove", mover);
      removeEventListener("pointerup", soltar);
      const destino = nodoBajo(e);
      cancelarConexion();
      if (destino && destino !== n) conectar(n.tema.id, destino.tema.id);
    };
    mover(ev);
    addEventListener("pointermove", mover);
    addEventListener("pointerup", soltar);
    return true;
  }

  function empezarConectarCon(id) {
    cerrarMenu();
    conectarCon = id;
    $("pista-conectar").textContent = traducir("edicion.elige-destino", { titulo: titulo(temaPorId[id]) });
    $("pista-conectar").hidden = false;
    document.body.classList.add("conectando");
  }

  function cancelarConexion() {
    conexion?.linea.remove();
    conexion = null;
    conectarCon = null;
    $("pista-conectar").hidden = true;
    document.body.classList.remove("conectando");
    nodos.forEach((m) => m.g.classList.remove("destino-conexion"));
  }

  // Clic en un nodo: en modo "Conectar con…", lo conecta. Devuelve true si se ocupó del clic.
  function clicEnNodo(n) {
    if (!activo) return false;
    if (conectarCon) {
      const origen = conectarCon;
      cancelarConexion();
      conectar(origen, n.tema.id);
      return true;
    }
    if (formulario.abierto && formulario.sucio && formulario.id !== n.tema.id) {
      descartarCambios().then((si) => si && (cerrarFormulario(), abrirTema(n.tema.id)));
      return true;
    }
    return false;
  }

  // ---------- Menú contextual ----------
  const menu = $("menu-edicion");

  function abrirMenu(x, y, opciones) {
    menu.replaceChildren(
      ...opciones.map((o) => {
        if (o === "-") return crearEl("hr");
        const b = crearEl("button", { type: "button", className: o.peligro ? "peligro" : "" });
        b.setAttribute("role", "menuitem");
        b.append(crearEl("span", { className: "icono", textContent: o.icono, ariaHidden: "true" }), o.texto);
        if (o.tecla) b.append(crearEl("kbd", { textContent: o.tecla }));
        b.addEventListener("click", () => {
          cerrarMenu();
          o.accion();
        });
        return b;
      })
    );
    menu.hidden = false;
    const ancho = menu.offsetWidth, alto = menu.offsetHeight;
    menu.style.left = `${Math.min(x, innerWidth - ancho - 8)}px`;
    menu.style.top = `${Math.min(y, innerHeight - alto - 8)}px`;
    menu.querySelector("button")?.focus();
  }

  function cerrarMenu() {
    menu.hidden = true;
  }

  menu.addEventListener("keydown", (ev) => {
    const botones = [...menu.querySelectorAll("button")];
    const i = botones.indexOf(document.activeElement);
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      botones[(i + (ev.key === "ArrowDown" ? 1 : -1) + botones.length) % botones.length].focus();
    } else if (ev.key === "Escape" || ev.key === "Tab") {
      ev.preventDefault();
      cerrarMenu();
    }
  });
  addEventListener("pointerdown", (ev) => !menu.hidden && !menu.contains(ev.target) && cerrarMenu());
  addEventListener("wheel", cerrarMenu, { passive: true });

  function menuNodo(ev, n) {
    if (!activo) return;
    ev.preventDefault();
    ev.stopPropagation();
    const id = n.tema.id;
    let x = ev.clientX, y = ev.clientY;
    if (!x && !y) {
      const caja = n.g.getBoundingClientRect(); // abierto con el teclado
      x = caja.right;
      y = caja.bottom;
    }
    abrirMenu(x, y, [
      { icono: "✎", texto: traducir("edicion.editar"), tecla: "E", accion: () => editarTema(id) },
      { icono: "＋", texto: traducir("edicion.nuevo-subtema"), accion: () => nuevoTema(id) },
      { icono: "⤳", texto: traducir("edicion.conectar-con"), accion: () => empezarConectarCon(id) },
      { icono: "↗", texto: traducir("edicion.mover"), accion: () => editarTema(id, "padre") },
      "-",
      { icono: "🗑", texto: traducir("edicion.eliminar"), peligro: true, accion: () => eliminarTema(id) },
    ]);
  }

  // Clic derecho en el fondo: crear un tema justo ahí.
  svg.addEventListener("contextmenu", (ev) => {
    if (!activo || ev.target.closest(".nodo")) return;
    ev.preventDefault();
    const punto = aMundo(ev);
    abrirMenu(ev.clientX, ev.clientY, [
      { icono: "＋", texto: traducir("edicion.nuevo-aqui"), accion: () => nuevoTema(nivel, punto) },
    ]);
  });

  function teclaNodo(ev, n) {
    if (!activo) return;
    if (ev.key === "e" || ev.key === "E") {
      ev.preventDefault();
      editarTema(n.tema.id);
    } else if (ev.key === "ContextMenu" || (ev.shiftKey && ev.key === "F10")) {
      menuNodo(ev, n);
    } else if (ev.key === "Delete") {
      eliminarTema(n.tema.id);
    }
  }

  // ---------- Formulario del tema (en el panel lateral) ----------
  const form = $("form-tema");
  const formulario = { abierto: false, id: null, sucio: false, idioma: "es" };

  // Etiquetas como chips: Enter o coma agregan, Retroceso en vacío quita la última.
  function campoChips(caja) {
    const entrada = caja.querySelector("input");
    let valores = [];
    const pintar = () => {
      caja.querySelectorAll(".chip-etiqueta").forEach((c) => c.remove());
      valores.forEach((v, i) => {
        const chip = crearEl("span", { className: "chip-etiqueta", textContent: v });
        const quitar = crearEl("button", { type: "button", textContent: "×", title: traducir("edicion.quitar") });
        quitar.setAttribute("aria-label", traducir("edicion.quitar-etiqueta", { etiqueta: v }));
        quitar.addEventListener("click", () => {
          valores.splice(i, 1);
          pintar();
          marcarSucio();
          entrada.focus();
        });
        chip.append(quitar);
        caja.insertBefore(chip, entrada);
      });
    };
    const agregar = () => {
      const nuevas = entrada.value.split(",").map((e) => e.trim()).filter((e) => e && !valores.includes(e));
      if (!nuevas.length) return (entrada.value = "");
      valores.push(...nuevas);
      entrada.value = "";
      pintar();
      marcarSucio();
    };
    entrada.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === ",") {
        ev.preventDefault();
        agregar();
      } else if (ev.key === "Backspace" && !entrada.value && valores.length) {
        valores.pop();
        pintar();
        marcarSucio();
      }
    });
    entrada.addEventListener("blur", agregar);
    caja.addEventListener("click", (ev) => ev.target === caja && entrada.focus());
    return {
      get: () => (agregar(), [...valores]),
      set: (lista) => {
        valores = [...(lista || [])];
        entrada.value = "";
        pintar();
      },
    };
  }
  const etiquetas = { es: campoChips($("etiquetas-es")), en: campoChips($("etiquetas-en")) };

  // Pestañas Español / English: muestran los campos [data-idioma] de ese idioma.
  const pestanas = [...form.querySelectorAll(".pestana-idioma")];
  function mostrarIdioma(idioma, enfocar = false) {
    formulario.idioma = idioma;
    pestanas.forEach((p) => {
      const activa = p.dataset.idioma === idioma;
      p.setAttribute("aria-selected", String(activa));
      p.tabIndex = activa ? 0 : -1;
      if (activa && enfocar) p.focus();
    });
    form.querySelectorAll("[data-idioma]:not(.pestana-idioma)").forEach((el) => (el.hidden = el.dataset.idioma !== idioma));
    pintarPrevia();
  }
  pestanas.forEach((p, i) => {
    p.addEventListener("click", () => mostrarIdioma(p.dataset.idioma));
    p.addEventListener("keydown", (ev) => {
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      ev.preventDefault();
      mostrarIdioma(pestanas[(i + 1) % pestanas.length].dataset.idioma, true);
    });
  });

  // Escribir / Vista previa
  let verPrevia = false;
  function pintarPrevia() {
    const area = form.querySelector(`textarea[data-idioma="${formulario.idioma}"]`);
    $("modo-escribir").setAttribute("aria-pressed", String(!verPrevia));
    $("modo-previa").setAttribute("aria-pressed", String(verPrevia));
    form.querySelectorAll("textarea[data-idioma]").forEach((a) => (a.hidden = verPrevia || a !== area));
    const previa = $("previa-apuntes");
    previa.hidden = !verPrevia;
    if (verPrevia) {
      previa.innerHTML = markdownAHtml(area.value) || `<p class="ayuda">${traducir("edicion.sin-apuntes")}</p>`;
    }
  }
  $("modo-escribir").addEventListener("click", () => ((verPrevia = false), pintarPrevia()));
  $("modo-previa").addEventListener("click", () => ((verPrevia = true), pintarPrevia()));

  function marcarSucio() {
    formulario.sucio = true;
    $("sin-guardar").hidden = false;
  }
  form.addEventListener("input", marcarSucio);
  form.addEventListener("change", marcarSucio);

  function descartarCambios() {
    if (!formulario.sucio) return Promise.resolve(true);
    return confirmar(traducir("edicion.descartar-pregunta"), traducir("edicion.descartar"));
  }

  function opciones(select, lista, valor) {
    select.replaceChildren(...lista.map(([v, texto]) => crearEl("option", { value: v, textContent: texto })));
    select.value = valor;
  }

  // Temas en orden de árbol para el selector "Dentro de", sin el tema ni lo que tiene dentro.
  function opcionesPadre(id) {
    const excluidos = new Set(id ? [id, ...descendientesDe(id).map((t) => t.id)] : []);
    const lista = [["", traducir("mapa.principal")]];
    const visitar = (padre, prof, vistos) =>
      TEMAS.filter((t) => nivelDe(t) === padre && !vistos.has(t.id)).forEach((t) => {
        if (!excluidos.has(t.id)) lista.push([t.id, "  ".repeat(prof) + titulo(t)]);
        visitar(t.id, prof + 1, new Set([...vistos, t.id]));
      });
    visitar(null, 1, new Set());
    return lista;
  }

  function pintarArchivo() {
    const id = formulario.id || idLibre(form.titulo.value);
    $("archivo-tema").textContent = `conocimiento/${id}.md`;
  }
  form.titulo.addEventListener("input", () => !formulario.id && pintarArchivo());

  function pintarConexionesForm() {
    const caja = $("conexiones-tema");
    if (!formulario.id) {
      caja.replaceChildren(crearEl("p", { className: "ayuda", textContent: traducir("edicion.conexiones-nuevo") }));
      $("conectar-desde-form").hidden = true;
      return;
    }
    $("conectar-desde-form").hidden = false;
    const lista = vecinos(formulario.id);
    caja.replaceChildren(
      ...lista.map((v) => {
        const chip = crearEl("span", { className: "chip-etiqueta chip-conexion", textContent: titulo(temaPorId[v]) });
        const quitar = crearEl("button", { type: "button", textContent: "×", title: traducir("edicion.desconectar") });
        quitar.setAttribute("aria-label", traducir("edicion.desconectar-de", { titulo: titulo(temaPorId[v]) }));
        quitar.addEventListener("click", () => desconectar(formulario.id, v));
        chip.append(quitar);
        return chip;
      })
    );
    if (!lista.length) caja.append(crearEl("p", { className: "ayuda", textContent: traducir("edicion.sin-conexiones") }));
  }
  $("conectar-desde-form").addEventListener("click", () => empezarConectarCon(formulario.id));

  // Abre el formulario. id: tema a editar, o null para uno nuevo (con padre y posición).
  async function abrirFormulario(id, { padre = null, foco } = {}) {
    const t = id ? temaPorId[id] : { padre, curso: cursoSugerido(padre) };
    formulario.abierto = true;
    formulario.id = id;
    formulario.sucio = false;
    $("sin-guardar").hidden = true;
    panel.classList.add("editando");
    form.hidden = false;
    $("vista-tema").hidden = true;
    restaurarPanel();

    $("insignia-edicion").textContent = traducir(id ? "edicion.editando" : "edicion.nuevo");
    $("eliminar-desde-form").hidden = !id;
    form.titulo.value = t.titulo || "";
    form.tituloEn.value = t.tituloEn || "";
    etiquetas.es.set(t.etiquetas);
    etiquetas.en.set(t.etiquetasEn);
    // Si el curso del tema no está en data/cursos.json, se conserva igual.
    const listaCursos = CURSOS.map((c) => [c.id, traducido(c, "titulo")]);
    if (t.curso && !cursoPorId[t.curso]) listaCursos.push([t.curso, t.curso]);
    opciones(form.curso, [["", traducir("edicion.sin-curso")], ...listaCursos], t.curso || "");
    opciones(form.padre, opcionesPadre(id), nivelDe(t) || "");
    pintarArchivo();
    pintarConexionesForm();
    verPrevia = false;
    mostrarIdioma("es");
    actualizarMarcaIngles(t);

    form.apuntes.value = form.apuntesEn.value = "";
    if (id) {
      form.apuntes.disabled = form.apuntesEn.disabled = true;
      form.apuntes.placeholder = traducir("edicion.cargando");
      try {
        const [es, en] = await Promise.all([leerApuntes(t.archivo), t.archivoEn ? leerApuntes(t.archivoEn) : ""]);
        if (formulario.id !== id) return;
        form.apuntes.value = es ?? "";
        form.apuntesEn.value = en ?? "";
        actualizarMarcaIngles(t);
      } catch (error) {
        aviso(traducir("edicion.error-apuntes", { detalle: error.message }), "error");
      } finally {
        form.apuntes.disabled = form.apuntesEn.disabled = false;
        form.apuntes.placeholder = traducir("edicion.apuntes-placeholder");
      }
    }
    (foco === "padre" ? form.padre : form.titulo).focus();
  }

  // Marca "incompleto" en la pestaña English si falta el título o los apuntes en inglés.
  function actualizarMarcaIngles() {
    const falta = !form.tituloEn.value.trim() || !form.apuntesEn.value.trim();
    $("marca-ingles").hidden = !falta;
  }
  form.addEventListener("input", actualizarMarcaIngles);

  function cerrarFormulario() {
    formulario.abierto = false;
    formulario.id = null;
    formulario.sucio = false;
    form.hidden = true;
    $("vista-tema").hidden = false;
    panel.classList.remove("editando");
  }

  $("cancelar-edicion").addEventListener("click", async () => {
    if (!(await descartarCambios())) return;
    const id = formulario.id;
    cerrarFormulario();
    if (id && temaPorId[id]) abrirTema(id);
    else if (!temaAbierto) cerrarPanel();
  });
  $("eliminar-desde-form").addEventListener("click", () => eliminarTema(formulario.id));

  async function editarTema(id, foco) {
    if (formulario.abierto && formulario.id !== id && !(await descartarCambios())) return;
    if (temaAbierto?.id !== id) await abrirTema(id);
    abrirFormulario(id, { foco });
  }

  async function nuevoTema(padre = nivel, punto) {
    if (!activo) return;
    if (formulario.abierto && !(await descartarCambios())) return;
    if (temaAbierto) {
      nodos.forEach((n) => n.g.classList.remove("seleccionado"));
      temaAbierto = null;
    }
    formulario.punto = punto;
    abrirFormulario(null, { padre });
  }
  $("nuevo-tema").addEventListener("click", () => nuevoTema(nivel));

  // Centro de la parte del mapa que no tapa el panel, en coordenadas del mapa.
  function centroVisible() {
    const libre = innerWidth - (panel.classList.contains("abierto") ? panel.offsetWidth : 0);
    return { x: (libre / 2 - vista.x) / vista.k, y: (innerHeight / 2 - vista.y) / vista.k };
  }

  // Curso para un tema nuevo: el de su tema padre o, si no, el más usado en este nivel.
  function cursoSugerido(padre) {
    if (padre && temaPorId[padre]?.curso) return temaPorId[padre].curso;
    const cuenta = {};
    nodos.forEach((n) => n.tema.curso && (cuenta[n.tema.curso] = (cuenta[n.tema.curso] || 0) + 1));
    return Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  }

  function posicionNueva(id) {
    const p = posiciones.get(id);
    posiciones.delete(id);
    return p;
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (form.apuntes.disabled) return;
    const tituloEs = form.titulo.value.trim();
    if (!tituloEs) {
      mostrarIdioma("es");
      form.titulo.focus();
      return aviso(traducir("edicion.falta-titulo"), "error");
    }
    const esNuevo = !formulario.id;
    const id = formulario.id || idLibre(tituloEs);
    const anterior = temaPorId[id];

    const tema = {
      ...anterior, // conserva campos que el formulario no muestra
      id,
      titulo: tituloEs,
      curso: form.curso.value,
      etiquetas: etiquetas.es.get(),
      conexiones: anterior?.conexiones || [],
      archivo: anterior?.archivo || `conocimiento/${id}.md`,
    };
    if (form.padre.value) tema.padre = form.padre.value;
    else delete tema.padre;
    const tituloEn = form.tituloEn.value.trim();
    const etiquetasEn = etiquetas.en.get();
    const apuntesEn = form.apuntesEn.value.trim();
    tituloEn ? (tema.tituloEn = tituloEn) : delete tema.tituloEn;
    etiquetasEn.length ? (tema.etiquetasEn = etiquetasEn) : delete tema.etiquetasEn;
    if (apuntesEn) tema.archivoEn = anterior?.archivoEn || `conocimiento/en/${id}.md`;
    else delete tema.archivoEn;

    const nuevos = esNuevo ? [...TEMAS, tema] : TEMAS.map((t) => (t.id === id ? tema : t));
    const cambios = [
      { ruta: RUTA_TEMAS, contenido: aJson(nuevos) },
      { ruta: tema.archivo, contenido: form.apuntes.value.replace(/\s*$/, "\n") },
    ];
    if (apuntesEn) cambios.push({ ruta: tema.archivoEn, contenido: form.apuntesEn.value.replace(/\s*$/, "\n") });
    else if (anterior?.archivoEn) cambios.push({ ruta: anterior.archivoEn, contenido: null });

    if (esNuevo && (tema.padre || null) === nivel) posiciones.set(id, formulario.punto || centroVisible());
    const botones = form.querySelectorAll(".pie-edicion button");
    botones.forEach((b) => (b.disabled = true));
    const ok = await guardar(cambios, `${esNuevo ? "Nuevo tema" : "Editar tema"}: ${tema.titulo}`, nuevos);
    botones.forEach((b) => (b.disabled = false));
    if (!ok) return;
    cerrarFormulario();
    abrirTema(id);
  });

  // Ctrl+S guarda el formulario abierto.
  addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s" && formulario.abierto) {
      ev.preventDefault();
      form.requestSubmit();
    }
    if (ev.key === "Escape" && (conectarCon || conexion)) cancelarConexion();
  });
  addEventListener("beforeunload", (ev) => formulario.sucio && ev.preventDefault());

  // ---------- Eliminar ----------
  async function eliminarTema(id) {
    const t = temaPorId[id];
    if (!t) return;
    const dentro = hijosDe(id).length;
    const texto = traducir("edicion.confirmar-eliminar", { titulo: titulo(t) }) + (dentro ? " " + traducir("edicion.aviso-submapa", { n: dentro }) : "");
    if (!(await confirmar(texto, traducir("edicion.eliminar-si")))) return;
    // Los temas de su submapa pasan al mapa donde estaba este tema.
    const nuevos = TEMAS.filter((x) => x.id !== id).map((x) => {
      const copia = { ...x, conexiones: (x.conexiones || []).filter((c) => c !== id) };
      if (x.padre === id) {
        if (t.padre) copia.padre = t.padre;
        else delete copia.padre;
      }
      return copia;
    });
    const cambios = [
      { ruta: RUTA_TEMAS, contenido: aJson(nuevos) },
      { ruta: t.archivo || `conocimiento/${id}.md`, contenido: null },
      ...(t.archivoEn ? [{ ruta: t.archivoEn, contenido: null }] : []),
    ];
    if (formulario.id === id) cerrarFormulario();
    if (temaAbierto?.id === id) cerrarPanel();
    if (nivel === id) irA(nivelDe(t));
    await guardar(cambios, `Eliminar tema: ${t.titulo}`, nuevos);
  }

  // ---------- Panel en modo vista ----------
  function alAbrirTema(t) {
    $("editar-tema").hidden = !activo;
    if (formulario.abierto && formulario.id !== t.id && !formulario.sucio) cerrarFormulario();
  }
  $("editar-tema").addEventListener("click", () => temaAbierto && editarTema(temaAbierto.id));


  // ---------- Herramientas para el chat de Claude (js/agente.js) ----------
  // Claude puede ver el panel de edición, abrirlo y rellenar sus campos. No guarda nada:
  // los cambios quedan "sin guardar" para que los revises y pulses «Guardar en GitHub».
  function estadoPanel() {
    const t = formulario.id ? temaPorId[formulario.id] : null;
    return {
      modo_edicion: activo,
      mapa_actual: nivel ? { id: nivel, titulo: temaPorId[nivel]?.titulo } : "mapa principal",
      tema_abierto_en_panel: temaAbierto ? { id: temaAbierto.id, titulo: temaAbierto.titulo } : null,
      cambios_en_borrador_sin_publicar: borrador?.descripciones || [],
      formulario_abierto: formulario.abierto,
      ...(formulario.abierto && {
        formulario: {
          tema: formulario.id ? { id: formulario.id, titulo: t?.titulo } : "tema nuevo (sin guardar)",
          archivo: $("archivo-tema").textContent,
          cambios_sin_guardar: formulario.sucio,
          campos: {
            titulo: form.titulo.value,
            tituloEn: form.tituloEn.value,
            curso: form.curso.value,
            padre: form.padre.value,
            etiquetas: etiquetas.es.get(),
            etiquetasEn: etiquetas.en.get(),
            apuntes: form.apuntes.value,
            apuntesEn: form.apuntesEn.value,
          },
          conectado_con: formulario.id ? vecinos(formulario.id) : [],
          opciones_curso: [...form.curso.options].map((o) => ({ id: o.value, titulo: o.textContent.trim() })),
          opciones_padre: [...form.padre.options].map((o) => ({ id: o.value, titulo: o.textContent.trim() })),
        },
      }),
    };
  }

  // Resalta un momento los campos que rellenó Claude.
  function resaltarCampo(el) {
    el.classList.remove("rellenado-claude");
    void el.offsetWidth;
    el.classList.add("rellenado-claude");
  }

  async function ejecutarHerramienta(nombre, e, aviso) {
    const json = (o) => JSON.stringify(o, null, 2);
    if (nombre === "ver_panel_tema") return json(estadoPanel());

    if (nombre === "abrir_panel_tema") {
      if (!activo) {
        if (!hayToken()) throw new Error("No hay token de GitHub en este navegador; no se puede activar el modo edición.");
        await activar();
        if (!activo) throw new Error("No se pudo activar el modo edición.");
      }
      if (formulario.sucio) throw new Error("El panel tiene cambios sin guardar. Pide al usuario que los guarde o los descarte antes de abrir otro tema.");
      if (e.id) {
        if (!temaPorId[e.id]) throw new Error(`No existe el tema "${e.id}". Temas: ${TEMAS.map((t) => t.id).join(", ")}`);
        aviso?.(traducir("edicion.claude-abre", { titulo: temaPorId[e.id].titulo }));
        await editarTema(e.id);
      } else {
        const padre = e.padre || null;
        if (padre && !temaPorId[padre]) throw new Error(`No existe el tema "${padre}" para usarlo como padre.`);
        aviso?.(traducir("edicion.claude-nuevo"));
        await nuevoTema(padre);
      }
      // Espera a que terminen de cargar los apuntes.
      for (let i = 0; i < 50 && form.apuntes.disabled; i++) await new Promise((r) => setTimeout(r, 100));
      return json(estadoPanel());
    }

    if (nombre === "rellenar_panel_tema") {
      if (!formulario.abierto) throw new Error("El panel de edición no está abierto. Usa primero abrir_panel_tema.");
      if (form.apuntes.disabled) throw new Error("Los apuntes todavía se están cargando; vuelve a intentarlo.");
      const cambiados = [];
      const poner = (campo, valor) => {
        form[campo].value = valor;
        resaltarCampo(form[campo]);
        cambiados.push(campo);
      };
      for (const campo of ["titulo", "tituloEn", "apuntes", "apuntesEn"]) {
        if (typeof e[campo] === "string") poner(campo, e[campo]);
      }
      for (const campo of ["curso", "padre"]) {
        if (typeof e[campo] !== "string") continue;
        if (![...form[campo].options].some((o) => o.value === e[campo])) {
          throw new Error(`"${e[campo]}" no es una opción válida para ${campo}. Opciones: ${[...form[campo].options].map((o) => o.value || '""').join(", ")}`);
        }
        poner(campo, e[campo]);
      }
      if (Array.isArray(e.etiquetas)) {
        etiquetas.es.set(e.etiquetas.map(String));
        resaltarCampo($("etiquetas-es"));
        cambiados.push("etiquetas");
      }
      if (Array.isArray(e.etiquetasEn)) {
        etiquetas.en.set(e.etiquetasEn.map(String));
        resaltarCampo($("etiquetas-en"));
        cambiados.push("etiquetasEn");
      }
      if (!cambiados.length) throw new Error("No indicaste ningún campo para rellenar.");
      // Muestra la pestaña del idioma que se cambió (si solo fue inglés, la de inglés).
      const soloIngles = cambiados.every((c) => c.endsWith("En") || c === "curso" || c === "padre");
      mostrarIdioma(soloIngles && cambiados.some((c) => c.endsWith("En")) ? "en" : "es");
      if (!formulario.id && cambiados.includes("titulo")) pintarArchivo();
      marcarSucio();
      actualizarMarcaIngles();
      aviso?.(traducir("edicion.claude-relleno"));
      return `Campos rellenados: ${cambiados.join(", ")}. No se guardó nada: el usuario debe revisar el panel y pulsar «Guardar» (queda en el borrador) y, cuando termine, «Publicar en GitHub».\n` + json(estadoPanel());
    }
    throw new Error(`Herramienta desconocida: ${nombre}`);
  }

  window.herramientasPagina = {
    instrucciones: () =>
      [
        "En esta página (el mapa) también tienes herramientas para el panel lateral de edición de temas:",
        "- ver_panel_tema: lo que está escrito ahora en el panel (y las opciones válidas de curso y padre).",
        "- abrir_panel_tema: abre un tema existente para editarlo, o uno nuevo (activa el modo edición si hace falta).",
        "- rellenar_panel_tema: escribe en los campos del panel. No guarda: el usuario revisa y pulsa «Guardar».",
        "Al pulsar «Guardar», el tema va a un borrador local (no a GitHub). El usuario puede guardar varios temas, subtemas, conexiones y borrados, y al final pulsa «Publicar en GitHub» para subirlos todos en un commit. " +
          "Por eso, mientras haya cambios en el borrador (cambios_en_borrador_sin_publicar en ver_panel_tema), NO uses proponer_cambios sobre data/temas.json ni conocimiento/: haz esos cambios con el panel.",
        "Cuando el usuario hable del tema que está editando o te pida crear/editar un tema o sus apuntes, prefiere rellenar el panel en vez de proponer_cambios: es más rápido de revisar. " +
          "Mira primero el panel con ver_panel_tema. Para crear un tema dentro de un submapa, usa abrir_panel_tema con padre. " +
          "Las conexiones entre temas no están en el formulario: dile al usuario que haga Shift + arrastrar en el mapa (o clic derecho → «Conectar con…»). " +
          "Si el panel tiene cambios sin guardar del usuario, no los pises sin preguntar.",
      ].join("\n"),
    herramientas: [
      {
        name: "ver_panel_tema",
        description: "Devuelve el estado del panel de edición de temas del mapa: si está abierto, qué tema, y el valor de cada campo (título, curso, padre, etiquetas y apuntes en español e inglés), más las opciones válidas de curso y padre.",
        input_schema: { type: "object", properties: {}, required: [] },
      },
      {
        name: "abrir_panel_tema",
        description: "Abre el panel de edición: con 'id' edita ese tema existente; sin 'id' abre un tema nuevo vacío, opcionalmente dentro del submapa de 'padre'. Devuelve el estado del panel.",
        input_schema: {
          type: "object",
          properties: {
            id: { type: "string", description: "Id de un tema existente para editarlo." },
            padre: { type: "string", description: "Solo para un tema nuevo: id del tema dentro de cuyo submapa irá. Vacío: el mapa que se está viendo." },
          },
          required: [],
        },
      },
      {
        name: "rellenar_panel_tema",
        description: "Escribe en los campos del panel abierto. Solo cambia los campos que pases. No guarda nada: el usuario revisa y pulsa «Guardar». 'apuntes' y 'apuntesEn' reemplazan el texto Markdown completo.",
        input_schema: {
          type: "object",
          properties: {
            titulo: { type: "string", description: "Título en español (obligatorio para guardar)." },
            tituloEn: { type: "string" },
            curso: { type: "string", description: "Id del curso (una de opciones_curso; \"\" = sin curso)." },
            padre: { type: "string", description: "Id del tema padre (una de opciones_padre; \"\" = mapa principal)." },
            etiquetas: { type: "array", items: { type: "string" } },
            etiquetasEn: { type: "array", items: { type: "string" } },
            apuntes: { type: "string", description: "Apuntes en español, Markdown completo." },
            apuntesEn: { type: "string", description: "Apuntes en inglés, Markdown completo." },
          },
          required: [],
        },
      },
    ],
    ejecutar: ejecutarHerramienta,
  };

  // ---------- Lo que usa js/conocimiento.js ----------
  Edicion = {
    empezarConexion,
    clicEnNodo,
    menuNodo,
    teclaNodo,
    alAbrirTema,
    leerApuntes,
    posicionNueva,
    ocupado: () => !menu.hidden || !!conectarCon || !!conexion || formulario.abierto,
  };

  pintarBotonModo();
  if (temaAbierto) alAbrirTema(temaAbierto);
  if (hayToken() && localStorage.getItem(CLAVE_ACTIVO)) activar();
})();
