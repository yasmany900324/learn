// "What I Know": mapa de temas como una red de nodos conectados.
// Sin librerías: simulación de fuerzas sencilla dibujada en SVG.

const svg = document.getElementById("grafo");
const NS = "http://www.w3.org/2000/svg";
const PALETA = ["#a685ff", "#4fd1c5", "#f6ad55", "#f687b3", "#68d391", "#63b3ed", "#fc8181", "#faf089"];

// ---------- Datos ----------
const cursoPorId = Object.fromEntries(CURSOS.map((c) => [c.id, c]));
const idsCurso = [...new Set(TEMAS.map((t) => t.curso || "otros"))];
const colorDe = (t) => PALETA[idsCurso.indexOf(t.curso || "otros") % PALETA.length];

const temaPorId = Object.fromEntries(TEMAS.map((t) => [t.id, t]));
const enlaces = [];
const vistos = new Set();
TEMAS.forEach((t) =>
  (t.conexiones || []).forEach((otro) => {
    const clave = [t.id, otro].sort().join("|");
    if (temaPorId[otro] && !vistos.has(clave)) {
      vistos.add(clave);
      enlaces.push({ a: t.id, b: otro });
    }
  })
);
const vecinos = (id) =>
  enlaces.flatMap((e) => (e.a === id ? [e.b] : e.b === id ? [e.a] : []));

// ---------- Nodos con posición inicial en círculo ----------
const nodos = TEMAS.map((t, i) => {
  const ang = (i / TEMAS.length) * Math.PI * 2;
  const grado = vecinos(t.id).length;
  return { tema: t, x: Math.cos(ang) * 220, y: Math.sin(ang) * 220, vx: 0, vy: 0, r: 16 + grado * 4 };
});
const nodoPorId = Object.fromEntries(nodos.map((n) => [n.tema.id, n]));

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

enlaces.forEach((e) => {
  e.linea = document.createElementNS(NS, "line");
  e.linea.setAttribute("class", "enlace");
  capaEnlaces.append(e.linea);
});

nodos.forEach((n) => {
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "nodo");
  g.setAttribute("tabindex", "0");
  g.setAttribute("role", "button");
  g.setAttribute("aria-label", traducido(n.tema, "titulo"));

  const c = document.createElementNS(NS, "circle");
  c.setAttribute("r", n.r);
  c.setAttribute("fill", colorDe(n.tema));
  c.setAttribute("filter", "url(#brillo)");

  const txt = document.createElementNS(NS, "text");
  txt.textContent = traducido(n.tema, "titulo");
  txt.setAttribute("y", n.r + 18);

  g.append(c, txt);
  capaNodos.append(g);
  n.g = g;

  g.addEventListener("pointerdown", (ev) => empezarArrastre(ev, n));
  g.addEventListener("mouseenter", () => resaltar(n.tema.id));
  g.addEventListener("mouseleave", () => resaltar(null));
  g.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") abrirTema(n.tema.id);
  });
});

function resaltar(id) {
  const cerca = id ? new Set([id, ...vecinos(id)]) : null;
  nodos.forEach((n) => n.g.classList.toggle("apagado", !!cerca && !cerca.has(n.tema.id)));
  enlaces.forEach((e) =>
    e.linea.classList.toggle("activo", !!id && (e.a === id || e.b === id))
  );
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

function aMundo(ev) {
  return { x: (ev.clientX - vista.x) / vista.k, y: (ev.clientY - vista.y) / vista.k };
}

function empezarArrastre(ev, n) {
  ev.stopPropagation();
  arrastrado = n;
  seMovio = false;
  svg.setPointerCapture(ev.pointerId);
}

svg.addEventListener("pointerdown", (ev) => {
  moviendoFondo = { x: ev.clientX - vista.x, y: ev.clientY - vista.y };
  svg.setPointerCapture(ev.pointerId);
});

svg.addEventListener("pointermove", (ev) => {
  if (arrastrado) {
    const p = aMundo(ev);
    if (Math.hypot(p.x - arrastrado.x, p.y - arrastrado.y) > 2) seMovio = true;
    arrastrado.x = p.x;
    arrastrado.y = p.y;
    energia = Math.max(energia, 0.3);
  } else if (moviendoFondo) {
    vista.x = ev.clientX - moviendoFondo.x;
    vista.y = ev.clientY - moviendoFondo.y;
  }
});

svg.addEventListener("pointerup", () => {
  if (arrastrado && !seMovio) abrirTema(arrastrado.tema.id);
  arrastrado = null;
  moviendoFondo = null;
});

svg.addEventListener(
  "wheel",
  (ev) => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.1 : 0.9;
    const k = Math.min(3, Math.max(0.3, vista.k * factor));
    vista.x = ev.clientX - ((ev.clientX - vista.x) * k) / vista.k;
    vista.y = ev.clientY - ((ev.clientY - vista.y) * k) / vista.k;
    vista.k = k;
  },
  { passive: false }
);

