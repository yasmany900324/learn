// Chat sobre el tema abierto, usando la API de Claude desde el navegador.
//
// Seguridad: la clave de API se guarda SOLO en el localStorage de tu navegador.
// Nunca se escribe en el código ni se sube a GitHub. Quien use tu navegador
// podría verla, así que no la guardes en una computadora compartida.

const MODELO = "claude-opus-5-5";
const CLAVE_STORAGE = "anthropic-api-key";

const $ = (id) => document.getElementById(id);
const cajaClave = $("chat-clave");
const form = $("chat-form");
const pie = $("chat-pie");
const mensajes = $("chat-mensajes");
const pregunta = $("pregunta");
const enviar = $("enviar");

let historial = []; // conversación del tema abierto
let idTema = null;

// Cada tema guarda su conversación en este navegador.
const claveChat = (id) => `chat:${id}`;
function leerChat(id) {
  try {
    return JSON.parse(localStorage.getItem(claveChat(id))) || [];
  } catch {
    return [];
  }
}
function guardarChat(id, mensajesTema) {
  try {
    if (mensajesTema.length) localStorage.setItem(claveChat(id), JSON.stringify(mensajesTema));
    else localStorage.removeItem(claveChat(id));
  } catch {
    // Si el almacenamiento está lleno, la conversación sigue en memoria.
  }
}
const textoDe = (content) =>
  typeof content === "string"
    ? content
    : content.filter((b) => b.type === "text").map((b) => b.text).join("");

function pintarHistorial() {
  mensajes.replaceChildren();
  historial.forEach((m) => {
    if (m.role === "user") burbuja("usuario", textoDe(m.content));
    else pintarRespuesta(burbuja("claude"), textoDe(m.content));
  });
  $("nueva-conversacion").hidden = historial.length === 0;
}
let cliente = null;

function actualizarVista() {
  const hayClave = !!localStorage.getItem(CLAVE_STORAGE);
  cajaClave.hidden = hayClave;
  form.hidden = !hayClave;
  pie.hidden = !hayClave;
}

$("guardar-clave").addEventListener("click", () => {
  const valor = $("clave").value.trim();
  if (!valor) return;
  localStorage.setItem(CLAVE_STORAGE, valor);
  $("clave").value = "";
  cliente = null;
  actualizarVista();

// Si ya había un tema abierto antes de que cargara el chat, recupera su conversación.
const temaInicial = window.temaActual?.();
if (temaInicial) {
  idTema = temaInicial.id;
  historial = leerChat(idTema);
  pintarHistorial();
}
});

$("borrar-clave").addEventListener("click", () => {
  localStorage.removeItem(CLAVE_STORAGE);
  cliente = null;
  actualizarVista();

// Si ya había un tema abierto antes de que cargara el chat, recupera su conversación.
const temaInicial = window.temaActual?.();
if (temaInicial) {
  idTema = temaInicial.id;
  historial = leerChat(idTema);
  pintarHistorial();
}
});

// Al abrir un tema, se recupera su conversación.
document.addEventListener("tema-abierto", (ev) => {
  idTema = ev.detail.tema.id;
  historial = leerChat(idTema);
  pintarHistorial();
});

$("nueva-conversacion").addEventListener("click", () => {
  if (!idTema) return;
  historial = [];
  guardarChat(idTema, historial);
  pintarHistorial();
});

// Quita bloques de razonamiento que a veces se cuelan en el texto visible.
function limpiar(texto) {
  return texto
    .replace(/<(reasoning|thinking)>[\s\S]*?(<\/\1>|$)/g, "")
    .trimStart();
}

function pintarRespuesta(div, texto) {
  div.innerHTML = markdownAHtml(limpiar(texto)) || "…";
}

function burbuja(rol, texto = "") {
  const div = document.createElement("div");
  div.className = `mensaje mensaje-${rol}`;
  div.textContent = texto;
  mensajes.append(div);
  mensajes.scrollTop = mensajes.scrollHeight;
  return div;
}

