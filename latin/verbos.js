"use strict";
/* Ejercicio: tiempos verbales. Textos y método (tema, marca y desinencia) del ejercicio original de un compañero
   del Seminario; añade imperativo, deponentes e irregulares. */
(function () {
  const PN = PERSONAS, TODAS = FORMAS_VERBALES.flat();
  const esDep = (C) => VERBOS[C.i].tipo === "dep";
  const lab = (e) => [e.p >= 0 ? PN[e.p] : "", e.t, e.m, e.v].filter(Boolean).join(" · ");

  const CLI = { Presente: "sin marca de tiempo: tema + -o, -s, -t, -mus, -tis, -nt.", Imperfecto: "lleva la marca -ba- entre el tema y la desinencia.",
    Futuro: "en 1ª y 2ª lleva la marca -b- (-bo, -bis, -bit…); en 3ª, 4ª y mixta aparece -am, -es, -et… sin -b-.",
    Perfecto: "tema de perfecto (4ª palabra) + -i, -isti, -it, -imus, -istis, -erunt.",
    Pluscuamperfecto: "tema de perfecto + -era- (el imperfecto de sum: -eram, -eras…).", "Futuro perfecto": "tema de perfecto + -er- (el futuro de sum: -ero, -eris…)." };
  const CLS = { Presente: "cambia la vocal: -e- en la 1ª (amem) y -a- en las demás (moneam, regam, audiam).", Imperfecto: "infinitivo (3ª palabra) + desinencia personal: amarem, amares…",
    Perfecto: "tema de perfecto + -erim, -eris, -erit…", Pluscuamperfecto: "tema de perfecto + -issem, -isses, -isset…" };
  const CLN = { "Infinitivo|Presente": "es la 3ª palabra del enunciado (-re); en pasiva y en los deponentes, -ri (o -i en 3ª y mixta).",
    "Infinitivo|Perfecto": "activo: tema de perfecto + -isse; pasivo (y deponente): participio + esse.", "Infinitivo|Futuro": "activo: tema del supino + -urum esse; pasivo: supino + iri.",
    "Participio|Presente": "tema + -ns: activo y simultáneo («amando»).", "Participio|Perfecto": "tema del supino + -us, -a, -um: pasivo y anterior («amado»); en los deponentes, activo («habiendo exhortado»).",
    "Participio|Futuro": "tema del supino + -urus, -ura, -urum: activo, «el que va a…»." };
  const MH = { Indicativo: "es indicativo: no ves las marcas del subjuntivo (vocal cambiada, -rem, -issem, -erim).", Subjuntivo: "es subjuntivo: busca vocal cambiada (-e-/-a-), infinitivo + desinencia (-rem) o -issem/-erim.",
    Imperativo: "es imperativo: una orden. Para «tú», el tema solo (ama, mone, rege, audi); para «vosotros», + -te (amate, regite).",
    Infinitivo: "es infinitivo: no lleva desinencia de persona.", Participio: "es participio: se declina como adjetivo (-ns, -tus, -turus).",
    Gerundio: "es gerundio: lleva -nd- + -i/-o/-um/-o y hace de sustantivo.", Gerundivo: "es gerundivo: lleva -nd- + -us/-a/-um y concuerda como adjetivo.", Supino: "es supino: tema del supino + -um/-u." };
  const TS = { Presente: "«canto»", Imperfecto: "«cantaba»", Futuro: "«cantaré»", Perfecto: "«canté» o «he cantado»", Pluscuamperfecto: "«había cantado»", "Futuro perfecto": "«habré cantado»" };
  const DEP = " Es un verbo deponente: tiene forma pasiva, pero significado activo.";

  function clue(e) {
    if (e.irr && e.fila) return `verbo irregular: este tiempo se aprende de memoria: ${e.fila.join(", ")}.`;
    if (e.m === "Imperativo") return e.irr ? `imperativo irregular de «${VERBOS[e.i].en[0]}»: ${e.w}.` : "presente de imperativo: el tema solo para «tú»; tema + -te para «vosotros».";
    if (e.m === "Indicativo" || e.m === "Subjuntivo") {
      if (e.v !== "Activa" && e.g === "Perfectum") return "participio + auxiliar: " + (e.m === "Indicativo" ? "sum/es/est = perfecto, eram = pluscuamperfecto, ero = futuro perfecto." : "sim/sis/sit = perfecto, essem/esses = pluscuamperfecto.") + (e.v === "Deponente" ? DEP : "");
      const b = (e.m === "Indicativo" ? CLI : CLS)[e.t];
      return b + (e.v === "Pasiva" ? " Además lleva desinencias pasivas: -r/-or, -ris, -tur, -mur, -mini, -ntur." : e.v === "Deponente" ? " Lleva desinencias pasivas (-r/-or, -ris, -tur…)." + DEP : "");
    }
    return CLN[e.m + "|" + e.t] || MH[e.m];
  }
  const ixTema = (e) => VERBOS[e.i].temas[e.tm];
  function td(e) {
    const V = VERBOS[e.i], ix = ixTema(e);
    if (e.tm === "P") return `el tema de presente (palabras 1ª-3ª: ${V.en.slice(0, 3).join(", ")})`;
    if (e.tm === "F") return `el tema de perfecto (4ª palabra: ${V.en[3]})`;
    return V.tipo === "dep" ? `el tema del participio (4ª palabra: ${V.en[3]})` : `el tema del ${V.cap[ix]} (${ix + 1}ª palabra: ${V.en[ix]})`;
  }
  const fin = (e) => e.p >= 0;
  const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const desinencia = (partes) => partes[partes.length - 1];

  function pasos(e, partes) {
    const V = VERBOS[e.i], ix = ixTema(e), per = e.parts.length === 2 && fin(e), nm = { P: "infectum, acción en curso", F: "perfectum, acción terminada", S: V.tipo === "dep" ? "formas con participio" : "formas con participio o supino" }[e.tm];
    let h = `<p><b>Así se resuelve, en este orden:</b></p><ol>`;
    h += `<li><b>Persona.</b> ${e.m === "Imperativo" ? `Imperativo: ${e.p === 1 ? "sin desinencia, «tú»" : "con -te, «vosotros»"}.` : fin(e) ? `La terminación «${esc(desinencia(partes))}» indica la ${PN[e.p]}.` : "No hay terminación personal: es una forma nominal."}</li>`;
    h += `<li><b>Tiempo.</b> El tema es «${esc(partes[0])}»; se parece a «${esc(V.en[ix])}» (la ${ix + 1}ª palabra del enunciado): ${nm}. `
      + (fin(e) ? (per ? `Hay participio + «${esc(partes[1])}» (de <i>sum</i>). ` : (e.irr ? "" : partes[1] ? `La marca es «${esc(partes[1])}». ` : "No hay marca. ")) + clue(e) + (e.m === "Indicativo" ? " En español: " + TS[e.t] + "." : e.m === "Imperativo" ? " En español: «canta», «cantad»." : "") : clue(e)) + `</li>`;
    h += `<li><b>Modo.</b> ${fin(e) ? (e.m === "Indicativo" ? "Indicativo: hechos reales, sin señales de subjuntivo." : e.m === "Subjuntivo" ? "Subjuntivo: expresa deseo, finalidad o duda («que cante»)." : "Imperativo: una orden («¡canta!»).") : MH[e.m].replace(/^es/, "Es")}</li>`;
    h += `<li><b>Voz.</b> ${e.v === "Pasiva" ? "Pasiva: el sujeto recibe la acción." : e.v === "Activa" ? "Activa: el sujeto hace la acción." : e.v === "Deponente" ? "Deponente: forma pasiva con significado activo (no se elige voz)." : "Esta forma no distingue voz."}</li>`;
    return h + `</ol>`;
  }

  const TIEMPOS_NOM = ["Presente", "Perfecto", "Futuro", "Genitivo", "Dativo", "Acusativo", "Ablativo", "I (-um)", "II (-u)", "Sin tiempo"];
  const ORDEN_TIEMPO = [...TIEMPOS.Indicativo.map((t) => "Indicativo " + t), ...TIEMPOS.Subjuntivo.map((t) => "Subjuntivo " + t), "Imperativo Presente", ...MODOS_NOMINALES];

  crearPractica({
    id: "latin-verbos",
    lemas: VERBOS,
    formas: TODAS,
    clave: (e) => `${e.m}|${e.t}|${e.v}|${e.p}`,
    etiqueta: lab,
    filtros: [
      { id: "conj", titulo: "Verbos", opciones: [...CONJUGACIONES.map((c) => [c, c === "Mixta" ? "Mixta" : c + " conj."]), ["Deponentes", "Deponentes"], ["Irregulares", "Irregulares"]], pasa: (e, v) => v.includes(VERBOS[e.i].grupo) },
      { id: "modo", titulo: "Formas", opciones: [["Indicativo", "Indicativo"], ["Subjuntivo", "Subjuntivo"], ["Imperativo", "Imperativo"], ["nom", "Formas nominales"]], pasa: (e, v) => v.includes(fin(e) ? e.m : "nom") },
      { id: "tiempo", titulo: "Tiempos", opciones: TIEMPOS.Indicativo.map((t) => [t, t]), pasa: (e, v) => v.includes(e.t) },
      { id: "voz", titulo: "Voz", opciones: [["Activa", "Activa"], ["Pasiva", "Pasiva"], ["Deponente", "Deponente"]], pasa: (e, v) => v.includes(e.v) },
      { id: "palabra", titulo: "Un verbo concreto", tipo: "lista", opciones: VERBOS.map((V) => [V.id, V.en.join(", ") + " (" + V.m + ")"]) },
    ],
    gruposProgreso: ["Tiempo", "Voz", "Verbos"],
    ordenProgreso: { Tiempo: ORDEN_TIEMPO, Voz: ["Activa", "Pasiva", "Deponente"], Verbos: [...CONJUGACIONES, "Deponentes", "Irregulares"] },
    categorias: (e) => [["Tiempo", fin(e) ? e.m + " " + e.t : e.m], ...(e.v ? [["Voz", e.v]] : []), ["Verbos", VERBOS[e.i].grupo]],

    ficha(C, mostrar) {
      const V = VERBOS[C.i], hl = mostrar ? ixTema(C) : -1;
      return `<div class="enunciado" style="grid-template-columns:repeat(${V.en.length},minmax(0,1fr))">${V.en.map((w, j) =>
        `<div class="${j === hl ? "hl" : ""}"><b>${esc(w)}</b><i>${esc(V.cap[j])}</i></div>`).join("")}</div>
        <p class="significado">«${esc(V.en[0])}…» significa: ${esc(V.m)}${V.tipo === "dep" ? " · <b>deponente</b>: no se pregunta la voz" : V.tipo === "irr" ? " · <b>irregular</b>" : ""}</p>`;
    },
    pedido: (C) => `${lab(C)} de «<span>${esc(VERBOS[C.i].en[0])}</span>»`,

    grupos(sel, C) {
      const nom = sel.p === 6, sinP = sel.p === undefined;
      const g = [{ clave: "p", titulo: "1. Persona", opciones: [...PN.map((x, j) => [j, x]), [6, "Sin persona (forma nominal)"]] }];
      g.push({ clave: "t", titulo: "2. Tiempo", opciones: (nom ? TIEMPOS_NOM : TIEMPOS.Indicativo).map((x) => [x, x]), apagado: sinP, nota: sinP ? "Elige antes la persona." : "" });
      g.push({ clave: "m", titulo: "3. Modo", opciones: (nom ? MODOS_NOMINALES : MODOS_PERSONALES).map((x) => [x, x]), apagado: sinP });
      if (!esDep(C)) g.push({ clave: "v", titulo: "4. Voz", opciones: [["Activa", "Activa"], ["Pasiva", "Pasiva"]], apagado: sinP || (sel.m && !CON_VOZ.includes(sel.m)),
        nota: sel.m && !CON_VOZ.includes(sel.m) ? "Esta forma no distingue voz." : "" });
      return g;
    },
    elegir(sel, k, v) {
      if (k === "p") { const np = +v; return sel.p === undefined || (np === 6) !== (sel.p === 6) ? { p: np } : { ...sel, p: np }; }
      if (k === "m") { const s = { ...sel, m: v }; if (!CON_VOZ.includes(v)) delete s.v; return s; }
      return { ...sel, [k]: v };
    },
    respuesta(sel, C) {
      const m = sel.m, d = esDep(C), pideVoz = CON_VOZ.includes(m) && !d;
      if (sel.p === undefined || !sel.t || !m || (pideVoz && !sel.v)) return { falta: "Completa todas las opciones que aparecen: persona, tiempo, modo" + (d ? "" : " y voz") + "." };
      const U = { p: sel.p === 6 ? -1 : sel.p, t: sel.t === "Sin tiempo" ? "" : sel.t, m, v: CON_VOZ.includes(m) ? (d ? "Deponente" : sel.v) : "" };
      return { clave: `${U.m}|${U.t}|${U.v}|${U.p}`, U };
    },

    pistas(C, modo) {
      const V = VERBOS[C.i], f = C.parts.filter(Boolean);
      if (modo === "escribir") return [
        `<p><b>1. Tema.</b> Sale ${td(C).replace(/^el /, "del ")}: «${esc(C.parts[0])}».</p>`,
        `<p><b>2. Tiempo y modo.</b> ${may(clue(C))}</p>`,
        `<p><b>3. Final.</b> ${C.m === "Imperativo" ? (C.p === 1 ? "Para «tú», sin desinencia." : "Para «vosotros», -te.") : fin(C) ? `La ${PN[C.p]} termina en «-${esc(desinencia(C.parts))}».` : `Piezas: <b>${f.map(esc).join(" · ")}</b>.`}</p>`,
      ];
      return [
        `<p><b>1. Persona.</b> Empieza por el final: corta la terminación. ${C.m === "Imperativo" ? "Es una orden: sin desinencia para «tú», con -te para «vosotros»." : fin(C) ? `Aquí es «${esc(desinencia(C.parts))}»: ${PN[C.p]}.` : "Esta forma no tiene terminación personal: elige «Sin persona»."}</p>`,
        `<p><b>2. Tiempo.</b> Mira el tema («${esc(C.parts[0])}») y compáralo con la palabra resaltada del enunciado: ${td(C)}. Piezas: <b>${f.map(esc).join(" · ")}</b>. ${clue(C)}</p>`,
        `<p><b>3. Modo.</b> Esta forma ${MH[C.m]}</p>`,
        `<p><b>4. Voz.</b> ${C.v === "Pasiva" ? "Es pasiva: desinencias -r, -ris, -tur, -mur, -mini, -ntur o participio + sum." : C.v === "Activa" ? "Es activa: no hay desinencias pasivas ni participio + sum." : C.v === "Deponente" ? "Deponente: no hay que elegir voz." : "Esta forma no distingue voz: no hay que elegirla."}</p>`,
      ];
    },

    corregir({ C, validas: acc, hit, partes, eleccion: { U } }) {
      const V = VERBOS[C.i], dg = `Desglose: <span class="piezas">${piezas(partes)}</span>`;
      if (hit) {
        const otras = acc.filter((e) => e !== hit).map(lab);
        return `<p class="t-bien"><b>Correcto:</b> ${lab(hit)}</p><p>${dg}</p>${otras.length ? `<p>Ojo, la misma forma también puede ser: ${otras.join("; ")}.</p>` : ""}`;
      }
      const sc = (e) => (e.m === U.m) + (e.t === U.t) + (e.v === U.v) + (e.p === U.p), B = acc.reduce((a, e) => (sc(e) > sc(a) ? e : a), acc[0]);
      const tu = FORMAS_VERBALES[C.i].find((e) => e.m === U.m && e.t === U.t && e.v === U.v && e.p === U.p), L = [];
      if (B.p !== U.p) L.push("<b>Persona.</b> " + (B.p < 0 ? "Esta forma no tiene persona: es una forma nominal (infinitivo, participio, gerundio, gerundivo o supino)."
        : (U.p < 0 ? "Esta forma sí tiene persona. " : "") + (B.m === "Imperativo" ? "Es un imperativo: " + (B.p === 1 ? "sin desinencia, «tú»." : "con -te, «vosotros».") : `Corta la terminación: «${esc(desinencia(B.parts))}» marca la ${PN[B.p]}. Repasa: -o/-m, -s, -t, -mus, -tis, -nt.`)));
      if (B.t !== U.t) L.push(`<b>Tiempo.</b> ${tu && tu.tm === B.tm ? "" : `Empieza por el tema: la forma comienza por «${esc(partes[0])}», que se parece a «${esc(V.en[ixTema(B)])}» (${td(B)}). `}${may(clue(B))}${U.m === "Subjuntivo" && ["Futuro", "Futuro perfecto"].includes(U.t) ? " Recuerda que el subjuntivo no tiene futuro." : ""}`);
      if (B.m !== U.m) L.push("<b>Modo.</b> Esta forma " + MH[B.m]);
      if (B.v !== U.v) L.push("<b>Voz.</b> " + (B.v === "Pasiva" ? "Busca desinencias pasivas (-r, -ris, -tur, -mur, -mini, -ntur) o, en perfectum, participio + sum." : B.v === "Activa" ? "No hay desinencias pasivas ni participio + sum: es activa." : "Esta forma no distingue voz."));
      if (tu) L.push(`Con tu respuesta la forma habría sido «<span>${esc(tu.w)}</span>».`);
      else if (U.m === "Subjuntivo" || U.m === "Imperativo") L.push(`Lo que has elegido no existe en «${esc(V.en[0])}».`);
      return `<p class="t-mal"><b>No era esa.</b> Respuesta: ${acc.map(lab).join(" / ")}</p><p>${dg}</p>${L.map((x) => `<p>${x}</p>`).join("")}`;
    },
    pasos,
  });
})();
