// Funciones compartidas entre páginas.

const ETIQUETAS_ESTADO = {
  pendiente: traducir("estado.pendiente"),
  "en-curso": traducir("estado.en-curso"),
  completado: traducir("estado.completado"),
};

// Cada sección del curso es un objeto guardado en data/cursos.json:
//   { id, titulo, tituloEn?, subtitulo?, subtituloEn?, progreso }
// "progreso" es un número de 0 a 100 que puede tener decimales (ej. 45.5).

// Deja el progreso dentro de 0–100 (lo que no sea un número cuenta como 0).
function limitarProgreso(n) {
  const v = Number(n);
  return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0;
}

// Lee un progreso escrito por una persona: acepta coma o punto decimal ("45,5" o "45.5").
// Devuelve null si no es un número entre 0 y 100.
function leerProgreso(texto) {
  const limpio = String(texto ?? "").trim().replace(",", ".");
  if (limpio === "") return 0;
  if (!/^\d+(\.\d+)?$/.test(limpio)) return null;
  const v = Number(limpio);
  return v >= 0 && v <= 100 ? v : null;
}

// Muestra un progreso con la coma o el punto decimal del idioma (ej. "45,5").
function formatearProgreso(n) {
  return limitarProgreso(n).toLocaleString(IDIOMA === "en" ? "en-US" : "es-ES", { maximumFractionDigits: 2 });
}

// Progreso del curso: el promedio del progreso de sus secciones, con un decimal.
// Un curso marcado como "completado" cuenta como 100.
function progresoDe(curso) {
  if (curso.estado === "completado") return 100;
  const secciones = curso.secciones || [];
  if (!secciones.length) return 0;
  const suma = secciones.reduce((total, s) => total + limitarProgreso(s.progreso), 0);
  return Math.round((suma / secciones.length) * 10) / 10;
}

// Si todas las secciones están al 100 %, el curso cuenta como completado.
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
