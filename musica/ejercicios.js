"use strict";
/* Ejercicios de Música (cada uno es la configuración de crearQuiz, en quiz.js). Los datos son del curso: ver teoria.js. */
const EJERCICIOS = (function () {
  const N = MUS.NOMBRES, ORD = MUS.ORD;
  const CLAVES = { sol: "clave de sol", fa: "clave de fa", do3: "clave de do en 3.ª", do4: "clave de do en 4.ª" };
  const CLAVES_CORTAS = { sol: "Sol", fa: "Fa", do3: "Do 3.ª", do4: "Do 4.ª" };
  const op = (h, ok) => ({ h, ok: !!ok });
  const tx = (s) => esc(s);
  const alt1 = (a) => (a === 0 ? "" : MUS.SIGNO[a]);
  const txt = (n) => N[MUS.letraDe(n.d)] + alt1(n.alt);
  const txtO = (n) => txt(n) + Math.floor(n.d / 7);
  const frac = (v) => { const e = Math.floor(v + 1e-9), r = v - e, f = { 0.5: "½", 0.25: "¼", 0.125: "⅛", 0.75: "¾", 0.375: "⅜", 0.0625: "1⁄16" }[r] || ""; return (e || !f ? e : "") + f; };
  const unicos = (lista) => { const v = new Set(); return lista.filter((x) => (v.has(x) ? false : v.add(x))); };
  /* 4 opciones: la correcta y tres de «otras», sin repetir */
  function cuatro(ok, otras, fmt = tx, n = 4) {
    const t = unicos(otras).filter((x) => x !== ok);
    return [op(fmt(ok), true), ...barajar(t).slice(0, n - 1).map((x) => op(fmt(x), false))];
  }
  const nota = (d, alt = 0) => ({ d, alt });
  const texNota = (n, fig = "q") => MUS.texto([n], fig);
  const pauta = (o) => MUS.pauta(Object.assign({ etiqueta: "Pauta", s: 12 }, o));
  const mus = (m) => (Array.isArray(m) ? m : [m]);
  const rango = (cl) => ({ base: MUS.CLAVES[cl].base });

  /* posición de una nota en la pauta, para la explicación */
  function posicion(d, base) {
    const p = d - base;
    if (p >= 0 && p <= 8) return p % 2 === 0 ? `en la ${p / 2 + 1}.ª línea` : `en el ${(p + 1) / 2}.º espacio`;
    if (p < 0) return p === -1 ? "en el espacio de debajo de la pauta" : p % 2 === 0 ? `en la ${-p / 2}.ª línea adicional inferior` : `en el espacio bajo la ${(-p - 1) / 2}.ª línea adicional inferior`;
    return p === 9 ? "en el espacio de encima de la pauta" : p % 2 === 0 ? `en la ${(p - 8) / 2}.ª línea adicional superior` : `en el espacio sobre la ${(p - 9) / 2}.ª línea adicional superior`;
  }
  const sonarNotas = (ms, o) => () => MUS.tocarMidis(ms, o);

  const E = {};

  /* ===== 1. Leer notas ===== */
  E.notas = {
    id: "musica-notas",
    intro: "Lee la nota y di cómo se llama. Practica una clave hasta que no tengas que contar.",
    filtros: [
      { id: "claves", nombre: "Claves", multiple: true, def: ["sol"], opciones: [["sol", "Sol"], ["fa", "Fa"], ["do3", "Do 3.ª"], ["do4", "Do 4.ª"]] },
      { id: "rango", nombre: "Notas", def: "pauta", opciones: [["pauta", "Dentro de la pauta"], ["adic", "Con líneas adicionales"]] },
    ],
    pool(f) {
      f = f || { claves: Object.keys(CLAVES), rango: "adic" };
      const r = [];
      for (const cl of f.claves) {
        const b = MUS.CLAVES[cl].base, a = f.rango === "adic" ? b - 4 : b - 1, z = f.rango === "adic" ? b + 12 : b + 9;
        for (let d = a; d <= z; d++) r.push({ clave: cl + "|" + d, cats: [["Clave", CLAVES_CORTAS[cl]], ["Nota", N[MUS.letraDe(d)]]], hacer: () => hacer(cl, d) });
      }
      return r;
    },
  };
  function hacer(cl, d) {
    const b = MUS.CLAVES[cl].base, n = nota(d);
    const nombre = N[MUS.letraDe(d)];
    return {
      enun: `¿Qué nota es? <span class="suave">(${CLAVES[cl]})</span>`,
      vis: pauta({ clave: cl, notas: texNota(n), etiqueta: "Nota en " + CLAVES[cl] }),
      ops: N.map((x, i) => op(x, i === MUS.letraDe(d))), ordenFijo: true,
      explica: `Es <b>${nombre}</b> (${nombre}${Math.floor(d / 7)}): está ${posicion(d, b)}${d === 28 ? ". Es el Do central" : ""}.`,
      sonarRespuesta: sonarNotas([MUS.midiDe(d, 0)], { dur: 1.2 }),
    };
  }

  /* ===== 2. Alteraciones ===== */
  const ENAR = [[[0, 1], [1, -1]], [[1, 1], [2, -1]], [[3, 1], [4, -1]], [[4, 1], [5, -1]], [[5, 1], [6, -1]], [[2, 1], [3, 0]], [[6, 1], [0, 0]], [[3, -1], [2, 0]], [[0, -1], [6, 0]]];
  E.alteraciones = {
    id: "musica-alteraciones",
    intro: "Sostenidos, bemoles y becuadros: lee la nota con su alteración. Después, notas que suenan igual con distinto nombre (enarmonía).",
    filtros: [
      { id: "tipos", nombre: "Qué practicar", multiple: true, def: ["leer", "enar"], opciones: [["leer", "Leer con alteración"], ["enar", "Notas enarmónicas"]] },
      { id: "claves", nombre: "Claves", multiple: true, def: ["sol"], opciones: [["sol", "Sol"], ["fa", "Fa"]] },
    ],
    pool(f) {
      f = f || { tipos: ["leer", "enar"], claves: ["sol", "fa"] };
      const r = [];
      if (f.tipos.includes("leer")) for (const cl of f.claves) { const b = MUS.CLAVES[cl].base; for (let d = b - 1; d <= b + 9; d++) for (const a of [1, -1, 0]) r.push({ clave: `alt|${cl}|${d}|${a}`, cats: [["Alteración", a === 1 ? "Sostenido ♯" : a === -1 ? "Bemol ♭" : "Becuadro ♮"]], hacer: () => leer(cl, d, a) }); }
      if (f.tipos.includes("enar")) for (const [x, y] of ENAR) for (const [p, q] of [[x, y], [y, x]]) r.push({ clave: `enar|${p}|${q}`, cats: [["Enarmonía", "Mismo sonido"]], hacer: () => enar(p, q) });
      return r;
    },
  };
  function leer(cl, d, a) {
    const n = nota(d, a), nom = txt(n);
    const otros = [nota(d, a === 1 ? -1 : 1), nota(d, 0), nota(d + 1, a), nota(d - 1, a), nota(d, a === 0 ? 1 : 0)];
    const ok = txt(n);
    return {
      enun: `¿Qué nota es? <span class="suave">(${CLAVES[cl]})</span>`,
      vis: pauta({ clave: cl, notas: MUS.texto([n], "q").replace(/^([a-g])(\d)/, "$1n$2"), etiqueta: "Nota con alteración" }),
      ops: cuatro(ok, otros.map(txt), (x) => x),
      explica: a === 0 ? `El becuadro ♮ anula una alteración anterior: la nota suena natural: <b>${nom}</b>.` : `${a === 1 ? "El sostenido ♯ sube la nota un semitono" : "El bemol ♭ baja la nota un semitono"}: ${N[MUS.letraDe(d)]} ${a === 1 ? "♯" : "♭"} = <b>${nom}</b>. La alteración se escribe antes de la nota.`,
      sonarRespuesta: sonarNotas([MUS.midiDe(d, a)], { dur: 1.2 }),
    };
  }
  function enar(p, q) {
    const a = nota(28 + p[0], p[1]), b = nota(28 + q[0], q[1]);
    const ok = txt(b);
    const otros = [];
    for (const [x, y] of ENAR) for (const z of [x, y]) otros.push(txt(nota(28 + z[0], z[1])));
    return {
      enun: `¿Qué nota suena igual que <b>${txt(a)}</b>?`,
      vis: pauta({ clave: "sol", notas: MUS.texto([a], "q").replace(/^([a-g])(\d)/, "$1n$2"), etiqueta: "Nota " + txt(a) }),
      ops: cuatro(ok, otros.filter((o) => o !== txt(a)), (x) => x),
      explica: `${txt(a)} y ${txt(b)} son la misma tecla del piano: se llaman <b>enarmónicas</b>.`,
      sonarRespuesta: sonarNotas([MUS.midiDe(a.d, a.alt)], { dur: 1.2 }),
    };
  }

  /* ===== 3. Figuras y silencios ===== */
  const FIG = ["w", "h", "q", "e", "s", "t"], FIGN = MUS.NOMBRE_FIGURA, FIGU = { w: "La redonda", h: "La blanca", q: "La negra", e: "La corchea", s: "La semicorchea", t: "La fusa" };
  const artic = { w: "una", h: "una", q: "una", e: "una", s: "una", t: "una" };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  E.figuras = {
    id: "musica-figuras",
    intro: "Nombre y duración de las figuras y de sus silencios. Medimos en negras: la negra vale 1 tiempo.",
    filtros: [{ id: "tipos", nombre: "Qué practicar", multiple: true, def: ["nombre", "valor", "equiv"], opciones: [["nombre", "Nombre"], ["valor", "Cuánto vale"], ["equiv", "Equivalencias"]] }],
    pool(f) {
      const t = f ? f.tipos : ["nombre", "valor", "equiv"], r = [];
      if (t.includes("nombre")) for (const fg of FIG) for (const s of [false, true]) r.push({ clave: `nom|${s ? "r" : ""}${fg}`, cats: [["Nombre", (s ? "Silencio de " : "") + FIGN[fg]]], hacer: () => nombreFig(fg, s) });
      if (t.includes("valor")) for (const fg of FIG) for (const s of [false, true]) for (const p of [0, 1]) { if (p && (fg === "s" || fg === "t")) continue; r.push({ clave: `val|${s ? "r" : ""}${fg}${p ? "." : ""}`, cats: [["Valor", cap(s ? "silencio de " + FIGN[fg] : FIGN[fg]) + (p ? " con puntillo" : "")]], hacer: () => valorFig(fg, s, p) }); }
      if (t.includes("equiv")) for (let i = 0; i < FIG.length; i++) for (let j = i + 1; j < FIG.length; j++) r.push({ clave: `eq|${FIG[i]}|${FIG[j]}`, cats: [["Equivalencias", `${FIGN[FIG[i]]} = ${MUS.DUR[FIG[i]] / MUS.DUR[FIG[j]]} ${FIGN[FIG[j]]}s`]], hacer: () => equiv(FIG[i], FIG[j]) });
      return r;
    },
  };
  const figTxt = (fg, s, p = 0) => (s ? "r" : "b4") + fg + (p ? "." : "");
  const figVis = (fg, s, p) => pauta({ clave: "sol", sinClave: true, notas: figTxt(fg, s, p), s: 11, etiqueta: s ? "Un silencio" : "Una figura" });
  const nomFull = (fg, s) => (s ? "Silencio de " + FIGN[fg] : cap(FIGN[fg]));
  function nombreFig(fg, s) {
    return {
      enun: s ? "¿Qué silencio es?" : "¿Qué figura es?", vis: figVis(fg, s, 0),
      ops: cuatro(nomFull(fg, s), FIG.map((x) => nomFull(x, s)), (x) => x),
      explica: `Es la <b>${s ? "pausa" : "figura"}</b> ${s ? "de " : ""}<b>${FIGN[fg]}</b>${fg === "w" ? (s ? ": cuelga de la 4.ª línea" : ": cabeza vacía y sin plica") : fg === "h" ? (s ? ": se apoya sobre la 3.ª línea" : ": cabeza vacía con plica") : fg === "q" ? ": cabeza llena con plica" : s ? "" : fg === "e" ? ": cabeza llena, plica y 1 corchete" : fg === "s" ? ": plica y 2 corchetes" : ": plica y 3 corchetes"}.`,
    };
  }
  function valorFig(fg, s, p) {
    const v = MUS.DUR[fg] * (p ? 1.5 : 1);
    const todos = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.375, 0.25, 0.125];
    const t = (x) => `${frac(x)} ${x === 1 ? "tiempo" : "tiempos"}`;
    return {
      enun: `¿Cuánto vale${s ? " este silencio" : " esta figura"}? <span class="suave">(la negra vale 1)</span>`, vis: figVis(fg, s, p),
      ops: cuatro(v, todos.filter((x) => (x < 1) === (v < 1) || Math.abs(x - v) < 2), t),
      explica: `${s ? "El silencio" : "La"} ${FIGN[fg]} vale ${frac(MUS.DUR[fg])}${p ? `; el puntillo añade la mitad (${frac(MUS.DUR[fg] / 2)}) y suma <b>${frac(v)}</b>` : ""}. Cada figura vale la mitad que la anterior: redonda 4, blanca 2, negra 1, corchea ½, semicorchea ¼, fusa ⅛.`,
      ordenFijo: false,
    };
  }
  function equiv(a, b) {
    const k = MUS.DUR[a] / MUS.DUR[b];
    const plural = (x) => (x === "s" ? "semicorcheas" : x === "t" ? "fusas" : FIGN[x] + "s");
    const art = (x) => (x === "q" || x === "e" ? "una" : "una");
    const cands = [1, 2, 3, 4, 6, 8, 16, 32, k * 2, k / 2].filter((x) => x >= 1 && Number.isInteger(x));
    return {
      enun: `¿Cuántas <b>${plural(b)}</b> caben en una <b>${FIGN[a]}</b>?`,
      ops: cuatro(k, cands, (x) => String(x)),
      explica: `Una ${FIGN[a]} vale ${frac(MUS.DUR[a])} y una ${FIGN[b]} ${frac(MUS.DUR[b])}: ${frac(MUS.DUR[a])} ÷ ${frac(MUS.DUR[b])} = <b>${k}</b>.`,
      tras: pauta({ clave: "sol", sinClave: true, notas: "b4" + a + " | " + Array(Math.min(k, 8)).fill("b4" + b).join(" "), s: 8, etiqueta: "Equivalencia" }),
    };
  }

  /* ===== 4. Compases ===== */
  const COMPAS = { "2/4": 2, "3/4": 3, "4/4": 4, "6/8": 3, "3/8": 1.5, "2/2": 4 };
  const CODIGO = { 4: "w", 3: "h.", 2: "h", 1.5: "q.", 1: "q", 0.75: "e.", 0.5: "e", 0.25: "s" };
  const nombreDur = (v, silencio) => {
    const t = { 4: "redonda", 3: "blanca con puntillo", 2: "blanca", 1.5: "negra con puntillo", 1: "negra", 0.75: "corchea con puntillo", 0.5: "corchea", 0.25: "semicorchea" }[v];
    return silencio ? "Silencio de " + t : cap(t);
  };
  function armar(capac, sig) {
    const base = sig === "6/8" || sig === "3/8" ? [1.5, 1, 0.5, 0.5, 0.5, 0.25] : sig === "2/4" ? [2, 1, 1, 0.5, 0.5, 0.5, 0.25] : sig === "3/4" ? [3, 2, 1, 1, 1, 0.5, 0.5, 1.5] : [4, 3, 2, 1, 1, 1, 0.5, 0.5, 1.5];
    let resto = capac; const r = [];
    while (resto > 1e-9) {
      const v = azar(base.filter((x) => x <= resto + 1e-9));
      r.push({ v, s: Math.random() < 0.2 });
      resto -= v;
    }
    // el último valor sin silencio si va solo para no tener compases «mudos»
    if (r.length === 1) r[0].s = false;
    return r;
  }
  const textoRitmo = (ev) => ev.map((e) => (e.s ? "r" : "b4") + CODIGO[e.v]).join(" ");
  const suma = (ev) => ev.reduce((a, e) => a + e.v, 0);
  const aNegras = (sig) => `${frac(COMPAS[sig])} ${COMPAS[sig] === 1 ? "negra" : "negras"}`;
  const CLASIF = { "2/4": "Binario simple", "3/4": "Ternario simple", "4/4": "Cuaternario simple", "2/2": "Binario simple", "3/8": "Ternario simple", "6/8": "Binario compuesto", "9/8": "Ternario compuesto", "12/8": "Cuaternario compuesto" };
  E.compases = {
    id: "musica-compases",
    intro: "Completa, revisa y clasifica compases. Un compás está completo cuando las figuras suman lo que pide la fracción.",
    filtros: [{ id: "tipos", nombre: "Qué practicar", multiple: true, def: ["completo", "falta", "clasif"], opciones: [["completo", "¿Está completo?"], ["falta", "Qué figura falta"], ["clasif", "Clasificar el compás"]] }],
    pool(f) {
      const t = f ? f.tipos : ["completo", "falta", "clasif"], r = [];
      for (const sig of Object.keys(COMPAS)) {
        if (t.includes("completo")) r.push({ clave: "comp|" + sig, cats: [["¿Completo?", sig]], hacer: () => completo(sig) });
        if (t.includes("falta")) r.push({ clave: "falta|" + sig, cats: [["Qué falta", sig]], hacer: () => falta(sig) });
      }
      if (t.includes("clasif")) for (const sig of Object.keys(CLASIF)) r.push({ clave: "clas|" + sig, cats: [["Clasificación", sig]], hacer: () => clasif(sig) });
      return r;
    },
  };
  function completo(sig) {
    let ev = armar(COMPAS[sig], sig);
    const que = azar(["bien", "bien", "falta", "sobra"]);
    if (que === "falta") { if (ev.length > 1) ev.pop(); else ev = [{ v: [2, 1, 0.5].find((x) => x < COMPAS[sig]), s: false }]; }
    if (que === "sobra") ev.push({ v: azar([0.5, 1, 2]), s: Math.random() < 0.3 });
    const s = suma(ev), c = COMPAS[sig];
    const res = Math.abs(s - c) < 1e-9 ? "bien" : s < c ? "falta" : "sobra";
    return {
      enun: `¿Está completo este compás de ${sig}?`,
      vis: pauta({ clave: "sol", compas: sig, notas: textoRitmo(ev) + " |", etiqueta: "Compás de " + sig }),
      ops: [op("Está completo", res === "bien"), op("Le falta duración", res === "falta"), op("Le sobra duración", res === "sobra")], ordenFijo: true,
      explica: `Las figuras suman <b>${frac(s)}</b> ${s === 1 ? "negra" : "negras"} y un compás de ${sig} pide ${aNegras(sig)}${sig.endsWith("/8") ? ` (${sig.split("/")[0]} corcheas)` : sig === "2/2" ? " (2 blancas)" : ""}: ${res === "bien" ? "está completo" : res === "falta" ? `faltan ${frac(c - s)}` : `sobran ${frac(s - c)}`}. Los silencios también cuentan.`,
    };
  }
  function falta(sig) {
    let ev, ult, tries = 0;
    do { ev = armar(COMPAS[sig], sig); ult = ev[ev.length - 1]; tries++; } while ((ev.length < 2 || !CODIGO[ult.v]) && tries < 30);
    const resto = ev.slice(0, -1);
    const ok = nombreDur(ult.v, ult.s);
    const cands = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].flatMap((v) => [nombreDur(v, false), nombreDur(v, true)]).filter((x) => x !== ok);
    // las distractoras mismo tipo (nota/silencio) y de valor parecido
    const mismos = cands.filter((x) => x.startsWith("Silencio") === ult.s);
    const faltanVal = ult.v;
    return {
      enun: `¿Qué figura completa este compás de ${sig}?`,
      vis: pauta({ clave: "sol", compas: sig, notas: textoRitmo(resto), etiqueta: "Compás incompleto" }) + `<p class="suave" style="margin:0">Falta ${frac(faltanVal)} ${faltanVal === 1 ? "negra" : "negras"}${ult.s ? " y es un silencio" : ""}.</p>`,
      ops: cuatro(ok, mismos.filter((x) => Math.abs(valDe(x) - ult.v) <= 2), (x) => x),
      explica: `Las figuras escritas suman ${frac(suma(resto))} y el compás pide ${frac(COMPAS[sig])}: falta <b>${frac(ult.v)}</b>, que es ${ok.toLowerCase()}.`,
      tras: pauta({ clave: "sol", compas: sig, notas: textoRitmo(ev) + " |", etiqueta: "Compás completo" }),
    };
  }
  const valDe = (nombre) => { const k = nombre.replace("Silencio de ", "").toLowerCase(); return { redonda: 4, "blanca con puntillo": 3, blanca: 2, "negra con puntillo": 1.5, negra: 1, "corchea con puntillo": 0.75, corchea: 0.5, semicorchea: 0.25 }[k]; };
  function clasif(sig) {
    const ok = CLASIF[sig], todas = ["Binario simple", "Ternario simple", "Cuaternario simple", "Binario compuesto", "Ternario compuesto", "Cuaternario compuesto"];
    const [num, den] = sig.split("/").map(Number);
    const comp = den === 8 && num >= 6;
    return {
      enun: `¿Cómo se clasifica el compás de <b>${sig}</b>?`, vis: pauta({ clave: "sol", compas: sig, notas: "", etiqueta: "Compás " + sig }),
      ops: cuatro(ok, todas, (x) => x),
      explica: `${comp ? `El numerador (${num}) es múltiplo de 3 (6, 9 o 12) con denominador 8: es <b>compuesto</b> y cada pulso es una negra con puntillo (3 corcheas); los pulsos son ${num / 3}` : `El numerador (${num}) indica los tiempos: ${num} → ${num === 2 ? "binario" : num === 3 ? "ternario" : "cuaternario"}; y como se divide cada pulso en 2, es <b>simple</b>`}: <b>${ok}</b>.`,
    };
  }

  /* ===== 5. Armaduras ===== */
  E.armaduras = {
    id: "musica-armaduras",
    intro: "Lee la armadura, escríbela y cuenta las alteraciones de cada tonalidad.",
    filtros: [
      { id: "tipos", nombre: "Qué practicar", multiple: true, def: ["leer", "armadura", "num"], opciones: [["leer", "Armadura → tonalidad"], ["armadura", "Tonalidad → armadura"], ["num", "Cuántas alteraciones"]] },
      { id: "modos", nombre: "Modo", multiple: true, def: ["mayor"], opciones: [["mayor", "Mayores"], ["menor", "Menores"]] },
      { id: "claves", nombre: "Claves", multiple: true, def: ["sol"], opciones: [["sol", "Sol"], ["fa", "Fa"]] },
    ],
    pool(f) {
      f = f || { tipos: ["leer", "armadura", "num"], modos: ["mayor", "menor"], claves: ["sol", "fa"] };
      const r = [];
      for (const t of f.tipos) for (const m of f.modos) for (let n = -7; n <= 7; n++) {
        if (t === "armadura" && n === 0) continue;
        r.push({ clave: `${t}|${m}|${n}`, cats: [["Tipo", { leer: "Armadura → tonalidad", armadura: "Tonalidad → armadura", num: "Nº de alteraciones" }[t]], ["Tonalidad", MUS.nombreTon(n, m)]], hacer: () => armadura(t, m, n, f.claves) });
      }
      return r;
    },
  };
  const ULT = (n) => N[[3, 0, 4, 1, 5, 2, 6][Math.abs(n) - 1]];
  const ULTB = (n) => N[[6, 2, 5, 1, 4, 0, 3][Math.abs(n) - 1]];
  function armadura(tipo, modo, n, claves) {
    const cl = azar(claves.length ? claves : ["sol"]);
    const nom = MUS.nombreTon(n, modo);
    const vecinos = [n - 1, n + 1, n - 2, n + 2, n - 3, n + 3, -n].filter((x) => x >= -7 && x <= 7 && x !== n);
    if (tipo === "leer") {
      const regla = n === 0 ? "Sin alteraciones: Do mayor / La menor." : n > 0 ? `El último sostenido es ${ULT(n)} ♯; la tónica mayor está un semitono por encima: ${MUS.nombreTon(n, "mayor")}.` : n === -1 ? "Un bemol (Si ♭): Fa mayor / Re menor." : `El penúltimo bemol (${ULTB(n + 1)} ♭) da la tónica mayor: ${MUS.nombreTon(n, "mayor")}.`;
      return {
        enun: `¿Qué tonalidad <b>${modo}</b> tiene esta armadura?`, vis: pauta({ clave: cl, armadura: n, notas: "", etiqueta: "Armadura de " + MUS.textoArm(n) }),
        ops: cuatro(nom, vecinos.map((x) => MUS.nombreTon(x, modo)), (x) => x),
        explica: `${regla} La relativa menor está una 3.ª menor por debajo: ${MUS.nombreTon(n, "menor")}. Tiene ${MUS.textoArm(n)}.`,
      };
    }
    if (tipo === "armadura") {
      const ops = unicos([n, ...vecinos.slice(0, 4), -n]).filter((x) => x !== 0).slice(0, 8);
      const r = [op(pauta({ clave: cl, armadura: n, notas: "", s: 8, etiqueta: "Armadura A" }), true), ...barajar(ops.filter((x) => x !== n)).slice(0, 3).map((x) => op(pauta({ clave: cl, armadura: x, notas: "", s: 8, etiqueta: "Armadura" }), false))];
      return {
        enun: `¿Cuál es la armadura de <b>${nom}</b>?`, ops: r, clase: "visual",
        explica: `${nom} tiene <b>${MUS.textoArm(n)}</b>. ${n > 0 ? "Los sostenidos se añaden en este orden: Fa, Do, Sol, Re, La, Mi, Si." : "Los bemoles se añaden en este orden: Si, Mi, La, Re, Sol, Do, Fa."}`,
        tras: `<p class="suave" style="margin:0">Las armaduras de sostenidos y de bemoles siempre se colocan en el mismo orden y posición.</p>`,
      };
    }
    return {
      enun: `¿Cuántas alteraciones tiene <b>${nom}</b>?`, ops: cuatro(MUS.textoArm(n), [n, ...vecinos].map(MUS.textoArm), (x) => x),
      explica: `${nom}: <b>${MUS.textoArm(n)}</b>${n === 0 ? "" : ` (${n > 0 ? "sostenidos: Fa Do Sol Re La Mi Si" : "bemoles: Si Mi La Re Sol Do Fa"})`}.`,
      tras: pauta({ clave: cl, armadura: n, notas: "", s: 8, etiqueta: "Armadura de " + nom }),
    };
  }

  /* ===== 6. Tonalidades y grados ===== */
  E.tonalidades = {
    id: "musica-tonalidades",
    intro: "Relativas, grados de la escala y sus nombres. Se razona sobre la escala de cada tonalidad.",
    filtros: [{ id: "tipos", nombre: "Qué practicar", multiple: true, def: ["relativa", "grado", "nombre"], opciones: [["relativa", "Relativas"], ["grado", "Nota de un grado"], ["nombre", "Nombre de los grados"]] }],
    pool(f) {
      const t = f ? f.tipos : ["relativa", "grado", "nombre"], r = [];
      if (t.includes("relativa")) for (let n = -6; n <= 6; n++) for (const m of ["mayor", "menor"]) r.push({ clave: `rel|${m}|${n}`, cats: [["Relativas", m === "mayor" ? "De mayor a menor" : "De menor a mayor"]], hacer: () => relativa(n, m) });
      if (t.includes("grado")) for (let n = -4; n <= 4; n++) for (const m of ["mayor", "menor"]) for (const g of [2, 3, 4, 5, 6, 7]) r.push({ clave: `gr|${m}|${n}|${g}`, cats: [["Grados", `Grado ${MUS.GRADOS[g - 1]}`]], hacer: () => grado(n, m, g) });
      if (t.includes("nombre")) for (let g = 1; g <= 7; g++) r.push({ clave: `ng|${g}`, cats: [["Nombre del grado", MUS.GRADOS[g - 1] + " " + MUS.NOMBRE_GRADO[g - 1]]], hacer: () => nombreGrado(g) });
      return r;
    },
  };
  function relativa(n, m) {
    const otro = m === "mayor" ? "menor" : "mayor";
    const ok = MUS.nombreTon(n, otro);
    const par = m === "mayor" ? txt(MUS.tonicaMayor(n)) + " menor" : txt(MUS.tonicaMenor(n)) + " mayor";
    const otras = [par, MUS.nombreTon(n + 1, otro), MUS.nombreTon(n - 1, otro), MUS.nombreTon(n + 2, otro), MUS.nombreTon(n - 2, otro)];
    return {
      enun: `¿Cuál es la relativa ${otro} de <b>${MUS.nombreTon(n, m)}</b>?`, ops: cuatro(ok, otras, (x) => x),
      explica: `Las tonalidades relativas comparten armadura (${MUS.textoArm(n)}). La menor empieza en el <b>VI grado</b> de la mayor, una 3.ª menor por debajo: ${MUS.nombreTon(n, "mayor")} ↔ ${MUS.nombreTon(n, "menor")}. (Cuidado: ${par} es la <i>homónima</i>, no la relativa.)`,
    };
  }
  function grado(n, m, g) {
    const esc = MUS.escalaDeTonalidad(n, m), nom = MUS.nombreTon(n, m);
    const ok = txt(esc[g - 1]);
    return {
      enun: `En <b>${nom}</b>, ¿qué nota es el <b>${MUS.GRADOS[g - 1]} grado</b> (${MUS.NOMBRE_GRADO[g - 1]})?`,
      ops: cuatro(ok, esc.slice(0, 7).map(txt), (x) => x),
      explica: `La escala de ${nom}${m === "menor" ? " (natural)" : ""} es: ${esc.map(txt).join(" – ")}. El ${MUS.GRADOS[g - 1]} grado, contando la tónica como I, es <b>${ok}</b>.`,
      tras: pauta({ clave: "sol", armadura: n, notas: MUS.texto(esc.slice(0, 1), "q").slice(0, 0) + esc.map((x) => MUS.texto([x], "q").replace(/^([a-g])[#b]?(\d)/, "$1$2")).join(" "), nombres: true, s: 8, etiqueta: "Escala de " + nom }),
    };
  }
  function nombreGrado(g) {
    const nombres = MUS.NOMBRE_GRADO;
    return {
      enun: `¿Cómo se llama el <b>${MUS.GRADOS[g - 1]} grado</b> de la escala?`, ops: cuatro(nombres[g - 1], nombres, (x) => x),
      explica: `Los grados: I tónica, II supertónica, III mediante, IV subdominante, V dominante, VI superdominante, VII sensible (a un semitono de la tónica). Los principales son I, IV y V.`,
    };
  }

  /* ===== 7. Intervalos escritos ===== */
  const BASICOS = ["2M", "3M", "4J", "5J", "8J"], TODOS = MUS.INTERVALOS.map((i) => i[0]);
  E.intervalos = {
    id: "musica-intervalos",
    intro: "Cuenta las notas para el número y los semitonos para la cualidad (mayor, menor, justa, aumentada, disminuida).",
    filtros: [
      { id: "tipo", nombre: "Qué decir", def: "cual", opciones: [["num", "Solo el número"], ["cual", "Número y cualidad"]] },
      { id: "nivel", nombre: "Intervalos", def: "basico", opciones: [["basico", "Básicos (2.ª M, 3.ª M, 4.ª J, 5.ª J, 8.ª J)"], ["todo", "Todos"]] },
      { id: "clave", nombre: "Clave", def: "sol", opciones: [["sol", "Sol"], ["fa", "Fa"]] },
    ],
    pool(f) {
      f = f || { nivel: "todo", clave: null };
      const r = [];
      for (const tipo of f.tipo ? [f.tipo] : ["num", "cual"]) for (const cl of f.clave ? [f.clave] : ["sol", "fa"]) {
        const b = MUS.CLAVES[cl].base;
        for (let d = b; d <= b + 6; d++) for (const id of f.nivel === "basico" ? BASICOS : TODOS) {
          const sup = MUS.sobre(nota(d), id);
          if (Math.abs(sup.alt) > 1 || sup.d > b + 11) continue;
          r.push({ clave: `${tipo}|${cl}|${d}|${id}`, cats: [["Intervalo", MUS.intervalo(id)[3]]], hacer: () => intervaloEscrito(cl, d, id, tipo) });
        }
      }
      return r;
    },
  };
  function intervaloEscrito(cl, d, id, tipo) {
    const a = nota(d), b = MUS.sobre(a, id), fila = MUS.intervalo(id);
    const arm = Math.random() < 0.5;
    const t = arm ? MUS.texto([a, b], "w") : texNota(a) + " " + texNota(b);
    const nombre = fila[3];
    const ops = tipo === "num"
      ? cuatro(fila[1], [2, 3, 4, 5, 6, 7, 8], (x) => ORD[x] + (x === 8 ? " (octava)" : ""))
      : cuatro(nombre, [...MUS.INTERVALOS.filter((i) => i[1] === fila[1] || Math.abs(i[2] - fila[2]) === 1).map((i) => i[3]), ...BASICOS.map((i) => MUS.intervalo(i)[3])], (x) => x);
    return {
      enun: `¿Qué intervalo es? <span class="suave">(${arm ? "las dos notas a la vez" : "una nota tras otra"})</span>`,
      vis: pauta({ clave: cl, notas: t, etiqueta: "Intervalo" }),
      ops,
      explica: `De ${txt(a)} a ${txt(b)} hay ${fila[1]} notas contando las dos: una <b>${ORD[fila[1]]}</b>${tipo === "num" ? "" : `, y ${fila[2]} ${fila[2] === 1 ? "semitono" : "semitonos"}: <b>${nombre}</b>`}.`,
      sonarRespuesta: () => (arm ? MUS.tocarMidis([[MUS.midiDe(a.d, 0), MUS.midiDe(b.d, b.alt)]], { dur: 1.6 }) : MUS.tocarMidis([MUS.midiDe(a.d, 0), MUS.midiDe(b.d, b.alt)], { sep: 0.8, dur: 1 })),
    };
  }

  /* ===== 8. Acordes escritos ===== */
  const CALIDADES = ["mayor", "menor", "disminuido", "aumentado"];
  E.acordes = {
    id: "musica-acordes",
    intro: "Tríadas: fundamental, tercera y quinta. Calidad, nombre completo e inversión.",
    filtros: [{ id: "tipos", nombre: "Qué practicar", multiple: true, def: ["calidad", "nombre", "inversion"], opciones: [["calidad", "Calidad"], ["nombre", "Nombre del acorde"], ["inversion", "Inversión"]] }],
    pool(f) {
      const t = f ? f.tipos : ["calidad", "nombre", "inversion"], r = [];
      for (let d = 28; d <= 34; d++) for (const al of [0, 1, -1]) for (const q of CALIDADES) {
        const f0 = nota(d, al), no = MUS.acorde(f0, q);
        if (!MUS.sinDoble(no)) continue;
        const rn = txt(f0);
        if (t.includes("calidad")) r.push({ clave: `cal|${rn}|${q}`, cats: [["Calidad", cap(q)]], hacer: () => acordeCalidad(f0, q) });
        if (t.includes("nombre")) r.push({ clave: `nom|${rn}|${q}`, cats: [["Nombre", cap(q)]], hacer: () => acordeNombre(f0, q) });
        if (t.includes("inversion") && (q === "mayor" || q === "menor") && al === 0) for (const k of [0, 1, 2]) r.push({ clave: `inv|${rn}|${q}|${k}`, cats: [["Inversión", ["Fundamental", "1.ª inversión", "2.ª inversión"][k]]], hacer: () => acordeInversion(f0, q, k) });
      }
      return r;
    },
  };
  const sonarAcorde = (no) => () => MUS.tocarMidis([no.map((x) => MUS.mid(x))], { dur: 1.8 });
  function acordeCalidad(f0, q) {
    const no = MUS.acorde(f0, q), s = MUS.ACORDES[q].semis;
    return {
      enun: "¿Qué tipo de acorde es? <span class=\"suave\">(estado fundamental)</span>", vis: pauta({ clave: "sol", notas: MUS.texto(no, "w"), etiqueta: "Acorde" }),
      ops: CALIDADES.map((x) => op(cap(x), x === q)), ordenFijo: true,
      explica: `${txt(no[0])} – ${txt(no[1])} (3.ª ${s[0] === 4 ? "mayor, 4 semitonos" : "menor, 3 semitonos"}) – ${txt(no[2])} (3.ª ${s[1] === 4 ? "mayor" : "menor"}): ${q === "mayor" ? "3.ª mayor + 3.ª menor" : q === "menor" ? "3.ª menor + 3.ª mayor" : q === "disminuido" ? "dos 3.ªs menores (5.ª disminuida)" : "dos 3.ªs mayores (5.ª aumentada)"} = <b>${q}</b>.`,
      sonarRespuesta: sonarAcorde(no),
    };
  }
  function acordeNombre(f0, q) {
    const no = MUS.acorde(f0, q), ok = `${txt(f0)} ${q}`;
    const otras = CALIDADES.map((x) => `${txt(f0)} ${x}`).concat([`${txt(no[1])} ${q}`, `${txt(no[2])} ${q}`]);
    return {
      enun: "¿Cómo se llama este acorde?", vis: pauta({ clave: "sol", notas: MUS.texto(no, "w"), etiqueta: "Acorde" }),
      ops: cuatro(ok, otras, (x) => x),
      explica: `La nota más grave es la fundamental (<b>${txt(f0)}</b>); sus notas forman una tríada <b>${q}</b>: <b>${ok}</b>.`,
      sonarRespuesta: sonarAcorde(no),
    };
  }
  function acordeInversion(f0, q, k) {
    const no = MUS.acorde(f0, q), inv = MUS.invertir(no, k);
    const nombres = ["Estado fundamental", "1.ª inversión", "2.ª inversión"];
    const bajo = inv.slice().sort((a, b) => a.d - b.d)[0];
    return {
      enun: `¿En qué posición está este acorde de ${txt(f0)} ${q}?`, vis: pauta({ clave: "sol", notas: MUS.texto(inv, "w"), etiqueta: "Acorde" }),
      ops: nombres.map((x, i) => op(x, i === k)), ordenFijo: true,
      explica: `La nota más grave es ${txt(bajo)}: ${k === 0 ? "la fundamental → estado fundamental" : k === 1 ? "la 3.ª del acorde → 1.ª inversión" : "la 5.ª del acorde → 2.ª inversión"}.`,
      sonarRespuesta: sonarAcorde(inv),
    };
  }

  /* ===== 9. Oído: intervalos ===== */
  const TRUCOS = { "2m": "«Tiburón»", "2M": "«Cumpleaños feliz» (entre las dos últimas notas de «Cum-ple-a-ños»)", "3m": "«Greensleeves»", "3M": "«Cuando los santos marchan»", "4J": "la «Marcha nupcial»", "4A": "«Maria» (West Side Story) o el tritono de los Simpson", "5J": "«Estrellita, ¿dónde estás?»", "6m": "el comienzo de «Love Story» o suena a «triste, abierto»", "6M": "«My Bonnie»", "7m": "«Somewhere» (West Side Story)", "7M": "casi una octava: muy tenso, pide resolver", "8J": "«Somewhere over the rainbow»" };
  const NIV = { basico: ["3m", "3M", "5J", "8J"], medio: ["2m", "2M", "3m", "3M", "4J", "5J", "6m", "6M", "7m", "7M", "8J"], todo: ["2m", "2M", "3m", "3M", "4J", "4A", "5J", "6m", "6M", "7m", "7M", "8J"] };
  const nomOido = (id) => (id === "4A" ? "Tritono (4.ª aum.)" : MUS.intervalo(id)[3]);
  E.oidoIntervalos = {
    id: "musica-oido-intervalos",
    intro: "Escucha dos notas y di qué intervalo forman. Pulsa «Escuchar» las veces que quieras. Al final puedes ver el intervalo en la pauta.",
    filtros: [
      { id: "nivel", nombre: "Intervalos", def: "basico", opciones: [["basico", "Básico: 3.ª m y M, 5.ª, 8.ª"], ["medio", "Medio: + 2.ª, 4.ª, 6.ª, 7.ª"], ["todo", "Todos (con tritono)"]] },
      { id: "sentido", nombre: "Cómo suenan", multiple: true, def: ["asc"], opciones: [["asc", "Subiendo"], ["desc", "Bajando"], ["arm", "A la vez"]] },
    ],
    pool(f) {
      f = f || { nivel: "todo", sentido: ["asc", "desc", "arm"] };
      const r = [];
      for (const id of NIV[f.nivel]) for (const s of f.sentido) r.push({ clave: `${id}|${s}`, cats: [["Intervalo", nomOido(id)], ["Sentido", { asc: "Subiendo", desc: "Bajando", arm: "A la vez" }[s]]], hacer: () => oirIntervalo(id, s, f.nivel) });
      return r;
    },
  };
  function oirIntervalo(id, s, nivel) {
    let a, b;
    for (let i = 0; i < 20; i++) {
      a = nota(azar([28, 29, 30, 31, 32, 33, 34, 35]));
      b = MUS.sobre(a, id, s === "desc" ? -1 : 1);
      if (Math.abs(b.alt) <= 1) break;
    }
    const ms = s === "desc" ? [MUS.mid(a), MUS.mid(b)] : s === "arm" ? [[MUS.mid(a), MUS.mid(b)]] : [MUS.mid(a), MUS.mid(b)];
    const lo = s === "desc" ? b : a, hi = s === "desc" ? a : b;
    const notas = s === "arm" ? MUS.texto([lo, hi], "w") : (s === "desc" ? texNota(a, "w") + " " + texNota(b, "w") : texNota(a, "w") + " " + texNota(b, "w"));
    const nombres = unicos(NIV[nivel].map(nomOido));
    return {
      enun: "¿Qué intervalo oyes?", auto: true,
      sonar: () => MUS.tocarMidis(ms, { sep: s === "arm" ? 1 : 1, dur: s === "arm" ? 2 : 1.1 }),
      ops: cuatro(nomOido(id), nombres, (x) => x),
      explica: `Era una <b>${nomOido(id)}</b> ${s === "asc" ? "subiendo" : s === "desc" ? "bajando" : "a la vez"}${s === "asc" ? ` (suena como ${TRUCOS[id]})` : ""}: ${MUS.intervalo(id)[2]} semitonos.`,
      tras: pauta({ clave: "sol", notas, etiqueta: "El intervalo escrito" }),
      sonarRespuesta: null,
    };
  }

  /* ===== 10. Oído: acordes ===== */
  const NIV_AC = { basico: ["mayor", "menor"], todo: ["mayor", "menor", "disminuido", "aumentado"], sept: ["mayor", "menor", "disminuido", "aumentado", "séptima de dominante"] };
  E.oidoAcordes = {
    id: "musica-oido-acordes",
    intro: "Escucha un acorde y di cómo es. El mayor suena alegre y abierto; el menor, serio o triste; el disminuido, tenso; el aumentado, «flotante».",
    filtros: [
      { id: "nivel", nombre: "Acordes", def: "basico", opciones: [["basico", "Mayor y menor"], ["todo", "+ disminuido y aumentado"], ["sept", "+ 7.ª de dominante"]] },
      { id: "modo", nombre: "Cómo suena", multiple: true, def: ["blo"], opciones: [["blo", "A la vez"], ["arp", "Arpegiado (una nota tras otra)"]] },
    ],
    pool(f) {
      f = f || { nivel: "sept", modo: ["blo", "arp"] };
      const r = [];
      for (const q of NIV_AC[f.nivel]) for (const m of f.modo) r.push({ clave: `${q}|${m}`, cats: [["Acorde", cap(q)]], hacer: () => oirAcorde(q, m, f.nivel) });
      return r;
    },
  };
  function oirAcorde(q, m, nivel) {
    let f0, no;
    for (let i = 0; i < 20; i++) { f0 = nota(azar([28, 29, 30, 31, 32, 33])); no = MUS.acorde(f0, q); if (MUS.sinDoble(no)) break; }
    const ms = no.map((x) => MUS.mid(x));
    const nombre = (x) => cap(x);
    return {
      enun: "¿Qué acorde oyes?", auto: true,
      sonar: () => (m === "arp" ? MUS.tocarMidis(ms, { sep: 0.6, dur: 0.9 }).then(() => MUS.tocarMidis([ms], { dur: 1.8 })) : MUS.tocarMidis([ms], { dur: 2 })),
      ops: cuatro(nombre(q), NIV_AC[nivel].map(nombre), (x) => x), ordenFijo: false,
      explica: `Era un acorde de <b>${q}</b> (${txt(f0)} ${q}): ${q === "mayor" ? "3.ª mayor + 3.ª menor" : q === "menor" ? "3.ª menor + 3.ª mayor" : q === "disminuido" ? "dos 3.ªs menores" : q === "aumentado" ? "dos 3.ªs mayores" : "tríada mayor + 7.ª menor: pide resolver"}.`,
      tras: pauta({ clave: "sol", notas: MUS.texto(no, "w"), etiqueta: "El acorde escrito" }),
    };
  }

  /* ===== 11. Oído: escalas ===== */
  const NIV_ES = { basico: ["mayor", "menor natural"], todo: ["mayor", "menor natural", "menor armónica", "menor melódica"] };
  E.oidoEscalas = {
    id: "musica-oido-escalas",
    intro: "Escucha una escala (subiendo) y di cuál es. Fíjate en los grados 3, 6 y 7: ahí se distinguen.",
    filtros: [{ id: "nivel", nombre: "Escalas", def: "basico", opciones: [["basico", "Mayor y menor natural"], ["todo", "+ menor armónica y melódica"]] }],
    pool(f) { const lista = NIV_ES[f ? f.nivel : "todo"]; return lista.map((t) => ({ clave: t, cats: [["Escala", cap(t)]], hacer: () => oirEscala(t, f ? f.nivel : "todo") })); },
  };
  function oirEscala(t, nivel) {
    let esc;
    for (let i = 0; i < 20; i++) { esc = MUS.escala(nota(azar([28, 29, 30, 31, 32, 33, 34])), t); if (MUS.sinDoble(esc)) break; }
    const ms = esc.map((x) => MUS.mid(x));
    const por = { mayor: "3.ª mayor y 7.ª sensible a un semitono: sonido alegre", "menor natural": "3.ª menor y 7.ª a un tono de la tónica: sonido serio", "menor armónica": "3.ª menor y 7.ª sensible: entre la 6.ª y la 7.ª hay un salto de tono y medio", "menor melódica": "3.ª menor, pero 6.ª y 7.ª subidas al subir" };
    return {
      enun: "¿Qué escala oyes?", auto: true, sonar: () => MUS.tocarMidis(ms, { sep: 0.5, dur: 0.55 }),
      ops: cuatro(cap(t), NIV_ES[nivel].map(cap), (x) => x),
      explica: `Era la escala <b>${t}</b> de ${txt(esc[0])}: ${por[t]}. Tonos y semitonos: ${MUS.ESCALAS[t].map((x) => (x === 1 ? "s" : x === 2 ? "T" : "T+s")).join(" ")}.`,
      tras: pauta({ clave: "sol", notas: esc.map((x) => MUS.texto([x], "q")).join(" "), nombres: true, s: 8, etiqueta: "La escala" }),
    };
  }

  /* ===== 12. Oído: ritmo ===== */
  const RITMOS = {
    "2/4": ["q q", "h", "e e q", "q e e", "e e e e", "q. e", "e q e", "q rq", "rq q", "e. s q", "s s e q"],
    "3/4": ["q q q", "h q", "q h", "h.", "q e e q", "e e e e q", "q. e q", "q q rq", "e e q q", "rq q q", "q e e e e"],
    "4/4": ["q q q q", "h q q", "q q h", "h h", "w", "q e e q q", "e e e e h", "q. e q q", "q rq q q", "q q e e q", "e e q e e q", "q. e h", "q h q", "e q e q q"],
  };
  const durs = (patron) => MUS.analizar(patron.split(" ").map((x) => (x[0] === "r" ? x : "b4" + x)).join(" ")).map((e) => (e.silencio ? -1 : 1) * MUS.durEv(e));
  const notasRitmo = (patron) => patron.split(" ").map((x) => (x[0] === "r" ? x : "b4" + x)).join(" ");
  E.oidoRitmo = {
    id: "musica-oido-ritmo",
    intro: "Escucha el ritmo (con un compás de pulsos delante y el pulso de fondo) y elige cómo está escrito.",
    filtros: [{ id: "compases", nombre: "Compás", multiple: true, def: ["2/4", "3/4", "4/4"], opciones: [["2/4", "2/4"], ["3/4", "3/4"], ["4/4", "4/4"]] }],
    pool(f) {
      const r = [];
      for (const sig of f ? f.compases : Object.keys(RITMOS)) RITMOS[sig].forEach((p) => r.push({ clave: `${sig}|${p}`, cats: [["Compás", sig]], hacer: () => oirRitmo(sig, p) }));
      return r;
    },
  };
  function oirRitmo(sig, p) {
    const n = +sig[0], dd = durs(p);
    const otros = barajar(RITMOS[sig].filter((x) => x !== p)).slice(0, 3);
    const vis = (x) => pauta({ clave: "sol", sinClave: true, compas: sig, notas: notasRitmo(x) + " |", s: 8, etiqueta: "Ritmo" });
    const sonar = () => {
      const ev = [];
      for (let b = 0; b < 2 * n; b++) ev.push({ t: b, dur: 0.1, midi: [], clic: true, fuerte: b % n === 0 });
      let t = n;
      for (const d of dd) { if (d > 0) ev.push({ t, dur: Math.min(d, 0.6), midi: [67], vol: 0.3 }); t += Math.abs(d); }
      return MUS.tocarSecuencia(ev, { tempo: 84 });
    };
    return {
      enun: `¿Qué ritmo oyes? <span class="suave">(compás de ${sig})</span>`, auto: true, clase: "visual", sonar,
      ops: [op(vis(p), true), ...otros.map((x) => op(vis(x), false))],
      explica: `Era este ritmo: cuenta los pulsos (${Array.from({ length: n }, (_, i) => i + 1).join(" ")}) y fíjate dónde caen los ataques; los silencios no suenan pero ocupan su tiempo.`,
    };
  }

  /* ===== 13. Términos y signos ===== */
  const CAT = { tempo: "Tempo", "cambios de tempo": "Cambios de tempo", dinámica: "Dinámica", carácter: "Carácter", articulación: "Articulación", signos: "Signos" };
  const dinGlifo = (s) => s.replace(/[pmfsz]/g, (c) => ({ p: "", m: "", f: "", s: "", z: "" }[c]));
  E.terminos = {
    id: "musica-terminos",
    intro: "Los términos italianos y los signos de tempo, dinámica, carácter, articulación y repeticiones.",
    filtros: [{ id: "cats", nombre: "Categorías", multiple: true, def: ["tempo", "dinámica"], opciones: Object.entries(CAT) }],
    pool(f) {
      const cats = f ? f.cats : Object.keys(CAT);
      return TERMINOS.filter((t) => cats.includes(t[2])).map((t) => ({ clave: t[0], cats: [["Categoría", CAT[t[2]]]], hacer: () => termino(t) }));
    },
  };
  function termino(t) {
    const misma = TERMINOS.filter((x) => x[2] === t[2] && x[0] !== t[0]);
    const otras = misma.length >= 3 ? misma : misma.concat(TERMINOS.filter((x) => x[2] !== t[2]));
    const sim = t[3] && t[2] === "dinámica" ? `<p class="fig-grande" aria-hidden="true">${dinGlifo(t[3])}</p>` : "";
    return {
      enun: `¿Qué significa <b>${esc(t[0])}</b>?`, vis: sim,
      ops: [op(esc(cap(t[1])), true), ...barajar(otras).slice(0, 3).map((x) => op(esc(cap(x[1])), false))],
      explica: `<b>${esc(t[0])}</b>: ${esc(t[1])}. (${CAT[t[2]].toLowerCase()})`,
    };
  }
  return E;
})();
if (typeof module !== "undefined") module.exports = EJERCICIOS;
