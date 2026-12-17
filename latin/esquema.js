"use strict";
/* Esquema visual del análisis de una frase: cada grupo sintáctico subrayado con el color de su función,
   con la morfología debajo de cada palabra, y fichas de morfología. Lo usan analisis.html (ver el análisis
   de una frase de clase) y completo.js (al corregir la sintaxis). Necesita frases.js. */
const ESQUEMA = (function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FN = Object.fromEntries([["V", "Verbo"], ["S", "Sujeto"], ...FUNCIONES.map(([k, n]) => [k, n])]);
  const CORTA = { V: "Verbo", S: "Sujeto", CD: "C. directo", CI: "C. indirecto", CN: "C. nombre", AT: "Atributo", CC: "Circunstancial",
    VOC: "Vocativo", AG: "Agente", AA: "Abl. absoluto", INF: "Or. infinitivo", APOS: "Aposición", NX: "Nexo" };
  const CAT = Object.fromEntries(CATEGORIAS);
  const etq = (k, v) => (RASGO_OPCIONES[k].find((x) => x[0] === v) || [, v])[1];
  /* Abreviatura legible: «ac. sg. n.», «3.ª sg. perf. ind. act.» */
  const ABR = { nom: "nom.", voc: "voc.", ac: "ac.", gen: "gen.", dat: "dat.", abl: "abl.", loc: "loc.", sg: "sg.", pl: "pl.", m: "m.", f: "f.", n: "n.",
    1: "1.ª", 2: "2.ª", 3: "3.ª", pres: "pres.", impf: "impf.", fut: "fut.", perf: "perf.", plusc: "plusc.", futp: "fut. perf.",
    ind: "ind.", subj: "subj.", imp: "imper.", act: "act.", pas: "pas." };
  const CAT_CORTA = { N: "sust.", A: "adj.", Pr: "pron.", V: "verbo", Inf: "inf.", Pt: "part.", Prep: "prep.", Adv: "adv.", Conj: "conj.", Ger: "gerundio" };
  const corta = (m) => [CAT_CORTA[m.cat], ...Object.values(m.r).map((v) => ABR[v] || v)].join(" ");
  const larga = (m) => [CAT[m.cat], ...Object.entries(m.r).map(([k, v]) => etq(k, v).toLowerCase())].join(", ");
  const nombre = (g) => (g.sub ? `${CORTA[g.f]} de ${g.sub}` : CORTA[g.f]);

  /* Las funciones que aparecen, en orden fijo, para la leyenda */
  const ORDEN = ["V", "S", "AT", "CD", "CI", "CN", "CC", "VOC", "AG", "AA", "INF", "APOS", "NX"];

  function sintaxis(F, A, M) {
    const bloques = A.grupos.map((g) => {
      const pals = g.idx.map((i) => {
        const p = A.palabras[i], m = M[i];
        return `<span class="es-pal"><span class="lat">${esc(p.w)}</span><small>${m ? esc(corta(m)) : "&nbsp;"}</small></span>`;
      }).join("");
      const punt = A.palabras[g.idx[g.idx.length - 1]].punt;
      return `<span class="es-grupo fn-${g.f}"><span class="es-pals">${pals}</span><span class="es-fn">${esc(nombre(g))}</span></span>${punt ? `<span class="es-punt">${esc(punt)}</span>` : ""}`;
    }).join("");
    const usadas = ORDEN.filter((f) => A.grupos.some((g) => g.f === f));
    const leyenda = `<p class="es-leyenda">${usadas.map((f) => `<span class="fn-${f}"><i></i>${esc(FN[f])}</span>`).join("")}</p>`;
    return `<div class="es-frase">${bloques}</div>${leyenda}`;
  }

  function morfologia(A, M) {
    return `<div class="es-fichas">${A.palabras.map((p, i) => {
      const m = M[i];
      if (!m) return "";
      // la preposición se lleva el sustantivo que rige si va marcado con «+»
      const w = p.w + (M[i + 1] === null ? " " + A.palabras[i + 1].w : "") + (M[i + 1] === null && M[i + 2] === null ? " " + A.palabras[i + 2].w : "");
      return `<div class="es-ficha fn-${p.f}"><b class="lat">${esc(w)}</b><span>${esc(larga(m))}</span><small>de <i class="lat">${esc(m.lema)}</i></small></div>`;
    }).join("")}</div>`;
  }

  /* Árbol de oraciones: principal arriba, subordinadas colgando de la oración de la que dependen,
     coordinadas y yuxtapuestas al mismo nivel que aquella con la que se coordinan. */
  function arbol(F, A) {
    if (typeof ORACIONES === "undefined" || !ORACIONES[F.id]) return "";
    const O = leerOraciones(ORACIONES[F.id]);
    const efectivo = (k) => { const o = O[k]; if (o.padre === null) return null; return COORDINADAS.has(o.t) ? efectivo(o.padre) : o.padre; };
    const hijos = (p) => O.map((o, k) => k).filter((k) => efectivo(k) === p);
    const verbo = (o) => { const i = o.idx.find((i) => A.palabras[i].f === "V"); return i === undefined ? null : A.palabras[i].w; };
    const texto = (o) => o.idx.map((i, j) => `${j && i !== o.idx[j - 1] + 1 ? "<span class=\"or-salto\">…</span> " : ""}${A.palabras[i].f === "V" ? `<b>${esc(A.palabras[i].w)}</b>` : esc(A.palabras[i].w)}`).join(" ");
    const nodo = (k) => {
      const o = O[k], [nom, tipo] = ORACION_TIPOS[o.t], h = hijos(k);
      let rel = "";
      if (o.padre !== null) { const v = verbo(O[o.padre]); if (v) rel = COORDINADAS.has(o.t) ? `coordinada con «${esc(v)}»` : `depende de «${esc(v)}»`; }
      return `<li><div class="or-caja or-${tipo}"><span class="or-tipo">${esc(nom)}</span>${rel ? `<span class="or-rel">${rel}</span>` : ""}<p class="lat">${texto(o)}</p></div>${h.length ? `<ul>${h.map(nodo).join("")}</ul>` : ""}</li>`;
    };
    const tipos = [["pri", "Principal"], ["coo", "Coordinada o yuxtapuesta"], ["sus", "Sustantiva"], ["adj", "De relativo"], ["adv", "Adverbial"], ["np", "Participio, gerundio, abl. abs."]]
      .filter(([t]) => O.some((o) => ORACION_TIPOS[o.t][1] === t));
    return `<ul class="or-arbol">${hijos(null).map(nodo).join("")}</ul>${tipos.length > 1 ? `<p class="es-leyenda">${tipos.map(([t, n]) => `<span class="or-${t}"><i></i>${n}</span>`).join("")}</p>` : ""}`;
  }

  /* Análisis completo para leer: sintaxis, morfología, traducción y notas */
  function completo(F) {
    const A = analizarFrase(F), M = F.mo.map(leerMorfo);
    const or = arbol(F, A);
    return `<section class="es"><h2 class="titulo-seccion">Morfología</h2>${morfologia(A, M)}
      <h2 class="titulo-seccion">Sintaxis</h2>${sintaxis(F, A, M)}
      ${or ? `<h2 class="titulo-seccion">Oraciones</h2>${or}` : ""}
      <h2 class="titulo-seccion">Traducción</h2><div class="caja"><p>«${esc(F.es)}»</p>${F.propuesta ? `<p class="suave">Traducción propuesta: no es literalmente la de los apuntes de clase.</p>` : ""}</div>
      ${F.nota ? `<h2 class="titulo-seccion">Fíjate en</h2><div class="caja"><ul class="es-notas">${F.nota.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚ])/).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}</section>`;
  }

  return { completo, sintaxis: (F) => sintaxis(F, analizarFrase(F), F.mo.map(leerMorfo)) };
})();
