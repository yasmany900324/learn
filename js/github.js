// Conexión con la API de GitHub para leer y guardar archivos del repositorio.
//
// Seguridad: el token se guarda SOLO en el localStorage de este navegador.
// Usa un token "fine-grained" con acceso solo a este repositorio,
// permiso "Contents: Read and write" y fecha de vencimiento.

const GitHub = (() => {
  const CLAVE_TOKEN = "github-token";
  const API = "https://api.github.com";

  // Deduce el repositorio desde la URL de GitHub Pages (usuario.github.io/repo).
  function repo() {
    const usuario = location.hostname.match(/^([^.]+)\.github\.io$/)?.[1];
    const nombre = location.pathname.split("/").filter(Boolean)[0];
    if (usuario && nombre && !nombre.includes(".")) return { owner: usuario, repo: nombre, rama: "main" };
    return { owner: "yasmany900324", repo: "learn", rama: "main" };
  }

  const token = () => localStorage.getItem(CLAVE_TOKEN);
  const guardarToken = (t) => localStorage.setItem(CLAVE_TOKEN, t.trim());
  const quitarToken = () => localStorage.removeItem(CLAVE_TOKEN);

  async function api(ruta, { metodo = "GET", cuerpo, aceptar } = {}) {
    const { owner, repo: nombre } = repo();
    const res = await fetch(`${API}/repos/${owner}/${nombre}${ruta}`, {
      method: metodo,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token()}`,
        Accept: aceptar || "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(cuerpo ? { "Content-Type": "application/json" } : {}),
      },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    if (!res.ok) {
      let detalle = "";
      try {
        detalle = (await res.json()).message || "";
      } catch {}
      const error = new Error(explicar(res.status, detalle));
      error.status = res.status;
      throw error;
    }
    if (res.status === 204) return null;
    return aceptar?.includes("raw") ? res.text() : res.json();
  }

  function explicar(estado, detalle) {
    if (estado === 401) return "El token no es válido o venció. Desconéctate y pega uno nuevo.";
    if (estado === 403) return `GitHub rechazó la operación. Revisa que el token tenga "Contents: Read and write" en este repositorio. (${detalle})`;
    if (estado === 404) return "No encontré el repositorio o el archivo. Revisa que el token tenga acceso a este repositorio.";
    if (estado === 409 || estado === 422) return `El repositorio cambió mientras guardabas. Recarga el editor e inténtalo de nuevo. (${detalle})`;
    return `Error de GitHub ${estado}: ${detalle}`;
  }

  // Comprueba que el token puede escribir en el repositorio.
  async function verificar() {
    const datos = await api("");
    if (!datos.permissions?.push) {
      throw new Error('El token puede leer pero no escribir. Dale el permiso "Contents: Read and write".');
    }
    return datos.full_name;
  }

  // Lee un archivo de la rama (devuelve null si no existe).
  async function leer(ruta) {
    try {
      return await api(`/contents/${encodeURI(ruta)}?ref=${repo().rama}`, { aceptar: "application/vnd.github.raw+json" });
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }

  async function shaRama() {
    const ref = await api(`/git/ref/heads/${repo().rama}`);
    return ref.object.sha;
  }

  // Guarda varios archivos en un solo commit.
  // cambios: [{ ruta, contenido }]  (contenido null = borrar el archivo)
  // base: sha del commit sobre el que se editó; si la rama avanzó, se avisa en vez de pisar cambios.
  async function commit(cambios, mensaje, base) {
    const { rama } = repo();
    const actual = await shaRama();
    if (base && base !== actual) {
      const error = new Error("El repositorio cambió desde que abriste el editor. Recarga la página para traer la última versión y vuelve a hacer el cambio.");
      error.status = 409;
      throw error;
    }
    const commitActual = await api(`/git/commits/${actual}`);
    const arbol = await api("/git/trees", {
      metodo: "POST",
      cuerpo: {
        base_tree: commitActual.tree.sha,
        tree: cambios.map((c) =>
          c.contenido === null
            ? { path: c.ruta, mode: "100644", type: "blob", sha: null }
            : { path: c.ruta, mode: "100644", type: "blob", content: c.contenido }
        ),
      },
    });
    const nuevo = await api("/git/commits", {
      metodo: "POST",
      cuerpo: { message: mensaje, tree: arbol.sha, parents: [actual] },
    });
    await api(`/git/refs/heads/${rama}`, { metodo: "PATCH", cuerpo: { sha: nuevo.sha, force: false } });
    return nuevo;
  }

  return { repo, token, guardarToken, quitarToken, verificar, leer, shaRama, commit };
})();
