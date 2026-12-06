/*
  ============================================================
  LISTA DE CURSOS
  ============================================================
  Para agregar un curso nuevo, copia uno de los objetos de abajo,
  pégalo al final de la lista y cambia sus datos.

  Campos:
    id         -> identificador único, sin espacios (se usa en la URL)
    titulo     -> nombre del curso
    instructor -> quien lo dicta
    categoria  -> para filtrar (ej. "Frontend", "Backend", "Diseño")
    estado     -> "pendiente" | "en-curso" | "completado"
    urlUdemy   -> enlace al curso en Udemy
    carpeta    -> carpeta dentro de /cursos donde guardas tus ejercicios
    descripcion-> resumen corto
    secciones  -> lista de secciones o módulos del curso
                  (puedes marcarlas como hechas desde la página del curso)
  ============================================================
*/

const CURSOS = [
  {
    id: "javascript-moderno",
    titulo: "JavaScript moderno (curso de ejemplo)",
    instructor: "Instructor de ejemplo",
    categoria: "Frontend",
    estado: "en-curso",
    urlUdemy: "https://www.udemy.com/",
    carpeta: "cursos/ejemplo-javascript-moderno/",
    descripcion:
      "Curso de ejemplo para que veas cómo se ve una tarjeta. Cámbialo por tu primer curso real.",
    secciones: [
      "Introducción",
      "Variables, tipos y operadores",
      "Funciones y arrow functions",
      "Arrays y objetos",
      "DOM y eventos",
      "Promesas y async/await",
      "Proyecto final",
    ],
  },
  {
    id: "html-css-desde-cero",
    titulo: "HTML y CSS desde cero (curso de ejemplo)",
    instructor: "Instructor de ejemplo",
    categoria: "Frontend",
    estado: "pendiente",
    urlUdemy: "https://www.udemy.com/",
    carpeta: "",
    descripcion: "Otro curso de ejemplo. Bórralo o reemplázalo cuando quieras.",
    secciones: ["Estructura HTML", "Selectores CSS", "Flexbox", "Grid", "Responsive"],
  },
];
