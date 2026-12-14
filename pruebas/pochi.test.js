"use strict";
// Demo oculta de Teoría del Conocimiento (iset/pochi/): datos coherentes y sin enlaces desde el resto de la Academia.
const fs = require("fs"), path = require("path"), assert = require("assert");
const raiz = path.join(__dirname, "..");
const datos = fs.readFileSync(path.join(raiz, "iset/pochi/datos.js"), "utf8");
const { CONCEPTOS, PREGUNTAS, RESUMENES, DESARROLLO, TEMAS, ETIQUETAS, GRUPOS_ETIQUETAS, MAPAS } = new Function(datos + "; return { CONCEPTOS, PREGUNTAS, RESUMENES, DESARROLLO, TEMAS, ETIQUETAS, GRUPOS_ETIQUETAS, MAPAS };")();
const ids = new Set(CONCEPTOS.map((c) => c.id));
assert.strictEqual(ids.size, CONCEPTOS.length, "ids de concepto repetidos");
for (const c of CONCEPTOS) {
  assert(TEMAS[c.t], "tema inexistente: " + c.id);
  for (const r of c.r) assert(ids.has(r), `relacionado roto: ${c.id} → ${r}`);
}
const etiquetas = new Set(Object.values(GRUPOS_ETIQUETAS).flat());
for (const c of CONCEPTOS) {
  assert(ETIQUETAS[c.id] && ETIQUETAS[c.id].length, "concepto sin etiquetas: " + c.id);
  for (const e of ETIQUETAS[c.id]) assert(etiquetas.has(e), `etiqueta desconocida: ${c.id} → ${e}`);
}
for (const n of Object.keys(TEMAS)) {
  (function ver(nodo) { assert(nodo.t, "nodo de mapa sin texto"); if (nodo.c) assert(ids.has(nodo.c), "mapa: concepto roto " + nodo.c); (nodo.h || []).forEach(ver); })(MAPAS[n]);
}
for (const p of PREGUNTAS) {
  assert(TEMAS[p.t] && p.o.length === 4 && new Set(p.o).size === 4 && p.e, "pregunta mal formada: " + p.q);
}
for (const n of Object.keys(TEMAS)) assert(RESUMENES[n] && PREGUNTAS.some((p) => p.t == n), "falta contenido del tema " + n);
assert(DESARROLLO.every((d) => d.g.length >= 3));
// Oculta: ni enlazada ni guardada para uso sin conexión
for (const f of ["index.html", "iset/index.html", "asignaturas.js", "sw.js"]) {
  assert(!/pochi/.test(fs.readFileSync(path.join(raiz, f), "utf8")), "iset/pochi/ no debe aparecer en " + f);
}
console.log(`pochi: ${CONCEPTOS.length} conceptos, ${PREGUNTAS.length} preguntas, ${DESARROLLO.length} de desarrollo. OK`);
