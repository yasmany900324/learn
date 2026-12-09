// Página de una clase: muestra sus bloques (video, presentación, texto) en orden,
// el resto de clases de la sección y el botón para marcarla como vista.

const parametros = new URLSearchParams(location.search);
const curso = CURSOS.find((c) => c.id === parametros.get("curso"));
const todas = curso ? clasesDe(curso) : [];
const posicion = todas.findIndex((x) => x.clase.id === parametros.get("clase"));
const actual = todas[posicion];

if (!actual) {
  document.getElementById("contenido").hidden = true;
  document.getElementById("no-encontrada").hidden = false;
} else {
  pintarClase();
}

function pintarClase() {
  const { clase, seccion, numero } = actual;
  const titulo = `${numero} · ${traducido(clase, "titulo")}`;
  document.title = `${traducido(clase, "titulo")} · ${traducido(curso, "titulo")}`;
  document.getElementById("titulo").textContent = titulo;

  // Miga: curso › sección
  const miga = document.getElementById("miga");
  const aCurso = crear("a", "", traducido(curso, "titulo"));
  aCurso.href = `curso.html?id=${encodeURIComponent(curso.id)}`;
  const aSeccion = crear("a", "", traducido(seccion, "titulo"));
  aSeccion.href = `curso.html?id=${encodeURIComponent(curso.id)}#seccion-${seccion.id}`;
  miga.append(aCurso, crear("span", "separador", "›"), aSeccion);
  miga.querySelectorAll(".separador").forEach((s) => s.setAttribute("aria-hidden", "true"));

  // Bloques
  const contenedor = document.getElementById("bloques");
  const bloques = clase.bloques || [];
  bloques.forEach((b) => {
    const el = pintarBloque(b);
    if (el) contenedor.append(el);
  });
  if (!bloques.length) contenedor.append(crear("p", "ayuda", traducir("clase.sin-bloques")));

  pintarLateral();
  pintarPie();
}

// ---------- Bloques ----------

function pintarBloque(b) {
  const seccion = crear("section", `bloque-clase bloque-${b.tipo}`);
  const etiqueta = crear("p", "etiqueta-bloque");
  const glifo = crear("span", "glifo", TIPOS_BLOQUE[b.tipo]?.glifo || "•");
  glifo.setAttribute("aria-hidden", "true");
  const texto = crear("span", "");
  etiqueta.append(glifo, texto);
  seccion.append(etiqueta);

  if (b.tipo === "video") {
    texto.textContent = [traducir("clase.tipo-video"), b.minutos ? traducir("clase.minutos", { n: b.minutos }) : ""].filter(Boolean).join(" · ");
    seccion.append(video(b.url));
  } else if (b.tipo === "presentacion") {
    texto.textContent = traducir("clase.tipo-presentacion");
    const diapositivas = dividirDiapositivas(traducido(b, "diapositivas"));
    if (diapositivas.length) seccion.append(visorDiapositivas(diapositivas, texto));
    else if (b.url) seccion.append(presentacionEnlazada(b.url));
    else return null;
  } else if (b.tipo === "texto") {
    const md = traducido(b, "texto") || "";
    if (!md.trim()) return null;
    const minutos = Math.max(1, Math.round(md.split(/\s+/).filter(Boolean).length / 200));
    texto.textContent = `${traducir("clase.lectura-titulo")} · ${traducir("clase.minutos", { n: minutos })}`;
    const cuerpo = crear("div", "texto-clase");
    cuerpo.innerHTML = markdownAHtml(md);
    seccion.append(cuerpo);
  } else {
    return null;
  }
  return seccion;
}

