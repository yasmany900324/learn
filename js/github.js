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
    if (estado === 401) return traducir("github.401");
    if (estado === 403) return traducir("github.403", { detalle });
    if (estado === 404) return traducir("github.404");
    if (estado === 409 || estado === 422) return traducir("github.409", { detalle });
    return traducir("github.otro", { estado, detalle });
  }

  // Comprueba que el token puede escribir en el repositorio.
  async function verificar() {
    const datos = await api("");
    if (!datos.permissions?.push) {
      throw new Error(traducir("github.solo-lectura"));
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
      const error = new Error(traducir("github.cambio"));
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

  // Lista todos los archivos de la rama: [{ ruta, tamano }]
  async function archivos() {
    const datos = await api(`/git/trees/${repo().rama}?recursive=1`);
    return datos.tree.filter((x) => x.type === "blob").map((x) => ({ ruta: x.path, tamano: x.size }));
  }

  // Deshace un commit volviendo al contenido de su commit anterior (con un commit nuevo).
  // Solo si sigue siendo el último commit de la rama, para no pisar cambios posteriores.
  async function revertir(sha, mensaje) {
    const { rama } = repo();
    const actual = await shaRama();
    if (actual !== sha) {
      const error = new Error(traducir("agente.deshacer-cambio"));
      error.status = 409;
      throw error;
    }
    const commitADeshacer = await api(`/git/commits/${sha}`);
    const anterior = await api(`/git/commits/${commitADeshacer.parents[0].sha}`);
    const nuevo = await api("/git/commits", {
      metodo: "POST",
      cuerpo: { message: mensaje, tree: anterior.tree.sha, parents: [actual] },
    });
    await api(`/git/refs/heads/${rama}`, { metodo: "PATCH", cuerpo: { sha: nuevo.sha, force: false } });
    return nuevo;
  }

  return { repo, token, guardarToken, quitarToken, verificar, leer, shaRama, commit, archivos, revertir };
})();
