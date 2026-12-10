"use strict";
/* Comprueba el banco de preguntas de El Mundo de la Biblia (mundo-biblia/preguntas.js): cuatro opciones distintas y
   no vacías, explicación presente, sin preguntas repetidas, y que cada tema tiene su esquema de teoría. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const dir = path.join(__dirname, "..", "mundo-biblia");
const BIB_TEMAS = new Function(fs.readFileSync(path.join(dir, "preguntas.js"), "utf8") + "; return BIB_TEMAS;")();
let n = 0;
const vistas = new Set();
for (const t of BIB_TEMAS) {
  assert(t.id && t.nombre && t.preguntas.length, "tema sin datos: " + t.id);
  t.preguntas.forEach((p, i) => {
    const donde = `${t.id} #${i + 1}`;
    assert(p.q && p.ok && p.e, donde + ": falta enunciado, respuesta o explicación");
    assert.strictEqual(p.mal.length, 3, donde + ": deben ser tres incorrectas");
    const ops = [p.ok, ...p.mal];
    assert(ops.every((o) => o && o.trim() === o), donde + ": opción vacía o con espacios");
    assert.strictEqual(new Set(ops).size, 4, donde + ": opciones repetidas");
    assert(!vistas.has(p.q), donde + ": pregunta repetida");
    vistas.add(p.q); n++;
  });
}
const paginas = fs.readdirSync(dir).filter((f) => /^teoria-.*\.html$/.test(f));
let conEsquema = 0;
for (const p of paginas) {
  const h = fs.readFileSync(path.join(dir, p), "utf8");
  assert(/<article class="teoria esquema panel" data-tema="t\d+"/.test(h) && /<h2>/.test(h), p + ": sin esquema");
  conEsquema++;
}
// Un esquema por tema del test, y todos listados en la Academia, en el PDF y en la caché sin conexión
const ids = BIB_TEMAS.map((t) => t.id);
for (const id of ids) assert(paginas.some((f) => fs.readFileSync(path.join(dir, f), "utf8").includes(`data-tema="${id}"`)), "falta el esquema de " + id);
assert.strictEqual(BIB_TEMAS.length, paginas.length, "un esquema por tema");
const raiz = path.join(__dirname, "..");
const sw = fs.readFileSync(path.join(raiz, "sw.js"), "utf8"), pdf = fs.readFileSync(path.join(dir, "pdf.js"), "utf8"), asig = fs.readFileSync(path.join(raiz, "asignaturas.js"), "utf8");
for (const f of paginas) {
  assert(sw.includes(`"mundo-biblia/${f}"`), f + ": falta en sw.js");
  assert(pdf.includes(`"${f}"`), f + ": falta en pdf.js");
  assert(asig.includes(`url: "${f}"`), f + ": falta en asignaturas.js");
}
// Estudio de las 30 preguntas: P1–P30 completas y coincidentes con los esquemas (títulos y número de ideas), y en la caché sin conexión
const EST = new Function(fs.readFileSync(path.join(dir, "estudio-datos.js"), "utf8") + "; return BIB_PREGUNTAS;")();
assert.deepStrictEqual(EST.map((q) => q.n), Array.from({ length: 30 }, (_, i) => i + 1), "estudio: deben estar P1–P30 en orden");
const html = paginas.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
for (const q of EST) {
  assert(q.ideas.length >= 2 && q.ideas.every((i) => i.t || i.sub), `P${q.n}: ideas vacías`);
  assert(/^[BD]$/.test(q.tipo) && q.titulo, `P${q.n}: falta título o tipo`);
  assert(html.includes(`<h2>P${q.n}. ${q.titulo.replace(/&/g, "&amp;")} (${q.tipo})</h2>`), `P${q.n}: no coincide con su esquema (regenerar estudio-datos.js)`);
  assert(BIB_TEMAS.some((t) => t.id === q.tema), `P${q.n}: tema sin test`);
}
for (const f of ["estudio.html", "estudio.js", "estudio-datos.js", "estudio.css"]) assert(sw.includes(`"mundo-biblia/${f}"`), f + ": falta en sw.js");
assert(asig.includes('url: "estudio.html"'), "estudio.html: falta en asignaturas.js");
console.log(`El Mundo de la Biblia: ${n} preguntas en ${BIB_TEMAS.length} temas y ${conEsquema} esquemas, todo correcto`);
