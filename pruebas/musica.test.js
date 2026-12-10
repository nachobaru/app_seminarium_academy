"use strict";
/* Comprueba la notación, la teoría y los ejercicios de Música: que cada pregunta que se puede generar tenga una sola
   respuesta correcta, opciones distintas y explicación; que todos los textos de notas se dibujen; las armaduras,
   escalas, intervalos y acordes; el banco de preguntas del test y que cada lección y cada ejercicio estén en sw.js y asignaturas.js. */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const raiz = path.join(__dirname, "..");
const dir = path.join(raiz, "musica");
const ctx = vm.createContext({ console, window: {}, document: { addEventListener() {}, getElementById() { return null; } }, Math, MUS: undefined });
const cargar = (f) => vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8").replace(/\nif \(typeof module[^\n]*\n?/g, "\n"), ctx, { filename: f });
for (const f of ["notacion.js", "teoria.js", "terminos.js", "quiz.js", "ejercicios.js", "preguntas.js"]) cargar(f);
const MUS = vm.runInContext("MUS", ctx), EJ = vm.runInContext("EJERCICIOS", ctx), TEMAS = vm.runInContext("MUS_TEMAS", ctx);
const txt = (h) => String(h);

/* --- teoría --- */
const nombresMay = ["Do♭", "Sol♭", "Re♭", "La♭", "Mi♭", "Si♭", "Fa", "Do", "Sol", "Re", "La", "Mi", "Si", "Fa♯", "Do♯"];
for (let n = -7; n <= 7; n++) assert.strictEqual(MUS.nombreTon(n, "mayor"), nombresMay[n + 7] + " mayor", "tonalidad " + n);
assert.strictEqual(MUS.nombreTon(3, "menor"), "Fa♯ menor"); assert.strictEqual(MUS.nombreTon(-3, "menor"), "Do menor");
const esc = (n, m, t) => MUS.escalaDeTonalidad(n, m, t).map(MUS.txtNota).join(" ");
assert.strictEqual(esc(2, "mayor"), "Re Mi Fa♯ Sol La Si Do♯ Re");
assert.strictEqual(esc(0, "menor", "menor armónica"), "La Si Do Re Mi Fa Sol♯ La");
assert.strictEqual(esc(0, "menor", "menor melódica"), "La Si Do Re Mi Fa♯ Sol♯ La");
assert.strictEqual(MUS.txtNota(MUS.sobre({ d: 28, alt: 0 }, "3m")), "Mi♭");
assert.strictEqual(MUS.entre({ d: 28, alt: 0 }, { d: 31, alt: 1 })[0], "4A");
assert.strictEqual(MUS.acorde({ d: 28, alt: 0 }, "menor").map(MUS.txtNota).join(" "), "Do Mi♭ Sol");
assert.strictEqual(MUS.acorde({ d: 31, alt: 0 }, "séptima de dominante").map(MUS.txtNota).join(" "), "Fa La Do Mi♭");
const ev = MUS.analizar("c4q d#4e. e4h~ e4q |");
assert.strictEqual(ev.length, 5); assert.strictEqual(MUS.durEv(ev[1]), 0.75);
assert.throws(() => MUS.analizar("z9q"));
/* sonido: armadura y alteraciones del compás */
vm.runInContext('window.AudioContext = undefined;', ctx); cargar("audio.js");
const eventos = (t, o) => MUS.eventosDe(t, o).map((e) => e.midi.join("+") + "/" + e.dur).join(" ");
assert.strictEqual(eventos("f4q g4q", { armadura: 1 }), "66/1 67/1");
assert.strictEqual(eventos("f4q fn4q f4q | f4q", { armadura: 1 }), "66/1 65/1 65/1 66/1");
assert.strictEqual(eventos("c4q~ c4h"), "60/3");

