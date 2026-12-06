// Carga los datos (data/cursos.json y data/temas.json) y después los scripts de la página.
//
// Uso en el HTML:
//   <script src="js/datos.js" data-scripts="js/comun.js js/inicio.js"></script>
// Los scripts terminados en ".mjs" o marcados con "módulo:" se cargan como módulos.

(async () => {
  const yo = document.currentScript;
  const scripts = (yo.dataset.scripts || "").split(/\s+/).filter(Boolean);

  async function leer(ruta) {
    const res = await fetch(ruta, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${ruta}: ${res.status}`);
    return res.json();
  }

  try {
    [window.CURSOS, window.TEMAS] = await Promise.all([
      leer("data/cursos.json"),
      leer("data/temas.json"),
    ]);
  } catch (error) {
    window.CURSOS = window.CURSOS || [];
    window.TEMAS = window.TEMAS || [];
    const aviso = document.createElement("p");
    aviso.className = "aviso-datos";
    aviso.textContent =
      "No pude cargar los datos. Abre la página desde GitHub Pages o con un servidor local " +
      "(por ejemplo, Live Server en VS Code), no con doble clic.";
    document.body.prepend(aviso);
    console.error(error);
  }

  for (const src of scripts) {
    await new Promise((listo, fallo) => {
      const s = document.createElement("script");
      if (src.startsWith("módulo:")) {
        s.type = "module";
        s.src = src.slice("módulo:".length);
      } else {
        s.src = src;
      }
      s.onload = listo;
      s.onerror = () => fallo(new Error(`No se pudo cargar ${s.src}`));
      document.body.append(s);
    });
  }
})();
