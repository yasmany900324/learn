// Funciones compartidas entre páginas.

const ETIQUETAS_ESTADO = {
  pendiente: traducir("estado.pendiente"),
  "en-curso": traducir("estado.en-curso"),
  completado: traducir("estado.completado"),
};

// Cada sección del curso es un objeto guardado en data/cursos.json:
//   { id, titulo, tituloEn?, subtitulo?, subtituloEn?, progreso, clases? }
// "progreso" es un número de 0 a 100 que puede tener decimales (ej. 45.5).
// Si la sección tiene clases, su progreso se calcula con las clases vistas (ver más abajo).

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

// ---------- Clases ----------
// Una sección puede tener clases: { id, titulo, tituloEn?, vista?, bloques: [...] }.
// Cada bloque es uno de:
//   { tipo: "video", url, minutos? }                      YouTube, Vimeo o archivo .mp4/.webm
//   { tipo: "presentacion", diapositivas?, diapositivasEn?, url? }
//        diapositivas en Markdown separadas por una línea "---", o un enlace (Google Slides / PDF)
//   { tipo: "texto", texto, textoEn? }                    Markdown
// El id de la clase es único dentro del curso. "vista" se guarda en data/cursos.json
// (con token de GitHub) o, si no hay token, solo en este navegador.

const TIPOS_BLOQUE = {
  video: { glifo: "▶" },
  presentacion: { glifo: "▦" },
  texto: { glifo: "¶" },
};

const claveVistas = (cursoId) => `vistas:${cursoId}`;

function vistasLocales(cursoId) {
  try {
    return new Set(JSON.parse(localStorage.getItem(claveVistas(cursoId)) || "[]"));
  } catch {
    return new Set();
  }
}

function guardarVistaLocal(cursoId, claseId, vista) {
  const vistas = vistasLocales(cursoId);
  if (vista) vistas.add(claseId);
  else vistas.delete(claseId);
  localStorage.setItem(claveVistas(cursoId), JSON.stringify([...vistas]));
}

function claseVista(clase, cursoId) {
  return !!clase.vista || (cursoId ? vistasLocales(cursoId).has(clase.id) : false);
}

// Todas las clases del curso en orden, con su sección y su número ("2.3").
function clasesDe(curso) {
  const lista = [];
  (curso.secciones || []).forEach((seccion, i) =>
    (seccion.clases || []).forEach((clase, j) => lista.push({ clase, seccion, numero: `${i + 1}.${j + 1}` }))
  );
  return lista;
}

// Progreso de una sección: si tiene clases, el porcentaje de clases vistas;
// si no, el número escrito a mano en el editor.
function progresoSeccion(seccion, cursoId) {
  const clases = seccion.clases || [];
  if (!clases.length) return limitarProgreso(seccion.progreso);
  const vistas = clases.filter((c) => claseVista(c, cursoId)).length;
  return Math.round((vistas / clases.length) * 1000) / 10;
}

// Minutos aproximados de una clase (videos con duración + lectura a 200 palabras por minuto).
function minutosClase(clase) {
  let minutos = 0;
  for (const b of clase.bloques || []) {
    if (b.tipo === "video") minutos += Number(b.minutos) || 0;
    if (b.tipo === "texto") minutos += (b.texto || "").split(/\s+/).filter(Boolean).length / 200;
  }
  return Math.round(minutos);
}

// Cantidad de diapositivas escritas en Markdown ("---" en una línea sola las separa).
function contarDiapositivas(md) {
  return dividirDiapositivas(md).length;
}
function dividirDiapositivas(md) {
  return String(md || "")
    .replace(/\r/g, "")
    .split(/\n-{3,}\s*\n/)
    .map((d) => d.trim())
    .filter(Boolean);
}

// Convierte un enlace de video en algo que se pueda mostrar.
// Devuelve { tipo: "youtube" | "vimeo" | "archivo", src } o null si no se reconoce.
function reconocerVideo(url) {
  const u = String(url || "").trim();
  let m;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)))
    return { tipo: "youtube", src: `https://www.youtube-nocookie.com/embed/${m[1]}` };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { tipo: "vimeo", src: `https://player.vimeo.com/video/${m[1]}` };
  if (/^(https?:\/\/|\.?\/|[\w-]+\/)[^\s]*\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { tipo: "archivo", src: u };
  return null;
}

// Enlace de presentación para mostrar dentro de la página (Google Slides o PDF).
function reconocerPresentacion(url) {
  const u = String(url || "").trim();
  let m;
  if ((m = u.match(/docs\.google\.com\/presentation\/d\/(?:e\/)?([\w-]+)/)))
    return { tipo: "google", src: u.includes("/d/e/") ? u.replace(/\/pub(\?|$)/, "/embed$1") : `https://docs.google.com/presentation/d/${m[1]}/embed` };
  if (/^(https?:\/\/|\.?\/|[\w-]+\/)[^\s]*\.pdf(\?.*|#.*)?$/i.test(u)) return { tipo: "pdf", src: u };
  return null;
}

// Iconos de los tipos de bloque que tiene una clase (sin repetir), ej. ▶ ¶
function glifosClase(clase) {
  const caja = crear("span", "glifos");
  const tipos = [...new Set((clase.bloques || []).map((b) => b.tipo))].filter((t) => TIPOS_BLOQUE[t]);
  for (const tipo of tipos) {
    const g = crear("span", "glifo", TIPOS_BLOQUE[tipo].glifo);
    g.title = traducir(`clase.tipo-${tipo}`);
    caja.append(g);
  }
  caja.setAttribute("aria-label", tipos.map((t) => traducir(`clase.tipo-${t}`)).join(", "));
  caja.setAttribute("role", "img");
  if (!tipos.length) caja.hidden = true;
  return caja;
}

// Texto corto de duración: "14 min", "12 diap." o "lectura".
function duracionClase(clase) {
  const minutos = minutosClase(clase);
  if (minutos > 0) return traducir("clase.minutos", { n: minutos });
  const diapositivas = (clase.bloques || [])
    .filter((b) => b.tipo === "presentacion")
    .reduce((n, b) => n + contarDiapositivas(b.diapositivas), 0);
  if (diapositivas) return traducir("clase.diapositivas-corto", { n: diapositivas });
  return (clase.bloques || []).some((b) => b.tipo === "texto") ? traducir("clase.lectura") : "";
}

// Progreso del curso: el promedio del progreso de sus secciones, con un decimal.
// Un curso marcado como "completado" cuenta como 100.
function progresoDe(curso) {
  if (curso.estado === "completado") return 100;
  const secciones = curso.secciones || [];
  if (!secciones.length) return 0;
  const suma = secciones.reduce((total, s) => total + progresoSeccion(s, curso.id), 0);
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
