"use strict";
/* Reconocer las letras: nombre, letra a partir del nombre, sonido, transliteración y mayúscula ↔ minúscula.
   Se aprenden por bloques (BLOQUES_LETRAS en datos.js). Clave: «L|letra|tipo». */
const SONIDO_CORTO = { α: "a", β: "b", γ: "g", δ: "d", ε: "e", ζ: "ds", η: "e larga", θ: "z", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "ks", ο: "o", π: "p", ρ: "r", σ: "s", τ: "t", υ: "ü", φ: "f", χ: "j", ψ: "ps", ω: "o larga" };
const TIPOS_LETRAS = [["nombre", "Letra → nombre"], ["letra", "Nombre → letra"], ["sonido", "Letra → sonido"], ["translit", "Letra → transcripción"], ["mayus", "Mayúscula ↔ minúscula"]];
const L = (m) => LETRAS.find((x) => x.m === m);
const gr = (t, c) => `<span class="gr ${c || ""}">${t}</span>`;
crearJuego({
  id: "griego-letras",
  intro: "Elige los bloques de letras que quieres practicar. Empieza por el bloque 1 y ve sumando.",
  opciones: [
    { id: "bloques", titulo: "Letras", tipo: "varios", defecto: ["1"], valores: BLOQUES_LETRAS.map((b) => [String(b.id), `${b.nombre}<small> ${b.sub.replace(/^.*\(|\)$/g, "")}</small>`]) },
    { id: "tipos", titulo: "Qué practicar", tipo: "varios", defecto: ["nombre", "letra"], valores: TIPOS_LETRAS },
  ],
  claves(o) {
    const out = [];
    for (const l of LETRAS) if (o.bloques.includes(String(l.bloque))) for (const t of o.tipos) out.push(`L|${l.m}|${t}`);
    return out;
  },
  pregunta(clave, o) {
    const [, m, tipo] = clave.split("|");
    const l = L(m);
    if (!l) return null;
    const tope = Math.max(...(o.bloques || ["1"]).map(Number), l.bloque);
    const base = LETRAS.filter((x) => x.bloque <= tope && x.m !== m);
    const cats = [["Letra", l.m + " " + l.n]];
    const ojo = l.ojo ? ` ${l.ojo}` : "";
    const datos = ` <b>${l.m}</b> (${l.M}) se llama «${l.n}» y suena ${l.son}.${ojo}`;
    const opciones = (valorDe, correcta) => {
      const vistos = new Set([correcta]), dis = [];
      for (const x of mezcla(base)) { const v = valorDe(x); if (!vistos.has(v)) { vistos.add(v); dis.push(v); } if (dis.length === 3) break; }
      for (const x of mezcla(LETRAS)) { if (dis.length === 3) break; const v = valorDe(x); if (!vistos.has(v)) { vistos.add(v); dis.push(v); } }
      const opts = mezcla([correcta, ...dis]);
      return { opts, ok: opts.indexOf(correcta) };
    };
    const base_ = { tipo: "opc", cats, expl: datos };
    if (tipo === "nombre") {
      const r = opciones((x) => x.n, l.n);
      return { ...base_, ...r, q: `<p class="pedido">¿Cómo se llama esta letra?</p>${gr(l.m, "letra-grande")}`, resumen: `Letra ${l.m}`, sol: l.n,
        pistas: [`Suena ${l.son}.`, `Empieza por «${l.n[0]}».`] };
    }
    if (tipo === "letra") {
      const r = opciones((x) => x.m, l.m);
      return { ...base_, ...r, claseOpt: "gr letra-op", q: `<p class="pedido">¿Cuál es la letra «${l.n}»?</p><p class="suave" style="text-align:center;margin:0">Suena ${l.son}.</p>`, resumen: `La letra «${l.n}»`, sol: l.m,
        pistas: [`Se transcribe «${l.t}».`, l.ojo || `Su mayúscula es ${l.M}.`] };
    }
    if (tipo === "sonido") {
      const s = SONIDO_CORTO[l.m];
      const r = opciones((x) => SONIDO_CORTO[x.m], s);
      return { ...base_, ...r, q: `<p class="pedido">¿Cómo suena esta letra?</p>${gr(l.m, "letra-grande")}`, resumen: `Sonido de ${l.m}`, sol: s,
        pistas: [`Se llama «${l.n}».`, `Se transcribe «${l.t}».`] };
    }
    if (tipo === "translit") {
      const r = opciones((x) => x.t, l.t);
      return { ...base_, ...r, q: `<p class="pedido">¿Con qué letras latinas se transcribe?</p>${gr(l.m, "letra-grande")}`, resumen: `Transcripción de ${l.m}`, sol: l.t,
        pistas: [`Se llama «${l.n}».`] };
    }
    // mayúscula ↔ minúscula (al azar, pero estable según la clave: par/impar de la hora no importa)
    const haciaMinus = Math.random() < .5;
    const r = opciones((x) => (haciaMinus ? x.m : x.M), haciaMinus ? l.m : l.M);
    return { ...base_, ...r, claseOpt: "gr letra-op", q: `<p class="pedido">${haciaMinus ? "¿Cuál es la minúscula de" : "¿Cuál es la mayúscula de"}</p>${gr(haciaMinus ? l.M : l.m, "letra-grande")}`,
      resumen: `${haciaMinus ? "Minúscula" : "Mayúscula"} de ${haciaMinus ? l.M : l.m}`, sol: haciaMinus ? l.m : l.M, pistas: [`Se llama «${l.n}».`] };
  },
});
