"use strict";
/* Tablas de consulta: la declinación o conjugación completa de cada palabra, generadas con los mismos datos que
   los ejercicios (así nunca se contradicen). La palabra elegida va en la dirección (#n3, #v14) para poder enlazarla. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sel = document.getElementById("elegir"), caja = document.getElementById("tablas");
  const opc = (id, txt) => `<option value="${id}">${esc(txt)}</option>`;
  sel.innerHTML = `<optgroup label="Sustantivos">${LEMAS_NOMINALES.filter((P) => P.k === "N").map((P) => opc(P.id, P.e.join(", ") + " · " + P.m)).join("")}</optgroup>`
    + `<optgroup label="Adjetivos">${LEMAS_NOMINALES.filter((P) => P.k === "A").map((P) => opc(P.id, P.e.join(", ") + " · " + P.m)).join("")}</optgroup>`
    + `<optgroup label="Verbos">${VERBOS.map((V) => opc(V.id, V.en.join(", ") + " · " + V.m)).join("")}</optgroup>`;

  const tabla = (titulo, filas, ancha) => `<div class="tabla${ancha ? " ancha" : ""}"><h4>${esc(titulo)}</h4><table>${filas}</table></div>`;
  const fila = (th, tds) => `<tr><th lang="es">${esc(th)}</th>${tds.map((t) => `<td>${esc(t)}</td>`).join("")}</tr>`;

  function nominal(i) {
    const P = LEMAS_NOMINALES[i], F = FORMAS_NOMINALES[i], w = (c, n, g) => F.find((e) => e.c === c && e.n === n && e.g === g).w;
    let h = `<p class="suave">${esc(P.e.join(", "))}: «${esc(P.m)}». ${P.k === "N" ? `${P.d}ª declinación.` : esc(P.dx) + "."}</p>`;
    if (P.k === "N") {
      h += `<div class="tablas">${tabla("Singular y plural", `<tr><th></th><th>Singular</th><th>Plural</th></tr>` + CASOS.map((c, j) => fila(c, [w(j, 0, ""), w(j, 1, "")])).join(""), true)}</div>`;
    } else {
      h += `<div class="tablas">` + NUMEROS.map((nm, n) => tabla(nm, `<tr><th></th><th>Masc.</th><th>Fem.</th><th>Neutro</th></tr>`
        + CASOS.map((c, j) => fila(c, ["m", "f", "n"].map((g) => w(j, n, g)))).join(""), true)).join("") + `</div>`;
    }
    return h;
  }

  function verbal(i) {
    const V = VERBOS[i], F = FORMAS_VERBALES[i];
    const de = (m, t, v) => F.filter((e) => e.m === m && e.t === t && e.v === v);
    const personas = ["yo", "tú", "él", "nosotros", "vosotros", "ellos"];
    let h = `<p class="suave">${esc(V.en.join(", "))}: «${esc(V.m)}». ${V.tipo === "dep" ? "Deponente: forma pasiva, significado activo." : V.tipo === "irr" ? "Irregular." : V.grupo + " conjugación."}${
      F.some((e) => e.alt) ? " Los participios concuerdan con el sujeto (-us, -a, -um; -i, -ae, -a)." : ""}</p>`;
    const voces = V.tipo === "dep" ? ["Deponente"] : [...new Set(F.map((e) => e.v).filter(Boolean))].filter((v) => v !== "");
    for (const m of ["Indicativo", "Subjuntivo"]) for (const v of voces) {
      const tiempos = TIEMPOS[m].filter((t) => de(m, t, v).length);
      if (!tiempos.length) continue;
      h += `<h3 class="titulo-seccion">${m}${v === "Deponente" ? "" : " · " + v.toLowerCase()}</h3><div class="tablas">`
        + tiempos.map((t) => { const L = de(m, t, v); return tabla(t, L.map((e) => fila(personas[e.p], [e.w])).join("")); }).join("") + `</div>`;
    }
    const imp = de("Imperativo", "Presente", "Activa");
    const nom = F.filter((e) => e.p < 0);
    h += `<h3 class="titulo-seccion">Otras formas</h3><div class="tablas">`;
    if (imp.length) h += tabla("Imperativo", imp.map((e) => fila(personas[e.p], [e.w])).join(""));
    for (const m of MODOS_NOMINALES) {
      const L = nom.filter((e) => e.m === m);
      if (L.length) h += tabla(m, L.map((e) => fila(e.t + (e.v && V.tipo !== "dep" ? " " + e.v.toLowerCase() : "") || "—", [e.w + (e.alt ? ", -a, -um" : "")])).join(""));
    }
    return h + `</div>`;
  }

  function pintar() {
    const id = sel.value;
    caja.innerHTML = id[0] === "n" ? nominal(+id.slice(1)) : verbal(+id.slice(1));
    history.replaceState(null, "", "#" + id);
  }
  const inicial = location.hash.slice(1);
  if ([...sel.options].some((o) => o.value === inicial)) sel.value = inicial;
  sel.addEventListener("change", pintar);
  pintar();
})();
