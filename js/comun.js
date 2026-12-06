// Funciones compartidas entre páginas.

const ETIQUETAS_ESTADO = {
  pendiente: traducir("estado.pendiente"),
  "en-curso": traducir("estado.en-curso"),
  completado: traducir("estado.completado"),
};

// Secciones marcadas como hechas, guardadas en localStorage.
function leerHechas(idCurso) {
  try {
    return JSON.parse(localStorage.getItem(`hechas:${idCurso}`)) || [];
  } catch {
    return [];
  }
}

function guardarHechas(idCurso, indices) {
  localStorage.setItem(`hechas:${idCurso}`, JSON.stringify(indices));
}

function progresoDe(curso) {
  const total = curso.secciones?.length || 0;
  if (curso.estado === "completado") return 100;
  if (!total) return 0;
  const hechas = leerHechas(curso.id).filter((i) => i < total).length;
  return Math.round((hechas / total) * 100);
}

// Si marcaste todas las secciones, el curso cuenta como completado.
function estadoDe(curso) {
  const p = progresoDe(curso);
  if (p === 100) return "completado";
  if (p > 0 && curso.estado === "pendiente") return "en-curso";
  return curso.estado;
}

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}