async function obtenerCliente() {
  if (cliente) return cliente;
  // SDK oficial de Anthropic, guardado dentro del repo (js/vendor).
  const { default: Anthropic } = await import("./vendor/anthropic-sdk.js");
  cliente = new Anthropic({
    apiKey: localStorage.getItem(CLAVE_STORAGE),
    // Necesario para llamar a la API desde el navegador. Es aceptable aquí
    // porque la clave es tuya y solo vive en tu navegador.
    dangerouslyAllowBrowser: true,
  });
  return cliente;
}

function instrucciones(tema) {
  return [
    "Eres un tutor que ayuda a Yasmany a repasar lo que aprende en cursos de Udemy.",
    "Responde en español, de forma clara y breve, con ejemplos de código cuando ayuden.",
    "Básate primero en sus apuntes del tema. Si agregas algo que no está en los apuntes, dilo.",
    "Puedes usar Markdown (títulos, listas, **negrita** y bloques de código).",
    "No incluyas etiquetas internas o de sistema en XML (como <reasoning>) en tu respuesta.",
    "",
    `Tema: ${tema.titulo}`,
    tema.curso && `Curso: ${tema.curso}`,
    tema.relacionados.length && `Temas relacionados: ${tema.relacionados.join(", ")}`,
    "",
    "<apuntes>",
    tema.apuntes || "(Todavía no hay apuntes para este tema.)",
    "</apuntes>",
  ]
    .filter((l) => l !== false && l !== 0 && l !== undefined)
    .join("\n");
}

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const texto = pregunta.value.trim();
  const tema = window.temaActual?.();
  if (!texto || !tema) return;

  // Se guarda contra el tema de la pregunta, aunque cambies de tema mientras responde.
  const temaPregunta = idTema;
  const conversacion = historial;
  pregunta.value = "";
  burbuja("usuario", texto);
  conversacion.push({ role: "user", content: texto });
  const respuesta = burbuja("claude", "…");
  enviar.disabled = true;

  try {
    const api = await obtenerCliente();
    const stream = api.beta.messages.stream({
      model: MODELO,
      max_tokens: 64000,
      output_config: { effort: "low" }, // chat: respuestas rápidas y económicas
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // si el modelo declina, otro modelo responde
      system: instrucciones(tema),
      messages: conversacion,
    });

    let escrito = "";
    for await (const evento of stream) {
      if (evento.type === "content_block_delta" && evento.delta.type === "text_delta") {
        escrito += evento.delta.text;
        pintarRespuesta(respuesta, escrito);
        mensajes.scrollTop = mensajes.scrollHeight;
      }
    }

    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      respuesta.textContent = "Claude no pudo responder esta pregunta. Prueba a formularla de otra manera.";
      conversacion.pop();
      return;
    }
    const textoFinal = final.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    if (textoFinal) pintarRespuesta(respuesta, textoFinal);
    // Se guarda el contenido completo para mantener bien la conversación.
    conversacion.push({ role: "assistant", content: final.content });
    guardarChat(temaPregunta, conversacion);
    if (conversacion === historial) $("nueva-conversacion").hidden = false;
  } catch (error) {
    conversacion.pop();
    const estado = error?.status;
    respuesta.classList.add("mensaje-error");
    respuesta.textContent =
      estado === 401
        ? "La clave de API no es válida. Quítala y pega una nueva."
        : estado === 429
        ? "Demasiadas preguntas seguidas. Espera un momento y vuelve a intentar."
        : estado === 400 && /credit/i.test(error?.message || "")
        ? "Tu cuenta de Anthropic no tiene saldo. Agrega créditos en platform.claude.com."
        : `No se pudo obtener respuesta (${error?.message || error}).`;
  } finally {
    enviar.disabled = false;
  }
});

pregunta.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" && !ev.shiftKey) {
    ev.preventDefault();
    form.requestSubmit();
  }
});

actualizarVista();

// Si ya había un tema abierto antes de que cargara el chat, recupera su conversación.
const temaInicial = window.temaActual?.();
if (temaInicial) {
  idTema = temaInicial.id;
  historial = leerChat(idTema);
  pintarHistorial();
}
