// Editor de cursos, temas y apuntes. Lee y guarda directamente en GitHub.

const $ = (id) => document.getElementById(id);
const RUTA_CURSOS = "data/cursos.json";
const RUTA_TEMAS = "data/temas.json";

let cursos = [];
let temas = [];
let base = null; // commit sobre el que estamos editando
let vista = "cursos";
let seleccion = null; // id del elemento abierto, o "" si es nuevo
let sinGuardar = false;

// ---------- Utilidades ----------
// "_nivel" es solo para pintar la lista; no se guarda.
const aJson = (datos) => JSON.stringify(datos, (k, v) => (k === "_nivel" ? undefined : v), 2) + "\n";
const slug = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

// Pestañas Español / English de un formulario. En el HTML, cada pestaña tiene
// id "tab-<prefijo>-<idioma>" y su panel "panel-<prefijo>-<idioma>".
// Devuelve la función para mostrar un idioma: mostrar("es") o mostrar("en", true) para enfocarla.
function pestanasIdioma(formulario, prefijo, idiomas = ["es", "en"]) {
  const pestanas = idiomas.map((idioma) => ({ idioma, tab: $(`tab-${prefijo}-${idioma}`), panel: $(`panel-${prefijo}-${idioma}`) }));

  function mostrar(idioma, enfocar = false) {
    for (const p of pestanas) {
      const activa = p.idioma === idioma;
      p.tab.setAttribute("aria-selected", String(activa));
      p.tab.tabIndex = activa ? 0 : -1;
      p.panel.hidden = !activa;
      if (activa && enfocar) p.tab.focus();
    }
  }

  pestanas.forEach((p, i) => {
    p.tab.addEventListener("click", () => mostrar(p.idioma));
    // Flechas izquierda/derecha para cambiar de pestaña con el teclado
    p.tab.addEventListener("keydown", (ev) => {
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      ev.preventDefault();
      const otra = pestanas[(i + (ev.key === "ArrowRight" ? 1 : -1) + pestanas.length) % pestanas.length];
      mostrar(otra.idioma, true);
    });
  });

  // Si falta un campo obligatorio en una pestaña oculta (ej. el título en español), la muestra.
  formulario.addEventListener(
    "invalid",
    (ev) => {
      const p = pestanas.find((x) => x.panel.contains(ev.target));
      if (p?.panel.hidden) mostrar(p.idioma);
    },
    true
  );

  return mostrar;
}

function estado(texto, tipo = "info", enlace) {
  const caja = $("estado");
  caja.hidden = false;
  caja.className = `estado-guardado estado-${tipo}`;
  caja.textContent = texto;
  if (enlace) {
    const a = document.createElement("a");
    a.href = enlace;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = traducir("editor.ver-commit");
    caja.append(a);
  }
  clearTimeout(estado.t);
  if (tipo === "ok") estado.t = setTimeout(() => (caja.hidden = true), 8000);
}

// ---------- Modales ----------
// Se abren con show() (no showModal) para que el panel de Claude quede siempre encima.
function mostrarModal(dialogo) {
  $("fondo-modal").hidden = false;
  dialogo.show();
}
document.querySelectorAll("dialog.modal").forEach((d) =>
  d.addEventListener("close", () => ($("fondo-modal").hidden = !document.querySelector("dialog.modal[open]")))
);
$("fondo-modal").addEventListener("click", () => document.querySelectorAll("dialog.modal[open]").forEach((d) => d.close()));
document.addEventListener("keydown", (ev) => {
  const abierto = document.activeElement?.closest("dialog.modal[open]");
  if (ev.key === "Escape" && abierto) abierto.close();
});

// Confirmación con modal propio. Devuelve una promesa: true si acepta, false si cancela.
function confirmar(mensaje, { aceptar = "editor.aceptar", peligro = false } = {}) {
  const dialogo = $("modal-confirmar");
  $("confirmar-texto").textContent = mensaje;
  $("confirmar-si").textContent = traducir(aceptar);
  $("confirmar-si").classList.toggle("boton-borrar", peligro);
  dialogo.returnValue = "";
  mostrarModal(dialogo);
  $("confirmar-no").focus();
  return new Promise((resolver) =>
    dialogo.addEventListener("close", () => resolver(dialogo.returnValue === "si"), { once: true })
  );
}
$("confirmar-si").addEventListener("click", () => $("modal-confirmar").close("si"));
$("confirmar-no").addEventListener("click", () => $("modal-confirmar").close());

