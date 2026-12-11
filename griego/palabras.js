"use strict";
/* Palabras que ya conoces: significado, palabra griega a partir del español y de sus derivados, y artículo/género.
   Clave: «P|tipo|id». */
crearJuego({
  id: "griego-palabras",
  intro: "Palabras griegas que se han quedado en español, en la liturgia y en la teología. Verás cuánto griego sabes sin saberlo.",
  opciones: [
    { id: "temas", titulo: "Temas", tipo: "varios", defecto: ["fe"], valores: TEMAS_VOC.map((t) => [t.id, `${t.nombre}<small> ${VOCAB.filter((v) => v.tema === t.id).length}</small>`]) },
    { id: "tipos", titulo: "Qué practicar", tipo: "varios", defecto: ["ges", "der"], valores: [["ges", "Griego → español"], ["esg", "Español → griego"], ["der", "¿De qué palabra viene?"], ["art", "El artículo (género)"]] },
  ],
  claves(o) {
    const out = [];
    for (const v of VOCAB) {
      if (!o.temas.includes(v.tema)) continue;
      for (const t of o.tipos) {
        if (t === "art" && !v.art) continue;
        if (t === "der") { const ds = v.der.split(/,\s*/).filter(Boolean); ds.forEach((d, k) => out.push(`P|der|${v.id}|${k}`)); continue; }
        out.push(`P|${t}|${v.id}`);
      }
    }
    return out;
  },
  pregunta(clave, o) {
    const [, tipo, id, k] = clave.split("|");
    const v = VOCAB.find((x) => x.id === id);
    if (!v) return null;
    const mismoTema = VOCAB.filter((x) => x.id !== v.id && (o.temas || []).includes(x.tema));
    const otros = mezcla(mismoTema.length >= 12 ? mismoTema : VOCAB.filter((x) => x.id !== v.id));
    const gr = (t, c) => `<span class="gr ${c || ""}">${t}</span>`;
    const cats = [["Tema", TEMAS_VOC.find((t) => t.id === v.tema).nombre]];
    const sinRepetir = (valor, correcta) => { const vistos = new Set([correcta]), out = []; for (const x of otros) { const val = valor(x); if (!vistos.has(val)) { vistos.add(val); out.push(val); } if (out.length === 3) break; } return out; };
    const opcs = (correcta, dis) => { const opts = mezcla([correcta, ...dis]); return { opts, ok: opts.indexOf(correcta) }; };
    const expl = `${gr(v.g)} (${translit(v.g0)}) = «${esc(v.es)}».${v.der ? " Deja huella en: " + esc(v.der) + "." : ""}`;
    if (tipo === "ges") {
      return { tipo: "opc", cats, ...opcs(v.es, sinRepetir((x) => x.es, v.es)), q: `<p class="pedido">¿Qué significa?</p>${gr(v.g, "palabra-grande")}<p class="suave" style="text-align:center;margin:0">${translit(v.g)}</p>`,
        resumen: v.g, sol: esc(v.es), expl, pistas: v.der ? [`Piensa en: ${esc(v.der.split(/,\s*/).slice(0, 2).join(", "))}.`] : [`Se lee «${translit(v.g0)}».`] };
    }
    if (tipo === "esg") {
      return { tipo: "opc", cats, claseOpt: "gr", ...opcs(v.g, sinRepetir((x) => x.g, v.g)), q: `<p class="pedido">¿Cómo se dice en griego «${esc(v.es)}»?</p>`,
        resumen: `«${v.es}» en griego`, sol: gr(v.g), expl, pistas: [`Se lee «${translit(v.g0)}».`] };
    }
    if (tipo === "der") {
      const d = v.der.split(/,\s*/).filter(Boolean)[+k];
      if (!d) return null;
      const dis = sinRepetir((x) => x.g, v.g).filter(() => true);
      const validos = otros.filter((x) => !x.der.split(/,\s*/).includes(d));
      const vistos = new Set([v.g]), opts3 = [];
      for (const x of validos) { if (!vistos.has(x.g)) { vistos.add(x.g); opts3.push(x.g); } if (opts3.length === 3) break; }
      return { tipo: "opc", cats: [["Derivados", "Español ← griego"]], claseOpt: "gr", ...opcs(v.g, opts3), q: `<p class="pedido">¿De qué palabra griega viene «${esc(d)}»?</p>`,
        resumen: `Origen de «${d}»`, sol: gr(v.g), expl: `«${esc(d)}» viene de ${gr(v.g)} (${translit(v.g0)}), «${esc(v.es)}».`, pistas: [`Significa «${esc(v.es)}».`] };
    }
    // art: género por el artículo
    const gen = { "ὁ": "masculino", "ἡ": "femenino", "τὸ": "neutro" }[v.art];
    const opts = ["masculino", "femenino", "neutro"];
    return { tipo: "opc", cats: [["Género", "Artículo"]], ...{ opts, ok: opts.indexOf(gen) }, q: `<p class="pedido">¿De qué género es?</p>${gr(v.g0, "palabra-grande")}<p class="suave" style="text-align:center;margin:0">«${esc(v.es)}»</p>`,
      resumen: `Género de ${v.g0}`, sol: gen, expl: `${gr(v.g)}: el artículo ${gr(v.art)} es ${gen}. El género no siempre coincide con el español.`, pistas: ["Fíjate en el artículo: ὁ masculino, ἡ femenino, τό neutro."] };
  },
});
