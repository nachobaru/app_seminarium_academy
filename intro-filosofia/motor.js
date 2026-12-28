"use strict";
/* Lógica sin pantalla de Introducción a la Filosofía (la usan app.js, herramientas/cifrar.js y las pruebas):
   buscar en lo escrito las palabras que no pueden faltar, y cifrar o descifrar el contenido. */
const MOTOR = (function () {
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]+/g, " ").trim();
  /* Una palabra vale aunque cambie de género o número: basta con su raíz («causas» ~ «causa», «demostrativo» ~ «demostrativa») */
  const raiz = (w) => w.length <= 4 ? w.replace(/s$/, "") : w.slice(0, Math.max(4, w.length - 2));
  function esta(clave, texto) {
    const t = Array.isArray(texto) ? texto : norm(texto).split(" ");
    return norm(clave).split(" ").filter((w) => w.length > 2 || !/^(a|al|de|el|en|es|la|lo|no|un|y|o|se|su)$/.test(w))
      .every((w) => { const r = raiz(w); return t.some((x) => w.length <= 4 ? raiz(x) === r : x.startsWith(r)); });
  }
  /* Claves de una ficha sin repetir */
  const claves = (f) => [...new Set(f.guion.flatMap((g) => g.c))];
  function revisar(f, texto) {
    const t = norm(texto).split(" ");
    const r = claves(f).map((c) => ({ c, ok: esta(c, t) }));
    return { dichas: r.filter((x) => x.ok).map((x) => x.c), faltan: r.filter((x) => !x.ok).map((x) => x.c) };
  }
  const palabras = (s) => (String(s).trim().match(/\S+/g) || []).length;

  /* ---- Cifrado: AES-GCM con una llave sacada de la clave (PBKDF2). Todo con WebCrypto, igual en el navegador y en Node ---- */
  const b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const deb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const limpiar = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  async function llave(clave, sal, uso) {
    const m = await crypto.subtle.importKey("raw", new TextEncoder().encode(limpiar(clave)), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: 200000 }, m, { name: "AES-GCM", length: 256 }, false, [uso]);
  }
  async function cifrar(texto, clave) {
    const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const d = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await llave(clave, sal, "encrypt"), new TextEncoder().encode(texto));
    return { v: 1, sal: b64(sal), iv: b64(iv), datos: b64(new Uint8Array(d)) };
  }
  async function descifrar(c, clave) {
    const d = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deb64(c.iv) }, await llave(clave, deb64(c.sal), "decrypt"), deb64(c.datos));
    return new TextDecoder().decode(d);
  }
  return { norm, esta, claves, revisar, palabras, limpiar, cifrar, descifrar };
})();
if (typeof module !== "undefined") module.exports = MOTOR;