// ---------- Conexión ----------
const { owner, repo } = GitHub.repo();
$("nombre-repo").textContent = `${owner}/${repo}`;

async function iniciar() {
  const hayToken = !!GitHub.token();
  $("sin-token").hidden = hayToken;
  $("con-token").hidden = !hayToken;
  $("zona-editor").hidden = true;
  if (!hayToken) return;

  try {
    estado(traducir("editor.conectando"));
    $("repo-conectado").textContent = await GitHub.verificar();
    await cargar();
    $("zona-editor").hidden = false;
    $("estado").hidden = true;
    abrirDesdeUrl();
  } catch (error) {
    estado(error.message, "error");
  }
}

$("conectar").addEventListener("click", async () => {
  const valor = $("token").value.trim();
  if (!valor) return;
  GitHub.guardarToken(valor);
  $("token").value = "";
  $("error-conexion").textContent = "";
  try {
    await GitHub.verificar();
  } catch (error) {
    GitHub.quitarToken();
    $("error-conexion").textContent = error.message;
    return;
  }
  iniciar();
});

$("desconectar").addEventListener("click", () => {
  GitHub.quitarToken();
  iniciar();
});

async function cargar() {
  base = await GitHub.shaRama();
  const [c, t] = await Promise.all([GitHub.leer(RUTA_CURSOS), GitHub.leer(RUTA_TEMAS)]);
  cursos = c ? JSON.parse(c) : [];
  temas = t ? JSON.parse(t) : [];
  pintarLista();
}

// ---------- Pestañas y lista ----------
document.querySelectorAll(".pestana").forEach((b) =>
  b.addEventListener("click", async () => {
    if (!(await confirmarSalida())) return;
    cambiarVista(b.dataset.vista);
  })
);

function cambiarVista(v) {
  vista = v;
  document.querySelectorAll(".pestana").forEach((b) => b.classList.toggle("activa", b.dataset.vista === v));
  cerrarFormularios();
  pintarLista();
}

// Temas en orden de árbol: cada tema seguido de los de su submapa, con su profundidad.
function temasEnArbol() {
  const ids = new Set(temas.map((t) => t.id));
  const padreDe = (t) => (t.padre && ids.has(t.padre) && t.padre !== t.id ? t.padre : null);
  const resultado = [];
  const visitar = (padre, nivel) =>
    temas
      .filter((t) => padreDe(t) === padre && !resultado.includes(t))
      .forEach((t) => {
        resultado.push(t);
        t._nivel = nivel;
        visitar(t.id, nivel + 1);
      });
  visitar(null, 0);
  temas.filter((t) => !resultado.includes(t)).forEach((t) => resultado.push(Object.assign(t, { _nivel: 0 }))); // por si hay un ciclo
  return resultado;
}

// Ids del tema y de todo lo que está dentro de su submapa (para no crear ciclos).
function conDescendientes(id) {
  const ids = new Set([id]);
  let crecio = true;
  while (crecio) {
    crecio = false;
    temas.forEach((t) => {
      if (t.padre && ids.has(t.padre) && !ids.has(t.id)) {
        ids.add(t.id);
        crecio = true;
      }
    });
  }
  return ids;
}

function pintarLista() {
  const items = vista === "cursos" ? cursos : temasEnArbol();
  $("lista").replaceChildren(
    ...items.map((it) => {
      const li = document.createElement("li");
      if (it._nivel) li.style.paddingLeft = `${it._nivel * 14}px`;
      const b = document.createElement("button");
      b.textContent = (it._nivel ? "↳ " : "") + (traducido(it, "titulo") || it.id);
      b.classList.toggle("activo", it.id === seleccion);
      b.addEventListener("click", async () => (await confirmarSalida()) && abrir(it.id));
      li.append(b);
      return li;
    })
  );
  $("categorias").replaceChildren(
    ...[...new Set(cursos.map((c) => c.categoria).filter(Boolean))].map((c) =>
      Object.assign(document.createElement("option"), { value: c })
    )
  );
}

$("nuevo").addEventListener("click", async () => (await confirmarSalida()) && abrir(""));

function cerrarFormularios() {
  seleccion = null;
  sinGuardar = false;
  $("form-curso").hidden = true;
  $("form-tema").hidden = true;
  $("vacio-editor").hidden = false;
}

function abrir(id) {
  seleccion = id;
  sinGuardar = false;
  $("vacio-editor").hidden = true;
  if (vista === "cursos") abrirCurso(id);
  else abrirTema(id);
  pintarLista();
  history.replaceState(null, "", id ? `#${vista === "cursos" ? "curso" : "tema"}=${encodeURIComponent(id)}` : "#");
}

