"use strict";
/* Fórmulas de lógica de enunciados: leerlas de lo que escribe el alumno, pintarlas y compararlas.
   Notación que se acepta (también la de teclado):
     ¬  ~  !  no        negación          ∧  &  ^  y        conjunción
     ∨  |  o  v         disyunción        →  ->  =>  ⊃     condicional       ↔  <->  <=>  ≡   bicondicional
   Variables: cualquier letra minúscula menos o, v, y (que son conectivas): p, q, r, s, t, m, n, u, w, z…
   Paréntesis ( ) o [ ].
   Precedencia, de más fuerte a más débil: ¬ > ∧ > ∨ > → > ↔. ∧ y ∨ se agrupan por la izquierda (p ∧ q ∧ r es
   (p ∧ q) ∧ r); → y ↔ por la derecha (p → q → r es p → (q → r)).
   Una fórmula es un árbol: { t: "var", n: "p" }, { t: "no", a }, { t: "y" | "o" | "si" | "ssi", a, b }.
   En los esquemas de las reglas (reglas.js) las letras mayúsculas A, B, C, D son metavariables: { t: "meta", n: "A" },
   y «%A» es «la contradictoria de A»: ¬A o, si A ya es ¬X, también X (en clase, en SD y MT la negación de ¬u vale u).
   Dos fórmulas son iguales si lo son sus árboles: «p∧q», «p y q» y «(p) ∧ (q)» son la misma. */
