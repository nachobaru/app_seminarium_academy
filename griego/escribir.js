"use strict";
/* Escribir en griego (teclado en pantalla) y leer griego (escribir cómo suena). Clave: «E|tipo|id|variante». */
const _soloLetras = (s) => sinSignos(s).replace(/\s+/g, "");
crearJuego({
  id: "griego-escribir",
  intro: "En el móvil se usa el teclado griego de la pantalla. En el ordenador también puedes escribir con letras latinas: a→α, b→β, g→γ, d→δ, e→ε, z→ζ, h→η, q→θ, i→ι, k→κ, l→λ, m→μ, n→ν, c→ξ, o→ο, p→π, r→ρ, s→σ, j→ς, t→τ, u→υ, f→φ, x→χ, y→ψ, w→ω; y los signos: ) suave, ( áspero, / agudo, \\ grave, = circunflejo, | iota suscrita.",
  opciones: [
    { id: "tipo", titulo: "Ejercicio", tipo: "uno", defecto: "letras", valores: [["letras", "Escribir letras"], ["palabras", "Escribir palabras"], ["leer", "Leer en griego"]] },
    { id: "signos", titulo: "Acentos y espíritus (solo al escribir palabras)", tipo: "uno", defecto: "sin", valores: [["sin", "Sin acentos ni espíritus"], ["con", "Con acentos y espíritus"]] },
    { id: "temas", titulo: "Palabras de (al escribir palabras y al leer)", tipo: "varios", defecto: ["fe", "persona"], valores: TEMAS_VOC.map((t) => [t.id, t.nombre]) },
  ],
  claves(o) {
    if (o.tipo === "letras") return LETRAS.flatMap((l) => [`E|l|${l.m}|m`, `E|l|${l.m}|M`]);
    const pal = VOCAB.filter((v) => o.temas.includes(v.tema));
    return o.tipo === "leer" ? pal.map((v) => `E|r|${v.id}|-`) : pal.map((v) => `E|p|${v.id}|${o.signos}`);
  },
  pregunta(clave) {
    const [, tipo, id, vari] = clave.split("|");
    const gr = (t, c) => `<span class="gr ${c || ""}">${t}</span>`;
    if (tipo === "l") {
      const l = LETRAS.find((x) => x.m === id);
      if (!l) return null;
      const esM = vari === "M", correcta = esM ? l.M : l.m;
      const cmp = (a, b) => a.normalize("NFC") === b.normalize("NFC");
      return { tipo: "escribir", q: `<p class="pedido">Escribe la ${esM ? "mayúscula" : "minúscula"} de la letra «${l.n}»</p><p class="suave" style="text-align:center;margin:0">Suena ${l.son}.</p>`,
        resp: [correcta === "σ" ? "σ" : correcta], comparar: (t, r) => cmp(t, r) || (r === "σ" && t === "ς"), sol: correcta, resumen: `Escribir ${esM ? "mayúscula" : "minúscula"} de «${l.n}»`,
        expl: `${l.m} (${l.M}) se llama «${l.n}».${l.ojo ? " " + l.ojo : ""}`, cats: [["Escribir letras", l.m + " " + l.n]],
        pistas: ["Mira el teclado: las letras están en orden alfabético.", l.ojo || `Se transcribe «${l.t}».`] };
    }
    const v = VOCAB.find((x) => x.id === id);
    if (!v) return null;
    if (tipo === "r") {
      const t = translit(v.g0);
      return { tipo: "escribir", latino: true, q: `<p class="pedido">Lee esta palabra y escribe cómo se transcribe</p>${gr(v.g0, "palabra-grande")}<p class="suave" style="text-align:center;margin:0">Sin acentos ni macrones: «${"theos"}» vale por «theós».</p>`,
        resp: [t], comparar: (a, b) => sinMacron(a) === sinMacron(b), sol: t, resumen: `Leer ${v.g0}`,
        expl: `${v.g} = «${v.es}». ${v.der ? "Deja huella en: " + v.der + "." : ""}`, cats: [["Leer palabras", v.g0]],
        pistas: [`Empieza por «${sinMacron(t)[0]}».`, `Significa «${v.es}».`] };
    }
    const con = vari === "con";
    const cmp = con ? (a, b) => a.normalize("NFC").replace(/ς/g, "σ") === b.normalize("NFC").replace(/ς/g, "σ") : (a, b) => _soloLetras(a) === _soloLetras(b);
    return { tipo: "escribir", q: `<p class="pedido">Escribe en griego <small>${con ? "(con acentos y espíritus)" : "(basta con las letras)"}</small></p><p class="forma-translit">${esc(translit(v.g0))}</p><p class="suave" style="text-align:center;margin:0">«${esc(v.es)}»</p>`,
      resp: [v.g0], comparar: cmp, sol: sigmaFinal(v.g0), resumen: `Escribir «${translit(v.g0)}»`,
      expl: `${v.g}${v.der ? ". Deja huella en: " + v.der : ""}.`, cats: [["Escribir palabras", v.g0]],
      pistas: [`Empieza por ${v.g0[0]}.`, `Tiene ${[...sinSignos(v.g0)].length} letras.`] };
  },
});