function abrirDesdeUrl() {
  const m = location.hash.match(/^#(curso|tema)=(.+)$/);
  if (!m) return;
  cambiarVista(m[1] === "curso" ? "cursos" : "temas");
  const id = decodeURIComponent(m[2]);
  if ((m[1] === "curso" ? cursos : temas).some((x) => x.id === id)) abrir(id);
}

// Avisar si hay cambios sin guardar
document.addEventListener("input", (ev) => {
  if (ev.target.closest(".formulario")) sinGuardar = true;
});
async function confirmarSalida() {
  return !sinGuardar || confirmar(traducir("editor.sin-guardar"), { aceptar: "editor.descartar", peligro: true });
}
addEventListener("beforeunload", (ev) => {
  if (sinGuardar) ev.preventDefault();
});

// Escribir el id automáticamente desde el título (solo en elementos nuevos)
for (const form of [$("form-curso"), $("form-tema")]) {
  form.titulo.addEventListener("input", () => {
    if (!form.identificador.readOnly) form.identificador.value = slug(form.titulo.value);
  });
}

// ---------- Cursos ----------
const mostrarIdiomaCurso = pestanasIdioma($("form-curso"), "curso");

function abrirCurso(id) {
  const f = $("form-curso");
  const c = cursos.find((x) => x.id === id) || { estado: "pendiente", secciones: [] };
  f.hidden = false;
  $("form-tema").hidden = true;
  $("titulo-curso").textContent = id ? traducir("editor.editar-curso") : traducir("editor.nuevo-curso");
  f.titulo.value = c.titulo || "";
  f.identificador.value = c.id || "";
  f.identificador.readOnly = !!id;
  f.instructor.value = c.instructor || "";
  f.categoria.value = c.categoria || "";
  f.estado.value = c.estado || "pendiente";
  f.urlUdemy.value = c.urlUdemy || "";
  f.carpeta.value = c.carpeta || "";
  f.descripcion.value = c.descripcion || "";
  // Copia de las secciones: los cambios no se aplican hasta "Guardar en GitHub"
  secciones = (c.secciones || []).map((s) => ({ ...s }));
  pintarSecciones();
  f.tituloEn.value = c.tituloEn || "";
  f.categoriaEn.value = c.categoriaEn || "";
  f.descripcionEn.value = c.descripcionEn || "";
  $("eliminar-curso").hidden = !id;
  mostrarIdiomaCurso("es");
  f.titulo.focus();
}

$("form-curso").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const id = f.identificador.value.trim();
  const esNuevo = !seleccion;
  if (esNuevo && cursos.some((c) => c.id === id)) return estado(traducir("editor.curso-existe", { id }), "error");

  const curso = {
    id,
    titulo: f.titulo.value.trim(),
    instructor: f.instructor.value.trim(),
    categoria: f.categoria.value.trim(),
    estado: f.estado.value,
    urlUdemy: f.urlUdemy.value.trim(),
    carpeta: f.carpeta.value.trim(),
    descripcion: f.descripcion.value.trim(),
    secciones: secciones.map(limpiarSeccion),
    // Versión en inglés (los campos vacíos no se guardan)
    tituloEn: f.tituloEn.value.trim() || undefined,
    categoriaEn: f.categoriaEn.value.trim() || undefined,
    descripcionEn: f.descripcionEn.value.trim() || undefined,
  };
  const nuevos = esNuevo ? [...cursos, curso] : cursos.map((c) => (c.id === id ? curso : c));
  await guardar(
    [{ ruta: RUTA_CURSOS, contenido: aJson(nuevos) }],
    `${esNuevo ? "Nuevo curso" : "Editar curso"}: ${curso.titulo}`,
    () => (cursos = nuevos),
    id
  );
});

$("eliminar-curso").addEventListener("click", async () => {
  const c = cursos.find((x) => x.id === seleccion);
  if (!c) return;
  const usados = temas.filter((t) => t.curso === c.id).length;
  const aviso = usados ? traducir("editor.aviso-temas", { n: usados }) : "";
  if (!(await confirmar(traducir("editor.confirmar-eliminar-curso", { titulo: c.titulo, aviso }), { aceptar: "editor.eliminar", peligro: true }))) return;
  const nuevos = cursos.filter((x) => x.id !== c.id);
  await guardar([{ ruta: RUTA_CURSOS, contenido: aJson(nuevos) }], `Eliminar curso: ${c.titulo}`, () => (cursos = nuevos), null);
});

