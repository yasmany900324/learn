// "What I Know": mapa de temas como una red de nodos conectados.
// Sin librerías: simulación de fuerzas sencilla dibujada en SVG.
//
// Submapas: un tema con "padre" aparece dentro del mapa de ese tema, no en el principal.
// Acercarse con la rueda a un nodo con anillo (o doble clic) entra a su submapa;
// alejarse vuelve al mapa de arriba. Las migas de pan de la barra superior también navegan.

const svg = document.getElementById("grafo");
const NS = "http://www.w3.org/2000/svg";
const PALETA = ["#a685ff", "#4fd1c5", "#f6ad55", "#f687b3", "#68d391", "#63b3ed", "#fc8181", "#faf089"];
const ZOOM_ENTRAR = 2.5; // al acercarse más que esto sobre un nodo con submapa, se entra
const ZOOM_SALIR = 0.45; // al alejarse más que esto dentro de un submapa, se sube un nivel

// Modo edición (js/mapa-edicion.js). Mientras no esté cargado, vale null.
let Edicion = null;

// ---------- Datos ----------
// Se recalculan con recalcularDatos() cuando el modo edición cambia TEMAS o CURSOS.
let cursoPorId, idsCurso, temaPorId;
const colorDe = (t) => PALETA[idsCurso.indexOf(t.curso || "otros") % PALETA.length];

// Nivel de un tema: el id de su padre, o null si está en el mapa principal (o su padre ya no existe).
const nivelDe = (t) => (t?.padre && temaPorId[t.padre] && t.padre !== t.id ? t.padre : null);
const hijosDe = (id) => TEMAS.filter((t) => nivelDe(t) === id);
const descendientesDe = (id) => hijosDe(id).flatMap((h) => [h, ...descendientesDe(h.id)]);
// Cadena de niveles desde el principal hasta "id" (sin repetir, por si hubiera un ciclo).
function rutaHasta(id) {
  const ruta = [];
  for (let actual = id; actual && !ruta.includes(actual); actual = nivelDe(temaPorId[actual])) ruta.unshift(actual);
  return ruta;
}

// Todas las conexiones (para "Relacionados" y el chat, aunque estén en otro nivel).
let enlacesTodos = [];
function recalcularDatos() {
  cursoPorId = Object.fromEntries(CURSOS.map((c) => [c.id, c]));
  idsCurso = [...new Set(TEMAS.map((t) => t.curso || "otros"))];
  temaPorId = Object.fromEntries(TEMAS.map((t) => [t.id, t]));
  enlacesTodos = [];
  const vistos = new Set();
  TEMAS.forEach((t) =>
    (t.conexiones || []).forEach((otro) => {
      const clave = [t.id, otro].sort().join("|");
      if (temaPorId[otro] && otro !== t.id && !vistos.has(clave)) {
        vistos.add(clave);
        enlacesTodos.push({ a: t.id, b: otro });
      }
    })
  );
}
recalcularDatos();
const vecinos = (id) =>
  enlacesTodos.flatMap((e) => (e.a === id ? [e.b] : e.b === id ? [e.a] : []));

// ---------- Dibujo ----------
const capa = document.createElementNS(NS, "g");
const capaEnlaces = document.createElementNS(NS, "g");
const capaNodos = document.createElementNS(NS, "g");
capa.append(capaEnlaces, capaNodos);
svg.append(capa);

// Brillo para los nodos
svg.insertAdjacentHTML(
  "afterbegin",
  `<defs><filter id="brillo" x="-50%" y="-50%" width="200%" height="200%">
     <feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
   </filter></defs>`
);

// Lo que se ve en el nivel actual
let nivel = null; // null = mapa principal; si no, id del tema cuyo submapa se ve
let nodos = [];
let nodoPorId = {};
let enlaces = [];