const FORMULAS = (function () {
  const VARIABLES = ["p", "q", "r", "s", "t"]; // las de siempre; un ejercicio puede usar más
  const esVariable = (x) => /^[a-zñ]$/.test(x) && !"ovy".includes(x);
  const SIMBOLO = { no: "¬", y: "∧", o: "∨", si: "→", ssi: "↔" };
  const NOMBRE = { no: "negación", y: "conjunción", o: "disyunción", si: "condicional", ssi: "bicondicional", var: "variable" };
  const BINARIOS = ["y", "o", "si", "ssi"];

  class ErrorFormula extends Error {}

  /* ---------- leer ---------- */
  function fichas(texto, meta) {
    const s = String(texto ?? ""), r = [];
    let i = 0;
    const mas = (t, v) => r.push({ t, v, i });
    while (i < s.length) {
      const c = s[i], resto = s.slice(i);
      if (/\s/.test(c)) { i++; continue; }
      const op = [["<->", "ssi"], ["<=>", "ssi"], ["->", "si"], ["=>", "si"]].find(([x]) => resto.startsWith(x));
      if (op) { mas("op", op[1]); i += op[0].length; continue; }
      if ("↔≡⇔".includes(c)) { mas("op", "ssi"); i++; continue; }
      if ("→⊃⇒".includes(c)) { mas("op", "si"); i++; continue; }
      if ("∧&^·".includes(c)) { mas("op", "y"); i++; continue; }
      if ("∨|".includes(c)) { mas("op", "o"); i++; continue; }
      if ("¬~!-".includes(c)) { mas("no"); i++; continue; }
      if (meta && c === "%") { mas("contra"); i++; continue; }
      if ("([".includes(c)) { mas("("); i++; continue; }
      if (")]".includes(c)) { mas(")"); i++; continue; }
      if (/[a-zA-ZñÑ]/.test(c)) {
        // Una tira de letras: «no», «y», «o», «v» o variables seguidas («pyq» = p ∧ q)
        let j = i;
        while (j < s.length && /[a-zA-ZñÑ]/.test(s[j])) j++;
        const tira = s.slice(i, j);
        for (let k = 0; k < tira.length;) {
          const x = tira[k];
          if (meta && /[A-D]/.test(x)) { r.push({ t: "meta", v: x, i: i + k }); k++; continue; }
          const m = x.toLowerCase();
          if (tira.slice(k, k + 2).toLowerCase() === "no") { r.push({ t: "no", i: i + k }); k += 2; continue; }
          if (m === "y") { r.push({ t: "op", v: "y", i: i + k }); k++; continue; }
          if (m === "o" || m === "v") { r.push({ t: "op", v: "o", i: i + k }); k++; continue; }
          if (esVariable(m)) { r.push({ t: "var", v: m, i: i + k }); k++; continue; }
          throw new ErrorFormula(`«${x}» no es una variable.`);
        }
        i = j; continue;
      }
      throw new ErrorFormula(`No entiendo el signo «${c}».`);
    }
    return r;
  }

  /* Lee una fórmula. Lanza ErrorFormula con un mensaje para el alumno si no está bien escrita. */
  function leer(texto, { meta = false } = {}) {
    const f = fichas(texto, meta);
    if (!f.length) throw new ErrorFormula("Falta la fórmula.");
    let k = 0;
    const ver = () => f[k], es = (t, v) => f[k] && f[k].t === t && (v === undefined || f[k].v === v);
    const falta = () => {
      if (k >= f.length) throw new ErrorFormula("La fórmula está incompleta: falta algo al final.");
      const x = f[k];
      if (x.t === ")") throw new ErrorFormula("Sobra un paréntesis de cierre o falta algo delante de él.");
      if (x.t === "op") throw new ErrorFormula(`Falta una fórmula antes de «${SIMBOLO[x.v]}».`);
      throw new ErrorFormula("La fórmula no está bien formada.");
    };
    function ssi() { const a = si(); if (es("op", "ssi")) { k++; return { t: "ssi", a, b: ssi() }; } return a; }
    function si() { const a = o(); if (es("op", "si")) { k++; return { t: "si", a, b: si() }; } return a; }
    function o() { let a = y(); while (es("op", "o")) { k++; a = { t: "o", a, b: y() }; } return a; }
    function y() { let a = no(); while (es("op", "y")) { k++; a = { t: "y", a, b: no() }; } return a; }
    function no() {
      if (es("no")) { k++; return { t: "no", a: no() }; }
      if (es("contra")) { k++; return { t: "contra", a: no() }; }
      if (es("(")) {
        k++;
        const a = ssi();
        if (!es(")")) throw new ErrorFormula(k >= f.length ? "Falta cerrar un paréntesis." : "Falta un signo entre dos partes de la fórmula.");
        k++; return a;
      }
      if (es("var")) { const n = ver().v; k++; return { t: "var", n }; }
      if (es("meta")) { const n = ver().v; k++; return { t: "meta", n }; }
      return falta();
    }
    const a = ssi();
    if (k < f.length) {
      if (es(")")) throw new ErrorFormula("Sobra un paréntesis de cierre.");
      throw new ErrorFormula("Falta un signo (∧, ∨, →, ↔) entre dos partes de la fórmula.");
    }
    return a;
  }

  /* Como leer, pero sin lanzar: { f } o { error } */
  function probar(texto) {
    try { return { f: leer(texto) }; } catch (e) { if (e instanceof ErrorFormula) return { error: e.message }; throw e; }
  }

  /* ---------- pintar ---------- */
  /* Como en clase: cada parte compuesta va entre paréntesis, aunque la precedencia no lo exija: (p ∧ q) ∨ r,
     (p ∧ q) ∧ r, p → (q → r). La negación no los necesita: ¬p ∧ q. Solo se quitan los de fuera.
     libres: cómo pintar una metavariable sin valor (por defecto, su letra). */
  function pintar(f, libres) {
    if (!f) return "";
    if (f.t === "var") return f.n;
    if (f.t === "meta") return libres === undefined ? f.n : libres;
    const hijo = (h) => (BINARIOS.includes(h.t) ? `(${pintar(h, libres)})` : pintar(h, libres));
    if (f.t === "no" || f.t === "contra") return "¬" + (BINARIOS.includes(f.a.t) ? `(${pintar(f.a, libres)})` : pintar(f.a, libres));
    return `${hijo(f.a)} ${SIMBOLO[f.t]} ${hijo(f.b)}`;
  }

  /* ---------- comparar y unificar ---------- */
  function igual(a, b) {
    if (!a || !b || a.t !== b.t) return false;
    if (a.t === "var" || a.t === "meta") return a.n === b.n;
    if (a.t === "no" || a.t === "contra") return igual(a.a, b.a);
    return igual(a.a, b.a) && igual(a.b, b.b);
  }
  /* Clave única por árbol, para Map y Set */
  function clave(f) {
    if (f.t === "var") return f.n;
    if (f.t === "meta") return "$" + f.n;
    if (f.t === "no") return "~" + clave(f.a);
    if (f.t === "contra") return "%" + clave(f.a);
    return `(${clave(f.a)}${SIMBOLO[f.t]}${clave(f.b)})`;
  }
  /* Encaja una fórmula en un esquema con metavariables. Devuelve la sustitución ampliada o null. */
  function unificar(esquema, f, s = {}) {
    if (esquema.t === "meta") {
      if (s[esquema.n]) return igual(s[esquema.n], f) ? s : null;
      return { ...s, [esquema.n]: f };
    }
    if (esquema.t === "contra") {
      // ¬A encaja; y si A es (o será) ¬X, también X
      const s1 = f.t === "no" ? unificar(esquema.a, f.a, s) : null;
      return s1 || unificar(esquema.a, { t: "no", a: f }, s);
    }
    if (esquema.t !== f.t) return null;
    if (f.t === "var") return esquema.n === f.n ? s : null;
    const s1 = unificar(esquema.a, f.a, s);
    if (!s1 || f.t === "no") return s1;
    return unificar(esquema.b, f.b, s1);
  }
  /* Pone en el esquema lo que vale cada metavariable (las que no tienen valor se quedan como están) */
  function sustituir(esquema, s) {
    if (esquema.t === "meta") return s[esquema.n] || esquema;
    if (esquema.t === "var") return esquema;
    if (esquema.t === "no" || esquema.t === "contra") return { t: "no", a: sustituir(esquema.a, s) };
    return { t: esquema.t, a: sustituir(esquema.a, s), b: sustituir(esquema.b, s) };
  }
  const tieneMeta = (f) => f.t === "meta" || (f.a && tieneMeta(f.a)) || (f.b && tieneMeta(f.b)) || false;
  const tamano = (f) => 1 + (f.a ? tamano(f.a) : 0) + (f.b ? tamano(f.b) : 0);
  function subformulas(f, r = []) {
    r.push(f);
    if (f.a) subformulas(f.a, r);
    if (f.b) subformulas(f.b, r);
    return r;
  }
  /* Nombre de lo que es: «una condicional», «una negación»… */
  const conArticulo = (f) => (f.t === "var" ? "una variable" : "una " + NOMBRE[f.t]);

  return { VARIABLES, esVariable, SIMBOLO, NOMBRE, ErrorFormula, leer, probar, pintar, igual, clave, unificar, sustituir, tieneMeta, tamano, subformulas, conArticulo };
})();

if (typeof module !== "undefined") module.exports = FORMULAS;
