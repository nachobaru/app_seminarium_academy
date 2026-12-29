"use strict";
/* Lógica sin pantalla de Introducción a la Filosofía (la usan app.js, las herramientas y las pruebas):
   buscar en lo escrito las palabras que no pueden faltar. */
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
  return { norm, esta, claves, revisar, palabras };
})();
if (typeof module !== "undefined") module.exports = MOTOR;
