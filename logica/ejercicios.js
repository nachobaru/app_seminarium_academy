"use strict";
/* Banco de ejercicios de deducción natural, de menos a más difícil.
   id         clave del progreso (no cambiarla una vez publicada)
   premisas   en el orden del enunciado (líneas 1, 2…)
   conclusion lo que hay que deducir
   pasos      pasos previstos (líneas nuevas, sin contar las premisas)
   reglas     ids de las reglas que usa la solución (reglas.js)
   solucion   una deducción de referencia: [fórmula, sigla, [líneas citadas]] por paso. Se acepta cualquier otra válida.
   clase      true si es un ejercicio puesto en clase
   Al añadir uno, pásale las pruebas (node pruebas/logica.test.js): comprueban la solución con el verificador. */
const EJERCICIOS = [
  { id: "lg01", clase: true, premisas: ["p ↔ q", "¬q"], conclusion: "¬p", pasos: 2, reglas: ["EB", "MT"],
    solucion: [["p → q", "EB", [1]], ["¬p", "MT", [3, 2]]] },
  { id: "lg02", premisas: ["p → q", "p"], conclusion: "q ∨ r", pasos: 2, reglas: ["EI", "ID"],
    solucion: [["q", "MP", [1, 2]], ["q ∨ r", "Ad", [3]]] },
  { id: "lg03", premisas: ["p ∧ ¬q", "r → q"], conclusion: "¬r", pasos: 2, reglas: ["EC", "MT"],
    solucion: [["¬q", "Simp", [1]], ["¬r", "MT", [2, 3]]] },
  { id: "lg04", premisas: ["p → (q → r)", "p", "¬r"], conclusion: "¬q", pasos: 2, reglas: ["EI", "MT"],
    solucion: [["q → r", "MP", [1, 2]], ["¬q", "MT", [4, 3]]] },
  { id: "lg05", premisas: ["p → q", "q → r", "r → p"], conclusion: "p ↔ r", pasos: 2, reglas: ["Sil", "IB"],
    solucion: [["p → r", "Sil", [1, 2]], ["p ↔ r", "IB", [4, 3]]] },
  { id: "lg06", premisas: ["p → q", "¬q", "p"], conclusion: "r", pasos: 2, reglas: ["EI", "EN"],
    solucion: [["q", "MP", [1, 3]], ["r", "EN", [4, 2]]] },
  { id: "lg07", clase: true, premisas: ["p → q", "q → r", "¬r", "s ∨ p"], conclusion: "s", pasos: 3, reglas: ["Sil", "MT", "SD"],
    solucion: [["p → r", "Sil", [1, 2]], ["¬p", "MT", [5, 3]], ["s", "SD", [4, 6]]] },
  { id: "lg08", premisas: ["p ∨ q", "¬q", "p → r"], conclusion: "r ∧ p", pasos: 3, reglas: ["SD", "EI", "IC"],
    solucion: [["p", "SD", [1, 2]], ["r", "MP", [3, 4]], ["r ∧ p", "Prod", [5, 4]]] },
  { id: "lg09", premisas: ["¬¬(p ∧ q)", "q → r"], conclusion: "r", pasos: 3, reglas: ["DN", "EC", "EI"],
    solucion: [["p ∧ q", "DN", [1]], ["q", "Simp", [3]], ["r", "MP", [2, 4]]] },
  { id: "lg10", premisas: ["(p ∧ q) → r", "p", "q"], conclusion: "r ∨ s", pasos: 3, reglas: ["IC", "EI", "ID"],
    solucion: [["p ∧ q", "Prod", [2, 3]], ["r", "MP", [1, 4]], ["r ∨ s", "Ad", [5]]] },
  { id: "lg11", premisas: ["¬p → q", "q → r", "¬r"], conclusion: "p", pasos: 3, reglas: ["Sil", "MT", "DN"],
    solucion: [["¬p → r", "Sil", [1, 2]], ["¬¬p", "MT", [4, 3]], ["p", "DN", [5]]] },
  { id: "lg12", clase: true, premisas: ["¬¬p", "p → q", "q → p"], conclusion: "(p ↔ q) ∧ q", pasos: 4, reglas: ["DN", "EI", "IB", "IC"],
    solucion: [["p", "DN", [1]], ["q", "MP", [2, 4]], ["p ↔ q", "IB", [2, 3]], ["(p ↔ q) ∧ q", "Prod", [6, 5]]] },
  { id: "lg13", clase: true, premisas: ["p ↔ ¬q", "q ∨ r", "p"], conclusion: "r ∨ t", pasos: 4, reglas: ["EB", "EI", "SD", "ID"],
    solucion: [["p → ¬q", "EB", [1]], ["¬q", "MP", [4, 3]], ["r", "SD", [2, 5]], ["r ∨ t", "Ad", [6]]] },
  { id: "lg14", premisas: ["p ↔ q", "q ↔ r", "p"], conclusion: "r", pasos: 4, reglas: ["EB", "EI"],
    solucion: [["p → q", "EB", [1]], ["q", "MP", [4, 3]], ["q → r", "EB", [2]], ["r", "MP", [6, 5]]] },
  { id: "lg15", premisas: ["p ∨ q", "p → r", "¬r", "q → s"], conclusion: "s ∧ ¬p", pasos: 4, reglas: ["MT", "SD", "EI", "IC"],
    solucion: [["¬p", "MT", [2, 3]], ["q", "SD", [1, 5]], ["s", "MP", [4, 6]], ["s ∧ ¬p", "Prod", [7, 5]]] },
  { id: "lg16", premisas: ["p ∧ ¬q", "p → q"], conclusion: "r ∧ s", pasos: 4, reglas: ["EC", "EI", "EN"],
    solucion: [["p", "Simp", [1]], ["q", "MP", [2, 3]], ["¬q", "Simp", [1]], ["r ∧ s", "EN", [4, 5]]] },
  { id: "lg17", clase: true, premisas: ["p ∨ q", "¬p ∧ r", "q → s"], conclusion: "s ∧ r", pasos: 5, reglas: ["EC", "SD", "EI", "IC"],
    solucion: [["¬p", "Simp", [2]], ["q", "SD", [1, 4]], ["s", "MP", [3, 5]], ["r", "Simp", [2]], ["s ∧ r", "Prod", [6, 7]]] },
  { id: "lg18", premisas: ["(p ↔ q) ∧ r", "r → s"], conclusion: "s ∧ (q ↔ p)", pasos: 5, reglas: ["EC", "CB", "EI", "IC"],
    solucion: [["p ↔ q", "Simp", [1]], ["q ↔ p", "Conm.B", [3]], ["r", "Simp", [1]], ["s", "MP", [2, 5]], ["s ∧ (q ↔ p)", "Prod", [6, 4]]] },
  { id: "lg19", premisas: ["p ∧ q", "q → (r ∨ s)", "¬s"], conclusion: "r ∧ p", pasos: 5, reglas: ["EC", "EI", "SD", "IC"],
    solucion: [["q", "Simp", [1]], ["r ∨ s", "MP", [2, 4]], ["r", "SD", [5, 3]], ["p", "Simp", [1]], ["r ∧ p", "Prod", [6, 7]]] },
  { id: "lg20", premisas: ["(p → q) ∧ (q → r)", "¬r", "p ∨ s"], conclusion: "s", pasos: 5, reglas: ["EC", "Sil", "MT", "SD"],
    solucion: [["p → q", "Simp", [1]], ["q → r", "Simp", [1]], ["p → r", "Sil", [4, 5]], ["¬p", "MT", [6, 2]], ["s", "SD", [3, 7]]] },
  { id: "lg21", premisas: ["(p → q) ∧ ¬r", "q → p", "(p ↔ q) → (r ∨ s)"], conclusion: "s", pasos: 5, reglas: ["EC", "IB", "EI", "SD"],
    solucion: [["p → q", "Simp", [1]], ["p ↔ q", "IB", [4, 2]], ["r ∨ s", "MP", [3, 5]], ["¬r", "Simp", [1]], ["s", "SD", [6, 7]]] },
  { id: "lg22", premisas: ["(p ∨ q) ↔ r", "¬r ∧ s", "t → (p ∨ q)"], conclusion: "¬t ∧ s", pasos: 6, reglas: ["EB", "EC", "MT", "IC"],
    solucion: [["(p ∨ q) → r", "EB", [1]], ["¬r", "Simp", [2]], ["¬(p ∨ q)", "MT", [4, 5]], ["¬t", "MT", [3, 6]], ["s", "Simp", [2]], ["¬t ∧ s", "Prod", [7, 8]]] },
  { id: "lg23", premisas: ["¬(p ∧ q) → r", "¬r", "(p ∧ q) → s", "s → t"], conclusion: "t ∧ q", pasos: 6, reglas: ["MT", "DN", "Sil", "EI", "EC", "IC"],
    solucion: [["¬¬(p ∧ q)", "MT", [1, 2]], ["p ∧ q", "DN", [5]], ["(p ∧ q) → t", "Sil", [3, 4]], ["t", "MP", [7, 6]], ["q", "Simp", [6]], ["t ∧ q", "Prod", [8, 9]]] },
  { id: "lg24", premisas: ["p ↔ (q ∧ r)", "¬¬p", "r → (s ∨ t)", "¬t"], conclusion: "s ∧ q", pasos: 8, reglas: ["DN", "EB", "EI", "EC", "SD", "IC"],
    solucion: [["p", "DN", [2]], ["p → (q ∧ r)", "EB", [1]], ["q ∧ r", "MP", [6, 5]], ["r", "Simp", [7]], ["s ∨ t", "MP", [3, 8]], ["s", "SD", [9, 4]], ["q", "Simp", [7]], ["s ∧ q", "Prod", [10, 11]]] },
];

if (typeof module !== "undefined") module.exports = EJERCICIOS;
