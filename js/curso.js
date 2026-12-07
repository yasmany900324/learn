// Página de detalle de un curso.

const id = new URLSearchParams(location.search).get("id");
const curso = CURSOS.find((c) => c.id === id);

if (!curso) {
  document.getElementById("contenido").hidden = true;
  document.getElementById("no-encontrado").hidden = false;
} else {
  iniciar(curso);
}

function iniciar(curso) {
  document.title = traducido(curso, "titulo");
  document.getElementById("titulo").textContent = traducido(curso, "titulo");
  document.getElementById("meta").textContent = [curso.instructor, traducido(curso, "categoria")]
    .filter(Boolean)
    .join(" · ");
  document.getElementById("descripcion").textContent = traducido(curso, "descripcion") || "";

  document.getElementById("editar-curso").href = `editor.html#curso=${encodeURIComponent(curso.id)}`;

  // Botones de acción
  const acciones = document.getElementById("acciones");
  if (curso.urlUdemy) {
    const a = crear("a", "boton", traducir("curso.abrir-udemy"));
    a.href = curso.urlUdemy;
    a.target = "_blank";
    a.rel = "noopener";
    acciones.append(a);
  }
  if (curso.carpeta) {
    const a = crear("a", "boton boton-secundario", traducir("curso.ejercicios"));
    a.href = curso.carpeta;
    acciones.append(a);
  }

  // Secciones: cada tarjeta muestra título, subtítulo y su progreso
  const lista = document.getElementById("secciones");

  (curso.secciones || []).forEach((seccion) => {
    const progreso = limitarProgreso(seccion.progreso);
    const li = crear("li", "seccion-tarjeta");
    li.id = `seccion-${seccion.id}`;
    if (progreso === 100) li.classList.add("seccion-completa");

    const textos = crear("div", "seccion-textos");
    textos.append(crear("strong", "seccion-titulo", traducido(seccion, "titulo")));
    const subtitulo = traducido(seccion, "subtitulo");
    if (subtitulo) textos.append(crear("span", "seccion-subtitulo", subtitulo));

    const barra = crear("div", "barra");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");
    barra.setAttribute("aria-valuenow", String(progreso));
    barra.setAttribute("aria-label", traducido(seccion, "titulo"));
    const relleno = crear("div", "barra-relleno");
    relleno.style.width = `${progreso}%`;
    barra.append(relleno);

    const texto = crear("p", "progreso-texto", traducir("curso.progreso-seccion", { n: formatearProgreso(progreso) }));
    li.append(textos, barra, texto);
    lista.append(li);
  });

  if (!curso.secciones?.length) {
    lista.append(crear("li", "ayuda", traducir("curso.sin-secciones")));
  }

  actualizarProgreso();

  // Apuntes guardados en el navegador
  const apuntes = document.getElementById("apuntes");
  const guardado = document.getElementById("guardado");
  const clave = `apuntes:${curso.id}`;
  apuntes.value = localStorage.getItem(clave) || "";
  let temporizador;
  apuntes.addEventListener("input", () => {
    clearTimeout(temporizador);
    guardado.textContent = traducir("curso.guardando");
    temporizador = setTimeout(() => {
      localStorage.setItem(clave, apuntes.value);
      guardado.textContent = traducir("curso.guardado");
    }, 400);
  });
}

function actualizarProgreso() {
  const p = progresoDe(curso);
  const estado = estadoDe(curso);
  document.getElementById("barra").style.width = `${p}%`;
  document.getElementById("progreso-texto").textContent =
    traducir("curso.progreso", { n: formatearProgreso(p), estado: ETIQUETAS_ESTADO[estado] });
}