/* --- dibujo de todo lo que sale en los ejercicios --- */
let nPreg = 0, nSvg = 0;
for (const [nombre, cfg] of Object.entries(EJ)) {
  assert(cfg.id && /^musica-/.test(cfg.id), nombre + ": id");
  const items = cfg.pool(null), vistos = new Set();
  assert(items.length > 3, nombre + ": pocas preguntas");
  for (const it of items) {
    assert(!vistos.has(it.clave), nombre + ": clave repetida " + it.clave); vistos.add(it.clave);
    for (let rep = 0; rep < 3; rep++) {
      const Q = it.hacer(), donde = nombre + " " + it.clave;
      assert(Q.ops.length >= 3 && Q.ops.length <= 7, donde + ": nº de opciones " + Q.ops.length);
      assert.strictEqual(Q.ops.filter((o) => o.ok).length, 1, donde + ": debe haber una correcta");
      assert.strictEqual(new Set(Q.ops.map((o) => txt(o.h))).size, Q.ops.length, donde + ": opciones repetidas " + Q.ops.map((o) => txt(o.h)).join(" | "));
      assert(Q.explica && !/undefined|NaN|null/.test(Q.explica + (Q.enun || "")), donde + ": explicación " + Q.explica);
      assert(!/undefined|NaN/.test(Q.ops.map((o) => txt(o.h)).join()), donde + ": opción rota");
      nPreg++;
    }
  }
}
/* --- banco de preguntas del test --- */
const vistas = new Set(); let nTest = 0;
for (const t of TEMAS) {
  assert(t.id && t.nombre && t.preguntas.length >= 5, "tema sin datos: " + t.id);
  t.preguntas.forEach((p, i) => {
    const donde = `${t.id} #${i + 1}`;
    assert(p.q && p.ok && p.e, donde + ": falta enunciado, respuesta o explicación");
    assert.strictEqual(p.mal.length, 3, donde + ": deben ser tres incorrectas");
    const ops = [p.ok, ...p.mal];
    assert(ops.every((o) => o && o.trim() === o), donde + ": opción vacía");
    assert.strictEqual(new Set(ops).size, 4, donde + ": opciones repetidas");
    const k = p.q + JSON.stringify(p.p || ""); assert(!vistas.has(k), donde + ": pregunta repetida"); vistas.add(k);
    if (p.p) MUS.pauta(p.p);
    nTest++;
  });
}
/* --- lecciones, herramientas y ejercicios: listados en sw.js y asignaturas.js --- */
const sw = fs.readFileSync(path.join(raiz, "sw.js"), "utf8"), asig = fs.readFileSync(path.join(raiz, "asignaturas.js"), "utf8");
const lecciones = fs.readdirSync(dir).filter((f) => /^teoria-.*\.html$/.test(f));
assert(lecciones.length >= 12, "faltan lecciones");
for (const f of lecciones) {
  const h = fs.readFileSync(path.join(dir, f), "utf8");
  assert(/<article class="teoria esquema panel"/.test(h) && /<h2>/.test(h), f + ": sin lección");
  for (const m of h.matchAll(/data-sonar="([^"]*)"/g)) MUS.eventosDe(m[1].replace(/&amp;/g, "&"), {});
}
const paginas = fs.readdirSync(dir).filter((f) => /\.html$/.test(f));
for (const f of paginas) { assert(sw.includes(`"musica/${f}"`), f + ": falta en sw.js"); assert(f === "index.html" || asig.includes(`url: "${f}"`), f + ": falta en asignaturas.js"); }
for (const f of ["notacion.js", "teoria.js", "audio.js", "quiz.js", "ejercicios.js", "terminos.js", "preguntas.js", "test.js", "musica.css"]) assert(sw.includes(`"musica/${f}"`), f + ": falta en sw.js");
assert(sw.includes("fuentes/bravura-musica.woff2"), "falta la fuente en sw.js");
for (const e of Object.values(EJ)) assert(asig.includes(`id: "${e.id}"`), e.id + ": falta en asignaturas.js");
console.log(`Música: ${nPreg} preguntas generadas de ${Object.keys(EJ).length} ejercicios, ${nTest} del test, ${lecciones.length} lecciones: todo correcto`);
