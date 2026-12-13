// Portero del sitio: corre en Cloudflare antes de servir cualquier archivo.
//
// - Sin sesión, cualquier dirección (páginas, JSON, apuntes, imágenes) devuelve solo
//   la página «Este sitio es privado». No hay botones ni formulario de acceso.
// - /entrar es la entrada oculta: GitHub confirma quién eres y, si es la cuenta de
//   USUARIO_PERMITIDO, el navegador recibe una cookie firmada que dura meses.
// - /salir borra la cookie de ese navegador.
//
// Variables (en Cloudflare, Settings > Variables and Secrets):
//   USUARIO_PERMITIDO     tu usuario de GitHub (en wrangler.jsonc)
//   GITHUB_CLIENT_ID      de la OAuth App de GitHub (en wrangler.jsonc)
//   GITHUB_CLIENT_SECRET  secreto de la OAuth App (secret)
//   CLAVE_SESION          texto largo y aleatorio para firmar la cookie (secret).
//                         Si lo cambias, todos los navegadores pierden la sesión.

const COOKIE_SESION = "learn_sesion";
const COOKIE_ESTADO = "learn_estado";
const DURACION_SESION = 180 * 24 * 60 * 60; // segundos (unos 6 meses)
const DURACION_ESTADO = 10 * 60;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/entrar") return entrar(url, env);
      if (url.pathname === "/entrar/vuelta") return await vuelta(request, url, env);
      if (url.pathname === "/salir") return salir();

      if (await sesionValida(request, env)) {
        const respuesta = await env.ASSETS.fetch(request);
        const copia = new Response(respuesta.body, respuesta);
        // Que ningún caché compartido guarde el contenido privado.
        copia.headers.set("Cache-Control", "private, no-cache");
        copia.headers.set("X-Robots-Tag", "noindex, nofollow");
        return copia;
      }
      return paginaPrivada();
    } catch {
      return paginaPrivada();
    }
  },
};

// ---------- Entrada con GitHub ----------

function entrar(url, env) {
  const estado = aleatorio();
  const destino = new URL("https://github.com/login/oauth/authorize");
  destino.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  destino.searchParams.set("redirect_uri", `${url.origin}/entrar/vuelta`);
  destino.searchParams.set("state", estado);
  destino.searchParams.set("allow_signup", "false");
  // Sin "scope": solo hace falta saber quién eres, no acceso a tus repos.
  return new Response(null, {
    status: 302,
    headers: {
      Location: destino.toString(),
      "Set-Cookie": cookie(COOKIE_ESTADO, estado, DURACION_ESTADO, "/entrar"),
      "Cache-Control": "no-store",
    },
  });
}

async function vuelta(request, url, env) {
  const codigo = url.searchParams.get("code");
  const estado = url.searchParams.get("state");
  const esperado = leerCookies(request)[COOKIE_ESTADO];
  if (!codigo || !estado || !esperado || !iguales(estado, esperado)) return paginaPrivada();

  const token = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code: codigo,
      redirect_uri: `${url.origin}/entrar/vuelta`,
    }),
  }).then((r) => r.json());
  if (!token.access_token) return paginaPrivada();

  const usuario = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${token.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "learn-portero",
    },
  }).then((r) => (r.ok ? r.json() : null));

  // El token de GitHub no se guarda: solo servía para saber quién eres.
  const permitido = String(env.USUARIO_PERMITIDO || "").toLowerCase();
  if (!permitido || usuario?.login?.toLowerCase() !== permitido) {
    const respuesta = paginaPrivada();
    respuesta.headers.append("Set-Cookie", cookie(COOKIE_ESTADO, "", 0, "/entrar"));
    return respuesta;
  }

  const sesion = await firmar({ u: usuario.login, exp: Math.floor(Date.now() / 1000) + DURACION_SESION }, env);
  const headers = new Headers({ Location: "/", "Cache-Control": "no-store" });
  headers.append("Set-Cookie", cookie(COOKIE_SESION, sesion, DURACION_SESION, "/"));
  headers.append("Set-Cookie", cookie(COOKIE_ESTADO, "", 0, "/entrar"));
  return new Response(null, { status: 302, headers });
}

