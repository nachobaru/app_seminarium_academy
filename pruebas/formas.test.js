"use strict";
/* Comprueba el generador de formas: las formas del ejercicio original (referencia en pruebas/ref-*.json) siguen
   igual, y las añadidas son correctas en los casos que se conocen. Uso: node pruebas/formas.test.js */
const assert = require("assert");
const N = require("../latin/nominal.js"), V = require("../latin/verbal.js");
const ref = (f) => require("./" + f);
let fallos = 0;
const prueba = (nombre, fn) => { try { fn(); console.log("ok  ", nombre); } catch (e) { fallos++; console.log("FALLO", nombre, "\n     ", e.message); } };

prueba("sustantivos: las formas del original no cambian", () => {
  const R = ref("ref-sustantivos.json"), clave = (e) => [e.lema, e.w, e.c, e.n, e.g].join("|");
  const nuevas = new Set(N.FORMAS_NOMINALES.flat().map((e) => clave({ ...e, lema: N.LEMAS_NOMINALES[e.i].e[0] })));
  const originales = new Set(R.map(clave));
  for (const c of originales) assert(nuevas.has(c), "falta " + c);
  const lemasOrig = new Set(R.map((e) => e.lema));
  for (const c of nuevas) if (lemasOrig.has(c.split("|")[0])) assert(originales.has(c), "sobra " + c);
});

prueba("verbos: las formas del original no cambian (sin contar el imperativo, nuevo)", () => {
  const R = ref("ref-verbos.json"), clave = (e) => [e.lema, e.w, e.m, e.t, e.v, e.p].join("|");
  const nuevas = new Set(V.FORMAS_VERBALES.flat().map((e) => clave({ ...e, lema: V.VERBOS[e.i].en[0] })));
  const originales = new Set(R.map(clave));
  for (const c of originales) assert(nuevas.has(c), "falta " + c);
  const lemasOrig = new Set(R.map((e) => e.lema));
  for (const c of nuevas) if (lemasOrig.has(c.split("|")[0]) && !c.includes("|Imperativo|")) assert(originales.has(c), "sobra " + c);
});

const forma = (lema, m, t, v, p) => {
  const i = V.VERBOS.findIndex((x) => x.en[0] === lema);
  const e = V.FORMAS_VERBALES[i].filter((x) => x.m === m && x.t === t && x.v === v && x.p === p);
  assert.strictEqual(e.length, 1, `${lema} ${m} ${t} ${v} ${p}: ${e.length} formas`);
  return e[0].w;
};
const decl = (lema, c, n, g = "") => {
  const i = N.LEMAS_NOMINALES.findIndex((x) => x.e[0] === lema);
  return N.FORMAS_NOMINALES[i].find((x) => x.c === c && x.n === n && x.g === g).w;
};

prueba("imperativo", () => {
  const casos = { amo: ["ama", "amate"], moneo: ["mone", "monete"], rego: ["rege", "regite"], audio: ["audi", "audite"], capio: ["cape", "capite"], dico: ["dic", "dicite"], do: ["da", "date"], sum: ["es", "este"], eo: ["i", "ite"] };
  for (const [l, [s, p]] of Object.entries(casos)) {
    assert.strictEqual(forma(l, "Imperativo", "Presente", "Activa", 1), s); assert.strictEqual(forma(l, "Imperativo", "Presente", "Activa", 4), p);
  }
});

prueba("deponentes", () => {
  const D = "Deponente";
  assert.strictEqual(forma("hortor", "Indicativo", "Presente", D, 1), "hortaris");
  assert.strictEqual(forma("hortor", "Indicativo", "Futuro", D, 0), "hortabor");
  assert.strictEqual(forma("vereor", "Indicativo", "Imperfecto", D, 2), "verebatur");
  assert.strictEqual(forma("sequor", "Indicativo", "Presente", D, 1), "sequeris");
  assert.strictEqual(forma("sequor", "Indicativo", "Futuro", D, 0), "sequar");
  assert.strictEqual(forma("sequor", "Indicativo", "Perfecto", D, 0), "secutus sum");
  assert.strictEqual(forma("largior", "Indicativo", "Presente", D, 5), "largiuntur");
  assert.strictEqual(forma("patior", "Indicativo", "Presente", D, 2), "patitur");
  assert.strictEqual(forma("patior", "Subjuntivo", "Imperfecto", D, 0), "paterer");
  assert.strictEqual(forma("hortor", "Subjuntivo", "Presente", D, 2), "hortetur");
  assert.strictEqual(forma("sequor", "Infinitivo", "Presente", D, -1), "sequi");
  assert.strictEqual(forma("largior", "Infinitivo", "Presente", D, -1), "largiri");
  assert.strictEqual(forma("hortor", "Infinitivo", "Futuro", D, -1), "hortaturum esse");
  assert.strictEqual(forma("patior", "Participio", "Presente", "", -1), "patiens");
  assert.strictEqual(forma("sequor", "Participio", "Perfecto", "", -1), "secutus");
  assert.strictEqual(forma("vereor", "Gerundio", "Genitivo", "", -1), "verendi");
  const i = V.VERBOS.findIndex((x) => x.en[0] === "hortor");
  assert(!V.FORMAS_VERBALES[i].some((e) => e.v === "Activa" || e.v === "Pasiva"), "un deponente no tiene voz activa ni pasiva");
});

