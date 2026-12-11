"use strict";
/* Comprueba el curso de griego: datos (griego en NFC, transcripción, tablas), frases (palabra por palabra), banco del test y
   que todas las páginas estén en la Academia y en la caché sin conexión. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const raiz = path.join(__dirname, "..");
const dir = path.join(raiz, "griego");
const D = new Function(fs.readFileSync(path.join(dir, "datos.js"), "utf8") + "; return { LETRAS, DIPTONGOS, VOCAB, FRASES, NOMBRES, VERBOS, EIMI, ART, CASOS, translit, sinSignos, sigmaFinal };")();
const T = new Function(fs.readFileSync(path.join(dir, "preguntas.js"), "utf8") + "; return GR_TEMAS;")();

// Alfabeto: 24 letras, todas con nombre, sonido y bloque
assert.strictEqual(D.LETRAS.length, 24);
assert.strictEqual(new Set(D.LETRAS.map((l) => l.m)).size, 24);
for (const l of D.LETRAS) assert(l.m && l.M && l.n && l.t && l.son && l.bloque >= 1 && l.bloque <= 4, "letra incompleta: " + l.m);
assert.strictEqual(D.translit("ἄγγελος"), "ángelos");
assert.strictEqual(D.translit("ὁ θεός"), "ho theós");
assert.strictEqual(D.translit("ῥῆμα"), "rhḗma");
assert.strictEqual(D.translit("εὐαγγέλιον"), "euangélion");
assert.strictEqual(D.translit("Χριστός"), "Christós");
assert.strictEqual(D.translit("οὐρανός"), "ouranós");
assert.strictEqual(D.translit("ψυχή"), "psyché".replace("é", "ḗ"));
assert.strictEqual(D.sigmaFinal("λογοσ σοφια"), "λογος σοφια");

// Todo el griego, en NFC (así se compara bien lo que escribe el alumno)
const noNFC = (s) => s !== s.normalize("NFC");
for (const v of D.VOCAB) { assert(!noNFC(v.g0), "no NFC: " + v.g0); assert(v.es && v.tema, "palabra incompleta: " + v.g0); }
assert.strictEqual(new Set(D.VOCAB.map((v) => v.g0)).size, D.VOCAB.length, "palabras repetidas");
for (const n of D.NOMBRES) for (const c of D.CASOS) for (const f of n.f[c]) assert(!noNFC(f), "no NFC: " + f);
for (const v of [...D.VERBOS, D.EIMI]) { assert.strictEqual(v.formas.length, 6); assert.strictEqual(v.es.length, 6); assert.strictEqual(new Set(v.formas).size, 6, "formas repetidas en " + v.g0); }
assert.deepStrictEqual(D.VERBOS[0].formas, ["λύω", "λύεις", "λύει", "λύομεν", "λύετε", "λύουσιν"]);
assert.strictEqual(D.ART.genitivo.plural.join(" "), "τῶν τῶν τῶν");

// Frases: cada palabra tiene su significado, la traducción tiene tres falsas distintas
for (const f of D.FRASES) {
  assert(!noNFC(f.g), "no NFC: " + f.g);
  assert.strictEqual(f.tokens.map((t) => t[0]).join(" ").normalize("NFC"), f.g.replace(/[.;]/g, "").normalize("NFC"), "palabras de la frase no coinciden: " + f.g);
  assert.strictEqual(new Set([f.es, ...f.mal]).size, 4, "traducciones repetidas: " + f.g);
  assert(f.nivel === 1 || f.nivel === 2);
}

// Test: cuatro opciones distintas, explicación, sin enunciados repetidos
const vistas = new Set(); let n = 0;
for (const t of T) for (const [i, q] of t.preguntas.entries()) {
  const donde = `${t.id} #${i + 1}`;
  assert(q.q && q.ok && q.e, donde + ": falta enunciado, respuesta o explicación");
  assert.strictEqual(q.mal.length, 3, donde);
  assert.strictEqual(new Set([q.ok, ...q.mal]).size, 4, donde + ": opciones repetidas");
  assert(!vistas.has(q.q), donde + ": pregunta repetida"); vistas.add(q.q); n++;
}

// Páginas: todas enlazadas desde asignaturas.js y guardadas en sw.js
const asig = new Function(fs.readFileSync(path.join(raiz, "asignaturas.js"), "utf8") + "; return ASIGNATURAS;")();
const gr = asig.find((a) => a.id === "griego");
assert(gr, "falta la asignatura griego en asignaturas.js");
const sw = fs.readFileSync(path.join(raiz, "sw.js"), "utf8");
const paginas = fs.readdirSync(dir).filter((f) => /\.(html|js|css)$/.test(f));
for (const f of paginas) assert(sw.includes(`"griego/${f}"`), `sw.js no guarda griego/${f}`);
for (const x of [...gr.guias, ...gr.practica]) assert(fs.existsSync(path.join(dir, x.url)), "falta " + x.url);
for (const f of fs.readdirSync(path.join(raiz, "fuentes")).filter((f) => /greek|latin-ext/.test(f))) assert(sw.includes(`"fuentes/${f}"`), "sw.js no guarda " + f);
const ids = gr.practica.map((x) => x.id);
assert.strictEqual(new Set(ids).size, ids.length);
console.log(`Griego: ${D.VOCAB.length} palabras, ${D.FRASES.length} frases, ${n} preguntas de test, ${gr.guias.length} guías: todo en orden.`);
