"use strict";
/* Ejercicio: sustantivos y adjetivos. Textos y método del ejercicio original de un compañero del Seminario. */
(function () {
  const L = LEMAS_NOMINALES, CS = CASOS, NM = NUMEROS, GN = GENEROS, CF = FUNCION_CASO;
  const declDe = (ty) => ({ d1: "1ª", d2: "2ª", d3: "3ª", a3: "3ª", d4: "4ª", d5: "5ª" })[ty.slice(0, 2)];
  const lab = (e) => [CS[e.c], NM[e.n], e.g ? GN[e.g] : ""].filter(Boolean).join(" · ");
  const mod = (ty) => "singular: " + TERMINACIONES[ty][0].map((x) => (x ? "-" + x : "(irregular)")).join(", ") + "; plural: "
    + TERMINACIONES[ty][1].map((x) => "-" + x).join(", ") + " (orden: nominativo, vocativo, acusativo, genitivo, dativo, ablativo)";
  const todas = FORMAS_NOMINALES.flat();
  const validasDe = (C) => FORMAS_NOMINALES[C.i].filter((e) => e.w === C.w);
  const neutro = (C) => (L[C.i].k === "N" ? L[C.i].g[0][0] === "n" : C.g === "n");
  const declTexto = (C) => {
    const P = L[C.i];
    return P.k === "N" ? `El genitivo «${P.e[1]}» acaba en «${GENITIVO_DECL[P.d - 1]}»: es la ${P.d}ª declinación.` : P.dx + ".";
  };
  /* Qué palabra del enunciado se resalta en las pistas */
  function resaltada(C) {
    const P = L[C.i];
    if (P.k === "N") return 1;
    if (P.e.length === 3) return { m: 0, f: 1, n: 2 }[C.g];
    if (P.c[0].startsWith("masc")) return C.g === "n" ? 1 : 0;
    return 1;
  }

  crearPractica({
    id: "latin-sustantivos",
    lemas: L,
    formas: todas,
    clave: (e) => `${e.c}|${e.n}|${e.g}`,
    etiqueta: lab,
    filtros: [
      { id: "tipo", titulo: "Palabras", opciones: [["N", "Sustantivos"], ["A", "Adjetivos"]], pasa: (e, v) => v.includes(L[e.i].k) },
      { id: "decl", titulo: "Declinación", opciones: ["1ª", "2ª", "3ª", "4ª", "5ª"].map((x) => [x, x]), pasa: (e, v) => v.includes(declDe(e.ty)) },
      { id: "caso", titulo: "Casos", opciones: CS.map((x, j) => [String(j), x]), pasa: (e, v) => v.includes(String(e.c)) },
      { id: "num", titulo: "Número", opciones: NM.map((x, j) => [String(j), x]), pasa: (e, v) => v.includes(String(e.n)) },
      { id: "palabra", titulo: "Una palabra concreta", tipo: "lista", opciones: L.map((P) => [P.id, P.e.join(", ") + " (" + P.m + ")"]) },
    ],
    gruposProgreso: ["Caso", "Número", "Declinación", "Género"],
    ordenProgreso: { Caso: CS, "Número": NM, "Declinación": ["1ª", "2ª", "3ª", "4ª", "5ª"], "Género": Object.values(GN) },
    categorias: (e) => [["Caso", CS[e.c]], ["Número", NM[e.n]], ["Declinación", declDe(e.ty)], ...(e.g ? [["Género", GN[e.g]]] : [])],

    ficha(C, mostrar) {
      const P = L[C.i], caps = P.c || ["nominativo", "genitivo", "género"], hl = mostrar ? resaltada(C) : -1;
      return `<div class="enunciado" style="grid-template-columns:repeat(${P.e.length},minmax(0,1fr))">${P.e.map((w, j) =>
        `<div class="${j === hl ? "hl" : ""}"><b>${esc(w)}</b><i>${esc(caps[j])}</i></div>`).join("")}</div>
        <p class="significado">«${esc(P.e[0])}» significa: ${esc(P.m)}</p>`;
    },
    pedido: (C) => `${CS[C.c]} ${NM[C.n].toLowerCase()}${C.g ? " " + GN[C.g].toLowerCase() : ""} de «<span>${esc(L[C.i].e[0])}</span>»`,

    grupos(sel, C) {
      const g = [
        { clave: "c", titulo: "1. Caso", opciones: CS.map((x, j) => [j, x]) },
        { clave: "n", titulo: "2. Número", opciones: NM.map((x, j) => [j, x]) },
      ];
      if (L[C.i].k === "A") g.push({ clave: "g", titulo: "3. Género", opciones: [["m", "Masculino"], ["f", "Femenino"], ["n", "Neutro"]] });
      return g;
    },
    elegir: (sel, k, v) => ({ ...sel, [k]: k === "g" ? v : +v }),
    respuesta(sel, C) {
      const adj = L[C.i].k === "A";
      if (sel.c === undefined || sel.n === undefined || (adj && !sel.g)) return { falta: "Completa todas las opciones: caso, número" + (adj ? " y género" : "") + "." };
      return { clave: `${sel.c}|${sel.n}|${adj ? sel.g : ""}`, U: { c: sel.c, n: sel.n, g: adj ? sel.g : "" } };
    },

    pistas(C, modo) {
      const P = L[C.i], irr = C.parts.length === 1;
      if (modo === "escribir") return [
        `<p><b>1. Declinación.</b> ${declTexto(C)}</p>`,
        `<p><b>2. Tema.</b> ${irr ? "Esta forma es irregular: es la misma palabra del enunciado." : `Quita la terminación del genitivo: el tema es «${esc(C.parts[0])}-».`}</p>`,
        `<p><b>3. Terminación.</b> Terminaciones de este modelo: ${mod(C.ty)}.</p>`,
      ];
      const a = validasDe(C);
      return [
        `<p><b>1. Terminación.</b> ${irr ? `Es una forma irregular: se aprende del enunciado («${esc(C.w)}»).` : `El tema «${esc(C.parts[0])}-» es lo que se repite en el enunciado; lo que sobra es la terminación «-${esc(C.parts[1])}».`}</p>`,
        `<p><b>2. Declinación.</b> ${P.k === "N" ? `El genitivo «${P.e[1]}» acaba en «${GENITIVO_DECL[P.d - 1]}»: ${P.d}ª declinación. ` : P.dx + ". "}Terminaciones de este modelo: ${mod(C.ty)}.</p>`,
        `<p><b>3. Caso y número.</b> Esa terminación puede ser: ${a.map(lab).join("; ")}.</p>`,
        `<p><b>4. Función.</b> ${[...new Set(a.map((e) => CS[e.c]))].map((x) => x + " = " + CF[x]).join(". ")}.${neutro(C) ? " En los neutros, nominativo, vocativo y acusativo son iguales." : ""}</p>`,
      ];
    },

    corregir({ C, validas: a, hit, eleccion: { U } }) {
      const P = L[C.i];
      if (hit) {
        const o = a.filter((e) => e !== hit).map(lab);
        return `<p class="t-bien"><b>Correcto:</b> ${lab(hit)}</p>${o.length ? `<p>Ojo, la misma forma también puede ser: ${o.join("; ")}.</p>` : ""}`;
      }
      const sc = (e) => (e.c === U.c) + (e.n === U.n) + (e.g === U.g), B = a.reduce((x, e) => (sc(e) > sc(x) ? e : x), a[0]);
      const alt = FORMAS_NOMINALES[C.i].find((e) => e.c === U.c && e.n === U.n && e.g === U.g);
      const t = C.parts.length === 2 ? `«-${esc(C.parts[1])}»` : "esta forma irregular", X = [];
      if (B.c !== U.c) X.push(`<b>Caso.</b> ${t} puede ser ${CS[B.c].toLowerCase()} (${CF[CS[B.c]]}). Repasa las terminaciones de la declinación.`);
      if (B.n !== U.n) X.push(`<b>Número.</b> ${t} es de ${NM[B.n].toLowerCase()} en este modelo.`);
      if (P.k === "A" && B.g !== U.g) X.push(`<b>Género.</b> En este adjetivo, «${esc(C.w)}» se usa en ${[...new Set(a.map((e) => GN[e.g].toLowerCase()))].join(" o ")}.`);
      if (alt) X.push(`Con tu respuesta la forma habría sido «<span>${esc(alt.w)}</span>».`);
      return `<p class="t-mal"><b>No era esa.</b> Respuesta: ${a.map(lab).join(" / ")}</p>${X.map((x) => `<p>${x}</p>`).join("")}`;
    },

    pasos(C) {
      const P = L[C.i], a = validasDe(C), irr = C.parts.length === 1;
      let h = `<p><b>Así se resuelve, en este orden:</b></p><ol>`;
      h += `<li><b>Declinación.</b> ${declTexto(C)}</li>`;
      h += `<li><b>Terminación.</b> ${irr ? `«${esc(C.w)}» es una forma irregular que se aprende del enunciado.` : `Tema «${esc(C.parts[0])}-» + terminación «-${esc(C.parts[1])}»: <span class="piezas">${piezas(C.parts)}</span>`}</li>`;
      h += `<li><b>Caso y número.</b> ${a.length > 1 ? "Esta forma puede ser: " + a.map(lab).join("; ") + ". Decide el contexto de la frase." : lab(a[0]) + "."}</li>`;
      h += `<li><b>${P.k === "A" ? "Género." : "Función."}</b> ${P.k === "A" ? "El adjetivo concuerda con el sustantivo al que acompaña. " : ""}${[...new Set(a.map((e) => CS[e.c]))].map((x) => x + ": " + CF[x]).join(". ")}.${neutro(C) ? " Es neutro: nominativo, vocativo y acusativo son iguales." : ""}</li></ol>`;
      return h;
    },
  });
})();
