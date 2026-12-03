"use strict";
/* Guía de reglas: pinta las tablas a partir del catálogo (reglas.js), para que la guía y el corrector digan siempre
   lo mismo. Se ejecuta antes de comun/guia.js, que hace los apartados plegables, el índice y los favoritos. */
(function () {
  const F = FORMULAS, R = REGLAS;
  const art = document.querySelector("article.teoria");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // En la guía, las metavariables se escriben como en clase: p, q, r, s
  const COMO = { A: "p", B: "q", C: "r", D: "s" };
  const v = (f) => F.sustituir(f, Object.fromEntries(Object.entries(COMO).map(([m, n]) => [m, { t: "var", n }])));
  const esquema = (fo, dos) => `${fo.prem.map((p) => F.pintar(v(p))).join(", ")} ${dos ? "⊣⊢" : "⊢"} ${F.pintar(v(fo.conc))}`;

  function tabla(reglas, titulo) {
    const filas = reglas.map((Q) => {
      const formas = Q.supuesto ? [esc(Q.guia)] : Q.formas.filter((fo) => !/al revés$/.test(fo.n)).map((fo) => esc(esquema(fo, !!Q.dosSentidos)));
      const sig = Q.siglas.filter((x) => x !== "DM").map(esc).join(" / ");
      const etq = `<span class="etq ${Q.tipo === "basica" ? "basica" : "derivada"}">${Q.tipo === "basica" ? "básica" : "derivada"}</span>`
        + (Q.dada ? '<span class="etq dada">dada</span>' : "") + (Q.supuesto ? '<span class="etq pend">con supuesto</span>' : "");
      return `<tr><th class="sig">${sig}</th><td><span class="esq">${formas.join("<br>")}</span><span class="nom">${esc(Q.nombre)}${etq}</span></td></tr>`;
    }).join("");
    return `<div class="tablas"><div class="tabla ancha"><table class="regla-tabla"><caption>${esc(titulo)}</caption>${filas}</table></div></div>`;
  }
  const dadas = R.CATALOGO.filter((Q) => Q.dada);

  art.insertAdjacentHTML("beforeend", R.GRUPOS.map(([g, nombre], k) => `
    <h2>${k + 2}. Reglas del ${esc(nombre)}</h2>
    ${tabla(R.CATALOGO.filter((Q) => Q.grupo === g), "Básicas y derivadas del " + nombre.split(" ")[0].toLowerCase())}`).join("") + `
    <h2>7. Las reglas de clase, de un vistazo</h2>
    <div class="tablas anchas">${dadas.map((Q) => `<div class="tabla"><h4>${esc(Q.siglas.join(" / "))}</h4><p class="esq-mini">${Q.formas.filter((fo) => !/al revés$/.test(fo.n)).map((fo) => esc(esquema(fo, false))).join("<br>")}</p></div>`).join("")}</div>
    <h2>8. Cómo buscar la deducción</h2>
    <ul>
      <li><b>Mira la conclusión.</b> Si es una conjunción, busca sus dos miembros por separado y júntalos con <b>Prod</b>. Si es una disyunción, a menudo basta con uno de sus miembros y <b>Ad</b>. Si es una bicondicional, busca las dos condicionales y usa <b>IB</b>.</li>
      <li><b>Desmonta las premisas.</b> De una conjunción saca sus miembros con <b>Simp</b>; de una bicondicional, sus condicionales con <b>EB</b>; quita las dobles negaciones con <b>DN</b>.</li>
      <li><b>Busca dónde aparece lo que te falta.</b> Si está como consecuente de una condicional, consigue el antecedente (<b>MP</b>). Si está en una disyunción, niega el otro miembro (<b>SD</b>).</li>
      <li><b>Las negaciones sueltas</b> suelen pedir <b>MT</b>: con p → q y ¬q sale ¬p.</li>
      <li>Dos condicionales encadenadas (p → q, q → r) se juntan con <b>Sil</b>.</li>
      <li>Si tienes una fórmula y su negación, con <b>EN</b> sale cualquier cosa.</li>
    </ul>`);
})();
