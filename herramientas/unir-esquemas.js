"use strict";
/* Mete los esquemas de estudio en el contenido de Introducción a la Filosofía, antes de cifrarlo.
   Uso:  node herramientas/unir-esquemas.js ruta/contenido.json ruta/esquemas.json [ruta/enlaces.json]
   Escribe contenido-con-esquemas.json junto al original, que no se toca. Ninguno de estos ficheros se sube al repositorio.
   Une cada esquema con su respuesta por el título y, en las preguntas, por el número. Lo que no case se dice y se puede unir a
   mano en enlaces.json: { "e2-13": ["id-de-la-ficha"] }. Un esquema sin unir sale igualmente en «Tápalo y recuerda». */
const fs = require("fs"), path = require("path"), MOTOR = require("../intro-filosofia/motor.js");
const [, , rc, re, rl] = process.argv;
if (!rc || !re) { console.error("Uso: node herramientas/unir-esquemas.js contenido.json esquemas.json [enlaces.json]"); process.exit(1); }
const lee = (r) => JSON.parse(fs.readFileSync(r, "utf8"));
const D = lee(rc), Q = lee(re).esquemas, L = rl ? lee(rl) : {};
const norm = (t) => MOTOR.norm(String(t).replace(/^\s*\d+\.\s*/, "")), num = (t) => (/^\s*(\d+)\./.exec(t) || [])[1];
const sueltos = [], distintos = [];
D.esquemas = Q.map(({ de, ...e }) => {
  const pregunta = e.sec === "Preguntas", bloque = "p" + e.aut;
  const suyas = D.fichas.filter((f) => pregunta ? f.b === bloque : !/^p\d$/.test(f.b));
  let f = L[e.id] || suyas.filter((x) => de.some((t) => norm(t) === norm(x.t))).map((x) => x.id);
  if (!f.length && pregunta) {
    const n = e.aut === 1 ? String(+e.id.split("-")[1]) : num(de[0]), x = suyas.find((y) => y.id === `${e.aut}-${n}`);
    if (x) { f = [x.id]; distintos.push(`${e.id} «${e.t}»  ↔  ${x.id} «${x.t}»`); }
  }
  if (!f.length) sueltos.push(`${e.id} «${e.t}»`);
  return { ...e, f };
});
const con = new Set(D.esquemas.flatMap((e) => e.f)), salida = path.join(path.dirname(rc), "contenido-con-esquemas.json");
fs.writeFileSync(salida, JSON.stringify(D, null, 1));
console.log(`${D.esquemas.length} esquemas; ${D.esquemas.length - sueltos.length} unidos a su respuesta. Escrito ${salida}`);
if (distintos.length) console.log("\nUnidos por el número, con título distinto (compruébalos):\n" + distintos.join("\n"));
if (sueltos.length) console.log("\nSin respuesta (únelos en enlaces.json):\n" + sueltos.join("\n"));
const faltan = D.fichas.filter((f) => !con.has(f.id));
if (faltan.length) console.log("\nRespuestas sin esquema:\n" + faltan.map((f) => `${f.id} «${f.t}»`).join("\n"));
