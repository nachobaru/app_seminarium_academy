"use strict";
/* Lógica: el lector de fórmulas, el verificador de reglas y el banco de ejercicios.
   Cada solución de referencia tiene que ser válida, llegar a la conclusión en los pasos previstos y usar solo
   las reglas que dice; y algunas deducciones mal hechas se tienen que rechazar con su motivo.
   Uso: node pruebas/logica.test.js */
const assert = require("assert");
const F = require("../logica/formulas.js");
const R = require("../logica/reglas.js");
const { EJERCICIOS, EJERCICIOS_EXAMEN } = require("../logica/ejercicios.js");
let fallos = 0;
const prueba = (nombre, fn) => { try { fn(); console.log("ok  ", nombre); } catch (e) { fallos++; console.log("FALLO", nombre, "\n     ", e.message); } };
const pasos = (sol) => sol.map(([f, regla, citas]) => ({ f, regla, citas }));

prueba("fórmulas: notación de teclado y precedencia", () => {
  const igual = (a, b) => assert(F.igual(F.leer(a), F.leer(b)), `«${a}» debería ser «${b}»`);
  igual("p y q", "p ∧ q");
  igual("p o q", "p ∨ q");
  igual("p -> q", "p → q");
  igual("p <-> q", "p ↔ q");
  igual("~p", "¬p");
  igual("no p", "¬p");
  igual("¬p ∧ q ∨ r → s ↔ t", "(((¬p ∧ q) ∨ r) → s) ↔ t");
  igual("p ∧ q ∧ r", "(p ∧ q) ∧ r");
  igual("p → q → r", "p → (q → r)");
  igual("no no p", "¬¬p");
  igual("pyq", "p ∧ q");
  igual("[p v q] & ~r", "(p ∨ q) ∧ ¬r");
  assert(!F.igual(F.leer("p ∧ (q ∧ r)"), F.leer("(p ∧ q) ∧ r")), "la asociación cuenta");
  assert(!F.igual(F.leer("p ∧ q"), F.leer("q ∧ p")), "el orden cuenta");
  for (const mal of ["", "p q", "(p", "p)", "p ∧", "→ q", "#", "p ∧∧ q", "3"]) assert(F.probar(mal).error, `«${mal}» debería dar error`);
});

prueba("fórmulas: se pintan como en clase y se vuelven a leer igual", () => {
  assert.strictEqual(F.pintar(F.leer("p y q o r")), "(p ∧ q) ∨ r");
  assert.strictEqual(F.pintar(F.leer("no(p -> q)")), "¬(p → q)");
  assert.strictEqual(F.pintar(F.leer("¬p ∧ r")), "¬p ∧ r");
  for (const E of [...EJERCICIOS, ...EJERCICIOS_EXAMEN]) for (const t of [...E.premisas, E.conclusion, ...E.solucion.map((x) => x[0])]) {
    const f = F.leer(t);
    assert(F.igual(F.leer(F.pintar(f)), f), t);
  }
});

