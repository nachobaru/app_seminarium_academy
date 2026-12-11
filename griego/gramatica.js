"use strict";
/* Gramática: artículo, nombres de la 1.ª y 2.ª declinación, presente de los verbos en -ω y de εἰμί, y preposiciones.
   Claves: «G|tema|…» con todo lo necesario para repetir la pregunta. */
const PERS_ES = ["yo", "tú", "él / ella", "nosotros", "vosotros", "ellos / ellas"];
const COMBOS = CASOS.flatMap((c) => NUMEROS.map((n) => c + " " + n));
const G = (t, c) => `<span class="gr ${c || ""}">${t}</span>`;
const gnum = (n) => (n === "singular" ? 0 : 1);
const opcs4 = (correcta, dis) => { const opts = mezcla([correcta, ...dis]); return { opts, ok: opts.indexOf(correcta) }; };
/* Todas las casillas (caso, número) donde aparece una forma */
const casillas = (forma, tabla) => [...new Set(tabla.filter((x) => x.form.normalize("NFC") === forma.normalize("NFC")).map((x) => x.caso + " " + x.num))];
const celdasArt = CASOS.flatMap((c) => NUMEROS.flatMap((n) => GENEROS.map((g, gi) => ({ caso: c, num: n, gen: g, form: ART[c][n][gi] }))));
const celdasNom = (n) => CASOS.flatMap((c) => NUMEROS.map((num) => ({ caso: c, num, form: n.f[c][gnum(num)] })));
const generosDe = (forma) => [...new Set(celdasArt.filter((x) => x.form === forma).map((x) => x.gen))];