// ---------- Secciones del curso (tarjetas + modal) ----------
// Cada sección: { id, titulo, tituloEn?, subtitulo?, subtituloEn?, progreso } (ver js/comun.js)
let secciones = [];
let seccionEditando = -1; // índice de la sección en edición, -1 si es nueva
const mostrarIdiomaSeccion = pestanasIdioma($("form-seccion"), "seccion");

// Id estable de una sección nueva, único dentro del curso. No cambia si después
// se renombra la sección, así otras partes del sitio pueden apuntar a ella.
function idSeccionNueva(titulo) {
  const base = slug(titulo) || "seccion";
  let id = base;
  for (let n = 2; secciones.some((s) => s.id === id); n++) id = `${base}-${n}`;
  return id;
}

// Quita los campos opcionales vacíos antes de guardar.
function limpiarSeccion(s) {
  const limpia = { id: s.id, titulo: s.titulo };
  for (const campo of ["tituloEn", "subtitulo", "subtituloEn"]) if (s[campo]) limpia[campo] = s[campo];
  limpia.progreso = limitarProgreso(s.progreso);
  return limpia;
}

function pintarSecciones() {
  $("sin-secciones").hidden = secciones.length > 0;
  $("tarjetas-secciones").replaceChildren(
    ...secciones.map((s, i) => {
      const li = document.createElement("li");
      li.className = "tarjeta-seccion";
      const numero = Object.assign(document.createElement("span"), { className: "numero-seccion", textContent: i + 1 });
      const textos = document.createElement("div");
      textos.className = "textos-seccion";
      textos.append(Object.assign(document.createElement("strong"), { textContent: s.titulo }));
      if (s.subtitulo) textos.append(Object.assign(document.createElement("small"), { textContent: s.subtitulo }));
      if (s.tituloEn) textos.append(Object.assign(document.createElement("small"), { textContent: s.tituloEn, lang: "en" }));
      const progreso = Object.assign(document.createElement("span"), {
        className: "progreso-seccion",
        textContent: `${formatearProgreso(s.progreso)} %`,
        title: traducir("editor.campo-progreso-seccion"),
      });
      const editar = botonSeccion("✎", "editor.editar-seccion", () => abrirModalSeccion(i));
      const eliminar = botonSeccion("✕", "editor.eliminar-seccion", () => eliminarSeccion(i));
      eliminar.classList.add("peligro");
      li.append(numero, textos, progreso, editar, eliminar);
      return li;
    })
  );
}

function botonSeccion(icono, clave, accion) {
  const b = Object.assign(document.createElement("button"), { type: "button", className: "boton-icono", textContent: icono, title: traducir(clave) });
  b.setAttribute("aria-label", traducir(clave));
  b.addEventListener("click", accion);
  return b;
}

function abrirModalSeccion(i) {
  seccionEditando = i;
  const f = $("form-seccion");
  const s = secciones[i] || { titulo: "", progreso: 0 };
  $("modal-seccion-titulo").textContent = traducir(i >= 0 ? "editor.editar-seccion" : "editor.nueva-seccion");
  f.titulo.value = s.titulo || "";
  f.tituloEn.value = s.tituloEn || "";
  f.subtitulo.value = s.subtitulo || "";
  f.subtituloEn.value = s.subtituloEn || "";
  f.progreso.value = formatearProgreso(s.progreso);
  f.progreso.setCustomValidity("");
  mostrarIdiomaSeccion("es");
  mostrarModal($("modal-seccion"));
  f.titulo.focus();
}

async function eliminarSeccion(i) {
  if (!(await confirmar(traducir("editor.confirmar-eliminar-seccion", { titulo: secciones[i].titulo }), { aceptar: "editor.eliminar", peligro: true }))) return;
  secciones.splice(i, 1);
  sinGuardar = true;
  pintarSecciones();
}

$("agregar-seccion").addEventListener("click", () => abrirModalSeccion(-1));
const cerrarModal = () => $("modal-seccion").close();
$("cancelar-seccion").addEventListener("click", cerrarModal);
$("form-seccion").progreso.addEventListener("input", (ev) => ev.target.setCustomValidity(""));

