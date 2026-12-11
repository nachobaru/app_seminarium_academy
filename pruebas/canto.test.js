"use strict";
/* Comprueba Técnica de canto: el detector de tono del afinador, los ejercicios generados (una sola respuesta correcta,
   opciones distintas, explicación), el banco del test y que cada página y fichero esté en sw.js y asignaturas.js. */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const raiz = path.join(__dirname, "..");
const dir = path.join(raiz, "musica", "canto"), dirMus = path.join(raiz, "musica");
const ctx = vm.createContext({ console, window: {}, document: { addEventListener() {}, getElementById() { return null; } }, Math, MUS: undefined });
const cargar = (d, f) => vm.runInContext(fs.readFileSync(path.join(d, f), "utf8").replace(/\nif \(typeof module[^\n]*\n?/g, "\n"), ctx, { filename: f });
for (const f of ["notacion.js", "teoria.js", "quiz.js"]) cargar(dirMus, f);
vm.runInContext("window.AudioContext = undefined;", ctx); cargar(dirMus, "audio.js");
for (const f of ["ejercicios.js", "preguntas.js"]) cargar(dir, f);
const EJ = vm.runInContext("EJERCICIOS_CANTO", ctx), TEMAS = vm.runInContext("CANTO_TEMAS", ctx);
const MUS = vm.runInContext("MUS", ctx);

/* --- afinador: detector de tono con señales sintéticas --- */
const { detectarTono, notaDeFrecuencia } = require(path.join(dir, "afinador.js"));
for (const sr of [44100, 48000]) for (const f of [82.41, 110, 146.83, 220, 261.63, 392, 440]) {
  const b = new Float32Array(4096);
  for (let i = 0; i < b.length; i++) b[i] = 0.4 * Math.sin(2 * Math.PI * f * i / sr) + 0.2 * Math.sin(4 * Math.PI * f * i / sr) + 0.1 * Math.sin(6 * Math.PI * f * i / sr);
  const r = detectarTono(b, sr);
  assert(Math.abs(1200 * Math.log2(r / f)) < 5, `detectarTono(${f} Hz, ${sr}) = ${r}`);
}
assert.strictEqual(detectarTono(new Float32Array(4096), 48000), -1, "silencio");
const n = notaDeFrecuencia(440); assert.deepStrictEqual([n.midi, n.nota, n.octava, n.cents], [69, 9, 4, 0]);
assert.strictEqual(notaDeFrecuencia(261.63).octava, 4);
assert(Math.abs(notaDeFrecuencia(446).cents - 23) <= 1, "cents");

/* --- ejercicios --- */
let nPreg = 0;
for (const [nombre, cfg] of Object.entries(EJ)) {
  assert(cfg.id && /^canto-/.test(cfg.id), nombre + ": id");
  const items = cfg.pool(null), vistos = new Set();
  assert(items.length > 3, nombre + ": pocas preguntas");
  for (const it of items) {
    assert(!vistos.has(it.clave), nombre + ": clave repetida " + it.clave); vistos.add(it.clave);
    for (let rep = 0; rep < 3; rep++) {
      const Q = it.hacer(), donde = nombre + " " + it.clave;
      assert(Q.ops.length >= 3 && Q.ops.length <= 7, donde + ": nº de opciones");
      assert.strictEqual(Q.ops.filter((o) => o.ok).length, 1, donde + ": debe haber una correcta");
      assert.strictEqual(new Set(Q.ops.map((o) => o.h)).size, Q.ops.length, donde + ": opciones repetidas");
      assert(Q.explica && !/undefined|NaN|null/.test(Q.explica + (Q.enun || "")), donde + ": explicación");
      nPreg++;
    }
  }
  for (const f of cfg.filtros || []) for (const [v] of f.opciones) assert(cfg.pool({ ...Object.fromEntries(cfg.filtros.map((x) => [x.id, x.def])), [f.id]: f.multiple ? [v] : v }).length > 0, nombre + ": filtro vacío " + v);
}
/* --- banco del test --- */
let nTest = 0; const vistas = new Set();
for (const t of TEMAS) {
  assert(t.id && t.nombre && t.preguntas.length >= 5, "tema sin datos " + t.id);
  t.preguntas.forEach((p, i) => {
    const donde = `${t.id} #${i + 1}`, ops = [p.ok, ...p.mal];
    assert(p.q && p.ok && p.e, donde + ": falta dato");
    assert.strictEqual(p.mal.length, 3, donde); assert.strictEqual(new Set(ops).size, 4, donde + ": opciones repetidas");
    assert(!vistas.has(p.q), donde + ": repetida"); vistas.add(p.q); nTest++;
  });
}
/* --- páginas, sw.js y asignaturas.js --- */
const sw = fs.readFileSync(path.join(raiz, "sw.js"), "utf8"), asig = fs.readFileSync(path.join(raiz, "asignaturas.js"), "utf8");
const A = vm.runInNewContext(asig + ";ASIGNATURAS"), canto = A.find((a) => a.id === "musica").cursos.find((c) => c.id === "canto");
const lecciones = fs.readdirSync(dir).filter((f) => /^teoria-.*\.html$/.test(f));
assert.strictEqual(lecciones.length, canto.guias.length, "lecciones y guías no coinciden");
for (const f of lecciones) {
  const h = fs.readFileSync(path.join(dir, f), "utf8");
  assert(/<article class="teoria esquema panel"/.test(h) && (h.match(/<h2>/g) || []).length >= 4, f + ": sin lección");
  for (const m of h.matchAll(/data-sonar="([^"]*)"/g)) MUS.eventosDe(m[1].replace(/&amp;/g, "&"), {});
  for (const m of h.matchAll(/href="([^"#]+\.html)[^"]*"/g)) assert(fs.existsSync(path.join(dir, m[1])) || m[1].startsWith("../"), f + ": enlace roto " + m[1]);
}
for (const f of fs.readdirSync(dir)) assert(sw.includes(`"musica/canto/${f}"`), f + ": falta en sw.js");
for (const f of fs.readdirSync(dir).filter((x) => /\.html$/.test(x) && x !== "index.html")) assert(asig.includes(`url: "${f}"`), f + ": falta en asignaturas.js");
for (const e of Object.values(EJ)) assert(asig.includes(`id: "${e.id}"`), e.id + ": falta en asignaturas.js");
for (const x of [...canto.guias, ...canto.tablas, ...canto.practica]) assert(fs.existsSync(path.join(dir, x.url)), x.url + ": no existe");
/* migración: los ids del solfeo no han cambiado */
const solfeo = A.find((a) => a.id === "musica").cursos[0];
assert.strictEqual(solfeo.id, "solfeo");
assert.strictEqual(solfeo.practica.filter((e) => /^musica-/.test(e.id)).length, solfeo.practica.length, "claves del solfeo");
console.log(`Técnica de canto: ${nPreg} preguntas generadas de ${Object.keys(EJ).length} ejercicios, ${nTest} del test, ${lecciones.length} lecciones: todo correcto`);
