// Conversor de Markdown a HTML, pequeño y sin dependencias.
// Soporta: títulos, listas, citas, bloques de código, `código`, **negrita**, *cursiva* y [enlaces](url).

function escapar(texto) {
  return texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function enLinea(texto) {
  return escapar(texto)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

function markdownAHtml(md) {
  const lineas = md.replace(/\r/g, "").split("\n");
  const html = [];
  let lista = null; // "ul" | "ol"
  let enCodigo = false;
  let codigo = [];

  const cerrarLista = () => {
    if (lista) html.push(`</${lista}>`);
    lista = null;
  };

  for (const linea of lineas) {
    if (linea.trim().startsWith("```")) {
      if (enCodigo) {
        html.push(`<pre><code>${escapar(codigo.join("\n"))}</code></pre>`);
        codigo = [];
      } else {
        cerrarLista();
      }
      enCodigo = !enCodigo;
      continue;
    }
    if (enCodigo) {
      codigo.push(linea);
      continue;
    }

    let m;
    if ((m = linea.match(/^(#{1,4})\s+(.*)/))) {
      cerrarLista();
      const n = m[1].length + 1; // # -> h2 (el h1 es el título del panel)
      html.push(`<h${n}>${enLinea(m[2])}</h${n}>`);
    } else if ((m = linea.match(/^\s*[-*]\s+(.*)/)) || (m = linea.match(/^\s*\d+\.\s+(.*)/))) {
      const tipo = /^\s*\d+\./.test(linea) ? "ol" : "ul";
      if (lista !== tipo) {
        cerrarLista();
        html.push(`<${tipo}>`);
        lista = tipo;
      }
      html.push(`<li>${enLinea(m[1])}</li>`);
    } else if ((m = linea.match(/^>\s?(.*)/))) {
      cerrarLista();
      html.push(`<blockquote>${enLinea(m[1])}</blockquote>`);
    } else if (linea.trim() === "") {
      cerrarLista();
    } else {
      cerrarLista();
      html.push(`<p>${enLinea(linea)}</p>`);
    }
  }
  if (enCodigo) html.push(`<pre><code>${escapar(codigo.join("\n"))}</code></pre>`);
  cerrarLista();
  return html.join("\n");
}