function enlaceExterno(url, clave) {
  const a = crear("a", "boton boton-secundario", traducir(clave));
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

function video(url) {
  const v = reconocerVideo(url);
  const marco = crear("div", "marco-video");
  if (!v) {
    if (url) marco.append(enlaceExterno(url, "clase.abrir-video"));
    marco.classList.add("marco-vacio");
    return marco;
  }
  if (v.tipo === "archivo") {
    const el = document.createElement("video");
    el.controls = true;
    el.preload = "metadata";
    el.src = v.src;
    marco.append(el);
  } else {
    const iframe = document.createElement("iframe");
    iframe.src = v.src;
    iframe.title = traducido(actual.clase, "titulo");
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    marco.append(iframe);
  }
  return marco;
}

function presentacionEnlazada(url) {
  const p = reconocerPresentacion(url);
  if (!p) {
    const caja = crear("div", "marco-vacio");
    caja.append(enlaceExterno(url, "clase.abrir-presentacion"));
    return caja;
  }
  const marco = crear("div", "marco-video marco-presentacion");
  const iframe = document.createElement("iframe");
  iframe.src = p.src;
  iframe.title = traducir("clase.tipo-presentacion");
  iframe.allowFullscreen = true;
  iframe.loading = "lazy";
  marco.append(iframe);
  return marco;
}

// Visor de diapositivas escritas en Markdown: flechas, puntos, teclado y pantalla completa.
function visorDiapositivas(diapositivas, etiqueta) {
  const visor = crear("div", "visor");
  const diapo = crear("div", "diapositiva");
  diapo.tabIndex = 0;
  diapo.setAttribute("role", "region");
  diapo.setAttribute("aria-roledescription", traducir("clase.tipo-presentacion"));
  const controles = crear("div", "controles-diapo");
  const anterior = botonVisor("‹", "clase.diapo-anterior");
  const siguiente = botonVisor("›", "clase.diapo-siguiente");
  const puntos = crear("div", "puntos");
  const contador = crear("span", "contador-diapo");
  contador.setAttribute("aria-live", "polite");
  const completa = botonVisor("⛶", "clase.pantalla-completa");
  controles.append(anterior, puntos, siguiente, contador, completa);
  visor.append(diapo, controles);

  let n = 0;
  const marcas = diapositivas.map((_, i) => {
    const p = Object.assign(document.createElement("button"), { type: "button", className: "punto" });
    p.setAttribute("aria-label", traducir("clase.ir-diapo", { n: i + 1 }));
    p.addEventListener("click", () => ir(i));
    puntos.append(p);
    return p;
  });
  if (diapositivas.length > 24) puntos.hidden = true;

  function ir(i) {
    n = Math.max(0, Math.min(diapositivas.length - 1, i));
    diapo.innerHTML = markdownAHtml(diapositivas[n]);
    diapo.setAttribute("aria-label", traducir("clase.diapo-de", { n: n + 1, total: diapositivas.length }));
    marcas.forEach((m, j) => m.setAttribute("aria-current", String(j === n)));
    contador.textContent = `${n + 1} / ${diapositivas.length}`;
    etiqueta.textContent = `${traducir("clase.tipo-presentacion")} · ${n + 1} / ${diapositivas.length}`;
    anterior.disabled = n === 0;
    siguiente.disabled = n === diapositivas.length - 1;
  }
  anterior.addEventListener("click", () => ir(n - 1));
  siguiente.addEventListener("click", () => ir(n + 1));
  completa.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else visor.requestFullscreen?.().then(() => diapo.focus());
  });
  visor.addEventListener("keydown", (ev) => {
    if (ev.target.closest("button.punto")) return;
    if (ev.key === "ArrowRight" || ev.key === "PageDown" || (ev.key === " " && ev.target === diapo)) ir(n + 1);
    else if (ev.key === "ArrowLeft" || ev.key === "PageUp") ir(n - 1);
    else if (ev.key === "Home") ir(0);
    else if (ev.key === "End") ir(diapositivas.length - 1);
    else return;
    ev.preventDefault();
  });
  // Deslizar con el dedo en el móvil
  let inicioX = null;
  diapo.addEventListener("pointerdown", (ev) => (inicioX = ev.clientX));
  diapo.addEventListener("pointerup", (ev) => {
    if (inicioX === null) return;
    const dx = ev.clientX - inicioX;
    if (Math.abs(dx) > 50) ir(n + (dx < 0 ? 1 : -1));
    inicioX = null;
  });
  ir(0);
  return visor;
}

function botonVisor(texto, clave) {
  const b = Object.assign(document.createElement("button"), { type: "button", className: "boton-visor", textContent: texto });
  b.title = traducir(clave);
  b.setAttribute("aria-label", traducir(clave));
  return b;
}

// ---------- Lateral y pie ----------

