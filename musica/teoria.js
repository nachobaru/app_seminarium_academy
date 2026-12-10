"use strict";
/* Teoría musical calculada (intervalos, tonalidades, escalas y acordes) sobre el modelo de notacion.js:
   una nota es {d, alt}: d = índice diatónico (octava·7 + letra, Do central = 28) y alt = alteración (-2…2). */
(function (MUS) {
  const mid = (n) => MUS.midiDe(n.d, n.alt);
  const nombre = (n, oct) => MUS.nombreDe(n.d, n.alt, oct);
  const txtNota = (n) => `${n.d >= 0 ? MUS.NOMBRES[MUS.letraDe(n.d)] : ""}${n.alt ? MUS.SIGNO[n.alt] : ""}`;
  const ORD = ["", "1.ª", "2.ª", "3.ª", "4.ª", "5.ª", "6.ª", "7.ª", "8.ª"];

  /* ---------- intervalos ---------- */
  // [id, tamaño (nº de notas contando las dos), semitonos, nombre corto, nombre largo]
  const INTERVALOS = [
    ["2m", 2, 1, "2.ª menor", "segunda menor"], ["2M", 2, 2, "2.ª mayor", "segunda mayor"],
    ["3m", 3, 3, "3.ª menor", "tercera menor"], ["3M", 3, 4, "3.ª mayor", "tercera mayor"],
    ["4J", 4, 5, "4.ª justa", "cuarta justa"], ["4A", 4, 6, "4.ª aumentada", "cuarta aumentada"],
    ["5d", 5, 6, "5.ª disminuida", "quinta disminuida"], ["5J", 5, 7, "5.ª justa", "quinta justa"],
    ["6m", 6, 8, "6.ª menor", "sexta menor"], ["6M", 6, 9, "6.ª mayor", "sexta mayor"],
    ["7m", 7, 10, "7.ª menor", "séptima menor"], ["7M", 7, 11, "7.ª mayor", "séptima mayor"],
    ["8J", 8, 12, "8.ª justa", "octava justa"],
  ];
  const intervalo = (id) => INTERVALOS.find((i) => i[0] === id);
  /* Nota que está un intervalo por encima (o por debajo, sentido -1) de otra */
  function sobre(n, id, sentido = 1) {
    const [, tam, semis] = intervalo(id);
    const d = n.d + sentido * (tam - 1);
    const alt = mid(n) + sentido * semis - MUS.midiDe(d, 0);
    return { d, alt };
  }
  /* Intervalo ascendente entre dos notas: devuelve la fila de INTERVALOS (o null si no es de las nombradas) */
  function entre(a, b) {
    if (mid(b) < mid(a) || (mid(b) === mid(a) && b.d < a.d)) [a, b] = [b, a];
    const tam = b.d - a.d + 1, semis = mid(b) - mid(a);
    return INTERVALOS.find((i) => i[1] === tam && i[2] === semis) || null;
  }
  const NATURAL_SEMIS = { 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12 };

  /* ---------- tonalidades ---------- */
  // n = alteraciones de la armadura (+ sostenidos, − bemoles)
  const letraTonica = (n) => (((n * 4) % 7) + 7) % 7;
  function tonicaMayor(n) { const l = letraTonica(n); return { d: 28 + l, alt: MUS.armaduraLetras(n)[l] }; }
  function tonicaMenor(n) { const l = (letraTonica(n) + 5) % 7; return { d: 28 + l, alt: MUS.armaduraLetras(n)[l] }; }
  const nombreTon = (n, modo) => (modo === "menor" ? txtNota(tonicaMenor(n)) + " menor" : txtNota(tonicaMayor(n)) + " mayor");
  const textoArm = (n) => (n === 0 ? "ninguna alteración" : Math.abs(n) + (n > 0 ? (n === 1 ? " sostenido" : " sostenidos") : n === -1 ? " bemol" : " bemoles"));

  /* ---------- escalas ---------- */
  const ESCALAS = {
    mayor: [2, 2, 1, 2, 2, 2, 1], "menor natural": [2, 1, 2, 2, 1, 2, 2], "menor armónica": [2, 1, 2, 2, 1, 3, 1],
    "menor melódica": [2, 1, 2, 2, 2, 2, 1], pentatónica: null,
  };
  /* Notas de una escala (8 con la octava) a partir de una tónica {d,alt}; ascendente */
  function escala(tonica, tipo) {
    const pasos = ESCALAS[tipo], r = [tonica];
    let m = mid(tonica);
    for (let i = 0; i < 7; i++) {
      m += pasos[i];
      const d = tonica.d + i + 1;
      r.push({ d, alt: m - MUS.midiDe(d, 0) });
    }
    return r;
  }
  const escalaDeTonalidad = (n, modo, tipo) => escala(modo === "menor" ? tonicaMenor(n) : tonicaMayor(n), tipo || (modo === "menor" ? "menor natural" : "mayor"));
  const GRADOS = ["I", "II", "III", "IV", "V", "VI", "VII"];
  const NOMBRE_GRADO = ["tónica", "supertónica", "mediante", "subdominante", "dominante", "superdominante", "sensible"];

  /* ---------- acordes (tríadas y séptima de dominante) ---------- */
  const ACORDES = {
    mayor: { semis: [4, 3], nombre: "mayor", terceras: [4, 7], cifra: "" },
    menor: { semis: [3, 4], nombre: "menor", terceras: [3, 7] },
    disminuido: { semis: [3, 3], nombre: "disminuido", terceras: [3, 6] },
    aumentado: { semis: [4, 4], nombre: "aumentado", terceras: [4, 8] },
    "séptima de dominante": { semis: [4, 3, 3], nombre: "séptima de dominante", terceras: [4, 7, 10] },
  };
  /* Notas de un acorde en estado fundamental desde la fundamental {d,alt} */
  function acorde(fund, tipo) {
    const r = [fund];
    let m = mid(fund);
    const n = ACORDES[tipo].semis.length;
    for (let i = 1; i <= n; i++) {
      m += ACORDES[tipo].semis[i - 1];
      const d = fund.d + 2 * i;
      r.push({ d, alt: m - MUS.midiDe(d, 0) });
    }
    return r;
  }
  /* Inversión k (0 fundamental, 1 primera, 2 segunda): sube las k primeras notas una octava */
  const invertir = (notas, k) => notas.map((x, i) => (i < k ? { d: x.d + 7, alt: x.alt } : x));
  const aTexto = (n) => {
    const l = MUS.LETRAS[MUS.letraDe(n.d)], a = { 1: "#", [-1]: "b", 2: "x", [-2]: "b" }[n.alt] || (n.alt === 0 ? "" : "");
    return l + (n.alt === -2 ? "bb" : a) + Math.floor(n.d / 7);
  };
  /* Texto de notas (para pauta) de una lista de notas en acorde, mostrando todas las alteraciones */
  const texto = (notas, fig) => {
    const t = (n) => { const l = MUS.LETRAS[MUS.letraDe(n.d)], o = Math.floor(n.d / 7); const a = n.alt === 1 ? "#" : n.alt === -1 ? "b" : n.alt === 2 ? "x" : n.alt === 0 ? "" : "!"; return l + a + o; };
    if (notas.some((n) => Math.abs(n.alt) > 1)) return null;
    return notas.length === 1 ? t(notas[0]) + fig : "[" + notas.map(t).join(" ") + "]" + fig;
  };
  const sinDoble = (notas) => notas.every((n) => Math.abs(n.alt) <= 1);

  Object.assign(MUS, { INTERVALOS, intervalo, sobre, entre, NATURAL_SEMIS, tonicaMayor, tonicaMenor, nombreTon, textoArm, ESCALAS, escala, escalaDeTonalidad,
    GRADOS, NOMBRE_GRADO, ACORDES, acorde, invertir, texto, sinDoble, mid, txtNota, ORD, letraTonica });
})(MUS);
if (typeof module !== "undefined") module.exports = MUS;