// mantenerPosiciones: al redibujar el mismo nivel (por ejemplo, después de guardar
// en modo edición), los nodos que ya estaban se quedan donde estaban.
function construirNivel(id, mantenerPosiciones = false) {
  const antes = mantenerPosiciones && id === nivel ? nodoPorId : {};
  nivel = id;
  capaEnlaces.replaceChildren();
  capaNodos.replaceChildren();

  const visibles = TEMAS.filter((t) => nivelDe(t) === id);
  const ids = new Set(visibles.map((t) => t.id));
  enlaces = enlacesTodos.filter((e) => ids.has(e.a) && ids.has(e.b)).map((e) => ({ ...e }));
  const grado = (tid) => enlaces.filter((e) => e.a === tid || e.b === tid).length;

  // Posición inicial en círculo
  nodos = visibles.map((t, i) => {
    const ang = (i / visibles.length) * Math.PI * 2;
    const radio = visibles.length > 1 ? 220 : 0;
    const previo = antes[t.id] || Edicion?.posicionNueva(t.id);
    return {
      tema: t,
      x: previo ? previo.x : Math.cos(ang) * radio,
      y: previo ? previo.y : Math.sin(ang) * radio,
      vx: 0, vy: 0, r: 16 + grado(t.id) * 4, hijos: hijosDe(t.id).length,
    };
  });
  nodoPorId = Object.fromEntries(nodos.map((n) => [n.tema.id, n]));

  enlaces.forEach((e) => {
    e.linea = document.createElementNS(NS, "line");
    e.linea.setAttribute("class", "enlace");
    capaEnlaces.append(e.linea);
  });
  nodos.forEach(dibujarNodo);

  energia = mantenerPosiciones ? 0.3 : 1;
  pintarMigas();
  document.getElementById("buscar").dispatchEvent(new Event("input"));

  // El nivel queda en la URL (?mapa=id) para poder volver a él.
  const url = new URL(location.href);
  if (id) url.searchParams.set("mapa", id);
  else url.searchParams.delete("mapa");
  history.replaceState(null, "", url);
}

function dibujarNodo(n) {
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", n.hijos ? "nodo con-submapa" : "nodo");
  g.setAttribute("tabindex", "0");
  g.setAttribute("role", "button");
  const titulo = traducido(n.tema, "titulo");
  const ayudaSubmapa = n.hijos ? traducir("mapa.tiene-submapa", { n: n.hijos }) : "";
  g.setAttribute("aria-label", n.hijos ? `${titulo}. ${ayudaSubmapa}` : titulo);

  // Los temas con submapa llevan un anillo punteado alrededor.
  if (n.hijos) {
    const anillo = document.createElementNS(NS, "circle");
    anillo.setAttribute("class", "anillo");
    anillo.setAttribute("r", n.r + 8);
    const ayuda = document.createElementNS(NS, "title");
    ayuda.textContent = ayudaSubmapa;
    g.append(ayuda, anillo);
  }

  const c = document.createElementNS(NS, "circle");
  c.setAttribute("r", n.r);
  c.setAttribute("fill", colorDe(n.tema));
  c.setAttribute("filter", "url(#brillo)");

  const txt = document.createElementNS(NS, "text");
  txt.textContent = titulo;
  txt.setAttribute("y", n.r + (n.hijos ? 26 : 18));

  g.append(c, txt);
  capaNodos.append(g);
  n.g = g;
  if (temaAbierto?.id === n.tema.id) g.classList.add("seleccionado");

  g.addEventListener("pointerdown", (ev) => empezarArrastre(ev, n));
  g.addEventListener("mouseenter", () => resaltar(n.tema.id));
  g.addEventListener("mouseleave", () => resaltar(null));
  g.addEventListener("dblclick", () => n.hijos && irA(n.tema.id, "entrar"));
  g.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") abrirTema(n.tema.id);
    else Edicion?.teclaNodo(ev, n);
  });
  // Menú con las acciones de edición (solo en modo edición).
  g.addEventListener("contextmenu", (ev) => Edicion?.menuNodo(ev, n));
}

function resaltar(id) {
  const cerca = id ? new Set([id, ...vecinos(id)]) : null;
  nodos.forEach((n) => n.g.classList.toggle("apagado", !!cerca && !cerca.has(n.tema.id)));
  enlaces.forEach((e) =>
    e.linea.classList.toggle("activo", !!id && (e.a === id || e.b === id))
  );
}

