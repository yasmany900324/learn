// Página de inicio: lista de cursos con buscador y filtros.

const grilla = document.getElementById("grilla");
const vacio = document.getElementById("vacio");
const buscador = document.getElementById("buscador");
const selectCategoria = document.getElementById("filtro-categoria");
const chipsEstado = document.getElementById("filtro-estado");
const resumen = document.getElementById("resumen");

let estadoFiltro = "";

// Rellena el selector de categorías con las que existan.
[...new Set(CURSOS.map((c) => c.categoria).filter(Boolean))].sort().forEach((cat) => {
  const op = crear("option", "", traducido(CURSOS.find((c) => c.categoria === cat), "categoria"));
  op.value = cat;
  selectCategoria.append(op);
});

function pintarResumen() {
  const cuenta = { "en-curso": 0, pendiente: 0, completado: 0 };
  CURSOS.forEach((c) => cuenta[estadoDe(c)]++);
  resumen.innerHTML = "";
  [
    [CURSOS.length, traducir("inicio.resumen-cursos")],
    [cuenta["en-curso"], traducir("inicio.resumen-en-curso")],
    [cuenta.completado, traducir("inicio.resumen-completados")],
  ].forEach(([n, texto]) => {
    const caja = crear("div", "dato");
    caja.append(crear("strong", "", n), crear("span", "", texto));
    resumen.append(caja);
  });
}

function tarjeta(curso) {
  const estado = estadoDe(curso);
  const progreso = progresoDe(curso);

  const a = crear("a", "tarjeta");
  a.href = `curso.html?id=${encodeURIComponent(curso.id)}`;

  const top = crear("div", "tarjeta-top");
  top.append(
    crear("span", "categoria", traducido(curso, "categoria") || traducir("inicio.general")),
    crear("span", `estado estado-${estado}`, ETIQUETAS_ESTADO[estado])
  );

  const barra = crear("div", "barra");
  const relleno = crear("div", "barra-relleno");
  relleno.style.width = `${progreso}%`;
  barra.append(relleno);

  a.append(
    top,
    crear("h2", "", traducido(curso, "titulo")),
    crear("p", "instructor", curso.instructor || ""),
    crear("p", "descripcion", traducido(curso, "descripcion") || ""),
    barra,
    crear("p", "progreso-texto", traducir("inicio.progreso", { n: formatearProgreso(progreso) }))
  );
  return a;
}

function pintar() {
  const texto = buscador.value.trim().toLowerCase();
  const categoria = selectCategoria.value;

  const lista = CURSOS.filter((c) => {
    const coincideTexto =
      !texto ||
      [c.titulo, c.tituloEn, c.instructor, c.descripcion, c.descripcionEn, c.categoria, c.categoriaEn]
        .join(" ")
        .toLowerCase()
        .includes(texto);
    const coincideCategoria = !categoria || c.categoria === categoria;
    const coincideEstado = !estadoFiltro || estadoDe(c) === estadoFiltro;
    return coincideTexto && coincideCategoria && coincideEstado;
  });

  grilla.replaceChildren(...lista.map(tarjeta));
  vacio.hidden = lista.length > 0;
}

buscador.addEventListener("input", pintar);
selectCategoria.addEventListener("change", pintar);
chipsEstado.addEventListener("click", (e) => {
  const boton = e.target.closest(".chip");
  if (!boton) return;
  chipsEstado.querySelectorAll(".chip").forEach((b) => b.classList.remove("activo"));
  boton.classList.add("activo");
  estadoFiltro = boton.dataset.estado;
  pintar();
});

pintarResumen();
pintar();
