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

  // Temario: cada sección se despliega y muestra sus clases
  const lista = document.getElementById("secciones");
  const todas = clasesDe(curso);
  const siguiente = todas.find((x) => !claseVista(x.clase, curso.id));

  (curso.secciones || []).forEach((seccion, i) => {
    const progreso = progresoSeccion(seccion, curso.id);
    const clases = seccion.clases || [];
    const li = crear("li", "seccion");
    li.id = `seccion-${seccion.id}`;
    if (progreso === 100) li.classList.add("seccion-completa");

    const detalles = crear(clases.length ? "details" : "div", "seccion-detalles");
    // Se abre la sección de la próxima clase (o la primera si no hay clases vistas)
    if (clases.length && siguiente?.seccion === seccion) detalles.open = true;
    const cabecera = crear(clases.length ? "summary" : "div", "seccion-cabecera");
    cabecera.append(crear("span", "seccion-numero", progreso === 100 ? "✓" : i + 1));

    const textos = crear("div", "seccion-textos");
    textos.append(crear("strong", "seccion-titulo", traducido(seccion, "titulo")));
    const subtitulo = traducido(seccion, "subtitulo");
    if (subtitulo) textos.append(crear("span", "seccion-subtitulo", subtitulo));

    const avance = crear("div", "seccion-avance");
    const vistas = clases.filter((c) => claseVista(c, curso.id)).length;
    avance.append(
      crear(
        "span",
        "",
        clases.length
          ? traducir("curso.clases-vistas", { n: vistas, total: clases.length })
          : traducir("curso.progreso-seccion", { n: formatearProgreso(progreso) })
      )
    );
    const barra = crear("div", "barra");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");
    barra.setAttribute("aria-valuenow", String(progreso));
    barra.setAttribute("aria-label", traducido(seccion, "titulo"));
    const relleno = crear("div", "barra-relleno");
    relleno.style.width = `${progreso}%`;
    barra.append(relleno);
    avance.append(barra);
    cabecera.append(textos, avance);
    detalles.append(cabecera);

    if (clases.length) {
      const ul = crear("ul", "clases");
      clases.forEach((clase, j) => {
        const item = crear("li");
        item.append(enlaceClase(curso, clase, `${i + 1}.${j + 1}`, clase === siguiente?.clase));
        ul.append(item);
      });
      detalles.append(ul);
    }
    li.append(detalles);
    lista.append(li);
  });

  if (!curso.secciones?.length) {
    lista.append(crear("li", "ayuda", traducir("curso.sin-secciones")));
  }
  if (todas.length) {
    document.getElementById("leyenda-tipos").hidden = false;
    document.getElementById("meta-clases").textContent = traducir("curso.resumen-clases", {
      n: todas.filter((x) => claseVista(x.clase, curso.id)).length,
      total: todas.length,
    });
  }

  // "Seguir donde lo dejaste": la primera clase sin ver
  if (siguiente) {
    const caja = document.getElementById("continuar");
    caja.hidden = false;
    const textos = crear("div", "continuar-textos");
    textos.append(
      crear("small", "", traducir(todas[0] === siguiente ? "curso.empezar-texto" : "curso.continuar-texto")),
      crear("strong", "", `${siguiente.numero} · ${traducido(siguiente.clase, "titulo")}`)
    );
    const ir = crear("a", "boton", traducir(todas[0] === siguiente ? "curso.empezar" : "curso.continuar"));
    ir.href = urlClase(curso, siguiente.clase);
    caja.append(textos, glifosClase(siguiente.clase), ir);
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

function urlClase(curso, clase) {
  return `clase.html?curso=${encodeURIComponent(curso.id)}&clase=${encodeURIComponent(clase.id)}`;
}

// Fila de una clase en el temario: círculo de vista, nombre, tipos de bloque y duración.
function enlaceClase(curso, clase, numero, esSiguiente) {
  const a = crear("a", "clase");
  a.href = urlClase(curso, clase);
  const vista = claseVista(clase, curso.id);
  if (vista) a.classList.add("clase-vista");
  if (esSiguiente) a.classList.add("clase-siguiente");
  const marca = crear("span", "clase-marca", vista ? "✓" : "");
  marca.setAttribute("aria-hidden", "true");
  const nombre = crear("span", "clase-nombre", `${numero} · ${traducido(clase, "titulo")}`);
  if (vista) nombre.append(crear("span", "solo-lector", ` (${traducir("clase.vista")})`));
  a.append(marca, nombre, glifosClase(clase), crear("span", "clase-duracion", duracionClase(clase)));
  return a;
}