$("form-seccion").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const progreso = leerProgreso(f.progreso.value);
  if (progreso === null) {
    f.progreso.setCustomValidity(traducir("editor.progreso-invalido"));
    f.progreso.reportValidity();
    return;
  }
  const titulo = f.titulo.value.trim();
  if (!titulo) return;
  const anterior = secciones[seccionEditando];
  const s = {
    ...anterior, // conserva el id y cualquier campo que agreguemos más adelante
    id: anterior?.id || idSeccionNueva(titulo),
    titulo,
    tituloEn: f.tituloEn.value.trim(),
    subtitulo: f.subtitulo.value.trim(),
    subtituloEn: f.subtituloEn.value.trim(),
    progreso,
  };
  if (seccionEditando >= 0) secciones[seccionEditando] = s;
  else secciones.push(s);
  sinGuardar = true;
  cerrarModal();
  pintarSecciones();
});

// ---------- Temas ----------
async function abrirTema(id) {
  const f = $("form-tema");
  const t = temas.find((x) => x.id === id) || { etiquetas: [], conexiones: [] };
  f.hidden = false;
  $("form-curso").hidden = true;
  $("titulo-tema").textContent = id ? traducir("editor.editar-tema") : traducir("editor.nuevo-tema");
  f.titulo.value = t.titulo || "";
  f.identificador.value = t.id || "";
  f.identificador.readOnly = !!id;
  f.etiquetas.value = (t.etiquetas || []).join(", ");
  f.tituloEn.value = t.tituloEn || "";
  f.etiquetasEn.value = (t.etiquetasEn || []).join(", ");

  $("select-curso").replaceChildren(
    Object.assign(document.createElement("option"), { value: "", textContent: traducir("editor.sin-curso") }),
    ...cursos.map((c) => Object.assign(document.createElement("option"), { value: c.id, textContent: traducido(c, "titulo") }))
  );
  f.curso.value = t.curso || "";

  // "Dentro de": cualquier tema menos él mismo y los que ya están dentro de él.
  const excluidos = id ? conDescendientes(id) : new Set();
  $("select-padre").replaceChildren(
    Object.assign(document.createElement("option"), { value: "", textContent: traducir("editor.mapa-principal") }),
    ...temasEnArbol()
      .filter((o) => !excluidos.has(o.id))
      .map((o) =>
        Object.assign(document.createElement("option"), {
          value: o.id,
          textContent: "  ".repeat(o._nivel) + traducido(o, "titulo"),
        })
      )
  );
  f.padre.value = t.padre && !excluidos.has(t.padre) ? t.padre : "";

  // Conexiones: se muestran en los dos sentidos
  const conectados = new Set([
    ...(t.conexiones || []),
    ...temas.filter((o) => (o.conexiones || []).includes(id)).map((o) => o.id),
  ]);
  $("conexiones").replaceChildren(
    ...temas
      .filter((o) => o.id !== id)
      .map((o) => {
        const label = document.createElement("label");
        const check = Object.assign(document.createElement("input"), { type: "checkbox", value: o.id, checked: conectados.has(o.id) });
        label.append(check, traducido(o, "titulo"));
        return label;
      })
  );
  if (temas.length <= (id ? 1 : 0)) $("conexiones").textContent = traducir("editor.sin-otros-temas");

  $("previa").hidden = true;
  $("apuntes").hidden = false;
  $("ver-previa").textContent = traducir("editor.ver-previa");
  $("eliminar-tema").hidden = !id;
  f.apuntes.value = id ? traducir("editor.cargando-apuntes") : "";
  f.apuntes.disabled = !!id;
  f.apuntesEn.value = id && t.archivoEn ? traducir("editor.cargando-apuntes") : "";
  f.apuntesEn.disabled = !!id;
  f.titulo.focus();

  if (id) {
    try {
      const [texto, textoEn] = await Promise.all([
        GitHub.leer(t.archivo || `conocimiento/${id}.md`),
        t.archivoEn ? GitHub.leer(t.archivoEn) : "",
      ]);
      if (seleccion !== id) return;
      f.apuntes.value = texto ?? "";
      f.apuntesEn.value = textoEn ?? "";
    } catch (error) {
      f.apuntes.value = "";
      f.apuntesEn.value = "";
      estado(traducir("editor.error-apuntes", { detalle: error.message }), "error");
    } finally {
      f.apuntes.disabled = false;
      f.apuntesEn.disabled = false;
    }
  }
}

$("ver-previa").addEventListener("click", () => {
  const verPrevia = $("previa").hidden;
  $("previa").innerHTML = markdownAHtml($("apuntes").value) || `<p class='ayuda'>${traducir("editor.sin-apuntes")}</p>`;
  $("previa").hidden = !verPrevia;
  $("apuntes").hidden = verPrevia;
  $("ver-previa").textContent = verPrevia ? traducir("editor.volver-editar") : traducir("editor.ver-previa");
});