prueba("catálogo: siglas y alias", () => {
  const es = (sigla, id) => assert.strictEqual((R.buscarRegla(sigla) || {}).R?.id, id, sigla);
  es("IC", "IC"); es("Prod", "IC"); es("EC", "EC"); es("Simp", "EC"); es("ID", "ID"); es("Ad", "ID");
  es("EI", "EI"); es("MP", "EI"); es("II", "II"); es("TD", "II"); es("IB", "IB"); es("ICO", "IB"); es("EB", "EB"); es("ECO", "EB");
  es("SD1", "SD"); es("SD 2", "SD"); es("EB1", "EB"); es("Conm.B", "CB"); es("conm b", "CB"); es("In", "IN"); es("Abs", "IN"); es("Cas", "Cas"); es("ED", "ED");
  es("Dil.1", "Dil1"); es("Dil. D.1", "Dil2"); es("Dil.3", "Dil3"); es("Dil.4", "Dil4"); es("Df.2", "Df2"); es("Trans. B", "TB"); es("DM 1", "DM1");
  // Def. C.1 es del conjuntor y del implicador; DM, de las dos leyes de De Morgan
  assert.deepStrictEqual(R.buscarRegla("Def. C.1").todas.map((x) => x.id), ["DefC1", "Df1"]);
  assert.deepStrictEqual(R.buscarRegla("DM").todas.map((x) => x.id), ["DM1", "DM2"]);
  assert.strictEqual(R.buscarRegla("SD2").forma, 1);
  assert.strictEqual(R.buscarRegla("XYZ"), null);
  const dadas = ["DN", "EN", "IC", "EC", "CC", "ID", "SD", "EI", "MT", "Sil", "IB", "CB", "EB", "ED", "CD", "TB"];
  assert.deepStrictEqual([...R.DADAS].sort(), [...dadas].sort());
  for (const Q of R.CATALOGO) {
    assert(Q.supuesto || Q.formas.length, Q.id + " sin formas");
    for (const fo of Q.formas) assert.strictEqual(fo.prem.length, Q.n, Q.id + ": todas las formas con las mismas premisas");
  }
});

prueba("reglas: las de definición, De Morgan y conmutativas valen en los dos sentidos", () => {
  const vale = (prem, conc, regla) => {
    const r = R.corregir({ premisas: [prem], conclusion: conc, pasos: 1 }, [{ f: conc, regla, citas: [1] }]);
    assert(r.todasBien, `${prem} ⊢ ${conc} por ${regla}: ${r.lineas[0].msg}`);
  };
  vale("¬(p ∧ q)", "¬p ∨ ¬q", "DM 1"); vale("¬p ∨ ¬q", "¬(p ∧ q)", "DM 1"); vale("¬p ∨ ¬q", "¬(p ∧ q)", "DM");
  vale("¬(p ∨ q)", "¬p ∧ ¬q", "DM 2"); vale("¬p ∧ ¬q", "¬(p ∨ q)", "DM 2");
  vale("p ∧ q", "¬(p → ¬q)", "Def. C.1"); vale("¬(p → ¬q)", "p ∧ q", "Def. C.1");
  vale("p → q", "¬(p ∧ ¬q)", "Def. C.1"); vale("¬(p ∧ ¬q)", "p → q", "Df. 1");
  vale("p ∧ q", "¬(¬p ∨ ¬q)", "Def. C.2"); vale("p → q", "¬p ∨ q", "Def. C.2"); vale("¬p ∨ q", "p → q", "Df. 2");
  vale("p ∨ q", "¬p → q", "Def. D.1"); vale("¬p → q", "p ∨ q", "Def. D.1");
  vale("p ∨ q", "¬(¬p ∧ ¬q)", "Def. D.2"); vale("¬(¬p ∧ ¬q)", "p ∨ q", "Def. D.2");
  vale("p ∧ q", "q ∧ p", "CC"); vale("p ↔ q", "q ↔ p", "Conm.B"); vale("p ∨ q", "q ∨ p", "CD"); vale("q ∨ q", "q", "ED");
  const r = R.corregir({ premisas: ["p → q"], conclusion: "¬(p ∧ ¬q)", pasos: 1 }, [{ f: "¬(p ∧ ¬q)", regla: "Df. 2", citas: [1] }]);
  assert(!r.todasBien, "Df. 2 no da ¬(p ∧ ¬q)");
});

prueba("reglas: dilemas, transitiva del bicondicional y adición por los dos lados, como en los ejercicios de clase", () => {
  const vale = (premisas, conc, regla, citas) => {
    const r = R.corregir({ premisas, conclusion: conc, pasos: 1 }, [{ f: conc, regla, citas }]);
    assert(r.todasBien, `${premisas.join(", ")} ⊢ ${conc} por ${regla}: ${r.lineas[0].msg}`);
  };
  vale(["p ∨ q", "p → r", "q → r"], "r", "Dil.1", [1, 2, 3]);
  vale(["¬p ∨ ¬q", "r → p", "r → q"], "¬r", "Dil.2", [1, 2, 3]);
  vale(["p ∨ q", "p → r", "q → s"], "r ∨ s", "Dil.3", [1, 2, 3]);
  vale(["¬p ∨ ¬q", "r → p", "s → q"], "¬r ∨ ¬s", "Dil.4", [1, 2, 3]);
  vale(["p ↔ q", "q ↔ r"], "p ↔ r", "Trans. B", [1, 2]);
  vale(["p"], "p ∨ q", "Ad", [1]);
  vale(["p"], "q ∨ p", "Ad", [1]);
});

