"use strict";
/* Teoría: las cinco declinaciones y los adjetivos, con sus modelos. Las formas salen de nominal.js (las mismas que
   usan los ejercicios), con la terminación resaltada. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = LEMAS_NOMINALES, F = FORMAS_NOMINALES;
  const idx = (pal) => L.findIndex((P) => P.e[0] === pal);
  const CAB = ["Nom.", "Voc.", "Ac.", "Gen.", "Dat.", "Abl."];
  /* Forma con la terminación resaltada (el nominativo irregular va entero) */
  const fmt = (e) => (e.parts.length === 1 ? esc(e.w) : `${esc(e.parts[0])}<span class="ds">${esc(e.parts[1])}</span>`);
  const forma = (i, c, n, g = "") => F[i].find((e) => e.c === c && e.n === n && e.g === g);

  function sustantivo(pal, nota) {
    const i = idx(pal), P = L[i];
    const filas = CAB.map((cs, c) => `<tr><th>${cs}</th><td>${fmt(forma(i, c, 0))}</td><td>${fmt(forma(i, c, 1))}</td></tr>`).join("");
    return `<div class="tabla"><table><caption>${esc(P.e.join(", "))} <span class="gen">«${esc(P.m)}»${nota ? " · " + esc(nota) : ""}</span></caption>
      <tr><th></th><th>Singular</th><th>Plural</th></tr>${filas}</table></div>`;
  }
  function adjetivo(pal, nota) {
    const i = idx(pal), P = L[i];
    const num = (n) => `<tr><th></th><th>${NUMEROS[n]}</th><th></th><th></th></tr><tr><th></th><th class="gen">masc.</th><th class="gen">fem.</th><th class="gen">neutro</th></tr>`
      + CAB.map((cs, c) => `<tr><th>${cs}</th>${["m", "f", "n"].map((g) => `<td>${fmt(forma(i, c, n, g))}</td>`).join("")}</tr>`).join("");
    return `<div class="tabla"><table><caption>${esc(P.e.join(", "))} <span class="gen">«${esc(P.m)}»${nota ? " · " + esc(nota) : ""}</span></caption>${num(0)}${num(1)}</table></div>`;
  }
  /* Cuadro con las terminaciones de las cinco declinaciones, lado a lado */
  function resumen() {
    const mods = ["d1", "d2m", "d3", "d4", "d5"], gen = ["-ae", "-i", "-is", "-us", "-ei"];
    const t = (ty, n, c) => { const x = TERMINACIONES[ty][n][c]; return x ? "-" + x : "—"; };
    const tabla = (n) => `<div class="tabla ancha"><table><caption>${NUMEROS[n]}</caption><tr><th></th>${["1ª", "2ª", "3ª", "4ª", "5ª"].map((d) => `<th>${d}</th>`).join("")}</tr>`
      + CAB.map((cs, c) => `<tr><th>${cs}</th>${mods.map((ty) => `<td><span class="ds">${t(ty, n, c)}</span></td>`).join("")}</tr>`).join("") + `</table></div>`;
    return `<section class="decl" id="resumen"><h2>Cuadro resumen</h2>
      <p class="nota-decl">Cada declinación se reconoce por el genitivo singular: ${gen.map((g, j) => `<b>${g}</b> ${j + 1}ª`).join(" · ")}. En la 3ª, «—» es el nominativo irregular, que se aprende con la palabra. Los neutros de la 2ª acaban en -um y hacen el plural en -a.</p>
      <div class="tablas">${tabla(0)}${tabla(1)}</div></section>`;
  }
  const seccion = (id, titulo, nota, cuerpo) => `<section class="decl" id="${id}"><h2>${titulo}</h2><p class="nota-decl">${nota}</p><div class="tablas anchas">${cuerpo}</div></section>`;

  const SECCIONES = [
    ["resumen", "Resumen"], ["d1", "1ª"], ["d2", "2ª"], ["d3", "3ª"], ["d4", "4ª"], ["d5", "5ª"], ["adj", "Adjetivos"],
  ];
  document.getElementById("tablas").innerHTML =
    `<nav class="indice" aria-label="Ir a">${SECCIONES.map(([id, t]) => `<a class="ch mini" href="#${id}">${t}</a>`).join("")}</nav>
     <p class="leyenda">La terminación va en <span class="ds">granate</span>; lo demás es el tema, que se repite en todas las formas.</p>`
    + resumen()
    + seccion("d1", "1ª declinación", "Genitivo singular en <b>-ae</b>. Casi todas son femeninas (rosa, puella); unas pocas son masculinas de persona (nauta, agricola).",
      sustantivo("rosa", "femenino"))
    + seccion("d2", "2ª declinación", "Genitivo singular en <b>-i</b>. Masculinos en <b>-us</b> y en <b>-er</b>, y neutros en <b>-um</b>. De los acabados en -er, unos conservan la e (puer, pueri) y otros la pierden (ager, agri). Los neutros tienen nominativo, vocativo y acusativo iguales, y el plural en -a.",
      sustantivo("dominus", "masculino en -us") + sustantivo("puer", "masculino en -er") + sustantivo("ager", "-er que pierde la e") + sustantivo("bellum", "neutro"))
    + seccion("d3", "3ª declinación", "Genitivo singular en <b>-is</b>. El nominativo es irregular: el tema se ve en el genitivo (rex, reg-is). Hay dos grupos: <b>temas en consonante</b> (genitivo plural -um) y <b>temas en -i</b> (genitivo plural -ium; los neutros, ablativo singular -i y plural -ia).",
      sustantivo("rex", "consonante, masculino") + sustantivo("nomen", "consonante, neutro") + sustantivo("civis", "tema en -i") + sustantivo("mare", "neutro en -i"))
    + seccion("d4", "4ª declinación", "Genitivo singular en <b>-us</b>. Masculinos y femeninos en -us (manus es femenino); neutros en -u.",
      sustantivo("manus", "femenino") + sustantivo("cornu", "neutro"))
    + seccion("d5", "5ª declinación", "Genitivo singular en <b>-ei</b>. Casi todas son femeninas; dies es masculino.",
      sustantivo("res", "femenino") + sustantivo("dies", "masculino"))
    + `<section class="decl" id="adj"><h2>Adjetivos</h2>
      <p class="nota-decl">Concuerdan con el sustantivo en caso, número y género.</p>
      <h3 class="subtitulo">1ª clase: 2ª y 1ª declinación</h3>
      <p class="nota-decl">Masculino y neutro como la 2ª declinación; femenino como la 1ª.</p>
      <div class="tablas anchas">${adjetivo("bonus", "en -us") + adjetivo("pulcher", "en -er")}</div>
      <h3 class="subtitulo">2ª clase: 3ª declinación</h3>
      <p class="nota-decl">Temas en -i: ablativo singular <b>-i</b>, genitivo plural <b>-ium</b> y neutro plural <b>-ia</b>. Pueden tener tres terminaciones en el nominativo (acer, acris, acre), dos (fortis, forte) o una (felix).</p>
      <div class="tablas anchas">${adjetivo("acer", "tres terminaciones") + adjetivo("fortis", "dos terminaciones") + adjetivo("felix", "una terminación")}</div></section>`;
})();
