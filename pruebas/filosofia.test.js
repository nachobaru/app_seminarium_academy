"use strict";
/* Comprueba el banco de preguntas de Filosofía Antigua (filosofia-antigua/preguntas.js): cuatro opciones distintas y
   no vacías, explicación presente, sin preguntas repetidas, y que cada tema tiene su esquema de teoría. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const dir = path.join(__dirname, "..", "filosofia-antigua");
const FA_TEMAS = new Function(fs.readFileSync(path.join(dir, "preguntas.js"), "utf8") + "; return FA_TEMAS;")();
let n = 0;
const vistas = new Set();
for (const t of FA_TEMAS) {
  assert(t.id && t.nombre && t.preguntas.length, "tema sin datos: " + t.id);
  t.preguntas.forEach((p, i) => {
    const donde = `${t.id} #${i + 1}`;
    assert(p.q && p.ok && p.e, donde + ": falta enunciado, respuesta o explicación");
    assert.strictEqual(p.mal.length, 3, donde + ": deben ser tres incorrectas");
    const ops = [p.ok, ...p.mal];
    assert(ops.every((o) => o && o.trim() === o), donde + ": opción vacía o con espacios");
    assert.strictEqual(new Set(ops).size, 4, donde + ": opciones repetidas");
    assert(!vistas.has(p.q), donde + ": pregunta repetida");
    vistas.add(p.q); if (!p.retirada) n++;
  });
}
const paginas = ["teoria-aristoteles-1", "teoria-aristoteles-2", "teoria-helenismo", "teoria-escepticismo", "teoria-roma"];
for (const p of paginas) {
  const h = fs.readFileSync(path.join(dir, p + ".html"), "utf8");
  assert(/<article class="teoria esquema panel"/.test(h) && /<h2>/.test(h), p + ": sin esquema");
}
assert.strictEqual(FA_TEMAS.length, paginas.length, "un esquema por tema");
console.log(`Filosofía Antigua: ${n} preguntas en ${FA_TEMAS.length} temas, todo correcto`);