prueba("irregulares", () => {
  const A = "Activa";
  assert.strictEqual(forma("sum", "Indicativo", "Presente", A, 3), "sumus");
  assert.strictEqual(forma("sum", "Indicativo", "Perfecto", A, 5), "fuerunt");
  assert.strictEqual(forma("sum", "Subjuntivo", "Imperfecto", A, 2), "esset");
  assert.strictEqual(forma("sum", "Infinitivo", "Perfecto", A, -1), "fuisse");
  assert.strictEqual(forma("possum", "Indicativo", "Presente", A, 1), "potes");
  assert.strictEqual(forma("possum", "Indicativo", "Futuro", A, 5), "poterunt");
  assert.strictEqual(forma("possum", "Subjuntivo", "Presente", A, 0), "possim");
  assert.strictEqual(forma("possum", "Subjuntivo", "Imperfecto", A, 3), "possemus");
  assert.strictEqual(forma("eo", "Indicativo", "Presente", A, 5), "eunt");
  assert.strictEqual(forma("eo", "Indicativo", "Imperfecto", A, 0), "ibam");
  assert.strictEqual(forma("eo", "Indicativo", "Futuro", A, 2), "ibit");
  assert.strictEqual(forma("eo", "Indicativo", "Pluscuamperfecto", A, 0), "ieram");
  assert.strictEqual(forma("eo", "Subjuntivo", "Imperfecto", A, 0), "irem");
  assert.strictEqual(forma("eo", "Gerundio", "Genitivo", "", -1), "eundi");
  assert.strictEqual(forma("volo", "Indicativo", "Presente", A, 2), "vult");
  assert.strictEqual(forma("volo", "Indicativo", "Imperfecto", A, 0), "volebam");
  assert.strictEqual(forma("volo", "Indicativo", "Futuro", A, 1), "voles");
  assert.strictEqual(forma("volo", "Subjuntivo", "Imperfecto", A, 2), "vellet");
  assert.strictEqual(forma("volo", "Subjuntivo", "Pluscuamperfecto", A, 0), "voluissem");
});

prueba("participios en femenino y neutro", () => {
  const i = V.VERBOS.findIndex((x) => x.en[0] === "amo");
  const e = V.FORMAS_VERBALES[i].find((x) => x.m === "Indicativo" && x.t === "Perfecto" && x.v === "Pasiva" && x.p === 3);
  assert.deepStrictEqual([e.w, ...e.alt.map((a) => a.join(" "))], ["amati sumus", "amatae sumus", "amata sumus"]);
  const g = V.FORMAS_VERBALES[i].find((x) => x.m === "Gerundivo");
  assert.deepStrictEqual(g.alt.map((a) => a.join("")), ["amanda", "amandum"]);
});

prueba("sustantivos y adjetivos añadidos", () => {
  assert.strictEqual(decl("puer", 1, 0), "puer"); assert.strictEqual(decl("puer", 3, 0), "pueri");
  assert.strictEqual(decl("magister", 2, 0), "magistrum");
  assert.strictEqual(decl("urbs", 3, 1), "urbium"); assert.strictEqual(decl("urbs", 5, 0), "urbe");
  assert.strictEqual(decl("lex", 3, 1), "legum");
  assert.strictEqual(decl("flumen", 2, 0), "flumen"); assert.strictEqual(decl("flumen", 0, 1), "flumina");
  assert.strictEqual(decl("animal", 5, 0), "animali"); assert.strictEqual(decl("animal", 0, 1), "animalia");
  assert.strictEqual(decl("senatus", 4, 0), "senatui");
  assert.strictEqual(decl("pulcher", 0, 0, "m"), "pulcher"); assert.strictEqual(decl("pulcher", 0, 0, "f"), "pulchra"); assert.strictEqual(decl("pulcher", 3, 1, "n"), "pulchrorum");
  assert.strictEqual(decl("acer", 0, 0, "m"), "acer"); assert.strictEqual(decl("acer", 0, 0, "f"), "acris"); assert.strictEqual(decl("acer", 0, 0, "n"), "acre"); assert.strictEqual(decl("acer", 5, 0, "m"), "acri");
  assert.strictEqual(decl("ingens", 2, 0, "n"), "ingens"); assert.strictEqual(decl("ingens", 3, 1, "m"), "ingentium");
});

prueba("ninguna forma vacía ni con huecos", () => {
  for (const e of [...N.FORMAS_NOMINALES.flat(), ...V.FORMAS_VERBALES.flat()]) assert(e.w && !/\s{2}|^\s|\s$|undefined/.test(e.w), JSON.stringify(e));
});