function salir() {
  return new Response(null, {
    status: 302,
    headers: { Location: "/", "Set-Cookie": cookie(COOKIE_SESION, "", 0, "/"), "Cache-Control": "no-store" },
  });
}

// ---------- Sesión firmada ----------

async function sesionValida(request, env) {
  const valor = leerCookies(request)[COOKIE_SESION];
  if (!valor || !env.CLAVE_SESION) return false;
  const [datos, firma] = valor.split(".");
  if (!datos || !firma) return false;
  if (!iguales(firma, await hmac(datos, env))) return false;
  try {
    const sesion = JSON.parse(new TextDecoder().decode(desdeBase64(datos)));
    const permitido = String(env.USUARIO_PERMITIDO || "").toLowerCase();
    return sesion.exp > Date.now() / 1000 && String(sesion.u).toLowerCase() === permitido;
  } catch {
    return false;
  }
}

async function firmar(objeto, env) {
  const datos = aBase64(new TextEncoder().encode(JSON.stringify(objeto)));
  return `${datos}.${await hmac(datos, env)}`;
}

async function hmac(texto, env) {
  const clave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.CLAVE_SESION),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return aBase64(new Uint8Array(await crypto.subtle.sign("HMAC", clave, new TextEncoder().encode(texto))));
}

// ---------- Utilidades ----------

function cookie(nombre, valor, maxAge, ruta) {
  return `${nombre}=${valor}; Max-Age=${maxAge}; Path=${ruta}; HttpOnly; Secure; SameSite=Lax`;
}

function leerCookies(request) {
  const cookies = {};
  for (const parte of (request.headers.get("Cookie") || "").split(";")) {
    const i = parte.indexOf("=");
    if (i > 0) cookies[parte.slice(0, i).trim()] = parte.slice(i + 1).trim();
  }
  return cookies;
}

// Comparación que tarda lo mismo aunque los textos difieran pronto.
function iguales(a, b) {
  if (a.length !== b.length) return false;
  let diferencia = 0;
  for (let i = 0; i < a.length; i++) diferencia |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferencia === 0;
}

function aleatorio() {
  return aBase64(crypto.getRandomValues(new Uint8Array(24)));
}

function aBase64(bytes) {
  let binario = "";
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function desdeBase64(texto) {
  const binario = atob(texto.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binario, (c) => c.charCodeAt(0));
}

// ---------- Página para todos los demás ----------

function paginaPrivada() {
  return new Response(HTML_PRIVADO, {
    status: 403,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

const HTML_PRIVADO = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>Sitio privado</title>
<style>
  :root { --fondo: #f6f7fb; --texto: #1d2033; --suave: #5f6478; --halo: #ede7fb; }
  @media (prefers-color-scheme: dark) {
    :root { --fondo: #12131a; --texto: #eceef5; --suave: #a3a8bb; --halo: #2a2342; }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; text-align: center;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--texto);
    background: radial-gradient(circle at 50% 35%, var(--halo), var(--fondo) 60%);
  }
  .candado {
    width: 72px; height: 72px; border-radius: 20px; margin: 0 auto 18px; display: grid; place-items: center;
    background: linear-gradient(135deg, #5624d0, #7b4ae2); box-shadow: 0 10px 30px rgba(86, 36, 208, 0.3);
  }
  h1 { font-size: 1.7rem; margin: 0 0 8px; }
  p { color: var(--suave); margin: 0; line-height: 1.5; }
</style>
</head>
<body>
  <main>
    <div class="candado" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
    </div>
    <h1>Este sitio es privado</h1>
    <p>No tienes acceso a este contenido.</p>
    <p lang="en">This site is private.</p>
  </main>
</body>
</html>`;