/* Comprueba cada ejercicio con su solución de referencia */
for (const E of EJERCICIOS) {
  prueba(`ejercicio ${E.id}: ${E.premisas.join("; ")} ⊢ ${E.conclusion}`, () => {
    for (const t of [...E.premisas, E.conclusion]) F.leer(t);
    const r = R.corregir(E, pasos(E.solucion), { activas: R.DADAS });
    r.lineas.forEach((x, k) => assert(x.ok, `línea ${E.premisas.length + k + 1} (${E.solucion[k].join(" ")}): ${x.msg}`));
    assert(r.llega, "la última línea no es la conclusión");
    assert.strictEqual(r.usados, E.pasos, "los pasos previstos no coinciden con la solución");
    const usadas = [...new Set(r.lineas.map((x) => x.id))].sort();
    assert.deepStrictEqual(usadas, [...E.reglas].sort(), "las reglas que dice no son las de la solución");
    assert(E.reglas.every((id) => R.POR_ID[id].dada), "usa reglas que no se han dado en clase");
  });
}

/* Ejercicios Examen (hojas de clase): solución válida, que llega, y en no más pasos que la hoja */
for (const E of EJERCICIOS_EXAMEN) {
  prueba(`examen ${E.id} (${E.tema}): ${E.premisas.join("; ")} ⊢ ${E.conclusion}`, () => {
    const r = R.corregir(E, pasos(E.solucion), { activas: R.DADAS });
    r.lineas.forEach((x, k) => assert(x.ok, `línea ${E.premisas.length + k + 1} (${E.solucion[k].join(" ")}): ${x.msg}`));
    assert(r.llega, "la última línea no es la conclusión");
    assert(r.usados <= E.pasos, `la solución tiene ${r.usados} pasos y la hoja ${E.pasos}`);
    const usadas = [...new Set(r.lineas.map((x) => x.id))].sort();
    assert.deepStrictEqual(usadas, [...E.reglas].sort(), "las reglas que dice no son las de la solución");
  });
}

prueba("reglas: costumbres de clase (contradictoria en SD y MT, DN en los dos sentidos, conmutativas dentro)", () => {
  const vale = (premisas, conc, regla, citas) => {
    const r = R.corregir({ premisas, conclusion: conc, pasos: 1 }, [{ f: conc, regla, citas }]);
    assert(r.todasBien, `${premisas.join(", ")} ⊢ ${conc} por ${regla}: ${r.lineas[0].msg}`);
  };
  vale(["w ∨ ¬u", "u"], "w", "SD", [1, 2]);
  vale(["t → ¬w", "w"], "¬t", "MT", [1, 2]);
  vale(["¬r → ¬s", "s"], "r", "MT", [1, 2]);
  vale(["¬r → ¬s", "s"], "¬¬r", "MT", [1, 2]);
  vale(["s"], "¬¬s", "DN", [1]);
  vale(["¬(s ∨ r) → p"], "¬(r ∨ s) → p", "CD", [1]);
  vale(["(p ∧ q) → r"], "(q ∧ p) → r", "CC", [1]);
  const r = R.corregir({ premisas: ["¬(s ∨ r) → p"], conclusion: "¬(r ∨ s) → q", pasos: 1 }, [{ f: "¬(r ∨ s) → q", regla: "CD", citas: [1] }]);
  assert(!r.todasBien, "CD solo cambia el orden");
  const m = R.corregir({ premisas: ["p → q", "q"], conclusion: "¬p", pasos: 1 }, [{ f: "¬p", regla: "MT", citas: [1, 2] }]);
  assert(!m.todasBien, "MT con el consecuente sin negar no vale");
});

