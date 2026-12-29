"use strict";
/* Comprueba que el contenido de Introducción a la Filosofía está completo, después de cambiarlo.
   Uso:  node herramientas/revisar-intro.js  (lo hace también pruebas/intro.test.js) */
const fs = require("fs"), path = require("path"), assert = require("assert");
const MOTOR = require("../intro-filosofia/motor.js");
{
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "intro-filosofia", "contenido.json"), "utf8"));
  const ids = new Set(D.fichas.map((f) => f.id)), moldes = new Set(D.moldes.map((m) => m.id)), textos = new Set(D.textos.map((t) => t.id));
  assert.strictEqual(ids.size, D.fichas.length, "fichas repetidas");
  const avisos = [];
  for (const f of D.fichas) {
    assert(f.t && f.html && f.guion.length >= 2 && f.guion.every((g) => g.t && g.c.length), f.id + ": incompleta");
    assert(moldes.has(f.molde), f.id + ": molde desconocido");
    assert(!f.x || textos.has(f.x), f.id + ": texto desconocido");
    // Lo que se exige al alumno tiene que estar en la respuesta modelo
    const r = MOTOR.revisar(f, f.html.replace(/<[^>]+>/g, " "));
    if (r.faltan.length) avisos.push(`${f.id}: ${r.faltan.join(", ")}`);
  }
  for (const z of D.dibujo.zonas) assert(z.ver.every((i) => ids.has(i)), z.id + ": ficha desconocida");
  const deEsq = new Set();
  for (const e of D.esquemas || []) {
    assert(e.id && e.t && e.texto && e.esquema && !deEsq.has(e.id), (e.id || "esquema") + ": incompleto o repetido"); deEsq.add(e.id);
    assert(e.f.every((i) => ids.has(i)), e.id + ": ficha desconocida");
  }
  if (avisos.length) { console.error("Claves que no están en la respuesta modelo:\n" + avisos.join("\n")); process.exit(1); }
  console.log(`${D.fichas.length} fichas, ${D.contrastes.length} contrastes y ${(D.esquemas || []).length} esquemas, todo completo`);
}
