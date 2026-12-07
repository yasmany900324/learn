// Editor de cursos. Lee y guarda directamente en GitHub.
// Los temas y sus apuntes se editan en el mapa (conocimiento.html, «✎ Editar mapa»).

const $ = (id) => document.getElementById(id);
const RUTA_CURSOS = "data/cursos.json";
const RUTA_TEMAS = "data/temas.json";

let cursos = [];
let temas = []; // solo para avisar cuántos temas usan un curso antes de eliminarlo
let base = null; // commit sobre el que estamos editando
let seleccion = null; // id del curso abierto, "" si es nuevo, null si no hay ninguno
let sinGuardar = false;

// Los enlaces antiguos a temas del editor (#tema=id) llevan al mapa.
const temaAntiguo = location.hash.match(/^#tema=(.+)$/);
if (temaAntiguo) location.replace(`conocimiento.html#${temaAntiguo[1]}`);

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

// Aviso abajo a la derecha (encima de la barra de guardado).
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
  $("barra-guardado").hidden = true;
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

$("desconectar").addEventListener("click", async () => {
  if (!(await confirmarSalida())) return;
  GitHub.quitarToken();
  cerrarFormulario();
  iniciar();
});

async function cargar() {
  base = await GitHub.shaRama();
  const [c, t] = await Promise.all([GitHub.leer(RUTA_CURSOS), GitHub.leer(RUTA_TEMAS)]);
  cursos = c ? JSON.parse(c) : [];
  temas = t ? JSON.parse(t) : [];
  pintarLista();
}

// ---------- Lista de cursos (con buscador y punto de estado) ----------
function pintarLista() {
  const q = $("buscar-curso").value.trim().toLowerCase();
  const visibles = cursos.filter((c) =>
    [c.titulo, c.tituloEn, c.categoria, c.instructor, c.id].join(" ").toLowerCase().includes(q)
  );
  $("cuenta-cursos").textContent = cursos.length === 1 ? traducir("editor.cuenta-curso") : traducir("editor.cuenta-cursos", { n: cursos.length });
  $("sin-resultados").hidden = !q || visibles.length > 0;
  $("lista").replaceChildren(
    ...visibles.map((c) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      const est = estadoDe(c);
      const punto = crear("i", `punto punto-${est}`);
      punto.title = ETIQUETAS_ESTADO[est] || est;
      b.append(punto, crear("span", "", traducido(c, "titulo") || c.id));
      b.classList.toggle("activo", c.id === seleccion);
      if (c.id === seleccion) b.setAttribute("aria-current", "true");
      b.addEventListener("click", async () => (await confirmarSalida()) && abrir(c.id));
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
$("buscar-curso").addEventListener("input", pintarLista);

$("nuevo").addEventListener("click", async () => (await confirmarSalida()) && abrir(""));

function cerrarFormulario() {
  seleccion = null;
  marcarCambios(false);
  $("form-curso").hidden = true;
  $("barra-guardado").hidden = true;
  $("vacio-editor").hidden = false;
  history.replaceState(null, "", location.pathname);
}

function abrir(id) {
  seleccion = id;
  $("vacio-editor").hidden = true;
  abrirCurso(id);
  marcarCambios(false);
  pintarLista();
  history.replaceState(null, "", id ? `#curso=${encodeURIComponent(id)}` : location.pathname);
}

function abrirDesdeUrl() {
  const m = location.hash.match(/^#curso=(.+)$/);
  if (!m) return;
  const id = decodeURIComponent(m[1]);
  if (cursos.some((x) => x.id === id)) abrir(id);
}

// ---------- Cambios sin guardar ----------
function marcarCambios(hay) {
  sinGuardar = hay;
  const caja = $("estado-cambios");
  caja.className = `estado-cambios ${hay ? "hay-cambios" : "todo-guardado"}`;
  caja.textContent = traducir(hay ? "editor.cambios-sin-guardar" : seleccion ? "editor.todo-guardado" : "editor.sin-guardar-aun");
  $("descartar").disabled = !hay;
}
document.addEventListener("input", (ev) => {
  if (ev.target.closest("#form-curso")) marcarCambios(true);
});
async function confirmarSalida() {
  return !sinGuardar || confirmar(traducir("editor.sin-guardar"), { aceptar: "editor.descartar", peligro: true });
}
addEventListener("beforeunload", (ev) => {
  if (sinGuardar) ev.preventDefault();
});

$("descartar").addEventListener("click", async () => {
  if (!(await confirmarSalida())) return;
  if (seleccion) abrir(seleccion);
  else cerrarFormulario();
});

// Ctrl+S (o Cmd+S) guarda el curso abierto.
addEventListener("keydown", (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s" && !$("form-curso").hidden) {
    ev.preventDefault();
    if (!document.querySelector("dialog.modal[open]")) $("form-curso").requestSubmit();
  }
});

// ---------- Curso ----------
const formCurso = $("form-curso");
const mostrarIdiomaCurso = pestanasIdioma(formCurso, "curso");

// El título del formulario y la URL siguen lo que se escribe.
function pintarTituloForm() {
  const f = formCurso;
  $("titulo-curso").textContent = f.titulo.value.trim() || traducir(seleccion ? "editor.editar-curso" : "editor.nuevo-curso");
  $("url-curso").hidden = !seleccion;
  $("url-curso-texto").textContent = `curso.html?id=${f.identificador.value}`;
}

formCurso.titulo.addEventListener("input", () => {
  // En un curso nuevo, el identificador se escribe solo a partir del título.
  if (!seleccion) formCurso.identificador.value = slug(formCurso.titulo.value);
  pintarTituloForm();
});

function abrirCurso(id) {
  const f = formCurso;
  const c = cursos.find((x) => x.id === id) || { estado: "pendiente", secciones: [] };
  f.hidden = false;
  $("barra-guardado").hidden = false;
  f.titulo.value = c.titulo || "";
  f.identificador.value = c.id || "";
  f.identificador.readOnly = !!id;
  $("campo-id").hidden = !!id; // después de crearlo, el id solo se muestra en la URL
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
  pintarTituloForm();
  if (!id) f.titulo.focus();
}

formCurso.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = formCurso;
  if (!f.reportValidity()) return;
  const id = f.identificador.value.trim();
  const esNuevo = !seleccion;
  if (esNuevo && cursos.some((c) => c.id === id)) return estado(traducir("editor.curso-existe", { id }), "error");

  const anterior = cursos.find((c) => c.id === id);
  const curso = {
    ...anterior, // conserva campos que el formulario no muestra
    id,
    titulo: f.titulo.value.trim(),
    instructor: f.instructor.value.trim(),
    categoria: f.categoria.value.trim(),
    estado: f.estado.value || "pendiente",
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
  const raiz = slug(titulo) || "seccion";
  let id = raiz;
  for (let n = 2; secciones.some((s) => s.id === id); n++) id = `${raiz}-${n}`;
  return id;
}

// Quita los campos opcionales vacíos antes de guardar (y conserva cualquier campo nuevo).
function limpiarSeccion(s) {
  const limpia = { ...s, id: s.id, titulo: s.titulo };
  for (const campo of ["tituloEn", "subtitulo", "subtituloEn"]) if (!s[campo]) delete limpia[campo];
  limpia.progreso = limitarProgreso(s.progreso);
  return limpia;
}

function pintarSecciones() {
  const lista = $("tarjetas-secciones");
  if (!secciones.length) {
    lista.replaceChildren(crear("li", "sin-secciones ayuda", traducir("editor.sin-secciones")));
  } else {
    lista.replaceChildren(...secciones.map(tarjetaSeccion));
  }
  const progreso = progresoDe({ estado: formCurso.estado.value, secciones });
  $("progreso-curso").textContent = secciones.length ? traducir("editor.progreso-curso", { n: formatearProgreso(progreso) }) : "";
}
formCurso.addEventListener("change", (ev) => ev.target.name === "estado" && pintarSecciones());

function tarjetaSeccion(s, i) {
  const li = crear("li", "tarjeta-seccion");
  li.dataset.indice = i;

  // Asa para arrastrar (y mover con las flechas del teclado)
  const asa = Object.assign(document.createElement("button"), { type: "button", className: "asa-seccion", textContent: "⋮⋮" });
  asa.title = traducir("editor.mover-seccion");
  asa.setAttribute("aria-label", traducir("editor.mover-seccion-aria", { titulo: s.titulo, n: i + 1, total: secciones.length }));
  asa.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
    ev.preventDefault();
    const destino = i + (ev.key === "ArrowUp" ? -1 : 1);
    if (moverSeccion(i, destino)) $("tarjetas-secciones").children[destino]?.querySelector(".asa-seccion").focus();
  });
  asa.addEventListener("pointerdown", () => (li.draggable = true));
  asa.addEventListener("pointerup", () => (li.draggable = false));
  li.addEventListener("dragstart", (ev) => {
    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData("text/plain", String(i));
    li.classList.add("arrastrando");
  });
  li.addEventListener("dragend", () => {
    li.draggable = false;
    li.classList.remove("arrastrando");
    document.querySelectorAll(".soltar-antes, .soltar-despues").forEach((x) => x.classList.remove("soltar-antes", "soltar-despues"));
  });
  li.addEventListener("dragover", (ev) => {
    ev.preventDefault();
    const caja = li.getBoundingClientRect();
    const antes = ev.clientY < caja.top + caja.height / 2;
    li.classList.toggle("soltar-antes", antes);
    li.classList.toggle("soltar-despues", !antes);
  });
  li.addEventListener("dragleave", () => li.classList.remove("soltar-antes", "soltar-despues"));
  li.addEventListener("drop", (ev) => {
    ev.preventDefault();
    const desde = Number(ev.dataTransfer.getData("text/plain"));
    const caja = li.getBoundingClientRect();
    let hasta = i + (ev.clientY < caja.top + caja.height / 2 ? 0 : 1);
    if (desde < hasta) hasta--;
    moverSeccion(desde, hasta);
  });

  const numero = crear("span", "numero-seccion", i + 1);
  const textos = crear("div", "textos-seccion");
  textos.append(crear("strong", "", s.titulo));
  if (s.subtitulo) textos.append(crear("small", "", s.subtitulo));
  if (s.tituloEn) textos.append(Object.assign(crear("small", "texto-en", s.tituloEn), { lang: "en" }));

  const valor = limitarProgreso(s.progreso);
  const progreso = crear("div", "progreso-seccion");
  progreso.title = traducir("editor.campo-progreso-seccion");
  const barra = crear("span", "mini-barra");
  const relleno = crear("i");
  relleno.style.width = `${valor}%`;
  barra.append(relleno);
  progreso.append(barra, crear("span", "", `${formatearProgreso(valor)} %`));

  const editar = botonSeccion("✎", "editor.editar-seccion", () => abrirModalSeccion(i));
  const eliminar = botonSeccion("✕", "editor.eliminar-seccion", () => eliminarSeccion(i));
  eliminar.classList.add("peligro");
  li.append(asa, numero, textos, progreso, editar, eliminar);
  return li;
}

function moverSeccion(desde, hasta) {
  if (hasta < 0 || hasta >= secciones.length || desde === hasta) return false;
  const [s] = secciones.splice(desde, 1);
  secciones.splice(hasta, 0, s);
  marcarCambios(true);
  pintarSecciones();
  return true;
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
  marcarCambios(true);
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
  marcarCambios(true);
  cerrarModal();
  pintarSecciones();
});

// ---------- Guardar ----------
async function guardar(cambios, mensaje, aplicar, abrirDespues) {
  const botones = document.querySelectorAll(".barra-guardado button");
  botones.forEach((b) => (b.disabled = true));
  estado(traducir("editor.guardando"));
  try {
    const nuevo = await GitHub.commit(cambios, mensaje, base);
    base = nuevo.sha;
    aplicar();
    if (abrirDespues) abrir(abrirDespues);
    else cerrarFormulario();
    pintarLista();
    estado(traducir("editor.guardado"), "ok", nuevo.html_url);
  } catch (error) {
    estado(error.message, "error");
  } finally {
    botones.forEach((b) => (b.disabled = false));
    $("descartar").disabled = !sinGuardar;
  }
}

iniciar();
