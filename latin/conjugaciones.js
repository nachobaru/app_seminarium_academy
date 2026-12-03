"use strict";
/* Teoría: las conjugaciones, por modelos. Arriba se elige el verbo (regulares, deponentes, irregulares) y debajo
   sale entero, ordenado por voz, modo y tiempo. Las formas salen de verbal.js, las mismas de los ejercicios.
   El verbo elegido va en la dirección (#amo, #sum) para poder enlazarlo. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const caja = document.getElementById("tablas");
  const PERS = ["yo", "tú", "él", "nos.", "vos.", "ellos"];
  const MODELOS = [
    ["Regulares", [["amo", "1ª"], ["moneo", "2ª"], ["rego", "3ª"], ["audio", "4ª"], ["capio", "Mixta"]]],
    ["Deponentes", [["hortor", "1ª"], ["vereor", "2ª"], ["sequor", "3ª"], ["largior", "4ª"], ["patior", "Mixta"]]],
    ["Irregulares", [["sum"], ["possum"], ["eo"], ["volo"]]],
  ];
  const NOTAS = {
    amo: "1ª conjugación: infinitivo en -are. Vocal del tema: a.", moneo: "2ª conjugación: infinitivo en -ere (e larga). Vocal del tema: e.",
    rego: "3ª conjugación: infinitivo en -ere (e breve). Tema en consonante; futuro en -am, -es, -et.", audio: "4ª conjugación: infinitivo en -ire. Vocal del tema: i.",
    capio: "Mixta (3ª en -io): se conjuga como la 3ª, pero mantiene la i delante de vocal (capio, capiunt, capiam).",
    sum: "Irregular. El infectum se aprende de memoria; el perfectum es regular sobre fu-.", possum: "Irregular: pot- + sum (pot- se vuelve pos- delante de s). Perfecto regular sobre potu-.",
    eo: "Irregular: tema i- (e- delante de a, o, u). Imperfecto ibam y futuro ibo, como la 1ª y 2ª.", volo: "Irregular en el presente (vis, vult) y en el subjuntivo (velim). Lo demás es regular.",
  };
  const DEP = "Deponente: forma pasiva con significado activo. Se conjuga como la pasiva de su conjugación.";

  /* Forma con el tema normal, la marca en oro y la desinencia en el color principal (--granate) */
  function fmt(e) {
    const p = e.parts;
    if (p.length === 3) return `${esc(p[0])}<span class="mk">${esc(p[1])}</span><span class="ds">${esc(p[2])}</span>`;
    if (p.length === 2 && e.sep === " ") return `${esc(p[0])} <span class="mk">${esc(p[1])}</span>`;
    if (p.length === 2) return `${esc(p[0])}<span class="ds">${esc(p[1])}</span>`;
    return esc(e.w);
  }
  const tabla = (titulo, filas) => `<div class="tabla"><table><caption>${esc(titulo)}</caption>${filas}</table></div>`;
  const fila = (th, td) => `<tr><th>${esc(th)}</th><td>${td}</td></tr>`;

  function verbo(pal) {
    const i = VERBOS.findIndex((V) => V.en[0] === pal), V = VERBOS[i], F = FORMAS_VERBALES[i];
    const de = (m, t, v) => F.filter((e) => e.m === m && e.t === t && e.v === v);
    const personales = (m, v) => TIEMPOS[m].map((t) => { const L = de(m, t, v); return L.length ? tabla(t, L.map((e) => fila(PERS[e.p], fmt(e))).join("")) : ""; }).join("");
    const dep = V.tipo === "dep", pas = dep ? "Deponente" : "Pasiva";
    let h = `<p class="enunciado-teoria"><b>${esc(V.en.join(", "))}</b> · «${esc(V.m)}»</p><p class="nota-decl">${dep ? DEP : NOTAS[pal]}</p>`;
    const bloque = (titulo, partes) => { const c = partes.filter(([, x]) => x).map(([s, x, ancha]) => `<h3 class="subtitulo">${s}</h3><div class="tablas${ancha ? " anchas" : ""}">${x}</div>`).join(""); return c ? `<h2>${titulo}</h2>${c}` : ""; };
    if (!dep) {
      const imp = de("Imperativo", "Presente", "Activa");
      h += bloque("Voz activa", [["Indicativo", personales("Indicativo", "Activa")], ["Subjuntivo", personales("Subjuntivo", "Activa")],
        ["Imperativo", imp.length ? tabla("Presente", imp.map((e) => fila(PERS[e.p], fmt(e))).join("")) : ""]]);
    }
    h += bloque(dep ? "Formas personales" : "Voz pasiva", [["Indicativo", personales("Indicativo", pas)], ["Subjuntivo", personales("Subjuntivo", pas)]]);
    if (F.some((e) => e.alt && e.p >= 0)) h += `<p class="nota-decl">En el perfectum ${dep ? "" : "pasivo "}el participio concuerda con el sujeto: ${esc(de("Indicativo", "Perfecto", pas)[0].w)}, ${esc(de("Indicativo", "Perfecto", pas)[0].alt[0].join(" "))}…</p>`;
    const nom = (m) => F.filter((e) => e.m === m);
    const alt = (e) => fmt(e) + (e.alt ? `<span class="gen">, -a, -um</span>` : "");
    const voz = (e) => (e.v && !dep ? (e.v === "Activa" ? " activo" : " pasivo") : "");
    h += bloque("Formas nominales", [["Infinitivo, participio y otras", [
      nom("Infinitivo").length ? tabla("Infinitivo", ["Presente", "Perfecto", "Futuro"].flatMap((t) => nom("Infinitivo").filter((e) => e.t === t)).map((e) => fila(e.t + voz(e), alt(e))).join("")) : "",
      nom("Participio").length ? tabla("Participio", nom("Participio").map((e) => fila(e.t, alt(e))).join("")) : "",
      nom("Gerundio").length ? tabla("Gerundio", nom("Gerundio").map((e) => fila(e.t, alt(e))).join("")) : "",
      nom("Gerundivo").length ? tabla("Gerundivo", nom("Gerundivo").map((e) => fila("", alt(e))).join("")) : "",
      nom("Supino").length ? tabla("Supino", nom("Supino").map((e) => fila(e.t, alt(e))).join("")) : "",
    ].join(""), true]]);
    return h;
  }

  function pintar() {
    let pal = decodeURIComponent(location.hash.slice(1));
    if (!VERBOS.some((V) => V.en[0] === pal)) pal = "amo";
    caja.innerHTML = `<nav class="elegir-verbo" aria-label="Elegir modelo">${MODELOS.map(([g, l]) => `<div class="lab">${g}</div><div class="fila">${
      l.map(([v, d]) => `<a class="ch mini" href="#${v}" aria-current="${v === pal ? "true" : "false"}">${d ? `<span class="gen">${d}</span> ` : ""}${v}</a>`).join("")}</div>`).join("")}</nav>
      <p class="leyenda">tema · <span class="mk">marca de tiempo</span> · <span class="ds">desinencia</span></p>
      <div class="teoria">${verbo(pal)}</div>`;
  }
  addEventListener("hashchange", () => { pintar(); window.scrollTo(0, 0); });
  pintar();
})();