// ---------- Migas de pan (Mapa principal › Tema › Subtema) ----------
function pintarMigas() {
  const migas = document.getElementById("migas");
  migas.hidden = !nivel;
  if (!nivel) return migas.replaceChildren();
  const ruta = rutaHasta(nivel);
  const boton = (texto, destino) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = texto;
    b.addEventListener("click", () => irA(destino, "salir"));
    return b;
  };
  const partes = [boton(traducir("mapa.principal"), null)];
  ruta.forEach((id, i) => {
    const titulo = traducido(temaPorId[id], "titulo");
    partes.push(Object.assign(document.createElement("span"), { className: "separador", textContent: "›" }));
    if (i === ruta.length - 1) {
      partes.push(Object.assign(document.createElement("strong"), { textContent: titulo }));
    } else {
      partes.push(boton(titulo, id));
    }
  });
  migas.replaceChildren(...partes);
}

// ---------- Simulación de fuerzas ----------
let energia = 1;
function paso() {
  if (energia > 0.002) {
    for (let i = 0; i < nodos.length; i++) {
      for (let j = i + 1; j < nodos.length; j++) {
        const a = nodos[i], b = nodos[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy || 0.01;
        const f = 14000 / d2; // repulsión
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        a.vx -= dx * f; a.vy -= dy * f;
        b.vx += dx * f; b.vy += dy * f;
      }
    }
    enlaces.forEach((e) => {
      const a = nodoPorId[e.a], b = nodoPorId[e.b];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = (d - 170) * 0.02; // resorte
      a.vx += (dx / d) * f; a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
    });
    nodos.forEach((n) => {
      n.vx -= n.x * 0.004; // gravedad al centro
      n.vy -= n.y * 0.004;
      if (n !== arrastrado) {
        n.x += n.vx * energia;
        n.y += n.vy * energia;
      }
      n.vx *= 0.6;
      n.vy *= 0.6;
    });
    energia *= 0.985;
  }
  dibujar();
  requestAnimationFrame(paso);
}

function dibujar() {
  enlaces.forEach((e) => {
    const a = nodoPorId[e.a], b = nodoPorId[e.b];
    e.linea.setAttribute("x1", a.x); e.linea.setAttribute("y1", a.y);
    e.linea.setAttribute("x2", b.x); e.linea.setAttribute("y2", b.y);
  });
  nodos.forEach((n) => n.g.setAttribute("transform", `translate(${n.x},${n.y})`));
  capa.setAttribute("transform", `translate(${vista.x},${vista.y}) scale(${vista.k})`);
}

// ---------- Zoom, desplazamiento y arrastre ----------
const vista = { x: innerWidth / 2, y: innerHeight / 2, k: 1 };
let arrastrado = null;
let moviendoFondo = null;
let seMovio = false;
let inicioArrastre = null; // dónde empezó el toque, para distinguir un toque de un arrastre

function aMundo(ev) {
  return { x: (ev.clientX - vista.x) / vista.k, y: (ev.clientY - vista.y) / vista.k };
}

function empezarArrastre(ev, n) {
  ev.stopPropagation();
  if (ev.button !== 0 || pellizco) return;
  if (Edicion?.empezarConexion(ev, n)) return; // Shift + arrastrar: conectar dos temas
  arrastrado = n;
  seMovio = false;
  // Un dedo siempre tiembla un poco: hasta pasar este margen (en píxeles de pantalla) cuenta como toque.
  inicioArrastre = { x: ev.clientX, y: ev.clientY, margen: ev.pointerType === "touch" ? 10 : 4 };
  svg.setPointerCapture(ev.pointerId);
}

svg.addEventListener("pointerdown", (ev) => {
  if (ev.button !== 0 || pellizco) return;
  moviendoFondo = { x: ev.clientX - vista.x, y: ev.clientY - vista.y };
  svg.setPointerCapture(ev.pointerId);
});

// Pellizco con dos dedos (móvil). Se escucha en captura para enterarse también
// de los dedos que caen sobre un nodo, que cortan la propagación.
const dedos = new Map(); // pointerId -> { x, y }
let pellizco = null; // { d, k, mundo, hecho }

function centroYDistancia() {
  const [a, b] = [...dedos.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
}

svg.addEventListener(
  "pointerdown",
  (ev) => {
    if (ev.pointerType !== "touch") return;
    dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (dedos.size !== 2) return;
    svg.setPointerCapture(ev.pointerId);
    arrastrado = null; // el primer dedo deja de arrastrar o mover el fondo
    moviendoFondo = null;
    const c = centroYDistancia();
    pellizco = { d: c.d, k: vista.k, mundo: aMundo({ clientX: c.x, clientY: c.y }), hecho: false };
  },
  true
);

svg.addEventListener("pointermove", (ev) => {
  if (dedos.has(ev.pointerId)) dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (pellizco) {
    if (dedos.size < 2 || pellizco.hecho || transicion) return;
    const c = centroYDistancia();
    const k = Math.min(4, Math.max(0.3, (pellizco.k * c.d) / pellizco.d));
    const acercando = k > vista.k;
    vista.k = k;
    vista.x = c.x - pellizco.mundo.x * k; // el punto entre los dedos sigue debajo de ellos
    vista.y = c.y - pellizco.mundo.y * k;
    if (cambiarNivelPorZoom(acercando, { clientX: c.x, clientY: c.y })) pellizco.hecho = true;
    return;
  }
  if (arrastrado) {
    if (!seMovio && Math.hypot(ev.clientX - inicioArrastre.x, ev.clientY - inicioArrastre.y) <= inicioArrastre.margen) return;
    seMovio = true;
    const p = aMundo(ev);
    arrastrado.x = p.x;
    arrastrado.y = p.y;
    energia = Math.max(energia, 0.3);
  } else if (moviendoFondo) {
    vista.x = ev.clientX - moviendoFondo.x;
    vista.y = ev.clientY - moviendoFondo.y;
  }
});

function soltarPuntero(ev) {
  dedos.delete(ev.pointerId);
  if (pellizco) {
    if (dedos.size === 0) pellizco = null; // no abrir temas ni mover hasta levantar ambos dedos
    return;
  }
  if (ev.type === "pointerup" && arrastrado && !seMovio)
    Edicion?.clicEnNodo(arrastrado) || abrirTema(arrastrado.tema.id);
  arrastrado = null;
  moviendoFondo = null;
}
svg.addEventListener("pointerup", soltarPuntero);
svg.addEventListener("pointercancel", soltarPuntero);

// Entra al submapa o sube un nivel si el zoom pasó el umbral. Devuelve true si cambió.
function cambiarNivelPorZoom(acercando, punto) {
  if (acercando && vista.k >= ZOOM_ENTRAR) {
    const destino = nodoConSubmapaCerca(punto);
    if (destino) return irA(destino.tema.id, "entrar"), true;
  } else if (!acercando && vista.k <= ZOOM_SALIR && nivel) {
    return irA(nivelDe(temaPorId[nivel]), "salir"), true;
  }
  return false;
}

svg.addEventListener(
  "wheel",
  (ev) => {
    ev.preventDefault();
    if (transicion) return;
    const factor = ev.deltaY < 0 ? 1.1 : 0.9;
    const k = Math.min(4, Math.max(0.3, vista.k * factor));
    vista.x = ev.clientX - ((ev.clientX - vista.x) * k) / vista.k;
    vista.y = ev.clientY - ((ev.clientY - vista.y) * k) / vista.k;
    vista.k = k;
    cambiarNivelPorZoom(ev.deltaY < 0, ev);
  },
  { passive: false }
);

// El nodo con submapa bajo el cursor o, si no hay, el más cercano al centro de la pantalla.
function nodoConSubmapaCerca(ev) {
  const conSubmapa = nodos.filter((n) => n.hijos);
  const cerca = (p, margen) =>
    conSubmapa
      .map((n) => ({ n, d: Math.hypot(n.x - p.x, n.y - p.y) }))
      .filter(({ n, d }) => d <= n.r + margen)
      .sort((a, b) => a.d - b.d)[0]?.n;
  const centro = { x: (innerWidth / 2 - vista.x) / vista.k, y: (innerHeight / 2 - vista.y) / vista.k };
  return cerca(aMundo(ev), 30) || cerca(centro, 120 / vista.k);
}

// ---------- Cambiar de nivel con animación ----------
let transicion = false;
let pendiente; // nivel pedido mientras había una animación en curso

function animar(ms, alPaso) {
  return new Promise((listo) => {
    const inicio = performance.now();
    const cuadro = (ahora) => {
      const p = Math.min(1, (ahora - inicio) / ms);
      alPaso(p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2); // suave al empezar y al terminar
      p < 1 ? requestAnimationFrame(cuadro) : listo();
    };
    requestAnimationFrame(cuadro);
  });
}

// Centra la cámara en el punto (cx, cy) del mundo con zoom k.
// centroX, centroY: punto de la pantalla donde queda (por defecto, el centro).
function centrarEn(cx, cy, k, centroX = innerWidth / 2, centroY = innerHeight / 2) {
  vista.k = k;
  vista.x = centroX - cx * k;
  vista.y = centroY - cy * k;
}

// modo: "entrar" (zoom hacia el nodo), "salir" (zoom hacia afuera) o "directo" (sin animación).
async function irA(destino, modo = "directo") {
  destino = destino || null;
  if (transicion) {
    pendiente = destino; // se aplica al terminar la animación actual
    return;
  }
  if (destino === nivel) return;
  if (destino && !hijosDe(destino).length) return;
  const anterior = nivel;
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (sinMovimiento) modo = "directo";

  if (modo === "directo") {
    construirNivel(destino);
    centrarEn(0, 0, 1);
    return;
  }

  transicion = true;
  // 1) Acercarse al nodo (o alejarse) mientras el mapa actual se desvanece.
  const desde = { ...vista };
  const foco = modo === "entrar" ? nodoPorId[destino] : null;
  const c = foco || { x: (innerWidth / 2 - desde.x) / desde.k, y: (innerHeight / 2 - desde.y) / desde.k };
  const kFin = modo === "entrar" ? 9 : desde.k * 0.4;
  await animar(350, (e) => {
    centrarEn(c.x, c.y, desde.k + (kFin - desde.k) * e);
    svg.style.opacity = 1 - e;
  });

  // 2) Dibujar el otro nivel y llegar a la vista normal mientras aparece.
  construirNivel(destino);
  const volverA = modo === "salir" ? nodoPorId[rutaHasta(anterior)[rutaHasta(destino).length]] : null;
  const kIni = modo === "entrar" ? 0.3 : 3;
  const c0 = volverA ? { x: volverA.x, y: volverA.y } : { x: 0, y: 0 };
  await animar(420, (e) => {
    centrarEn(c0.x * (1 - e), c0.y * (1 - e), kIni + (1 - kIni) * e);
    svg.style.opacity = e;
  });
  svg.style.opacity = "";
  transicion = false;
  if (pendiente !== undefined) {
    const siguiente = pendiente;
    pendiente = undefined;
    irA(siguiente);
  }
}

// ---------- Leyenda y buscador ----------
const leyenda = document.getElementById("leyenda");
function pintarLeyenda() {
  leyenda.replaceChildren(
    ...idsCurso.map((id, i) => {
      const item = document.createElement("span");
      item.innerHTML = `<i style="background:${PALETA[i % PALETA.length]}"></i>`;
      item.append(traducido(cursoPorId[id], "titulo") || traducir("mapa.otros"));
      return item;
    })
  );
}
pintarLeyenda();

// Un nodo queda encendido si coincide él o algún tema de su submapa.
const textoDe = (t) =>
  [t.titulo, t.tituloEn, ...(t.etiquetas || []), ...(t.etiquetasEn || []), cursoPorId[t.curso]?.titulo, cursoPorId[t.curso]?.tituloEn]
    .join(" ")
    .toLowerCase();
document.getElementById("buscar").addEventListener("input", (ev) => {
  const q = ev.target.value.trim().toLowerCase();
  if (ev.isTrusted) busquedaCerrada = false; // solo si lo escribió el usuario
  nodos.forEach((n) => {
    const coincide = [n.tema, ...descendientesDe(n.tema.id)].some((t) => textoDe(t).includes(q));
    n.g.classList.toggle("apagado", !!q && !coincide);
  });
  pintarArbol(q);
});

// ---------- Panel de resultados: árbol de niveles cuyas hojas son los temas encontrados ----------
const panelBusqueda = document.getElementById("panel-busqueda");
const arbolBusqueda = document.getElementById("arbol-busqueda");
let busquedaCerrada = false;
let resultadoActivo = null;

function pintarArbol(q) {
  panelBusqueda.hidden = !q || busquedaCerrada;
  document.body.classList.toggle("con-busqueda", !panelBusqueda.hidden);
  if (!q) return arbolBusqueda.replaceChildren();

  const resultados = new Set(TEMAS.filter((t) => textoDe(t).includes(q)).map((t) => t.id));
  const mostrar = new Set([...resultados].flatMap((id) => rutaHasta(id))); // resultados y sus padres
  document.getElementById("busqueda-titulo").textContent = traducir("mapa.resultados", { n: resultados.size });
  if (!resultados.size) {
    return arbolBusqueda.replaceChildren(
      Object.assign(document.createElement("p"), { className: "ayuda", textContent: traducir("mapa.sin-resultados") })
    );
  }

  const boton = (texto, clase, alClic, color) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = clase;
    if (color) b.innerHTML = `<i style="background:${color}"></i>`;
    b.append(texto);
    b.addEventListener("click", alClic);
    return b;
  };
  // "vistos" evita vueltas infinitas si hubiera un ciclo de padres.
  const rama = (padre, vistos) => {
    const ul = document.createElement("ul");
    TEMAS.filter((t) => nivelDe(t) === padre && mostrar.has(t.id) && !vistos.has(t.id)).forEach((t) => {
      const li = document.createElement("li");
      const b = boton(traducido(t, "titulo"), resultados.has(t.id) ? "resultado" : "camino", () => irANodo(t.id), colorDe(t));
      b.classList.toggle("activo", t.id === resultadoActivo);
      li.append(b);
      const sub = rama(t.id, new Set([...vistos, t.id]));
      if (sub.children.length) li.append(sub);
      ul.append(li);
    });
    return ul;
  };

  const raiz = document.createElement("ul");
  const li = document.createElement("li");
  li.append(boton(traducir("mapa.principal"), "camino raiz", () => irA(null, "salir")), rama(null, new Set()));
  raiz.append(li);
  arbolBusqueda.replaceChildren(raiz);
}

// Va al nivel donde está el tema, centra la cámara en su nodo y lo hace destellar.
async function irANodo(id) {
  const t = temaPorId[id];
  if (!t || transicion) return;
  resultadoActivo = id;
  if (nivelDe(t) !== nivel) await irA(nivelDe(t));
  else pintarArbol(document.getElementById("buscar").value.trim().toLowerCase());
  const n = nodoPorId[id];
  if (!n) return;

  nodos.forEach((m) => m.g.classList.remove("encontrado"));
  void n.g.getBoundingClientRect(); // reinicia la animación si se vuelve a pedir el mismo nodo
  n.g.classList.add("encontrado");

  // Se centra en la parte del mapa que no tapa el panel de resultados.
  const centroX = (innerWidth - (panelBusqueda.hidden ? 0 : panelBusqueda.offsetWidth + 16)) / 2;
  const desde = { ...vista };
  const c0 = { x: (centroX - desde.x) / desde.k, y: (innerHeight / 2 - desde.y) / desde.k };
  const k = Math.min(2, Math.max(1.3, desde.k));
  const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 550;
  await animar(ms, (e) =>
    centrarEn(c0.x + (n.x - c0.x) * e, c0.y + (n.y - c0.y) * e, desde.k + (k - desde.k) * e, centroX)
  );
}

document.getElementById("cerrar-busqueda").addEventListener("click", () => {
  busquedaCerrada = true;
  pintarArbol("");
});
// Al volver al buscador con texto, el panel reaparece.
document.getElementById("buscar").addEventListener("focus", (ev) => {
  busquedaCerrada = false;
  pintarArbol(ev.target.value.trim().toLowerCase());
});

// ---------- Panel del tema ----------
const panel = document.getElementById("panel");
// En pantallas angostas el panel es una hoja que sube desde abajo (ver conocimiento.css).
const enHoja = () => matchMedia("(max-width: 640px)").matches;

// Con la hoja abierta, lleva el tema al centro del trozo de mapa que queda visible arriba.
function enfocarSobreHoja(id) {
  const n = nodoPorId[id];
  if (!enHoja() || !n || transicion) return;
  const arriba = document.querySelector(".barra-superior").getBoundingClientRect().bottom;
  const centroY = (arriba + innerHeight - panel.offsetHeight) / 2;
  const desde = { ...vista };
  const c0 = { x: (innerWidth / 2 - desde.x) / desde.k, y: (centroY - desde.y) / desde.k };
  const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 350;
  animar(ms, (e) => centrarEn(c0.x + (n.x - c0.x) * e, c0.y + (n.y - c0.y) * e, desde.k, innerWidth / 2, centroY));
}
let temaAbierto = null;
let apuntesAbiertos = "";

async function abrirTema(id) {
  const t = temaPorId[id];
  if (!t) return;
  temaAbierto = t;
  if (nivelDe(t) !== nivel) irA(nivelDe(t));
  history.replaceState(null, "", `#${id}`);
  nodos.forEach((n) => n.g.classList.toggle("seleccionado", n.tema.id === id));

  document.getElementById("panel-curso").textContent = traducido(cursoPorId[t.curso], "titulo") || "";
  const etiquetas = document.getElementById("panel-etiquetas");
  etiquetas.replaceChildren(
    ...(traducido(t, "etiquetas") || []).map((e) => Object.assign(document.createElement("span"), { textContent: e }))
  );

  const verSubmapa = document.getElementById("ver-submapa");
  const cuantos = hijosDe(id).length;
  verSubmapa.hidden = !cuantos;
  verSubmapa.textContent = traducir("mapa.ver-submapa", { n: cuantos });
  verSubmapa.onclick = () => irA(id, nodoPorId[id] ? "entrar" : "directo");
  const rel = document.getElementById("panel-relacionados");
  rel.replaceChildren(
    ...vecinos(id).map((v) => {
      const b = document.createElement("button");
      b.textContent = traducido(temaPorId[v], "titulo");
      b.addEventListener("click", () => abrirTema(v));
      return b;
    })
  );

  const contenido = document.getElementById("panel-contenido");
  contenido.innerHTML = `<h2>${escapar(traducido(t, "titulo"))}</h2><p class="ayuda">${traducir("mapa.cargando")}</p>`;
  restaurarPanel();
  if (nivelDe(t) === nivel) enfocarSobreHoja(id);

  Edicion?.alAbrirTema(t);

  try {
    // En inglés se usan los apuntes en inglés si existen; si no, los originales.
    // En modo edición se leen de GitHub (lo publicado tarda 1 o 2 minutos en actualizarse).
    const leer = async (ruta) => {
      const fresco = await Edicion?.leerApuntes(ruta);
      if (typeof fresco === "string") return fresco;
      const res = await fetch(ruta);
      if (!res.ok) throw new Error(res.status);
      return res.text();
    };
    let texto = IDIOMA === "en" && t.archivoEn ? await leer(t.archivoEn).catch(() => null) : null;
    apuntesAbiertos = texto ?? (await leer(t.archivo));
    if (temaAbierto !== t) return;
    const html = markdownAHtml(apuntesAbiertos);
    // Si el .md empieza con "# Título", se usa ese título en el panel.
    contenido.innerHTML = /^<h2>/.test(html) ? html : `<h2>${escapar(traducido(t, "titulo"))}</h2>${html}`;
  } catch {
    apuntesAbiertos = "";
    contenido.innerHTML =
      `<h2>${escapar(traducido(t, "titulo"))}</h2><p class="ayuda">${traducir("mapa.error-apuntes", { archivo: escapar(t.archivo) })}</p>`;
  }

  document.dispatchEvent(new CustomEvent("tema-abierto", { detail: { tema: t } }));
}

// Minimizar: el panel se esconde pero el tema y su chat quedan como estaban.
const pestana = document.getElementById("pestana");

function restaurarPanel() {
  panel.classList.add("abierto");
  panel.setAttribute("aria-hidden", "false");
  pestana.hidden = true;
}

function minimizarPanel() {
  if (!temaAbierto) return;
  panel.classList.remove("abierto");
  panel.setAttribute("aria-hidden", "true");
  document.getElementById("pestana-titulo").textContent = traducido(temaAbierto, "titulo");
  pestana.hidden = false;
}

document.getElementById("minimizar").addEventListener("click", minimizarPanel);
pestana.addEventListener("click", restaurarPanel);

function cerrarPanel() {
  pestana.hidden = true;
  panel.classList.remove("abierto");
  panel.setAttribute("aria-hidden", "true");
  nodos.forEach((n) => n.g.classList.remove("seleccionado"));
  temaAbierto = null;
  history.replaceState(null, "", location.pathname + location.search);
}

document.getElementById("cerrar").addEventListener("click", cerrarPanel);
// Escape minimiza (no se pierde nada).
document.addEventListener("keydown", (ev) => ev.key === "Escape" && !Edicion?.ocupado() && minimizarPanel());

// Lo usa el chat para saber de qué tema se habla.
window.temaActual = () =>
  temaAbierto && {
    id: temaAbierto.id,
    titulo: traducido(temaAbierto, "titulo"),
    curso: traducido(cursoPorId[temaAbierto.curso], "titulo") || "",
    relacionados: vecinos(temaAbierto.id).map((v) => traducido(temaPorId[v], "titulo")),
    apuntes: apuntesAbiertos,
  };

addEventListener("resize", () => {
  vista.x = innerWidth / 2;
  vista.y = innerHeight / 2;
});

const nivelInicial = new URLSearchParams(location.search).get("mapa");
construirNivel(nivelInicial && hijosDe(nivelInicial).length ? nivelInicial : null);
requestAnimationFrame(paso);
if (location.hash) abrirTema(decodeURIComponent(location.hash.slice(1)));

// ---------- Cambiar el ancho del panel arrastrando su borde ----------
(() => {
  const tirador = document.getElementById("tirador");
  const CLAVE = "ancho-panel";
  const CLAVE_ALTO = "alto-hoja"; // en móvil el borde de arriba cambia la altura de la hoja
  const MIN = 320;
  const max = () => Math.max(MIN, innerWidth * 0.9);
  const aplicar = (px) => {
    const ancho = Math.round(Math.min(max(), Math.max(MIN, px)));
    panel.style.width = `${ancho}px`;
    return ancho;
  };
  const aplicarAlto = (px) => {
    const alto = Math.round(Math.min(innerHeight * 0.92, Math.max(innerHeight * 0.3, px)));
    panel.style.setProperty("--alto-hoja", `${alto}px`);
    return alto;
  };
  const orientar = () => tirador.setAttribute("aria-orientation", enHoja() ? "horizontal" : "vertical");

  const guardado = Number(localStorage.getItem(CLAVE));
  if (guardado) aplicar(guardado);
  const altoGuardado = Number(localStorage.getItem(CLAVE_ALTO));
  if (altoGuardado) aplicarAlto(altoGuardado);
  orientar();

  tirador.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    tirador.setPointerCapture(ev.pointerId);
    panel.classList.add("redimensionando");
  });
  tirador.addEventListener("pointermove", (ev) => {
    if (!panel.classList.contains("redimensionando")) return;
    if (enHoja()) aplicarAlto(innerHeight - ev.clientY);
    else aplicar(innerWidth - ev.clientX);
  });
  const soltar = () => {
    if (!panel.classList.contains("redimensionando")) return;
    panel.classList.remove("redimensionando");
    if (enHoja()) {
      if (panel.offsetHeight) localStorage.setItem(CLAVE_ALTO, panel.offsetHeight);
      enfocarSobreHoja(temaAbierto?.id);
    } else if (panel.style.width) localStorage.setItem(CLAVE, parseInt(panel.style.width, 10));
  };
  tirador.addEventListener("pointerup", soltar);
  tirador.addEventListener("pointercancel", soltar);

  // Doble clic: vuelve al tamaño normal.
  tirador.addEventListener("dblclick", () => {
    if (enHoja()) {
      panel.style.removeProperty("--alto-hoja");
      localStorage.removeItem(CLAVE_ALTO);
    } else {
      panel.style.width = "";
      localStorage.removeItem(CLAVE);
    }
  });

  // Con el teclado: flechas izquierda/derecha (o arriba/abajo en la hoja).
  tirador.addEventListener("keydown", (ev) => {
    if (enHoja()) {
      if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
      ev.preventDefault();
      localStorage.setItem(CLAVE_ALTO, aplicarAlto(panel.offsetHeight + (ev.key === "ArrowUp" ? 40 : -40)));
      return;
    }
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    const ancho = aplicar(panel.offsetWidth + (ev.key === "ArrowLeft" ? 30 : -30));
    localStorage.setItem(CLAVE, ancho);
  });

  addEventListener("resize", () => {
    orientar();
    if (panel.style.width) aplicar(parseInt(panel.style.width, 10));
    const alto = Number(localStorage.getItem(CLAVE_ALTO));
    if (alto) aplicarAlto(alto);
  });
})();

// Abrir un tema al cambiar el #enlace de la URL (por ejemplo, con atrás/adelante).
addEventListener("hashchange", () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && id !== temaAbierto?.id) abrirTema(id);
});
