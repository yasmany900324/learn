/*
  ============================================================
  BASE DE CONOCIMIENTO: "What I Know"
  ============================================================
  Cada tema es un nodo del mapa. Para agregar uno:
    1. Crea un archivo Markdown en /conocimiento (ej. conocimiento/flexbox.md)
       con tus apuntes.
    2. Agrega aquí un objeto con estos campos:

    id         -> identificador único, sin espacios
    titulo     -> lo que se ve en el nodo
    curso      -> id del curso en js/cursos.js donde lo aprendiste (opcional)
    etiquetas  -> palabras clave para buscar
    conexiones -> ids de otros temas relacionados (dibuja las líneas)
    archivo    -> ruta al archivo .md con tus apuntes

  Las conexiones valen en los dos sentidos: con ponerla en uno
  de los dos temas alcanza.
  ============================================================
*/

const TEMAS = [
  {
    id: "variables",
    titulo: "Variables y tipos",
    curso: "javascript-moderno",
    etiquetas: ["javascript", "let", "const"],
    conexiones: ["funciones"],
    archivo: "conocimiento/variables.md",
  },
  {
    id: "funciones",
    titulo: "Funciones",
    curso: "javascript-moderno",
    etiquetas: ["javascript", "arrow functions", "scope"],
    conexiones: ["arrays-objetos", "promesas"],
    archivo: "conocimiento/funciones.md",
  },
  {
    id: "arrays-objetos",
    titulo: "Arrays y objetos",
    curso: "javascript-moderno",
    etiquetas: ["javascript", "map", "filter", "destructuring"],
    conexiones: ["json"],
    archivo: "conocimiento/arrays-objetos.md",
  },
  {
    id: "json",
    titulo: "JSON",
    curso: "javascript-moderno",
    etiquetas: ["datos", "api"],
    conexiones: [],
    archivo: "conocimiento/json.md",
  },
  {
    id: "dom",
    titulo: "DOM y eventos",
    curso: "javascript-moderno",
    etiquetas: ["javascript", "navegador", "eventos"],
    conexiones: ["funciones", "html"],
    archivo: "conocimiento/dom.md",
  },
  {
    id: "promesas",
    titulo: "Promesas y async/await",
    curso: "javascript-moderno",
    etiquetas: ["javascript", "asincronía", "fetch"],
    conexiones: ["json"],
    archivo: "conocimiento/promesas.md",
  },
  {
    id: "html",
    titulo: "HTML semántico",
    curso: "html-css-desde-cero",
    etiquetas: ["html", "accesibilidad"],
    conexiones: ["flexbox"],
    archivo: "conocimiento/html.md",
  },
  {
    id: "flexbox",
    titulo: "Flexbox",
    curso: "html-css-desde-cero",
    etiquetas: ["css", "layout"],
    conexiones: [],
    archivo: "conocimiento/flexbox.md",
  },
];