prueba("fórmulas: más variables (m, n, u, w, z) y o, v, y siguen siendo conectivas", () => {
  assert(F.igual(F.leer("m y n o u"), F.leer("(m ∧ n) ∨ u")));
  assert(F.igual(F.leer("w v z"), F.leer("w ∨ z")));
  assert(F.igual(F.leer("no n"), F.leer("¬n")));
  assert(F.igual(F.leer("P → Q"), F.leer("p → q")));
});

prueba("ejercicios: ids únicos y estables", () => {
  const ex = EJERCICIOS_EXAMEN.map((E) => E.id);
  assert.strictEqual(new Set(ex).size, ex.length);
  for (const id of ex) assert(/^ex\d\d$/.test(id), id);
  const ids = EJERCICIOS.map((E) => E.id);
  assert.strictEqual(new Set(ids).size, ids.length);
  for (const id of ids) assert(/^lg\d\d$/.test(id), id);
});

prueba("pistas: el buscador encuentra un camino válido en todos los ejercicios", () => {
  for (const E of [...EJERCICIOS, ...EJERCICIOS_EXAMEN]) {
    const conocidas = E.premisas.map((f, i) => ({ f: F.leer(f), n: i + 1 }));
    const plan = R.buscarPlan(conocidas, E.conclusion, R.DADAS);
    assert(plan && plan.length, E.id + ": sin camino");
    // Lo convierte en una deducción y la corrige
    const P = E.premisas.length, ps = plan.map((x) => ({ f: F.pintar(x.f), regla: x.sigla, citas: x.citas.map((c) => (typeof c === "number" ? c : P + c.paso + 1)) }));
    const r = R.corregir(E, ps, { activas: R.DADAS });
    assert(r.todasBien && r.llega, `${E.id}: el camino de la pista no vale: ${r.lineas.map((x) => x.msg).join(" | ")}`);
    assert(ps.length <= E.pasos + 2, `${E.id}: la pista da un camino de ${ps.length} pasos (previstos ${E.pasos})`);
  }
});

prueba("pistas: siguen desde lo que ya ha escrito el alumno, aunque vaya por otro camino", () => {
  const E = EJERCICIOS.find((x) => x.id === "lg17");
  // Empieza por r Simp(2), que la referencia deja para luego
  const hechas = R.deducidas(E.premisas, [{ f: "r", regla: "Simp", citas: [2] }]);
  const plan = R.buscarPlan(hechas, E.conclusion);
  assert(plan.every((x) => !F.igual(x.f, F.leer("r"))), "no vuelve a pedir r");
  assert.strictEqual(plan.length, 4);
});

/* Deducciones mal hechas: tienen que rechazarse y decir por qué */
const mal = (E, sol, linea, trozo) => {
  const r = R.corregir(E, pasos(sol), { activas: R.DADAS });
  const x = r.lineas[linea - E.premisas.length - 1];
  assert(!x.ok, `la línea ${linea} debería estar mal`);
  if (trozo) assert(x.msg.includes(trozo), `mensaje: «${x.msg}», esperaba «${trozo}»`);
  return r;
};
const E5 = { premisas: ["p ∨ q", "¬p ∧ r", "q → s"], conclusion: "s ∧ r", pasos: 5 };