function pintarLateral() {
  const { seccion } = actual;
  document.getElementById("titulo-seccion").textContent = traducido(seccion, "titulo");
  const clases = seccion.clases || [];
  const vistas = clases.filter((c) => claseVista(c, curso.id)).length;
  document.getElementById("avance-seccion").textContent = traducir("curso.clases-vistas", { n: vistas, total: clases.length });
  const ul = document.getElementById("clases-seccion");
  const iSeccion = curso.secciones.indexOf(seccion);
  ul.replaceChildren(
    ...clases.map((c, j) => {
      const li = crear("li");
      const a = crear("a", "clase");
      a.href = `clase.html?curso=${encodeURIComponent(curso.id)}&clase=${encodeURIComponent(c.id)}`;
      const vista = claseVista(c, curso.id);
      if (vista) a.classList.add("clase-vista");
      if (c === actual.clase) {
        a.classList.add("clase-actual");
        a.setAttribute("aria-current", "page");
      }
      const marca = crear("span", "clase-marca", vista ? "✓" : "");
      marca.setAttribute("aria-hidden", "true");
      const nombre = crear("span", "clase-nombre", `${iSeccion + 1}.${j + 1} · ${traducido(c, "titulo")}`);
      if (vista) nombre.append(crear("span", "solo-lector", ` (${traducir("clase.vista")})`));
      a.append(marca, nombre);
      li.append(a);
      return li;
    })
  );
}

function urlDe(x) {
  return `clase.html?curso=${encodeURIComponent(curso.id)}&clase=${encodeURIComponent(x.clase.id)}`;
}

function pintarPie() {
  const anterior = todas[posicion - 1];
  const siguiente = todas[posicion + 1];
  const aAnterior = document.getElementById("anterior");
  if (anterior) {
    aAnterior.hidden = false;
    aAnterior.href = urlDe(anterior);
    aAnterior.replaceChildren(crear("small", "", traducir("clase.anterior")), crear("span", "", `‹ ${anterior.numero} · ${traducido(anterior.clase, "titulo")}`));
  }

  const vista = claseVista(actual.clase, curso.id);
  const marcar = document.getElementById("marcar");
  const aSiguiente = document.getElementById("siguiente");
  const desmarcar = document.getElementById("desmarcar");
  marcar.hidden = vista;
  // Sin token no se puede quitar una "vista" guardada en el repositorio
  desmarcar.hidden = !vista || (!GitHub.token() && !!actual.clase.vista);
  aSiguiente.hidden = !vista;
  marcar.textContent = siguiente
    ? traducir("clase.marcar-y-seguir", { n: siguiente.numero })
    : traducir("clase.marcar-y-terminar");
  aSiguiente.href = siguiente ? urlDe(siguiente) : `curso.html?id=${encodeURIComponent(curso.id)}`;
  aSiguiente.textContent = siguiente ? traducir("clase.siguiente", { n: siguiente.numero }) : traducir("clase.volver-curso");
  document.getElementById("nota-vista").textContent = GitHub.token() ? "" : traducir("clase.nota-local");
}

// Guarda "vista" en este navegador y, si hay token de GitHub, también en data/cursos.json.
async function cambiarVista(vista) {
  const marcar = document.getElementById("marcar");
  const desmarcar = document.getElementById("desmarcar");
  const nota = document.getElementById("nota-vista");
  guardarVistaLocal(curso.id, actual.clase.id, vista);
  if (GitHub.token()) {
    marcar.disabled = desmarcar.disabled = true;
    nota.textContent = traducir("curso.guardando");
    try {
      const datos = JSON.parse(await GitHub.leer("data/cursos.json"));
      const enRepo = clasesDe(datos.find((c) => c.id === curso.id) || {}).find((x) => x.clase.id === actual.clase.id);
      if (enRepo && !!enRepo.clase.vista !== vista) {
        if (vista) enRepo.clase.vista = true;
        else delete enRepo.clase.vista;
        await GitHub.commit(
          [{ ruta: "data/cursos.json", contenido: JSON.stringify(datos, null, 2) + "\n" }],
          `${vista ? "Clase vista" : "Clase sin ver"}: ${actual.clase.titulo}`
        );
      }
      actual.clase.vista = vista || undefined;
      if (!vista) guardarVistaLocal(curso.id, actual.clase.id, false);
      nota.textContent = "";
    } catch (error) {
      nota.textContent = error.message;
      return false;
    } finally {
      marcar.disabled = desmarcar.disabled = false;
    }
  } else {
    actual.clase.vista = vista ? actual.clase.vista : undefined;
  }
  return true;
}

document.getElementById("marcar")?.addEventListener("click", async () => {
  if (!(await cambiarVista(true))) return;
  const siguiente = todas[posicion + 1];
  location.href = siguiente ? urlDe(siguiente) : `curso.html?id=${encodeURIComponent(curso.id)}`;
});
document.getElementById("desmarcar")?.addEventListener("click", async () => {
  if (!(await cambiarVista(false))) return;
  pintarLateral();
  pintarPie();
});