$("form-tema").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  if (f.apuntes.disabled || f.apuntesEn.disabled) return;
  const id = f.identificador.value.trim();
  const esNuevo = !seleccion;
  if (esNuevo && temas.some((t) => t.id === id)) return estado(traducir("editor.tema-existe", { id }), "error");

  const marcados = [...$("conexiones").querySelectorAll("input:checked")].map((c) => c.value);
  const anterior = temas.find((t) => t.id === id);
  const tema = {
    id,
    titulo: f.titulo.value.trim(),
    curso: f.curso.value,
    ...(f.padre.value ? { padre: f.padre.value } : {}),
    etiquetas: f.etiquetas.value.split(",").map((e) => e.trim()).filter(Boolean),
    conexiones: marcados,
    archivo: anterior?.archivo || `conocimiento/${id}.md`,
  };
  // Versión en inglés (los campos vacíos no se guardan)
  const tituloEn = f.tituloEn.value.trim();
  const etiquetasEn = f.etiquetasEn.value.split(",").map((e) => e.trim()).filter(Boolean);
  const apuntesEn = f.apuntesEn.value.trim();
  if (tituloEn) tema.tituloEn = tituloEn;
  if (etiquetasEn.length) tema.etiquetasEn = etiquetasEn;
  if (apuntesEn) tema.archivoEn = anterior?.archivoEn || `conocimiento/en/${id}.md`;
  const cambiosEn = apuntesEn
    ? [{ ruta: tema.archivoEn, contenido: f.apuntesEn.value.replace(/\s*$/, "\n") }]
    : anterior?.archivoEn
    ? [{ ruta: anterior.archivoEn, contenido: null }]
    : [];
  // Cada conexión queda guardada en un solo lado: se quita de los demás temas.
  let nuevos = temas
    .filter((t) => t.id !== id)
    .map((t) => ({ ...t, conexiones: (t.conexiones || []).filter((c) => c !== id) }));
  nuevos = esNuevo ? [...nuevos, tema] : temas.map((t) => (t.id === id ? tema : nuevos.find((n) => n.id === t.id)));

  await guardar(
    [
      { ruta: RUTA_TEMAS, contenido: aJson(nuevos) },
      { ruta: tema.archivo, contenido: f.apuntes.value.replace(/\s*$/, "\n") },
      ...cambiosEn,
    ],
    `${esNuevo ? "Nuevo tema" : "Editar tema"}: ${tema.titulo}`,
    () => (temas = nuevos),
    id
  );
});

$("eliminar-tema").addEventListener("click", async () => {
  const t = temas.find((x) => x.id === seleccion);
  if (!t) return;
  if (!(await confirmar(traducir("editor.confirmar-eliminar-tema", { titulo: t.titulo }), { aceptar: "editor.eliminar", peligro: true }))) return;
  // Los temas de su submapa pasan al mapa donde estaba este tema.
  const nuevos = temas
    .filter((x) => x.id !== t.id)
    .map((x) => ({
      ...x,
      ...(x.padre === t.id ? { padre: t.padre } : {}),
      conexiones: (x.conexiones || []).filter((c) => c !== t.id),
    }));
  await guardar(
    [
      { ruta: RUTA_TEMAS, contenido: aJson(nuevos) },
      { ruta: t.archivo || `conocimiento/${t.id}.md`, contenido: null },
      ...(t.archivoEn ? [{ ruta: t.archivoEn, contenido: null }] : []),
    ],
    `Eliminar tema: ${t.titulo}`,
    () => (temas = nuevos),
    null
  );
});

// ---------- Guardar ----------
async function guardar(cambios, mensaje, aplicar, abrirDespues) {
  const botones = document.querySelectorAll(".acciones-form button");
  botones.forEach((b) => (b.disabled = true));
  estado(traducir("editor.guardando"));
  try {
    const nuevo = await GitHub.commit(cambios, mensaje, base);
    base = nuevo.sha;
    aplicar();
    sinGuardar = false;
    if (abrirDespues) abrir(abrirDespues);
    else cerrarFormularios();
    pintarLista();
    estado(traducir("editor.guardado"), "ok", nuevo.html_url);
  } catch (error) {
    estado(error.message, "error");
  } finally {
    botones.forEach((b) => (b.disabled = false));
  }
}

iniciar();