crearJuego({
  id: "griego-gramatica",
  intro: "El artículo, los nombres y los verbos: forma, caso y persona. Tienes las tablas en la teoría (5 y 6).",
  opciones: [
    { id: "temas", titulo: "Qué practicar", tipo: "varios", defecto: ["art"], valores: [["art", "El artículo"], ["nom", "Los nombres"], ["verbo", "Verbos: presente y εἰμί"], ["prep", "Preposiciones"]] },
  ],
  claves(o) {
    const out = [];
    if (o.temas.includes("art")) {
      for (const c of CASOS) for (const n of NUMEROS) for (let g = 0; g < 3; g++) out.push(`G|af|${c}|${n}|${g}`);
      for (const f of new Set(celdasArt.map((x) => x.form))) out.push(`G|ac|${f}`);
    }
    if (o.temas.includes("nom")) {
      for (const n of NOMBRES) for (const c of CASOS) for (const num of NUMEROS) out.push(`G|nf|${n.id}|${c}|${num}`);
      for (const n of NOMBRES) for (const x of celdasNom(n)) out.push(`G|nc|${n.id}|${x.form}`);
    }
    if (o.temas.includes("verbo")) {
      for (const v of [...VERBOS, EIMI]) for (let p = 0; p < 6; p++) out.push(`G|vf|${v.g0}|${p}`, `G|vp|${v.g0}|${p}`, `G|ve|${v.g0}|${p}`);
    }
    if (o.temas.includes("prep")) for (const p of PREPOSICIONES) out.push(`G|pc|${p.g}`);
    return [...new Set(out)];
  },
  pregunta(clave) {
    const [, t, a, b, c] = clave.split("|");
    if (t === "af") {
      const g = +c, forma = ART[a][b][g];
      const todas = [...new Set(celdasArt.map((x) => x.form))].filter((f) => f !== forma);
      return { tipo: "opc", claseOpt: "gr letra-op", ...opcs4(forma, mezcla(todas).slice(0, 3)), cats: [["Artículo", "Formas"]],
        q: `<p class="pedido">Artículo «el»: <b>${a} ${b} ${GENEROS[g]}</b></p><p class="suave" style="text-align:center;margin:0">¿Qué forma es?</p>`,
        resumen: `Artículo: ${a} ${b} ${GENEROS[g]}`, sol: G(forma), expl: `${a} ${b} ${GENEROS[g]}: ${G(forma)}.`,
        pistas: [`El ${b} tiene: ${ART[a][b].map((f) => G(f)).join(", ")} (masc., fem., neutro).`] };
    }
    if (t === "ac") {
      const S = casillas(a, celdasArt);
      const malos = COMBOS.filter((x) => !S.includes(x));
      const ok = S[0];
      return { tipo: "opc", ...opcs4(ok, mezcla(malos).slice(0, 3)), cats: [["Artículo", "Caso y número"]],
        q: `<p class="pedido">¿Qué caso y número es el artículo…</p>${G(a, "palabra-grande")}${S.length > 1 ? `<p class="suave" style="text-align:center;margin:0">(hay más de una posibilidad: elige una)</p>` : ""}`,
        resumen: `Artículo ${a}`, sol: ok, expl: `${G(a)}: ${S.join(" o ")} (${generosDe(a).join(", ")}).`,
        pistas: [] };
    }
    if (t === "nf") {
      const n = NOMBRES.find((x) => x.id === a), forma = n.f[b][gnum(c)];
      const otras = [...new Set(celdasNom(n).map((x) => x.form))].filter((f) => f !== forma);
      return { tipo: "opc", claseOpt: "gr letra-op", ...opcs4(forma, mezcla(otras).slice(0, 3)), cats: [["Nombres", n.g0]],
        q: `<p class="pedido">${b[0].toUpperCase() + b.slice(1)} ${c} de</p>${G(n.art + " " + n.g0, "palabra-grande")}<p class="suave" style="text-align:center;margin:0">«${n.es}» · ${n.decl} declinación, ${n.tipo}</p>`,
        resumen: `${b} ${c} de ${n.g0}`, sol: G(forma), expl: `${b} ${c} de ${G(n.g0)}: ${G(forma)}.`,
        pistas: [`Mira la tabla de «${n.g0}» en la teoría 5.`] };
    }
    if (t === "nc") {
      const n = NOMBRES.find((x) => x.id === a), S = casillas(b, celdasNom(n));
      if (!S.length) return null;
      const malos = COMBOS.filter((x) => !S.includes(x)), ok = S[0];
      return { tipo: "opc", ...opcs4(ok, mezcla(malos).slice(0, 3)), cats: [["Nombres", "Caso y número"]],
        q: `<p class="pedido">¿Qué caso y número es esta forma de «${n.g0}»?</p>${G(b, "palabra-grande")}${S.length > 1 ? `<p class="suave" style="text-align:center;margin:0">(hay más de una posibilidad: elige una)</p>` : ""}`,
        resumen: `Forma ${b}`, sol: ok, expl: `${G(b)} es ${S.join(" o ")}.${S.length > 1 ? " Por eso hay que mirar también el artículo y el verbo." : ""}`,
        pistas: ["La desinencia manda: -ους y -ας acusativo plural, -ων genitivo plural, -οις/-αις dativo plural…"] };
    }
    const v = a === EIMI.g0 ? EIMI : VERBOS.find((x) => x.g0 === a), p = +b;
    if (t === "vf") {
      const otras = v.formas.filter((f) => f !== v.formas[p]);
      return { tipo: "opc", claseOpt: "gr letra-op", ...opcs4(v.formas[p], mezcla(otras).slice(0, 3)), cats: [["Verbos", "Persona → forma"]],
        q: `<p class="pedido">${G(v.g0, "palabra-grande")}<br>presente: <b>${PERS_ES[p]}</b> (${PERSONAS[p].p})</p><p class="suave" style="text-align:center;margin:0">«${v.es[p]}»</p>`,
        resumen: `${v.g0}, ${PERS_ES[p]}`, sol: G(v.formas[p]), expl: `${v.g0}, ${PERSONAS[p].p}: ${G(v.formas[p])} («${v.es[p]}»).`,
        pistas: ["Desinencias: -ω, -εις, -ει, -ομεν, -ετε, -ουσιν (εἰμί: εἰμί, εἶ, ἐστίν, ἐσμέν, ἐστέ, εἰσίν)."] };
    }
    if (t === "vp") {
      const otras = PERSONAS.filter((_, i) => i !== p).map((x) => x.p);
      return { tipo: "opc", ...opcs4(PERSONAS[p].p, mezcla(otras).slice(0, 3)), cats: [["Verbos", "Forma → persona"]],
        q: `<p class="pedido">¿Qué persona es?</p>${G(v.formas[p], "palabra-grande")}<p class="suave" style="text-align:center;margin:0">del verbo ${v.g0}</p>`,
        resumen: `Persona de ${v.formas[p]}`, sol: PERSONAS[p].p, expl: `${G(v.formas[p])} = ${PERSONAS[p].p} de ${G(v.g0)} («${v.es[p]}»).`,
        pistas: ["-ω yo · -εις tú · -ει él · -ομεν nosotros · -ετε vosotros · -ουσιν ellos."] };
    }
    if (t === "ve") {
      const otras = v.es.filter((f) => f !== v.es[p]);
      return { tipo: "opc", ...opcs4(v.es[p], mezcla(otras).slice(0, 3)), cats: [["Verbos", "Traducir formas"]],
        q: `<p class="pedido">¿Qué significa?</p>${G(v.formas[p], "palabra-grande")}`,
        resumen: `Traducir ${v.formas[p]}`, sol: v.es[p], expl: `${G(v.formas[p])} = «${v.es[p]}» (${PERSONAS[p].p} de ${G(v.g0)}).`,
        pistas: [`El verbo es ${v.g0}: «${v.es[0]}».`] };
    }
    if (t === "pc") {
      const pr = PREPOSICIONES.find((x) => x.g === a);
      return { tipo: "opc", ...opcs4(pr.caso, CASOS.filter((x) => x !== pr.caso)), cats: [["Preposiciones", "Caso que piden"]],
        q: `<p class="pedido">¿Con qué caso va la preposición</p>${G(pr.g, "palabra-grande")}<p class="suave" style="text-align:center;margin:0">«${pr.es}»</p>`,
        resumen: `Caso de ${pr.g}`, sol: pr.caso, expl: `${G(pr.g)} + ${pr.caso}: ${G(pr.ej.split(" «")[0])} «${pr.ej.split(" «")[1].replace("»", "")}».`, pistas: [] };
    }
    return null;
  },
});
