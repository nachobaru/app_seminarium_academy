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
      const formas = Q.supuesto ? [esc(Q.guia)] : Q.formas.filter((fo) => !/al revés$/.test(fo.n)).map((fo) => esc(esquema(fo, Q.dosSentidos && !F.unificar(fo.conc, fo.prem[0]))));
      const sig = Q.siglas.map(esc).join(" / ");
      const etq = (Q.dada ? '<span class="etq dada">dada</span>' : "") + (Q.verificar ? '<span class="etq pend">por confirmar</span>' : "");
      return `<tr><th class="sig">${sig}</th><td><span class="esq">${formas.join("<br>")}</span><span class="nom">${esc(Q.nombre)}${etq}</span></td></tr>`;
    }).join("");
    return `<div class="tablas"><div class="tabla ancha"><table class="regla-tabla"><caption>${esc(titulo)}</caption>${filas}</table></div></div>`;
  }
  const basicas = R.CATALOGO.filter((Q) => Q.tipo === "basica" && !Q.supuesto);
  const derivadas = R.CATALOGO.filter((Q) => Q.tipo === "derivada");
  const supuesto = R.CATALOGO.filter((Q) => Q.supuesto);
  const dadas = R.CATALOGO.filter((Q) => Q.dada);

  art.insertAdjacentHTML("beforeend", `
    <h2>2. Reglas básicas</h2>
    <p>Una de introducción y otra de eliminación por cada conectiva. Las marcadas <span class="etq dada">dada</span> ya se han explicado en clase y son las que usa el ejercicio al empezar.</p>
    ${tabla(basicas, "Básicas")}
    <h2>3. Reglas derivadas</h2>
    <p>Se demuestran con las básicas y sirven de atajo. Las que llevan <b>⊣⊢</b> valen en los dos sentidos: se puede pasar de la izquierda a la derecha o al revés (definiciones, De Morgan, conmutativas…).</p>
    ${tabla(derivadas, "Derivadas")}
    <h2>4. Reglas con supuesto</h2>
    <p>Abren una subdeducción con sangría: se supone algo, se razona dentro y, al cerrar, se saca la conclusión. Lo de dentro ya no se puede citar después. En el ejercicio llegarán en una segunda fase.</p>
    ${tabla(supuesto, "Con supuesto")}
    <h2>5. Las reglas de clase, de un vistazo</h2>
    <div class="tablas anchas">${dadas.map((Q) => `<div class="tabla"><h4>${esc(Q.siglas.join(" / "))}</h4><p class="esq-mini">${Q.formas.filter((fo) => !/al revés$/.test(fo.n)).map((fo) => esc(esquema(fo, false))).join("<br>")}</p></div>`).join("")}</div>
    <h2>6. Cómo buscar la deducción</h2>
    <ul>
      <li><b>Mira la conclusión.</b> Si es una conjunción, busca sus dos miembros por separado y júntalos con <b>Prod</b>. Si es una disyunción, a menudo basta con uno de sus miembros y <b>Ad</b>. Si es una bicondicional, busca las dos condicionales y usa <b>IB</b>.</li>
      <li><b>Desmonta las premisas.</b> De una conjunción saca sus miembros con <b>Simp</b>; de una bicondicional, sus condicionales con <b>EB</b>; quita las dobles negaciones con <b>DN</b>.</li>
      <li><b>Busca dónde aparece lo que te falta.</b> Si está como consecuente de una condicional, consigue el antecedente (<b>MP</b>). Si está en una disyunción, niega el otro miembro (<b>SD</b>).</li>
      <li><b>Las negaciones sueltas</b> suelen pedir <b>MT</b>: con p → q y ¬q sale ¬p.</li>
      <li>Dos condicionales encadenadas (p → q, q → r) se juntan con <b>Sil</b>.</li>
      <li>Si tienes una fórmula y su negación, con <b>EN</b> sale cualquier cosa.</li>
    </ul>`);
})();