prueba("frases de clase: bien formadas", () => {
  const { FRASES, analizarFrase, leerMorfo, FUNCIONES } = require("../latin/frases.js");
  const { FRASES_CLASE } = require("../latin/frases-clase.js");
  const ok = new Set(["V", "S", ...FUNCIONES.map((f) => f[0])]), ids = new Set(FRASES.map((F) => F.id));
  for (const F of FRASES_CLASE) {
    assert(!ids.has(F.id), "id repetido " + F.id); ids.add(F.id);
    assert.strictEqual(F.n, 4, F.id);
    const { palabras, grupos } = analizarFrase(F);
    for (const g of grupos) assert(ok.has(g.f), `${F.id}: función desconocida ${g.f}`);
    assert.strictEqual(F.mo.length, palabras.length, `${F.id}: hay ${palabras.length} palabras y ${F.mo.length} análisis`);
    const M = F.mo.map(leerMorfo);
    assert(M[0] !== null, F.id + ": la primera palabra no puede ser «+»");
    M.forEach((m, i) => { if (m && m.cat === "V") assert.strictEqual(palabras[i].f, "V", `${F.id}: «${palabras[i].w}» es verbo y no está marcado V`); });
    if (!palabras.some((p) => p.f === "V")) assert(palabras.every((p) => ["VOC", "CN", "NX"].includes(p.f)), F.id + ": sin verbo");
    assert(F.es && F.es.length > 10, F.id + ": sin traducción");
  }
  assert(FRASES_CLASE.length >= 50);
  const { OBRAS_CLASE } = require("../latin/frases-clase.js");
  const todos = OBRAS_CLASE.flatMap((o) => o[2]);
  assert.strictEqual(new Set(todos).size, todos.length, "una frase en dos textos");
  assert.deepStrictEqual([...todos].sort(), FRASES_CLASE.map((F) => F.id).sort(), "todas las frases deben estar en un texto");
});

prueba("frases de clase: árbol de oraciones bien formado", () => {
  const { analizarFrase } = require("../latin/frases.js");
  const { FRASES_CLASE, ORACIONES, ORACION_TIPOS, leerOraciones } = require("../latin/frases-clase.js");
  for (const F of FRASES_CLASE) {
    assert(ORACIONES[F.id], F.id + ": falta su estructura de oraciones");
    const n = analizarFrase(F).palabras.length, O = leerOraciones(ORACIONES[F.id]), vistas = new Set();
    O.forEach((o, k) => {
      assert(ORACION_TIPOS[o.t], `${F.id}: tipo desconocido ${o.t}`);
      assert(o.padre === null ? k === 0 : o.padre < k, `${F.id}: la oración ${k} depende de una posterior`);
      for (const i of o.idx) { assert(i >= 0 && i < n, `${F.id}: palabra ${i} fuera de la frase`); assert(!vistas.has(i), `${F.id}: palabra ${i} en dos oraciones`); vistas.add(i); }
    });
    assert.strictEqual(vistas.size, n, `${F.id}: hay palabras sin oración`);
  }
});

prueba("traducción guiada: las frases están bien formadas", () => {
  const { FRASES, analizarFrase, leerMorfo } = require("../latin/frases.js");
  const NIVEL = { CD: 1, CI: 1, CN: 1, AT: 1, CC: 1, VOC: 1, AG: 2, AA: 3, INF: 3, V: 1, S: 1 };
  const ids = new Set();
  for (const F of FRASES) {
    assert(!ids.has(F.id), "id repetido " + F.id); ids.add(F.id);
    const { grupos } = analizarFrase(F);
    for (const g of grupos) { assert(g.f in NIVEL, `${F.id}: función desconocida ${g.f}`); assert(NIVEL[g.f] <= F.n, `${F.id}: ${g.f} no se ofrece en el nivel ${F.n}`); }
    assert.strictEqual(grupos.filter((g) => g.f === "V").length, 1, F.id + ": debe tener un solo verbo");
    assert(grupos.filter((g) => g.f === "S").length <= 1, F.id + ": más de un sujeto");
    assert.strictEqual(new Set(F.v).size, 4, F.id + ": hacen falta 4 traducciones del verbo distintas");
    assert.strictEqual(new Set([F.es, ...F.malas]).size, 3, F.id + ": hacen falta 3 traducciones distintas");
    assert(/\dª persona del (singular|plural)/.test(F.va), F.id + ": análisis del verbo sin persona");
    assert.strictEqual(F.mo.length, F.la.split(" ").length, F.id + ": hace falta un análisis morfológico por palabra");
    const M = F.mo.map(leerMorfo), P = analizarFrase(F).palabras;
    assert(M[0] !== null, F.id + ": la primera palabra no puede ser «+»");
    M.forEach((m, i) => { if (m && m.cat === "V") assert.strictEqual(P[i].f, "V", `${F.id}: «${P[i].w}» es verbo y no está marcado V`); });
  }
  assert(FRASES.length >= 30);
});

console.log(fallos ? `\n${fallos} prueba(s) fallida(s)` : "\nTodo correcto");
process.exit(fallos ? 1 : 0);