prueba("rechaza: MP con una línea que no es el antecedente", () => {
  const E = { premisas: ["p → q", "r", "p ∧ r"], conclusion: "q", pasos: 1 };
  mal(E, [["q", "MP", [1, 2]]], 4, "MP pide una condicional y su antecedente; la línea 2 no es el antecedente de la 1");
});
prueba("rechaza: MP sin ninguna condicional", () => {
  const E = { premisas: ["p", "q"], conclusion: "q", pasos: 1 };
  mal(E, [["q", "MP", [1, 2]]], 3, "ninguna de las líneas 1 y 2 es una condicional");
});
prueba("rechaza: SD con la negación que no toca y dice qué da", () => {
  mal(E5, [["¬p", "Simp", [2]], ["p", "SD", [1, 4]]], 5, "da «q»");
});
prueba("rechaza: SD1 cuando es SD2", () => {
  const E = { premisas: ["p ∨ q", "¬q"], conclusion: "p", pasos: 1 };
  mal(E, [["p", "SD1", [1, 2]]], 3, "Eso es SD2");
});
prueba("rechaza: citar una línea posterior o que no existe", () => {
  mal(E5, [["q", "SD", [1, 5]], ["¬p", "Simp", [2]]], 4, "después");
  mal(E5, [["¬p", "Simp", [9]]], 4, "no existe");
});
prueba("rechaza: número de líneas equivocado", () => {
  mal(E5, [["¬p", "Simp", [2, 1]]], 4, "usa una línea");
});
prueba("rechaza: regla que no está entre las dadas", () => {
  const E = { premisas: ["¬(p ∧ q)"], conclusion: "¬p ∨ ¬q", pasos: 1 };
  mal(E, [["¬p ∨ ¬q", "DM 1", [1]]], 2, "no está entre las reglas dadas");
});
prueba("rechaza: regla con supuesto (segunda fase)", () => {
  mal(E5, [["p → q", "TD", [1]]], 4, "segunda fase");
});
prueba("rechaza: fórmula mal escrita o sin regla", () => {
  mal(E5, [["¬p ∧", "Simp", [2]]], 4, "no se puede leer");
  mal(E5, [["¬p", "", [2]]], 4, "Falta la regla");
});
prueba("rechaza: Prod que no corresponde y avisa si sale por otra regla", () => {
  const r = mal(E5, [["¬p", "MP", [2]]], 4);
  assert(r.lineas[0].msg.includes("usa 2 líneas"), r.lineas[0].msg);
  mal({ premisas: ["p", "q"], conclusion: "p ∧ r", pasos: 1 }, [["p ∧ r", "Prod", [1, 2]]], 3, "da «p ∧ q» o «q ∧ p»");
  mal({ premisas: ["p → q", "¬q"], conclusion: "¬p", pasos: 1 }, [["¬p", "MP", [1, 2]]], 3, "sí sale por MT");
});
prueba("corrige cada línea por lo que cita, aunque una anterior esté mal (como el profesor)", () => {
  const r = R.corregir(E5, pasos([["¬q", "Simp", [2]], ["p", "SD", [1, 4]], ["s", "MP", [3, 5]]]), { activas: R.DADAS });
  assert(!r.lineas[0].ok, "¬q no sale de ¬p ∧ r");
  assert(r.lineas[1].ok, "p sí sale de p ∨ q y ¬q (línea 4), aunque la 4 esté mal");
  assert(!r.lineas[2].ok, "s no sale de q → s y p");
  assert(!r.llega);
});
prueba("acepta otra deducción válida distinta de la de referencia, y más pasos de los previstos", () => {
  const r = R.corregir(E5, pasos([["r", "Simp", [2]], ["¬p", "Simp", [2]], ["q", "SD", [1, 5]], ["s", "MP", [3, 6]], ["¬p ∧ r", "Prod", [5, 4]], ["s ∧ r", "Prod", [7, 4]]]), { activas: R.DADAS });
  assert(r.todasBien && r.llega);
  assert.strictEqual(r.usados, 6);
});
prueba("subdeducciones: no se cita lo que está dentro de un supuesto cerrado", () => {
  const L = [{ f: "p", premisa: true }, { f: "q", nivel: 1, supuesto: true }, { f: "q", nivel: 1 }, { f: "r", nivel: 0 }];
  assert(R.accesible(L, 0, 3));
  assert(R.accesible(L, 1, 2));
  assert(!R.accesible(L, 1, 3));
  assert(!R.accesible(L, 2, 3));
});

console.log(fallos ? `\n${fallos} prueba(s) fallida(s)` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