// ---------- Leyenda y buscador ----------
const leyenda = document.getElementById("leyenda");
idsCurso.forEach((id, i) => {
  const item = document.createElement("span");
  item.innerHTML = `<i style="background:${PALETA[i % PALETA.length]}"></i>`;
  item.append(traducido(cursoPorId[id], "titulo") || traducir("mapa.otros"));
  leyenda.append(item);
});

document.getElementById("buscar").addEventListener("input", (ev) => {
  const q = ev.target.value.trim().toLowerCase();
  nodos.forEach((n) => {
    const t = n.tema;
    const texto = [t.titulo, t.tituloEn, ...(t.etiquetas || []), ...(t.etiquetasEn || []), cursoPorId[t.curso]?.titulo, cursoPorId[t.curso]?.tituloEn].join(" ").toLowerCase();
    n.g.classList.toggle("apagado", !!q && !texto.includes(q));
  });
});

// ---------- Panel del tema ----------
const panel = document.getElementById("panel");
let temaAbierto = null;
let apuntesAbiertos = "";

async function abrirTema(id) {
  const t = temaPorId[id];
  if (!t) return;
  temaAbierto = t;
  history.replaceState(null, "", `#${id}`);
  nodos.forEach((n) => n.g.classList.toggle("seleccionado", n.tema.id === id));

  document.getElementById("panel-curso").textContent = traducido(cursoPorId[t.curso], "titulo") || "";
  const etiquetas = document.getElementById("panel-etiquetas");
  etiquetas.replaceChildren(
    ...(traducido(t, "etiquetas") || []).map((e) => Object.assign(document.createElement("span"), { textContent: e }))
  );

  document.getElementById("editar-tema").href = `editor.html#tema=${encodeURIComponent(id)}`;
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

  try {
    // En inglés se usan los apuntes en inglés si existen; si no, los originales.
    let res = IDIOMA === "en" && t.archivoEn ? await fetch(t.archivoEn).catch(() => null) : null;
    if (!res?.ok) res = await fetch(t.archivo);
    if (!res.ok) throw new Error(res.status);
    apuntesAbiertos = await res.text();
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
document.addEventListener("keydown", (ev) => ev.key === "Escape" && minimizarPanel());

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

requestAnimationFrame(paso);
if (location.hash) abrirTema(decodeURIComponent(location.hash.slice(1)));

// ---------- Cambiar el ancho del panel arrastrando su borde ----------
(() => {
  const tirador = document.getElementById("tirador");
  const CLAVE = "ancho-panel";
  const MIN = 320;
  const max = () => Math.max(MIN, innerWidth * 0.9);
  const aplicar = (px) => {
    const ancho = Math.round(Math.min(max(), Math.max(MIN, px)));
    panel.style.width = `${ancho}px`;
    return ancho;
  };

  const guardado = Number(localStorage.getItem(CLAVE));
  if (guardado) aplicar(guardado);

  tirador.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    tirador.setPointerCapture(ev.pointerId);
    panel.classList.add("redimensionando");
  });
  tirador.addEventListener("pointermove", (ev) => {
    if (!panel.classList.contains("redimensionando")) return;
    aplicar(innerWidth - ev.clientX);
  });
  const soltar = () => {
    if (!panel.classList.contains("redimensionando")) return;
    panel.classList.remove("redimensionando");
    localStorage.setItem(CLAVE, parseInt(panel.style.width, 10));
  };
  tirador.addEventListener("pointerup", soltar);
  tirador.addEventListener("pointercancel", soltar);

  // Doble clic: vuelve al ancho normal.
  tirador.addEventListener("dblclick", () => {
    panel.style.width = "";
    localStorage.removeItem(CLAVE);
  });

  // Con el teclado: flechas izquierda/derecha.
  tirador.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    const ancho = aplicar(panel.offsetWidth + (ev.key === "ArrowLeft" ? 30 : -30));
    localStorage.setItem(CLAVE, ancho);
  });

  addEventListener("resize", () => panel.style.width && aplicar(parseInt(panel.style.width, 10)));
})();

// Abrir un tema al cambiar el #enlace de la URL (por ejemplo, con atrás/adelante).
addEventListener("hashchange", () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && id !== temaAbierto?.id) abrirTema(id);
});
