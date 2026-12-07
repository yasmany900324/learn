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

  // Secciones con casillas
  const lista = document.getElementById("secciones");
  let hechas = leerHechas(curso.id);

  (curso.secciones || []).forEach((nombre, i) => {
    const titulo = (IDIOMA === "en" && curso.seccionesEn?.[i]) || nombre;
    const subtitulo = (IDIOMA === "en" && curso.subtitulosEn?.[i]) || curso.subtitulos?.[i];
    const li = crear("li", "seccion-tarjeta");
    const label = crear("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = hechas.includes(i);
    check.addEventListener("change", () => {
      hechas = check.checked ? [...hechas, i] : hechas.filter((n) => n !== i);
      guardarHechas(curso.id, hechas);
      actualizarProgreso();
    });
    // Tarjeta: título y, si hay, subtítulo
    const textos = crear("span", "seccion-textos");
    textos.append(crear("strong", "seccion-titulo", titulo));
    if (subtitulo) textos.append(crear("span", "seccion-subtitulo", subtitulo));
    label.append(check, textos);
    li.append(label);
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
    traducir("curso.progreso", { n: p, estado: ETIQUETAS_ESTADO[estado] });
}
